/**
 * Pure timeline, coordinate-rig, and color math for InteractivePrismCometPreloader.
 * Written independently with zero external dependencies.
 */

export const FULL_TURN = Math.PI * 2;
export const PORTAL_REST_Y = 0.1;
export const PORTAL_REST_RADIUS = 0.28;
export const PORTAL_REST_ANGLE = 0.38;
export const COMET_STAR_RADIUS = 0.05;

export function clampUnit(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function mix(start: number, end: number, amount: number): number {
  return start + (end - start) * amount;
}

export function smoothHermite(t: number): number {
  const x = clampUnit(t);
  return x * x * (3 - 2 * x);
}

export function cubicEaseInOut(t: number): number {
  const x = clampUnit(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

const PROGRESS_STOPS: ReadonlyArray<readonly [number, number]> = [
  [0.0, 0.0],
  [0.15, 0.21],
  [0.28, 0.26],
  [0.54, 0.61],
  [0.67, 0.67],
  [0.85, 0.91],
  [1.0, 1.0],
];

/**
 * Simulated loading progression with natural bursts and brief pauses.
 */
export function evaluateLoadCurve(normalizedTime: number): number {
  if (normalizedTime <= 0) return 0;
  if (normalizedTime >= 1) return 1;
  for (let idx = 0; idx < PROGRESS_STOPS.length - 1; idx += 1) {
    const [tA, vA] = PROGRESS_STOPS[idx];
    const [tB, vB] = PROGRESS_STOPS[idx + 1];
    if (normalizedTime <= tB) {
      const local = (normalizedTime - tA) / (tB - tA);
      return mix(vA, vB, smoothHermite(local));
    }
  }
  return 1;
}

/**
 * Maps normalized progress (0..1) into continuous pipeline stage (0..4):
 * 0 curtain -> 1 polar bloom -> 2 sphere flame -> 3 comet -> 4 star head.
 */
export function computeStageIndex(progress: number): number {
  const scaled = clampUnit(progress) * 4;
  const band = Math.min(3, Math.floor(scaled));
  const local = clampUnit((scaled - band - 0.3) / 0.7);
  return band + smoothHermite(local);
}

/**
 * Returns the active label index for a continuous stage position.
 */
export function computePassLabelIndex(stage: number, labelCount: number): number {
  if (labelCount < 1) return -1;
  const clamped = Math.min(4, Math.max(0, stage));
  return Math.min(labelCount - 1, Math.round((clamped / 4) * (labelCount - 1)));
}

/**
 * Responsive framing so narrow portrait screens keep the comet and portal inside view.
 */
export function computeViewportScale(aspectRatio: number): {
  zoom: number;
  width: number;
  height: number;
} {
  const safeAspect = Math.max(aspectRatio, 0.1);
  const zoom = Math.max(1, 0.92 / safeAspect);
  return { zoom, width: safeAspect * zoom, height: zoom };
}

/**
 * Computes the comet head coordinates, tail direction angle, and visible tail budget.
 */
export function computeCometAnchor(aspectRatio: number): {
  headX: number;
  headY: number;
  tailAngle: number;
  tailSpan: number;
} {
  const view = computeViewportScale(aspectRatio);
  const headX = -Math.min(view.width * 0.3, 0.52);
  const headY = -view.height * 0.2;
  const tailAngle = mix(1.05, 0.5, clampUnit((aspectRatio - 0.5) / 1.0));
  const tailSpan = Math.min(
    (view.width / 2 - headX) / Math.cos(tailAngle),
    (view.height / 2 - headY) / Math.sin(tailAngle)
  );
  return { headX, headY, tailAngle, tailSpan };
}

export interface CoordinateRigState {
  zoom: number;
  apexX: number;
  apexY: number;
  direction: number;
  sweep: number;
  innerRadius: number;
  radialRate: number;
  depthStretch: number;
  sampleWidth: number;
  waveAmount: number;
  pinchAmount: number;
  sideFeather: number;
  ringClosed: number;
  headStar: number;
  streakLines: number;
}

/**
 * Single continuous fan/polar deformation rig that morphs the hanging curtain
 * through polar ring, gathered sphere flame, and tilted comet without cross-fades.
 */
export function computeCoordinateRig(
  stage: number,
  aspectRatio: number
): CoordinateRigState {
  const view = computeViewportScale(aspectRatio);
  const toPolar = smoothHermite(clampUnit(stage));
  const toSphere = smoothHermite(clampUnit(stage - 1));
  const toComet = smoothHermite(clampUnit(stage - 2));
  const toStar = smoothHermite(clampUnit(stage - 3));

  let sweep = Math.max(0.02, toPolar * FULL_TURN);
  const innerRadius = ((1 - toPolar) * view.width) / sweep;
  let apexX = 0;
  let apexY = (view.height / 2) * (1 - toPolar) + innerRadius;
  let direction = -Math.PI / 2;
  let radialRate = mix(1 / view.height, 2.6, toPolar);

  direction += toSphere * Math.PI;
  sweep = mix(sweep, 0.85, toSphere);
  apexY = mix(apexY, -0.3, toSphere);
  radialRate = mix(radialRate, 1.45, toSphere);

  const anchor = computeCometAnchor(aspectRatio);
  direction = mix(direction, anchor.tailAngle, toComet);
  sweep = mix(sweep, 0.55, toComet);
  apexX = mix(apexX, anchor.headX, toComet);
  apexY = mix(apexY, anchor.headY, toComet);
  radialRate = mix(
    radialRate,
    Math.max(0.75, 0.8 / (anchor.tailSpan * 0.92)),
    toComet
  );

  const ringClosed = smoothHermite(clampUnit((sweep / FULL_TURN - 0.9) / 0.1));

  return {
    zoom: view.zoom,
    apexX,
    apexY,
    direction,
    sweep,
    innerRadius,
    radialRate,
    depthStretch: mix(1, 0.32, toComet),
    sampleWidth: mix(mix(1, 0.55, toSphere), 0.3, toComet),
    waveAmount: toComet,
    pinchAmount: toSphere * (1 - toComet),
    sideFeather: clampUnit(toPolar * 4) * (1 - ringClosed),
    ringClosed,
    headStar: toStar,
    streakLines: toStar,
  };
}

export interface PortalFlightState {
  centerX: number;
  centerY: number;
  radius: number;
  rotation: number;
  portalMix: number;
  cometAlpha: number;
  tailPull: number;
  streakAlpha: number;
  flashPulse: number;
}

/**
 * Curved ignition trajectory: the head star arcs to center, rotates into the
 * iridescent star portal, and retracts the comet tail behind it.
 */
export function computePortalFlight(
  igniteProgress: number,
  aspectRatio: number
): PortalFlightState {
  const anchor = computeCometAnchor(aspectRatio);
  const t = clampUnit(igniteProgress);
  const e = cubicEaseInOut(t);
  const ctrlX = anchor.headX * 0.15 + 0.22;
  const ctrlY = anchor.headY - 0.1;
  const inv = 1 - e;

  return {
    centerX: inv * inv * anchor.headX + 2 * inv * e * ctrlX,
    centerY: inv * inv * anchor.headY + 2 * inv * e * ctrlY + e * e * PORTAL_REST_Y,
    radius: mix(
      COMET_STAR_RADIUS,
      PORTAL_REST_RADIUS,
      smoothHermite(clampUnit((t - 0.08) / 0.8))
    ),
    rotation: mix(0, PORTAL_REST_ANGLE + FULL_TURN, e),
    portalMix: smoothHermite(clampUnit((t - 0.3) / 0.55)),
    cometAlpha: 1 - smoothHermite(clampUnit((t - 0.05) / 0.5)),
    tailPull: smoothHermite(clampUnit(t / 0.5)),
    streakAlpha: 1 - smoothHermite(clampUnit((t - 0.4) / 0.4)),
    flashPulse: Math.exp(-Math.pow((t - 0.32) / 0.08, 2)),
  };
}

/**
 * Parses #rgb or #rrggbb hex strings into normalized [r, g, b] floats in 0..1.
 */
export function parseHexColor(input: string): [number, number, number] | null {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(input).trim());
  if (!match) return null;
  const hex =
    match[1].length === 3
      ? match[1]
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : match[1];
  return [
    parseInt(hex.slice(0, 2), 16) / 255,
    parseInt(hex.slice(2, 4), 16) / 255,
    parseInt(hex.slice(4, 6), 16) / 255,
  ];
}
