import React, { useEffect, useRef, type CSSProperties } from 'react';
import * as THREE from 'three';
import './InteractiveAcidSquares.css';

export type AcidTileShape = 'square' | 'round';
export type AcidTileDetail = 'low' | 'medium' | 'high';
export type AcidLightingRig = 'split' | 'backlit' | 'overhead';
export type AcidHoverMode = 'press' | 'lift' | 'none';
export type AcidPulseMode = 'center' | 'random';

export interface InteractiveAcidSquaresProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  /** Base tile surface color. */
  color?: string;
  /** Primary moving light hue. */
  accentColor?: string;
  /** Secondary moving light hue. */
  secondaryColor?: string;
  /** Scale multiplier for individual tile spacing. */
  tileSize?: number;
  /** Fractional gap between adjacent tiles (0–0.6). */
  gap?: number;
  /** Corner rounding factor per tile (0–1). */
  roundness?: number;
  /** Bevel edge softness controlling specular wrap (0–1). */
  softness?: number;
  /** Subtle pillow/dome curvature inside each tile (0–1.5). */
  bulge?: number;
  /** In-plane tile grid rotation in degrees. */
  rotation?: number;
  /** Specular glossiness strength (0–1). */
  gloss?: number;
  /** Ambient wave amplitude multiplier. */
  waves?: number;
  /** Ambient wave spatial scale. */
  waveScale?: number;
  /** Global wave and light orbit speed. */
  speed?: number;
  /** Ripple propagation contour geometry. */
  shape?: AcidTileShape;
  /** Periodic ripple ring intensity. */
  pulse?: number;
  /** Ripple propagation speed. */
  pulseSpeed?: number;
  /** Interval multiplier between automatic ripples. */
  pulseSpacing?: number;
  /** Radial thickness of each ripple crest. */
  pulseWidth?: number;
  /** Spawn origin for automatic ripples. */
  pulseOrigin?: AcidPulseMode;
  /** Final exposure brightness multiplier. */
  brightness?: number;
  /** Dual-light spatial rig preset. */
  lighting?: AcidLightingRig;
  /** Camera pitch tilt (0 top-down → 1 dramatic horizon). */
  tilt?: number;
  /** Camera zoom factor. */
  zoom?: number;
  /** Distance fog falloff depth. */
  depth?: number;
  /** Film grain intensity (0–0.5). */
  grain?: number;
  /** Perimeter alpha feathering (0–1). */
  fade?: number;
  /** Global surface opacity (0–1). */
  opacity?: number;
  /** Play radial tile reveal animation on mount. */
  intro?: boolean;
  /** Enable pointer hover depression/lift, parallax, and click ripples. */
  mouseInteraction?: boolean;
  /** Pointer displacement direction. */
  hoverEffect?: AcidHoverMode;
  /** Pointer displacement strength multiplier. */
  mouseStrength?: number;
  /** Pointer influence radius. */
  mouseRadius?: number;
  /** Spawn a shockwave ripple on primary click. */
  pulseOnClick?: boolean;
  /** Mesh tessellation density. */
  detail?: AcidTileDetail;
  /** Bright daylight material shading mode. */
  lightMode?: boolean;
  /** Pause time progression. */
  paused?: boolean;
  /** Maximum device pixel ratio cap. */
  dpr?: number;
  compact?: boolean;
  className?: string;
  style?: CSSProperties;
}

const MAX_SHOCKWAVES = 8;

const GRID_SEGMENTS: Record<AcidTileDetail, number> = {
  low: 140,
  medium: 200,
  high: 260,
};

type LightRigPoint = [number, number, number, number, number];

const LIGHT_RIGS: Record<AcidLightingRig, [LightRigPoint, LightRigPoint]> = {
  split: [
    [7.0, 4.2, -4.0, 4.0, 4.0],
    [-8.0, 3.6, 3.0, 4.0, 4.0],
  ],
  backlit: [
    [6.0, 1.6, -15.0, 5.0, 3.0],
    [-7.0, 1.4, -13.0, 5.0, 3.0],
  ],
  overhead: [
    [3.0, 7.5, -4.0, 3.0, 3.0],
    [-3.0, 7.0, -1.0, 3.0, 3.0],
  ],
};

const HOVER_DIR: Record<AcidHoverMode, number> = {
  press: 1,
  lift: -1,
  none: 0,
};

const FOCUS_ORIGIN = new THREE.Vector3(0, 0, -3);
const INTRO_DURATION = 3.0;
const REVEAL_DURATION = 2.6;
const REVEAL_MAX_RADIUS = 19.0;

const clampVal = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

const easeOut3 = (t: number) => {
  const c = clampVal(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
};

const quinticStep = (t: number) => {
  const c = clampVal(t, 0, 1);
  return c * c * c * (c * (c * 6 - 15) + 10);
};

const HEIGHT_FIELD_GLSL = /* glsl */ `
  uniform vec4 uWaves[${MAX_SHOCKWAVES}];
  uniform vec4 uPulseCfg;
  uniform float uSquareMetric;
  uniform float uTimeNow;
  uniform vec4 uAmbientCfg;
  uniform vec4 uPointerCfg;
  uniform vec4 uIntroWave;

  float metricDist(vec2 offset, out vec2 dirOut) {
    vec2 ap = abs(offset);
    vec2 sgn = vec2(offset.x < 0.0 ? -1.0 : 1.0, offset.y < 0.0 ? -1.0 : 1.0);

    float euc = length(offset);
    vec2 eucGrad = offset / max(euc, 1e-4);

    float peak = max(max(ap.x, ap.y), 1e-4);
    vec2 normP = ap / peak;
    vec2 p3 = normP * normP * normP;
    float p4sum = dot(p3, normP);
    float p4root = sqrt(sqrt(p4sum));
    float sq = peak * p4root;
    vec2 sqGrad = sgn * p3 / max(p4root * p4root * p4root, 1e-4);

    float blended = mix(euc, sq, uSquareMetric);
    vec2 gradBlend = mix(eucGrad, sqGrad, uSquareMetric);
    float smoothed = sqrt(blended * blended + 0.36);
    dirOut = gradBlend * blended / smoothed;
    return smoothed - 0.6;
  }

  vec3 sampleSurface(vec2 xz) {
    float ph = uAmbientCfg.w;
    float freq = uAmbientCfg.y;

    vec2 w1 = vec2(0.19, 0.11) * freq;
    vec2 w2 = vec2(-0.09, 0.23) * freq;
    vec2 w3 = vec2(0.29, -0.17) * freq;

    float t1 = dot(xz, w1) + ph * 0.55;
    float t2 = dot(xz, w2) - ph * 0.42 + 1.3;
    float t3 = dot(xz, w3) + ph * 0.74 + 2.1;

    float h = (0.55 * sin(t1) + 0.4 * sin(t2) + 0.22 * sin(t3)) * uAmbientCfg.x;
    vec2 slope = (0.55 * cos(t1) * w1 + 0.4 * cos(t2) * w2 + 0.22 * cos(t3) * w3) * uAmbientCfg.x;

    vec2 gDir;
    for (int i = 0; i < ${MAX_SHOCKWAVES}; i++) {
      vec4 ring = uWaves[i];
      if (ring.w <= 0.0) continue;
      float elapsed = uTimeNow - ring.z;
      if (elapsed <= 0.0) continue;

      float dist = metricDist(xz - ring.xy, gDir);
      float rad = elapsed * uPulseCfg.y;
      float delta = (dist - rad) / max(uPulseCfg.z, 1e-3);
      float env = clamp(1.0 - rad / max(uPulseCfg.w, 1e-3), 0.0, 1.0);
      float amp = ring.w * uPulseCfg.x * env * env * smoothstep(0.0, 1.5, rad);
      float crest = exp(-delta * delta);
      h += crest * amp;
      slope += -2.0 * delta * crest * amp / max(uPulseCfg.z, 1e-3) * gDir;
    }

    if (uIntroWave.w > 0.0) {
      float iDist = metricDist(xz - uIntroWave.xy, gDir);
      float ix = (iDist - uIntroWave.z) / 2.2;
      float iCrest = exp(-ix * ix) * uIntroWave.w;
      h += iCrest;
      slope += -2.0 * ix * iCrest / 2.2 * gDir;
    }

    vec2 pd = xz - uPointerCfg.xy;
    float pr = max(uPointerCfg.z, 1e-3);
    float press = exp(-dot(pd, pd) / (pr * pr)) * uPointerCfg.w;
    h -= press;
    slope += 2.0 * pd / (pr * pr) * press;

    return vec3(h, slope);
  }
`;

const TILE_VERTEX_SHADER = /* glsl */ `
  precision highp float;
  ${HEIGHT_FIELD_GLSL}

  varying vec2 vGround;
  varying vec3 vWorldPos;

  void main() {
    vec4 baseWorld = modelMatrix * vec4(position, 1.0);
    vec2 xz = baseWorld.xz;
    vec3 surf = sampleSurface(xz);
    vec3 displaced = vec3(xz.x, surf.x, xz.y);
    vGround = xz;
    vWorldPos = displaced;
    gl_Position = projectionMatrix * viewMatrix * vec4(displaced, 1.0);
  }
`;

const TILE_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;
  ${HEIGHT_FIELD_GLSL}

  uniform vec3 uCamPos;
  uniform vec3 uBaseColor;
  uniform vec3 uHueA;
  uniform vec3 uHueB;
  uniform vec3 uLampA;
  uniform vec3 uLampB;
  uniform float uTileScale;
  uniform float uGridAngle;
  uniform float uGapSize;
  uniform float uCornerRound;
  uniform float uBevelSoft;
  uniform float uDomeBulge;
  uniform float uGlossAmt;
  uniform vec2 uFogRange;
  uniform float uExposure;
  uniform float uGrainAmt;
  uniform float uGrainPx;
  uniform float uDaylight;
  uniform float uAlphaScale;
  uniform vec4 uRevealCfg;
  uniform vec2 uViewport;
  uniform float uEdgeFade;
  uniform float uFrameSeed;

  varying vec2 vGround;
  varying vec3 vWorldPos;

  float quintic(float x) {
    float c = clamp(x, 0.0, 1.0);
    return c * c * c * (c * (c * 6.0 - 15.0) + 10.0);
  }

  float noiseHash(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }

  void main() {
    vec3 surf = sampleSurface(vGround);
    vec3 upN = normalize(vec3(-surf.y, 1.0, -surf.z));
    vec3 tanX = normalize(vec3(1.0, surf.y, 0.0));
    vec3 tanZ = normalize(cross(tanX, upN));
    tanX = normalize(cross(upN, tanZ));

    float ca = cos(uGridAngle);
    float sa = sin(uGridAngle);
    mat2 rotMat = mat2(ca, -sa, sa, ca);
    mat2 invRot = mat2(ca, sa, -sa, ca);

    vec2 gridCoord = rotMat * vGround / max(uTileScale, 1e-3);
    vec2 cellId = floor(gridCoord);
    vec2 local = gridCoord - cellId - 0.5;
    float pxFoot = max(length(fwidth(gridCoord)), 1e-5);

    float appear = 1.0;
    if (uRevealCfg.w < 1.0) {
      vec2 tileCenter = invRot * (cellId + 0.5) * uTileScale;
      vec2 dummyG;
      float rDist = metricDist(tileCenter - uRevealCfg.xy, dummyG);
      float jitter = noiseHash(vec3(cellId, 7.0)) * 1.1;
      appear = max(quintic((uRevealCfg.z - rDist - jitter) / 1.6), uRevealCfg.w);
    }

    float halfExt = (0.5 - uGapSize * 0.5) * mix(0.62, 1.0, appear);
    float rad = min(uCornerRound * halfExt, halfExt);
    vec2 q = abs(local) - (halfExt - rad);
    float sdf = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - rad;

    vec2 sgnLocal = vec2(local.x < 0.0 ? -1.0 : 1.0, local.y < 0.0 ? -1.0 : 1.0);
    vec2 outDir = (q.x > 0.0 || q.y > 0.0)
      ? normalize(max(q, 0.0) * sgnLocal + vec2(1e-6))
      : (q.x > q.y ? vec2(sgnLocal.x, 0.0) : vec2(0.0, sgnLocal.y));

    float bevelW = max(mix(0.04, 0.42, uBevelSoft) * halfExt, pxFoot * 1.5);
    float edgeT = clamp((sdf + bevelW) / bevelW, 0.0, 1.0);
    float domeTheta = uDomeBulge * 0.5 * length(local) / max(halfExt, 1e-3);
    float tiltAngle = edgeT * edgeT * mix(0.7, 1.35, uBevelSoft) + domeTheta;

    vec2 outWorld = invRot * outDir;
    vec2 domeWorld = invRot * (local / max(length(local), 1e-4));
    vec3 bendAxis = normalize(tanX * mix(domeWorld.x, outWorld.x, edgeT) + tanZ * mix(domeWorld.y, outWorld.y, edgeT));
    float farBlur = smoothstep(0.08, 0.3, pxFoot);
    tiltAngle *= (1.0 - farBlur);
    vec3 nrm = normalize(upN * cos(tiltAngle) + bendAxis * sin(tiltAngle));

    float coverage = 1.0 - smoothstep(-pxFoot * 0.75, pxFoot * 0.75, sdf);
    float fillRatio = (2.0 * halfExt) * (2.0 * halfExt) - (4.0 - 3.14159265) * rad * rad;
    coverage = mix(coverage, fillRatio, farBlur) * appear;

    vec3 eyeVec = uCamPos - vWorldPos;
    float eyeDist = length(eyeVec);
    vec3 viewDir = eyeVec / max(eyeDist, 1e-4);

    vec3 lA = uLampA - vWorldPos;
    vec3 lB = uLampB - vWorldPos;
    float dA = length(lA);
    float dB = length(lB);
    lA /= max(dA, 1e-4);
    lB /= max(dB, 1e-4);
    float attA = 1.0 / (1.0 + dA * dA * 0.02);
    float attB = 1.0 / (1.0 + dB * dB * 0.02);

    float ndv = clamp(dot(nrm, viewDir), 0.0, 1.0);
    float fresnel = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
    vec3 hA = normalize(lA + viewDir);
    vec3 hB = normalize(lB + viewDir);

    float power = mix(10.0, 90.0, uGlossAmt);
    float normK = (power + 8.0) / 60.0;
    float specA = pow(max(dot(nrm, hA), 0.0), power) * normK;
    float specB = pow(max(dot(nrm, hB), 0.0), power) * normK;
    float broadA = pow(max(dot(nrm, hA), 0.0), 8.0);
    float broadB = pow(max(dot(nrm, hB), 0.0), 8.0);
    float diffA = max(dot(nrm, lA), 0.0);
    float diffB = max(dot(nrm, lB), 0.0);

    vec3 refl = reflect(-viewDir, nrm);
    float rim = exp((dot(refl, normalize(vec3(0.15, 0.55, -1.0))) - 1.0) * 6.0);
    float ao = mix(1.0, 0.35, edgeT * edgeT);
    float edgeMask = edgeT * edgeT;

    vec3 col;
    float alpha = coverage;
    float baseLuma = dot(uBaseColor, vec3(0.299, 0.587, 0.114));

    if (uDaylight > 0.5) {
      vec3 body = mix(vec3(baseLuma), uBaseColor, 0.5) * 0.96;
      vec3 sunDir = normalize(vec3(-0.35, 0.85, 0.45));
      float diffuse = clamp(dot(nrm, sunDir) * 0.6 + 0.5, 0.0, 1.0);
      float wA = clamp(diffA * attA * 9.0, 0.0, 1.0);
      float wB = clamp(diffB * attB * 9.0, 0.0, 1.0);
      vec3 tint = (uHueA * wA + uHueB * wB) / max(wA + wB, 1e-3);
      vec3 lit = body * mix(vec3(1.0), tint, clamp(wA + wB, 0.0, 1.0) * 0.42) * mix(0.7, 1.05, diffuse);
      lit += vec3(1.0) * (specA * attA + specB * attB) * 2.4 * uGlossAmt;
      lit *= mix(1.0, 0.8, edgeMask * (1.0 - farBlur));
      col = lit;
    } else {
      vec3 body = mix(vec3(baseLuma), uBaseColor, 0.35) + vec3(0.02);
      vec3 lit = body * 0.25;
      lit += body * (uHueA * diffA * attA + uHueB * diffB * attB) * 14.0;
      lit += uHueA * (specA * (0.55 + 1.6 * edgeMask) + broadA * 0.3) * attA * 9.0 * uGlossAmt;
      lit += uHueB * (specB * (0.55 + 1.6 * edgeMask) + broadB * 0.3) * attB * 9.0 * uGlossAmt;
      lit += mix(uHueB, vec3(1.0), 0.4) * rim * fresnel * 0.35 * uGlossAmt;
      lit *= ao;
      col = lit * coverage;
    }

    float fogFade = 1.0 - quintic((eyeDist - uFogRange.x) / max(uFogRange.y - uFogRange.x, 1e-3));
    alpha *= fogFade * uAlphaScale;
    col *= uExposure;
    if (uDaylight < 0.5) {
      col = 1.0 - exp(-col * 1.1);
    }

    vec2 gCell = floor(gl_FragCoord.xy / max(uGrainPx, 1.0));
    float grain = noiseHash(vec3(gCell, uFrameSeed)) + noiseHash(vec3(gCell + 17.0, uFrameSeed + 3.0)) - 1.0;
    float outLuma = dot(col, vec3(0.299, 0.587, 0.114));
    col += grain * uGrainAmt * (uDaylight > 0.5 ? 0.6 : 0.25 + 0.75 * sqrt(clamp(outLuma, 0.0, 1.0)));
    col = clamp(col, 0.0, 1.0);

    vec2 screenUv = gl_FragCoord.xy / max(uViewport, vec2(1.0));
    if (uEdgeFade > 0.0) {
      float fSpan = max(uEdgeFade * 0.5, 1e-4);
      alpha *= quintic(screenUv.x / fSpan) * quintic((1.0 - screenUv.x) / fSpan)
             * quintic(screenUv.y / fSpan) * quintic((1.0 - screenUv.y) / fSpan);
    }

    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

export const InteractiveAcidSquares: React.FC<InteractiveAcidSquaresProps> = ({
  frameClock = globalThis,
  color = '#0b0b0c',
  accentColor = '#ff4fb8',
  secondaryColor = '#3b6bff',
  tileSize = 1,
  gap = 0.12,
  roundness = 0.25,
  softness = 0.5,
  bulge = 0.3,
  rotation = 35,
  gloss = 0.6,
  waves = 1,
  waveScale = 1,
  speed = 0.6,
  shape = 'square',
  pulse = 1,
  pulseSpeed = 0.45,
  pulseSpacing = 1,
  pulseWidth = 1,
  pulseOrigin = 'center',
  brightness = 1,
  lighting = 'split',
  tilt = 0.7,
  zoom = 1,
  depth = 10,
  grain = 0.12,
  fade = 0,
  opacity = 1,
  intro = true,
  mouseInteraction = true,
  hoverEffect = 'press',
  mouseStrength = 1,
  mouseRadius = 0.35,
  pulseOnClick = true,
  detail = 'medium',
  lightMode = false,
  paused = false,
  dpr,
  compact = false,
  className = '',
  style,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const cfgRef = useRef({
    color,
    accentColor,
    secondaryColor,
    tileSize,
    gap,
    roundness,
    softness,
    bulge,
    rotation,
    gloss,
    waves,
    waveScale,
    speed,
    shape,
    pulse,
    pulseSpeed,
    pulseSpacing,
    pulseWidth,
    pulseOrigin,
    brightness,
    lighting,
    tilt,
    zoom,
    depth,
    grain,
    fade,
    opacity,
    intro,
    mouseInteraction,
    hoverEffect,
    mouseStrength,
    mouseRadius,
    pulseOnClick,
    detail: compact ? ('low' as AcidTileDetail) : detail,
    lightMode,
    paused,
    dpr,
  });

  cfgRef.current = {
    color,
    accentColor,
    secondaryColor,
    tileSize,
    gap,
    roundness,
    softness,
    bulge,
    rotation,
    gloss,
    waves,
    waveScale,
    speed,
    shape,
    pulse,
    pulseSpeed,
    pulseSpacing,
    pulseWidth,
    pulseOrigin,
    brightness,
    lighting,
    tilt,
    zoom,
    depth,
    grain,
    fade,
    opacity,
    intro,
    mouseInteraction,
    hoverEffect,
    mouseStrength,
    mouseRadius,
    pulseOnClick,
    detail: compact ? ('low' as AcidTileDetail) : detail,
    lightMode,
    paused,
    dpr,
  };

  useEffect(() => {
    const container = containerRef.current;
    const stage = stageRef.current;
    if (!container || !stage || typeof window === 'undefined') return undefined;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    renderer.setClearColor(0x000000, 0);
    const canvasEl = renderer.domElement;
    stage.appendChild(canvasEl);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45.8, 1, 0.1, 400);

    const buildGeometry = (density: AcidTileDetail) => {
      const segs = GRID_SEGMENTS[density] || GRID_SEGMENTS.medium;
      const geo = new THREE.PlaneGeometry(84, 94, segs, segs);
      geo.rotateX(-Math.PI / 2);
      geo.translate(FOCUS_ORIGIN.x, 0, -29 + FOCUS_ORIGIN.z);
      return geo;
    };

    let currentDetail: AcidTileDetail = cfgRef.current.detail;
    let geometry = buildGeometry(currentDetail);

    const waveUniforms = Array.from(
      { length: MAX_SHOCKWAVES },
      () => new THREE.Vector4(0, 0, 0, 0)
    );

    const material = new THREE.ShaderMaterial({
      vertexShader: TILE_VERTEX_SHADER,
      fragmentShader: TILE_FRAGMENT_SHADER,
      transparent: true,
      depthTest: true,
      depthWrite: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      extensions: { derivatives: true } as unknown as THREE.ShaderMaterialParameters['extensions'],
      uniforms: {
        uWaves: { value: waveUniforms },
        uPulseCfg: { value: new THREE.Vector4(0.55, 2.55, 1.6, 46) },
        uSquareMetric: { value: 1 },
        uTimeNow: { value: 0 },
        uAmbientCfg: { value: new THREE.Vector4(1.3, 1.9, 0, 0) },
        uPointerCfg: { value: new THREE.Vector4(0, 0, 3, 0) },
        uIntroWave: { value: new THREE.Vector4(0, -3, 0, 0) },
        uCamPos: { value: new THREE.Vector3(0, 6, 6) },
        uBaseColor: { value: new THREE.Color('#0b0b0c') },
        uHueA: { value: new THREE.Color('#ff4fb8') },
        uHueB: { value: new THREE.Color('#3b6bff') },
        uLampA: { value: new THREE.Vector3(7, 4.2, -4) },
        uLampB: { value: new THREE.Vector3(-8, 3.6, 3) },
        uTileScale: { value: 1.2 },
        uGridAngle: { value: (35 * Math.PI) / 180 },
        uGapSize: { value: 0.12 },
        uCornerRound: { value: 0.25 },
        uBevelSoft: { value: 0.5 },
        uDomeBulge: { value: 0.3 },
        uGlossAmt: { value: 0.6 },
        uFogRange: { value: new THREE.Vector2(16, 32) },
        uExposure: { value: 1 },
        uGrainAmt: { value: 0.12 },
        uGrainPx: { value: 1 },
        uDaylight: { value: 0 },
        uAlphaScale: { value: 1 },
        uRevealCfg: { value: new THREE.Vector4(0, -3, 0, 1) },
        uViewport: { value: new THREE.Vector2(800, 600) },
        uEdgeFade: { value: 0 },
        uFrameSeed: { value: 0 },
      },
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const reducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const raycaster = new THREE.Raycaster();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const ndc = new THREE.Vector2();
    const hitPoint = new THREE.Vector3();

    const state = {
      width: 640,
      height: 480,
      clock: 0,
      swell: 0,
      orbit: 0,
      frame: 0,
      introAge: cfgRef.current.intro && !reducedMotion ? 0 : INTRO_DURATION,
      nextPulseAt: 1.1,
      seed: 1,
      ripples: [] as { x: number; z: number; start: number; strength: number }[],
      pointer: { x: 0, y: 0, inside: false },
      hover: { x: 0, z: 0, vx: 0, vz: 0, amount: 0, active: false },
      look: { x: 0, y: 0, vx: 0, vy: 0 },
      colorKey: '',
    };

    const nextRand = () => {
      state.seed = (state.seed * 16807) % 2147483647;
      return (state.seed - 1) / 2147483646;
    };

    const projectToGround = (px: number, py: number) => {
      ndc.set(
        (px / Math.max(state.width, 1)) * 2 - 1,
        1 - (py / Math.max(state.height, 1)) * 2
      );
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.ray.intersectPlane(groundPlane, hitPoint);
      return hit ? { x: hit.x, z: hit.z } : null;
    };

    const addRipple = (x: number, z: number, strength: number) => {
      state.ripples.push({ x, z, start: state.clock, strength });
      while (state.ripples.length > MAX_SHOCKWAVES) state.ripples.shift();
    };

    const syncSize = () => {
      if (!renderer) return;
      const c = cfgRef.current;
      state.width = Math.max(1, container.clientWidth || 640);
      state.height = Math.max(1, container.clientHeight || 480);
      const baseDpr = Math.min(c.dpr || window.devicePixelRatio || 1, 2);
      const longest = Math.max(state.width, state.height) * baseDpr;
      const ratio = longest > 2400 ? (baseDpr * 2400) / longest : baseDpr;
      renderer.setPixelRatio(ratio);
      renderer.setSize(state.width, state.height, false);
      camera.aspect = state.width / state.height;
      camera.updateProjectionMatrix();
      material.uniforms.uViewport.value.set(
        Math.round(state.width * ratio),
        Math.round(state.height * ratio)
      );
      material.uniforms.uGrainPx.value = Math.max(1, ratio);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      state.pointer.x = x;
      state.pointer.y = y;
      state.pointer.inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
    };

    const onPointerDown = (e: PointerEvent) => {
      const c = cfgRef.current;
      if (!c.mouseInteraction || !c.pulseOnClick || e.button !== 0 || reducedMotion) return;
      if (
        e.target instanceof Element &&
        e.target.closest('a, button, input, textarea, select, label, [role="button"]')
      ) {
        return;
      }
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      const pt = projectToGround(x, y);
      if (pt) addRipple(pt.x, pt.z, 1.15);
    };

    const onPointerLeave = () => {
      state.pointer.inside = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown);
    document.documentElement.addEventListener('pointerleave', onPointerLeave);

    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    ro?.observe(container);

    let isVisible = true;
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([entry]) => {
            isVisible = entry.isIntersecting;
          })
        : null;
    io?.observe(container);

    let isDocVisible = !document.hidden;
    const onVisibility = () => {
      isDocVisible = !document.hidden;
      lastTime = performance.now();
    };
    document.addEventListener('visibilitychange', onVisibility);

    syncSize();

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = frameClock.requestAnimationFrame(tick);
      if (!isVisible || !isDocVisible || !renderer) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const c = cfgRef.current;

      if (c.detail !== currentDetail) {
        currentDetail = c.detail;
        geometry.dispose();
        geometry = buildGeometry(currentDetail);
        mesh.geometry = geometry;
      }

      const colorKey = `${c.color}|${c.accentColor}|${c.secondaryColor}`;
      if (colorKey !== state.colorKey) {
        state.colorKey = colorKey;
        material.uniforms.uBaseColor.value.set(c.color);
        material.uniforms.uHueA.value.set(c.accentColor);
        material.uniforms.uHueB.value.set(c.secondaryColor);
      }

      const zoomVal = clampVal(c.zoom, 0.3, 4);
      const tiltVal = clampVal(c.tilt, 0, 1);
      const dist = 8 / zoomVal;
      const yaw = state.look.x * 0.16;
      const pitch = 1.5 - tiltVal * 1.26 + state.look.y * 0.05;

      camera.position.set(
        FOCUS_ORIGIN.x + Math.sin(yaw) * Math.cos(pitch) * dist,
        FOCUS_ORIGIN.y + Math.sin(pitch) * dist,
        FOCUS_ORIGIN.z + Math.cos(yaw) * Math.cos(pitch) * dist
      );
      camera.lookAt(FOCUS_ORIGIN);
      camera.updateMatrixWorld();

      const activeMotion = !c.paused && !reducedMotion;
      if (activeMotion) {
        state.frame += 1;
        state.clock += dt;
        state.introAge += dt;
        state.swell += dt * Math.max(0, c.speed);
        state.orbit += dt * Math.max(0, c.speed) * 0.6;

        const travelSpeed = 3 * Math.max(c.pulseSpeed, 0.05) + 1.2;
        const interval = (10 * clampVal(c.pulseSpacing, 0.2, 6)) / travelSpeed;
        if (c.pulse > 0 && state.clock >= state.nextPulseAt) {
          if (c.pulseOrigin === 'random') {
            const pt = projectToGround(
              (0.15 + nextRand() * 0.7) * state.width,
              (0.25 + nextRand() * 0.6) * state.height
            );
            if (pt) addRipple(pt.x, pt.z, 1.0);
          } else {
            addRipple(FOCUS_ORIGIN.x, FOCUS_ORIGIN.z, 1.0);
          }
          state.nextPulseAt =
            state.clock + interval * (c.pulseOrigin === 'random' ? 0.6 : 1);
        }

        const life = 46 / travelSpeed + 1;
        state.ripples = state.ripples.filter((r) => state.clock - r.start < life);
      } else if (state.introAge < INTRO_DURATION) {
        state.introAge = INTRO_DURATION;
      }

      const pointerOn = c.mouseInteraction && state.pointer.inside && !reducedMotion;
      const hoverDir = HOVER_DIR[c.hoverEffect] ?? 1;
      const groundHit =
        pointerOn && hoverDir !== 0
          ? projectToGround(state.pointer.x, state.pointer.y)
          : null;

      if (groundHit) {
        if (!state.hover.active) {
          state.hover.x = groundHit.x;
          state.hover.z = groundHit.z;
          state.hover.vx = 0;
          state.hover.vz = 0;
          state.hover.active = true;
        }
        state.hover.vx += (90 * (groundHit.x - state.hover.x) - 19 * state.hover.vx) * dt;
        state.hover.vz += (90 * (groundHit.z - state.hover.z) - 19 * state.hover.vz) * dt;
        state.hover.x += state.hover.vx * dt;
        state.hover.z += state.hover.vz * dt;
      }

      const goalAmt = groundHit ? 1 : 0;
      state.hover.amount +=
        (goalAmt - state.hover.amount) *
        (1 - Math.exp(-dt / (goalAmt > state.hover.amount ? 0.35 : 0.6)));
      if (!groundHit && state.hover.amount < 0.001) state.hover.active = false;

      const lookAimX = pointerOn ? (state.pointer.x / state.width - 0.5) * 0.5 : 0;
      const lookAimY = pointerOn ? (0.5 - state.pointer.y / state.height) * 0.5 : 0;
      state.look.vx += (30 * (lookAimX - state.look.x) - 11 * state.look.vx) * dt;
      state.look.vy += (30 * (lookAimY - state.look.y) - 11 * state.look.vy) * dt;
      state.look.x += state.look.vx * dt;
      state.look.y += state.look.vy * dt;

      for (let i = 0; i < MAX_SHOCKWAVES; i++) {
        const r = state.ripples[i];
        if (r) {
          waveUniforms[i].set(r.x, r.z, r.start, r.strength);
        } else {
          waveUniforms[i].set(0, 0, 0, 0);
        }
      }

      const u = material.uniforms;
      const revealing = state.introAge < INTRO_DURATION;
      const revealRad = quinticStep(state.introAge / REVEAL_DURATION) * REVEAL_MAX_RADIUS;
      const settle = easeOut3(state.introAge / INTRO_DURATION);
      const introT = clampVal(state.introAge / INTRO_DURATION, 0, 1);
      const introSmooth = clampVal((introT - 0.55) / 0.45, 0, 1);
      const introFade = 1 - introSmooth * introSmooth * (3 - 2 * introSmooth);

      u.uPulseCfg.value.set(
        0.55 * Math.max(0, c.pulse),
        3 * Math.max(c.pulseSpeed, 0.05) + 1.2,
        1.6 * clampVal(c.pulseWidth, 0.1, 5),
        46
      );
      u.uSquareMetric.value = c.shape === 'round' ? 0 : 1;
      u.uTimeNow.value = state.clock;
      u.uAmbientCfg.value.set(
        1.3 * Math.max(0, c.waves) * (0.25 + 0.75 * settle),
        1.9 / clampVal(c.waveScale, 0.1, 5),
        0,
        state.swell
      );
      u.uPointerCfg.value.set(
        state.hover.x,
        state.hover.z,
        (3 * clampVal(c.mouseRadius, 0.02, 2)) / 0.35,
        0.7 * state.hover.amount * Math.max(0, c.mouseStrength) * hoverDir
      );
      u.uIntroWave.value.set(
        FOCUS_ORIGIN.x,
        FOCUS_ORIGIN.z,
        revealRad,
        revealing ? 0.9 * introFade : 0
      );
      u.uCamPos.value.copy(camera.position);

      const rig = LIGHT_RIGS[c.lighting] || LIGHT_RIGS.split;
      const reach = dist / 8;
      const lLevel = 0.35 + 0.65 * settle;
      u.uLampA.value.set(
        FOCUS_ORIGIN.x + (rig[0][0] + Math.sin(state.orbit * 0.7) * rig[0][3]) * reach,
        rig[0][1] * reach * lLevel + 0.6,
        FOCUS_ORIGIN.z + (rig[0][2] + Math.cos(state.orbit * 0.5) * rig[0][4]) * reach
      );
      u.uLampB.value.set(
        FOCUS_ORIGIN.x + (rig[1][0] + Math.cos(state.orbit * 0.6) * rig[1][3]) * reach,
        rig[1][1] * reach * lLevel + 0.6,
        FOCUS_ORIGIN.z + (rig[1][2] + Math.sin(state.orbit * 0.45) * rig[1][4]) * reach
      );

      u.uTileScale.value = 1.2 * clampVal(c.tileSize, 0.2, 5);
      u.uGridAngle.value = (c.rotation * Math.PI) / 180;
      u.uGapSize.value = clampVal(c.gap, 0, 0.6);
      u.uCornerRound.value = clampVal(c.roundness, 0, 1);
      u.uBevelSoft.value = clampVal(c.softness, 0, 1);
      u.uDomeBulge.value = clampVal(c.bulge, 0, 1.5);
      u.uGlossAmt.value = clampVal(c.gloss, 0, 1);

      const farFog = Math.min(clampVal(c.depth, 2, 40) * 3.2 * reach, 94 * 0.62);
      u.uFogRange.value.set(farFog * 0.5, farFog);
      u.uExposure.value = Math.max(0, c.brightness);
      u.uGrainAmt.value = Math.max(0, c.grain);
      u.uDaylight.value = c.lightMode ? 1 : 0;
      u.uAlphaScale.value = clampVal(c.opacity, 0, 1);
      u.uRevealCfg.value.set(
        FOCUS_ORIGIN.x,
        FOCUS_ORIGIN.z,
        revealRad,
        revealing ? 0 : 1
      );
      u.uEdgeFade.value = clampVal(c.fade, 0, 1);
      u.uFrameSeed.value = state.frame % 977;

      renderer.render(scene, camera);
    };

    rafId = frameClock.requestAnimationFrame(tick);

    return () => {
      frameClock.cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      geometry.dispose();
      material.dispose();
      renderer?.dispose();
      if (canvasEl.parentNode === stage) {
        stage.removeChild(canvasEl);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`modui-asq${className ? ` ${className}` : ''}`}
      style={style}
      aria-hidden="true"
    >
      <div ref={stageRef} className="modui-asq-stage" />
    </div>
  );
};

export default InteractiveAcidSquares;
