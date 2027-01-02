/**
 * Parametric faceless bust and eye-slit point-cloud generators.
 * Built independently using cross-section superellipses and area-weighted sampling.
 */

export type Vector3 = readonly [number, number, number];

export interface PointCloudData {
  positions: Float32Array;
  normals: Float32Array;
}

export const FIGURE_TOP = 1.0;
export const FIGURE_BOTTOM = -1.1;
export const FIGURE_OFFSET_Y = 0.05;
export const NECK_RADIUS = 0.16;
export const SHOULDER_RADIUS = 1.0;
export const SHOULDER_START_Y = -0.1;

export const EYE_CONFIG = {
  offsetX: 0.15,
  centerY: FIGURE_OFFSET_Y + 0.47,
  radiusX: 0.066,
  radiusY: 0.02,
} as const;

/** Deterministic xorshift32 PRNG so the silhouette stays identical across visits. */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

function clampUnit(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function smoothRamp(edgeA: number, edgeB: number, value: number): number {
  const t = clampUnit((value - edgeA) / (edgeB - edgeA));
  return t * t * (3 - 2 * t);
}

/** Smooth polynomial maximum to fuse jaw and neck without a sharp seam. */
function blendMax(a: number, b: number, radius: number): number {
  const h = Math.max(radius - Math.abs(a - b), 0) / radius;
  return Math.max(a, b) + h * h * radius * 0.25;
}

function unitVector(v: Vector3): Vector3 {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

export interface CrossSection {
  rx: number;
  rz: number;
  centerZ: number;
  exponent: number;
}

/** Computes horizontal cross-section radii, forward spine offset, and superellipse exponent. */
export function sampleBustSection(y: number): CrossSection {
  const headNorm = (y - 0.5) / 0.5;
  let headX = 0;
  let headZ = 0;
  if (Math.abs(headNorm) < 1) {
    const profile = Math.sqrt(1 - headNorm * headNorm);
    headX = 0.37 * profile * (1 + 0.3 * headNorm);
    headZ = 0.42 * profile * (1 + 0.2 * headNorm);
  }

  let bodyX = 0;
  let bodyZ = 0;
  if (y < 0.3) {
    const flare = NECK_RADIUS + (SHOULDER_START_Y - y) * 1.9;
    bodyX = -blendMax(-blendMax(NECK_RADIUS, flare, 0.16), -SHOULDER_RADIUS, 0.3);
    bodyZ = NECK_RADIUS + 0.14 * smoothRamp(SHOULDER_START_Y, SHOULDER_START_Y - 0.5, y);
  }

  return {
    rx: blendMax(headX, bodyX, 0.03),
    rz: blendMax(headZ, bodyZ, 0.03),
    centerZ: -0.03 + 0.07 * smoothRamp(-0.1, 0.25, y),
    exponent: 2 + 0.6 * smoothRamp(SHOULDER_START_Y - 0.05, SHOULDER_START_Y - 0.55, y),
  };
}

function evaluateSurface(y: number, angle: number): Vector3 {
  const { rx, rz, centerZ, exponent } = sampleBustSection(y);
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const power = 2 / exponent;
  return [
    rx * Math.sign(cosA) * Math.abs(cosA) ** power,
    y,
    centerZ + rz * Math.sign(sinA) * Math.abs(sinA) ** power,
  ];
}

/** Builds an area-weighted point cloud for the faceless head, neck, and shoulders. */
export function generateBustCloud(pointCount: number): PointCloudData {
  const rand = createSeededRandom(1337);
  const positions = new Float32Array(pointCount * 3);
  const normals = new Float32Array(pointCount * 3);

  const slices = 600;
  const stepY = (FIGURE_TOP - FIGURE_BOTTOM) / slices;
  const areaCdf = new Float32Array(slices);
  let totalArea = 0;

  for (let i = 0; i < slices; i += 1) {
    const sA = sampleBustSection(FIGURE_TOP - i * stepY);
    const sB = sampleBustSection(FIGURE_TOP - (i + 1) * stepY);
    const perimeter = sA.rx + sA.rz + sB.rx + sB.rz;
    const slant = Math.hypot(stepY, (sB.rx + sB.rz - sA.rx - sA.rz) * 0.5);
    totalArea += perimeter * slant;
    areaCdf[i] = totalArea;
  }

  const delta = 0.004;

  for (let i = 0; i < pointCount; i += 1) {
    const target = rand() * totalArea;
    let lo = 0;
    let hi = slices - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (areaCdf[mid] < target) lo = mid + 1;
      else hi = mid;
    }

    const y = FIGURE_TOP - (lo + rand()) * stepY;
    const sec = sampleBustSection(y);
    const maxRadius = Math.max(sec.rx, sec.rz) || 1;

    let angle = 0;
    for (let attempt = 0; attempt < 12; attempt += 1) {
      angle = rand() * Math.PI * 2;
      const arcSpeed = Math.hypot(sec.rx * Math.sin(angle), sec.rz * Math.cos(angle));
      if (rand() * maxRadius <= arcSpeed) break;
    }

    const pt = evaluateSurface(y, angle);
    const pRight = evaluateSurface(y, angle + delta);
    const pLeft = evaluateSurface(y, angle - delta);
    const pUp = evaluateSurface(y + delta, angle);
    const pDown = evaluateSurface(y - delta, angle);

    const dTheta: Vector3 = [pRight[0] - pLeft[0], pRight[1] - pLeft[1], pRight[2] - pLeft[2]];
    const dY: Vector3 = [pUp[0] - pDown[0], pUp[1] - pDown[1], pUp[2] - pDown[2]];

    let normal = unitVector([
      dTheta[1] * dY[2] - dTheta[2] * dY[1],
      dTheta[2] * dY[0] - dTheta[0] * dY[2],
      dTheta[0] * dY[1] - dTheta[1] * dY[0],
    ]);

    const outwardDot =
      pt[0] * normal[0] +
      (Math.max(0, y - 0.5) + 0.05) * normal[1] +
      (pt[2] - sec.centerZ) * normal[2];
    if (outwardDot < 0) {
      normal = [-normal[0], -normal[1], -normal[2]];
    }

    const base = i * 3;
    positions[base] = pt[0];
    positions[base + 1] = pt[1] + FIGURE_OFFSET_Y;
    positions[base + 2] = pt[2];

    normals[base] = normal[0];
    normals[base + 1] = normal[1];
    normals[base + 2] = normal[2];
  }

  return { positions, normals };
}

/** Builds dedicated almond-shaped eye-slit particles seated just ahead of the face. */
export function generateEyeCloud(pointCount: number): PointCloudData {
  const rand = createSeededRandom(9001);
  const positions = new Float32Array(pointCount * 3);
  const normals = new Float32Array(pointCount * 3);

  for (let i = 0; i < pointCount; i += 1) {
    const side = i % 2 === 0 ? 1 : -1;
    let u = 0;
    let v = 0;
    do {
      u = rand() * 2 - 1;
      v = rand() * 2 - 1;
    } while (Math.abs(v) > (1 - u * u) ** 0.7);

    const x = side * (EYE_CONFIG.offsetX + u * EYE_CONFIG.radiusX);
    const y = EYE_CONFIG.centerY + v * EYE_CONFIG.radiusY + 0.012 * u;

    const { rx, rz, centerZ, exponent } = sampleBustSection(y - FIGURE_OFFSET_Y);
    const normX = Math.min(0.999, Math.abs(x) / Math.max(rx, 0.001));
    const depth = (1 - normX ** exponent) ** (1 / exponent);
    const z = centerZ + rz * depth + 0.006;

    const n = unitVector([x / (rx * rx + 1e-4), 0, (rz * depth) / (rz * rz + 1e-4)]);
    const base = i * 3;
    positions[base] = x;
    positions[base + 1] = y;
    positions[base + 2] = z;

    normals[base] = n[0];
    normals[base + 1] = n[1];
    normals[base + 2] = n[2];
  }

  return { positions, normals };
}
