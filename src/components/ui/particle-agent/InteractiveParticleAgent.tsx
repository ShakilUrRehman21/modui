import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useSyncExternalStore,
} from 'react';
import {
  EYE_CONFIG,
  FIGURE_OFFSET_Y,
  generateBustCloud,
  generateEyeCloud,
} from './bustGeometry';
import './InteractiveParticleAgent.css';

export type ParticleAgentState =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'voice'
  | 'research'
  | 'review'
  | 'analyse'
  | 'reading'
  | 'speaking'
  | 'streaming'
  | 'error'
  | 'asleep';

export interface ParticleAgentStateMeta {
  id: ParticleAgentState;
  label: string;
  description: string;
}

export const PARTICLE_AGENT_STATES: readonly ParticleAgentStateMeta[] = [
  {
    id: 'idle',
    label: 'Idle',
    description: 'At rest. Tracks the cursor and parts particles around it.',
  },
  {
    id: 'listening',
    label: 'Listening',
    description: 'Leans slightly forward with a softly illuminated face.',
  },
  {
    id: 'thinking',
    label: 'Thinking',
    description: 'Looks upward as light bands orbit the head and waves climb the torso.',
  },
  {
    id: 'voice',
    label: 'Voice',
    description: 'Acoustic rings radiate from both sides of the head with voice loudness.',
  },
  {
    id: 'research',
    label: 'Research',
    description: 'A rotating latitude and longitude wireframe sweeps across the bust.',
  },
  {
    id: 'review',
    label: 'Review',
    description: 'A scanning beam sweeps downward, leaving faint text lines in its wake.',
  },
  {
    id: 'analyse',
    label: 'Analyse',
    description: 'Vertical signal columns rise and fall across the chest and face.',
  },
  {
    id: 'reading',
    label: 'Reading',
    description: 'Almond eyes open, blink, and track horizontally along a line.',
  },
  {
    id: 'speaking',
    label: 'Speaking',
    description: 'A delicate vocal waveform opens and modulates where the mouth sits.',
  },
  {
    id: 'streaming',
    label: 'Streaming',
    description: 'Grains stream outward from both sides of the head and dissolve.',
  },
  {
    id: 'error',
    label: 'Error',
    description: 'Horizontal bands glitch sideways and flash briefly.',
  },
  {
    id: 'asleep',
    label: 'Asleep',
    description: 'Head lowered, dimmed silhouette, slow breathing swell.',
  },
] as const;

export interface ParticleAgentHandle {
  /** Impulsively scatters particles off the surface before springs restore them. */
  pulse: () => void;
  /** Sends a luminous wave expanding outward from the center of the face. */
  ripple: (strength?: number) => void;
}

export interface InteractiveParticleAgentProps {
  /** Active behavioral state (smoothly cross-faded). */
  state?: ParticleAgentState;
  /** Normalized audio level (0..1) for the voice state. */
  level?: number;
  /** Tracks cursor position with head tilt & repulsion while idle. */
  followCursor?: boolean;
  /** Switches particle shading for bright/light surfaces. */
  lightMode?: boolean;
  /** Optional custom frame clock for bounded thumbnail playback. */
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  className?: string;
  style?: React.CSSProperties;
}

const PATTERN_UNIFORMS = {
  listening: 'uListenWeight',
  thinking: 'uThinkWeight',
  research: 'uGridWeight',
  review: 'uScanWeight',
  analyse: 'uBarsWeight',
  voice: 'uVoiceWeight',
  reading: 'uEyesWeight',
  speaking: 'uSpeakWeight',
  error: 'uGlitchWeight',
  asleep: 'uSleepWeight',
  streaming: 'uStreamWeight',
} as const;

type PatternKey = keyof typeof PATTERN_UNIFORMS;

interface PoseConfig {
  yaw: number;
  pitch: number;
  roll: number;
  trackCursor: number;
}

const STATE_POSES: Partial<Record<ParticleAgentState, PoseConfig>> = {
  listening: { yaw: 0, pitch: 0.16, roll: 0, trackCursor: 0.5 },
  thinking: { yaw: 0.34, pitch: -0.16, roll: 0, trackCursor: 0.15 },
  voice: { yaw: 0, pitch: 0.05, roll: 0.12, trackCursor: 0.2 },
  reading: { yaw: 0, pitch: 0.1, roll: 0, trackCursor: 0.45 },
  error: { yaw: 0, pitch: 0.04, roll: -0.1, trackCursor: 0.3 },
  asleep: { yaw: 0, pitch: 0.34, roll: 0.1, trackCursor: 0 },
  streaming: { yaw: 0.25, pitch: -0.04, roll: 0, trackCursor: 0.3 },
};

const NEUTRAL_POSE: PoseConfig = { yaw: 0, pitch: 0, roll: 0, trackCursor: 1 };
const VIEWPORT_UNITS = 2.25;

const VERTEX_SHADER = `
attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec3 aRandom;
attribute float aFeature; // 0: bust surface, 1: eye slit

uniform vec2 uOrigin;
uniform vec2 uExtent;
uniform float uPointBase;
uniform float uClock;
uniform float uDensityGain;
uniform float uLightMode;

uniform vec2 uBodyAngles;
uniform vec2 uHeadAngles;
uniform float uHeadRoll;
uniform vec3 uCursor;
uniform vec2 uWave;
uniform float uVoiceLevel;

uniform float uListenWeight;
uniform float uThinkWeight;
uniform float uGridWeight;
uniform float uScanWeight;
uniform float uBarsWeight;
uniform float uVoiceWeight;
uniform float uEyesWeight;
uniform float uSpeakWeight;
uniform float uGlitchWeight;
uniform float uSleepWeight;
uniform float uStreamWeight;

varying float vAlpha;
varying vec3 vTint;

const float CAM_DIST = 5.0;
const float CHIN_Y = ${FIGURE_OFFSET_Y.toFixed(3)};
const vec2 EYE_POS = vec2(${EYE_CONFIG.offsetX.toFixed(3)}, ${EYE_CONFIG.centerY.toFixed(3)});
const vec2 EYE_RAD = vec2(${EYE_CONFIG.radiusX.toFixed(3)}, ${EYE_CONFIG.radiusY.toFixed(3)});

float noise1(float seed) {
  return fract(sin(seed * 12.9898) * 43758.5453);
}

vec3 rotateYX(vec3 v, vec2 angles) {
  float cy = cos(angles.x);
  float sy = sin(angles.x);
  float cp = cos(angles.y);
  float sp = sin(angles.y);
  vec3 yawed = vec3(cy * v.x + sy * v.z, v.y, -sy * v.x + cy * v.z);
  return vec3(yawed.x, cp * yawed.y - sp * yawed.z, sp * yawed.y + cp * yawed.z);
}

void main() {
  vec3 norm0 = normalize(aNormal + 0.0001);
  float isSurface = 1.0 - step(0.5, aFeature);
  float isEye = step(0.5, aFeature);

  float headRelY = aPosition.y - CHIN_Y;
  float headMask = smoothstep(0.08, 0.26, headRelY);
  float frontFace = smoothstep(0.0, 0.6, norm0.z);
  float azimuth = atan(aPosition.x, aPosition.z);

  float energy = 0.0;
  float displace = 0.0;

  // Listening: subtle warmth across the face
  energy += uListenWeight * headMask * frontFace * 0.16;

  // Ripple wave spreading from center of face
  float waveDist = distance(aPosition, vec3(0.0, CHIN_Y + 0.5, 0.35));
  float waveRing = exp(-pow((waveDist - uWave.x * 1.7) * 8.0, 2.0)) * exp(-uWave.x * 2.2) * uWave.y;
  energy += waveRing * 0.8;
  displace += waveRing * 0.05;

  // Thinking: orbiting bands on head, ascending pulses across torso
  float bandId = floor(headRelY * 10.0);
  float bandRate = (noise1(bandId) - 0.5) * 5.0;
  float headStreak = pow(0.5 + 0.5 * sin(azimuth * 2.0 + uClock * bandRate + noise1(bandId + 7.0) * 6.283), 5.0);
  float torsoPulse = pow(0.5 + 0.5 * sin(aPosition.y * 7.0 - uClock * 4.5), 10.0);
  energy += uThinkWeight * mix(torsoPulse * 0.55, headStreak * 1.1, headMask);
  displace += uThinkWeight * headMask * headStreak * 0.035 * (0.5 + aRandom.z);

  // Research: rotating latitude/longitude wireframe
  float latLine = smoothstep(0.9, 1.0, abs(sin(headRelY * 22.0)));
  float lonLine = smoothstep(0.9, 1.0, abs(sin(azimuth * 4.0 + uClock * 0.5)));
  energy += uGridWeight * max(latLine, lonLine) * mix(0.35, 1.0, headMask) * 0.9;

  // Review: downward scan beam leaving delicate text-like rows behind it
  float rowIdx = floor(aPosition.y * 14.0);
  float inkRow = step(fract(aPosition.y * 14.0), 0.3) * step(0.12, noise1(rowIdx + 3.0));
  float belowChin = CHIN_Y - aPosition.y;
  float halfWidth = max(
    0.4 * smoothstep(0.1, -0.05, belowChin),
    clamp(0.16 + (belowChin - 0.1) * 1.9, 0.2, 1.0)
  );
  float colCoord = mix(aPosition.x / (halfWidth * 1.8), azimuth / 3.7, headMask) + 0.5;
  float textMask = inkRow * step(0.0, colCoord) * step(colCoord, 0.7 + 0.3 * noise1(rowIdx));
  float pageFace = mix(frontFace, smoothstep(-0.45, 0.0, norm0.z), headMask);
  float sweepPhase = min(fract(uClock * 0.28) / 0.6, 1.0);
  float beamY = 1.15 - sweepPhase * 2.4;
  float beam = exp(-pow((aPosition.y - beamY) * 14.0, 2.0));
  energy += uScanWeight * pageFace * (textMask * smoothstep(beamY, beamY + 0.05, aPosition.y) * mix(0.62, 0.34, headMask) + beam * 0.5);

  // Analyse: oscillating vertical signal bars
  float barCell = aPosition.x * 8.0 + 0.5;
  float barPeak = -1.0 + (0.45 + 0.55 * (0.5 + 0.5 * sin(uClock * 1.6 + noise1(floor(barCell)) * 6.283))) * 2.0;
  float inBar = step(0.18, fract(barCell));
  float barCap = exp(-pow((aPosition.y - barPeak) * 18.0, 2.0));
  energy += uBarsWeight * frontFace * inBar * (step(aPosition.y, barPeak) * 0.4 + barCap * 0.9);

  // Voice: concentric waves radiating from both ears
  float earDist = distance(vec3(abs(aPosition.x), aPosition.yz), vec3(0.34, CHIN_Y + 0.5, 0.0));
  float earWave = pow(0.5 + 0.5 * sin(earDist * 26.0 - uClock * 6.0), 4.0) * exp(-earDist * 0.9);
  float earCore = exp(-earDist * earDist * 40.0);
  energy += uVoiceWeight * (earWave * (1.1 + uVoiceLevel * 1.5) + earCore * (0.4 + uVoiceLevel * 0.9));
  displace += uVoiceWeight * earWave * uVoiceLevel * 0.08;

  // Reading: almond eyes that blink and scan left-to-right
  float blinkCycle = fract(uClock * 0.23);
  float blink = smoothstep(0.0, 0.03, blinkCycle) * (1.0 - smoothstep(0.03, 0.09, blinkCycle));
  float eyeOpen = uEyesWeight * (1.0 - 0.93 * blink);
  float stepStop = floor(fract(uClock * 0.42) * 5.0) / 4.0;
  float gazeShift = (stepStop - 0.5) * 0.05 * uEyesWeight;

  vec3 pos = aPosition;
  if (isEye > 0.5) {
    pos.y = EYE_POS.y + (pos.y - EYE_POS.y) * eyeOpen;
    pos.x += gazeShift;
  }

  float sideSign = sign(aPosition.x - gazeShift + 0.0001);
  vec2 deltaEye = vec2(abs(aPosition.x - gazeShift) - EYE_POS.x, aPosition.y - EYE_POS.y);
  vec2 eyeSq = EYE_RAD * EYE_RAD;
  float socketGlow = exp(-(deltaEye.x * deltaEye.x / (3.2 * eyeSq.x) + deltaEye.y * deltaEye.y / (10.0 * eyeSq.y)));
  float socketPull = eyeOpen * exp(-(deltaEye.x * deltaEye.x / (2.0 * eyeSq.x) + deltaEye.y * deltaEye.y / (4.4 * eyeSq.y))) * frontFace * headMask * isSurface;
  float clampX = clamp(deltaEye.x, -EYE_RAD.x * 0.8, EYE_RAD.x * 0.8);
  float outerSide = smoothstep(EYE_POS.x - 1.7 * EYE_RAD.x, EYE_POS.x - 0.9 * EYE_RAD.x, abs(aPosition.x - gazeShift));
  float browGlow = exp(-(aPosition.x * aPosition.x / (0.5 * EYE_POS.x * EYE_POS.x) + deltaEye.y * deltaEye.y / (14.0 * eyeSq.y)));
  pos.x += sideSign * (clampX - deltaEye.x) * socketPull * 0.55 * outerSide;
  pos.y -= deltaEye.y * socketPull * 0.55 * outerSide;
  energy += socketPull * 0.7 + eyeOpen * (socketGlow * 0.45 + browGlow * 0.22) * frontFace * headMask * isSurface;
  displace -= eyeOpen * socketGlow * outerSide * frontFace * headMask * 0.03;

  vec2 eyeNorm = vec2(abs(aPosition.x) - EYE_POS.x, aPosition.y - EYE_POS.y) / EYE_RAD;
  float eyeCore = exp(-(eyeNorm.x * eyeNorm.x * 1.1 + eyeNorm.y * eyeNorm.y * 2.6));

  // Speaking: subtle vocal waveform where the mouth sits
  float cadence = abs(sin(uClock * 7.0) * sin(uClock * 2.3 + 1.0)) * (0.6 + 0.4 * sin(uClock * 13.0));
  float mouthCoord = aPosition.x / 0.21;
  float lipEnv = max(0.0, 1.0 - abs(mouthCoord));
  float mouthAmp = (0.01 + 0.075 * cadence * abs(sin(aPosition.x * 46.0 + uClock * 9.0))) * lipEnv;
  float mouthDist = abs(aPosition.y - (CHIN_Y + 0.3));
  energy += uSpeakWeight * step(mouthDist, mouthAmp) * frontFace * isSurface * 1.3;

  // Error: horizontal glitch slices shifting sideways
  float sliceIdx = floor(aPosition.y * 16.0);
  float glitchTick = floor(uClock * 7.0);
  float sliceShift = (noise1(sliceIdx + glitchTick * 1.7) - 0.5) * step(0.72, noise1(sliceIdx * 3.1 + glitchTick));
  pos.x += uGlitchWeight * sliceShift * 0.22 * isSurface;
  energy += uGlitchWeight * abs(sliceShift) * 0.9;

  // Asleep: gentle breathing expansion
  pos *= 1.0 + uSleepWeight * 0.012 * sin(uClock * 1.2);

  // Streaming: grains drift away from both sides of the head
  float shedMask = uStreamWeight * step(aRandom.x, 0.32) * headMask * isSurface * smoothstep(0.1, 0.3, abs(aPosition.x));
  float shedLife = fract(uClock * 0.25 + aRandom.y);
  pos += shedMask * 0.9 * vec3(
    sign(aPosition.x) * shedLife * (0.5 + aRandom.z),
    shedLife * shedLife * 0.35 + (aRandom.z - 0.5) * shedLife * 0.3,
    (aRandom.x - 0.16) * shedLife
  );
  energy += shedMask * (1.0 - shedLife) * 0.6;
  float shedAlpha = 1.0 - shedMask * shedLife;

  // Subtle organic drift
  vec3 shimmer = vec3(
    sin(uClock * (0.5 + aRandom.x) + aRandom.y * 6.283),
    cos(uClock * (0.4 + aRandom.y) + aRandom.z * 6.283),
    sin(uClock * (0.45 + aRandom.z) + aRandom.x * 6.283)
  );
  vec3 worldPos = pos + (shimmer * 0.007 + norm0 * displace) * isSurface;

  // Articulated neck pivot + gentle torso sway
  float bendFactor = smoothstep(-0.05, 0.3, headRelY);
  vec3 neckPivot = vec3(0.0, CHIN_Y + 0.02, 0.0);
  worldPos = rotateYX(worldPos - neckPivot, uHeadAngles * bendFactor);
  vec3 norm = rotateYX(norm0, uHeadAngles * bendFactor);
  float cR = cos(uHeadRoll * bendFactor);
  float sR = sin(uHeadRoll * bendFactor);
  worldPos = vec3(cR * worldPos.x - sR * worldPos.y, sR * worldPos.x + cR * worldPos.y, worldPos.z) + neckPivot;
  norm = vec3(cR * norm.x - sR * norm.y, sR * norm.x + cR * norm.y, norm.z);

  worldPos = rotateYX(worldPos, uBodyAngles);
  norm = rotateYX(norm, uBodyAngles);

  float persp = CAM_DIST / (CAM_DIST - worldPos.z);
  vec2 projected = worldPos.xy * persp;

  // Cursor repulsion & localized highlight while idle
  vec2 toGrain = projected - uCursor.xy;
  float cursorGlow = exp(-dot(toGrain, toGrain) * 14.0) * uCursor.z;
  projected += normalize(toGrain + 0.0001) * cursorGlow * 0.09;

  gl_Position = vec4(uOrigin + projected * uExtent, 0.0, 1.0);

  // Glossy rim-lit silhouette with jaw bounce light
  vec3 viewDir = normalize(vec3(-worldPos.xy, CAM_DIST - worldPos.z));
  float ndv = dot(norm, viewDir);
  float rim = pow(1.0 - clamp(abs(ndv), 0.0, 1.0), 2.4);
  float keyLight = max(dot(norm, normalize(vec3(-0.5, 0.8, 0.55))), 0.0);
  float jawBounce = max(dot(norm, normalize(vec3(0.0, -0.85, 0.5))), 0.0);

  float lum = 0.07 + 0.45 * keyLight * keyLight + 1.1 * rim + 0.7 * pow(jawBounce, 3.0);
  float activePattern = max(max(uGridWeight, uScanWeight), max(uBarsWeight, max(uThinkWeight, max(uVoiceWeight, uEyesWeight))));
  lum *= 1.0 - 0.3 * activePattern;
  lum += energy + cursorGlow * 0.45;
  lum = mix(lum, 0.8 * eyeOpen * eyeCore, isEye);
  lum *= mix(1.0, 0.3 + 0.14 * sin(uClock * 1.2), uSleepWeight);
  lum *= shedAlpha;
  lum *= mix(0.1, 1.0, smoothstep(-0.2, 0.15, ndv));

  float hemFade = smoothstep(-1.0, -0.3, aPosition.y);
  hemFade = mix(hemFade, smoothstep(-0.92, -0.62, aPosition.y), uScanWeight);
  lum *= hemFade;
  lum *= 0.85 + 0.15 * sin(uClock * 1.3 + aRandom.x * 40.0);
  lum *= uDensityGain;

  // Color switches cleanly between crisp luminous white (dark mode) and deep slate ink (light mode)
  vec3 darkInk = vec3(1.0);
  vec3 lightInk = mix(vec3(0.06, 0.09, 0.16), vec3(0.15, 0.39, 0.92), clamp(energy * 0.9, 0.0, 0.85));
  vTint = mix(darkInk, lightInk, uLightMode);

  gl_PointSize = max(1.0, uPointBase * (0.8 + 0.7 * lum) * persp * (0.75 + 0.5 * aRandom.y));
  vAlpha = clamp(lum * mix(1.0, 0.92, uLightMode), 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision mediump float;
varying float vAlpha;
varying vec3 vTint;

void main() {
  float dist = length(gl_PointCoord - 0.5);
  float alpha = smoothstep(0.5, 0.25, dist) * vAlpha;
  gl_FragColor = vec4(vTint * alpha, alpha);
}
`;

function buildShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function clampRange(val: number, min: number, max: number): number {
  return val < min ? min : val > max ? max : val;
}

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onChange: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () =>
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia(REDUCED_MOTION_QUERY).matches
        : false,
    () => false
  );
}

interface AgentEngine {
  setState: (next: ParticleAgentState) => void;
  setLightMode: (light: boolean) => void;
  pulse: () => void;
  ripple: (strength: number) => void;
  setFrame: (w: number, h: number, cx: number, cy: number, unit: number) => void;
  destroy: () => void;
}

interface EngineDeps {
  reduced: boolean;
  lightMode: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  levelRef: React.MutableRefObject<number>;
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
}

function mountAgentEngine(
  canvas: HTMLCanvasElement,
  deps: EngineDeps
): AgentEngine | null {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
  });
  if (!gl) return null;

  const vs = buildShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = buildShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);

  const isCompact = window.innerWidth < 640;
  const bustCount = isCompact ? 30000 : 68000;
  const eyeCount = 2400;
  const totalCount = bustCount + eyeCount;

  const bust = generateBustCloud(bustCount);
  const eyes = generateEyeCloud(eyeCount);

  const targetPos = new Float32Array(totalCount * 3);
  const targetNor = new Float32Array(totalCount * 3);
  targetPos.set(bust.positions);
  targetPos.set(eyes.positions, bustCount * 3);
  targetNor.set(bust.normals);
  targetNor.set(eyes.normals, bustCount * 3);

  const feature = new Float32Array(totalCount);
  feature.fill(1, bustCount);

  const currentPos = new Float32Array(totalCount * 3);
  const velocity = new Float32Array(totalCount * 3);
  const stiffness = new Float32Array(totalCount);
  const randoms = new Float32Array(totalCount * 3);

  for (let i = 0; i < totalCount; i += 1) {
    stiffness[i] = 14 + Math.random() * 26;
    randoms[i * 3] = Math.random();
    randoms[i * 3 + 1] = Math.random();
    randoms[i * 3 + 2] = Math.random();
  }

  if (deps.reduced) {
    currentPos.set(targetPos);
  } else {
    for (let i = 0; i < totalCount * 3; i += 1) {
      currentPos[i] = (Math.random() - 0.5) * 6;
    }
  }

  const buffers: WebGLBuffer[] = [];
  const bindAttr = (
    name: string,
    data: Float32Array,
    usage: number,
    components = 3
  ): WebGLBuffer | null => {
    const buffer = gl.createBuffer();
    if (!buffer) return null;
    buffers.push(buffer);
    const loc = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, components, gl.FLOAT, false, 0, 0);
    return buffer;
  };

  const posBuffer = bindAttr('aPosition', currentPos, gl.DYNAMIC_DRAW, 3);
  bindAttr('aNormal', targetNor, gl.STATIC_DRAW, 3);
  bindAttr('aRandom', randoms, gl.STATIC_DRAW, 3);
  bindAttr('aFeature', feature, gl.STATIC_DRAW, 1);

  const getUniform = (name: string) => gl.getUniformLocation(program, name);
  const uOrigin = getUniform('uOrigin');
  const uExtent = getUniform('uExtent');
  const uPointBase = getUniform('uPointBase');
  const uClock = getUniform('uClock');
  const uDensityGain = getUniform('uDensityGain');
  const uLightMode = getUniform('uLightMode');
  const uBodyAngles = getUniform('uBodyAngles');
  const uHeadAngles = getUniform('uHeadAngles');
  const uHeadRoll = getUniform('uHeadRoll');
  const uCursor = getUniform('uCursor');
  const uWave = getUniform('uWave');
  const uVoiceLevel = getUniform('uVoiceLevel');

  const patternKeys = Object.keys(PATTERN_UNIFORMS) as PatternKey[];
  const patternLocs = patternKeys.map((k) => getUniform(PATTERN_UNIFORMS[k]));
  const patternWeights = patternKeys.map(() => 0);

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  let activeState: ParticleAgentState = 'idle';
  let isLight = deps.lightMode ? 1 : 0;
  let frame = { width: 0, height: 0, cx: 0, cy: 0, unit: 100 };
  let dpr = 1;
  let clock = 0;

  let headYaw = 0;
  let headPitch = 0;
  let headRoll = 0;
  let cursorFollow = 1;
  let lookX = 0;
  let lookY = 0;
  let ptrX = 0;
  let ptrY = 0;
  let ptrPresence = 0;
  let waveAge = 100;
  let wavePower = 0;
  let smoothedLoudness = 0;

  const advance = (dt: number) => {
    const damping = Math.exp(-dt * 7);
    for (let i = 0; i < totalCount; i += 1) {
      const k = stiffness[i] * dt;
      const base = i * 3;
      for (let c = base; c < base + 3; c += 1) {
        const nextV = (velocity[c] + (targetPos[c] - currentPos[c]) * k) * damping;
        velocity[c] = nextV;
        currentPos[c] += nextV * dt;
      }
    }

    const blend = Math.min(1, dt * 2.6);
    patternKeys.forEach((key, idx) => {
      patternWeights[idx] += ((activeState === key ? 1 : 0) - patternWeights[idx]) * blend;
    });

    const pose = STATE_POSES[activeState] ?? NEUTRAL_POSE;
    headYaw += (pose.yaw - headYaw) * blend;
    headPitch += (pose.pitch - headPitch) * blend;
    headRoll += (pose.roll - headRoll) * blend;
    cursorFollow += (pose.trackCursor - cursorFollow) * blend;

    const rawLevel = activeState === 'voice' ? clampRange(deps.levelRef.current, 0, 1) : 0;
    smoothedLoudness += (rawLevel - smoothedLoudness) * Math.min(1, dt * (rawLevel > smoothedLoudness ? 20 : 6));

    const { x, y, active } = deps.pointerRef.current;
    const rect = canvas.getBoundingClientRect();
    const ux = (x - rect.left - frame.cx) / Math.max(1, frame.unit);
    const uy = -(y - rect.top - frame.cy) / Math.max(1, frame.unit);

    ptrPresence += ((active ? 1 : 0) - ptrPresence) * Math.min(1, dt * 5);
    if (active) {
      const snap = Math.min(1, dt * 12);
      ptrX += (ux - ptrX) * snap;
      ptrY += (uy - ptrY) * snap;
    }

    const lazy = Math.min(1, dt * 3);
    lookX += ((active ? clampRange(ux / 3.5, -1, 1) : 0) - lookX) * lazy;
    lookY += ((active ? clampRange(-uy / 3, -1, 1) : 0) - lookY) * lazy;

    waveAge += dt;
  };

  const render = () => {
    if (!frame.width || !frame.height || !posBuffer) return;
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.uniform2f(uOrigin, (frame.cx / frame.width) * 2 - 1, 1 - (frame.cy / frame.height) * 2);
    gl.uniform2f(uExtent, (frame.unit * 2) / frame.width, (frame.unit * 2) / frame.height);
    gl.uniform1f(uPointBase, Math.max(1, frame.unit * 0.0052) * dpr);
    gl.uniform1f(uDensityGain, clampRange((frame.unit / 150) ** 0.9, 0.16, 1));
    gl.uniform1f(uLightMode, isLight);
    gl.uniform1f(uClock, clock);

    gl.uniform2f(
      uHeadAngles,
      headYaw + lookX * 0.5 * cursorFollow,
      headPitch + lookY * 0.24 * cursorFollow
    );
    gl.uniform2f(
      uBodyAngles,
      lookX * 0.12 * cursorFollow + Math.sin(clock * 0.4) * 0.05,
      lookY * 0.05 * cursorFollow + Math.sin(clock * 0.31) * 0.02
    );
    gl.uniform1f(uHeadRoll, headRoll);
    gl.uniform1f(uVoiceLevel, smoothedLoudness);
    gl.uniform3f(uCursor, ptrX, ptrY, ptrPresence);
    gl.uniform2f(uWave, waveAge, wavePower);

    patternLocs.forEach((loc, idx) => gl.uniform1f(loc, patternWeights[idx]));

    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, currentPos);
    gl.drawArrays(gl.POINTS, 0, totalCount);
  };

  const scheduleFrame = deps.frameClock
    ? deps.frameClock.requestAnimationFrame.bind(deps.frameClock)
    : window.requestAnimationFrame.bind(window);
  const cancelFrame = deps.frameClock
    ? deps.frameClock.cancelAnimationFrame.bind(deps.frameClock)
    : window.cancelAnimationFrame.bind(window);

  let rafId = 0;
  let lastNow = 0;
  let disposed = false;

  const loop = (now: number) => {
    if (disposed) return;
    const dt = Math.min(0.033, Math.max(0, (now - lastNow) / 1000));
    lastNow = now;
    clock += dt;
    advance(dt);
    render();
    rafId = scheduleFrame(loop);
  };

  const start = () => {
    if (rafId || deps.reduced || disposed) return;
    lastNow = performance.now();
    rafId = scheduleFrame(loop);
  };

  const stop = () => {
    if (rafId) {
      cancelFrame(rafId);
      rafId = 0;
    }
  };

  let observer: IntersectionObserver | undefined;
  if (typeof IntersectionObserver !== 'undefined') {
    observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start();
      else stop();
    });
    observer.observe(canvas);
  } else {
    start();
  }

  return {
    setState(next) {
      activeState = next;
      if (!deps.reduced) return;
      patternKeys.forEach((k, idx) => {
        patternWeights[idx] = next === k ? 1 : 0;
      });
      const pose = STATE_POSES[next] ?? NEUTRAL_POSE;
      headYaw = pose.yaw;
      headPitch = pose.pitch;
      headRoll = pose.roll;
      render();
    },
    setLightMode(light) {
      isLight = light ? 1 : 0;
      if (deps.reduced) render();
    },
    pulse() {
      if (deps.reduced) return;
      for (let i = 0; i < totalCount; i += 1) {
        const force = 0.5 + Math.random() * 1.1;
        const base = i * 3;
        velocity[base] += targetNor[base] * force;
        velocity[base + 1] += targetNor[base + 1] * force;
        velocity[base + 2] += targetNor[base + 2] * force;
      }
    },
    ripple(strength) {
      if (deps.reduced) return;
      waveAge = 0;
      wavePower = strength;
    },
    setFrame(width, height, cx, cy, unit) {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelW = Math.max(1, Math.round(width * dpr));
      const pixelH = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== pixelW || canvas.height !== pixelH) {
        canvas.width = pixelW;
        canvas.height = pixelH;
        gl.viewport(0, 0, pixelW, pixelH);
      }
      frame = { width, height, cx, cy, unit };
      if (deps.reduced) render();
    },
    destroy() {
      disposed = true;
      stop();
      observer?.disconnect();
      buffers.forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(program);
    },
  };
}

export const InteractiveParticleAgent = forwardRef<
  ParticleAgentHandle,
  InteractiveParticleAgentProps
>(function InteractiveParticleAgent(
  {
    state = 'idle',
    level,
    followCursor = true,
    lightMode = false,
    frameClock,
    className = '',
    style,
  },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<AgentEngine | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const levelRef = useRef(0);
  const reduced = usePrefersReducedMotion();

  useImperativeHandle(
    ref,
    () => ({
      pulse: () => engineRef.current?.pulse(),
      ripple: (strength = 1.2) => engineRef.current?.ripple(strength),
    }),
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const slot = slotRef.current;
    if (!canvas || !slot) return;

    const engine = mountAgentEngine(canvas, {
      reduced,
      lightMode,
      pointerRef,
      levelRef,
      frameClock,
    });
    if (!engine) return;
    engineRef.current = engine;

    const syncFrame = () => {
      const cRect = canvas.getBoundingClientRect();
      const sRect = slot.getBoundingClientRect();
      if (!cRect.width || !cRect.height) return;
      engine.setFrame(
        cRect.width,
        cRect.height,
        sRect.left - cRect.left + sRect.width * 0.5,
        sRect.top - cRect.top + sRect.height * 0.5,
        sRect.height / VIEWPORT_UNITS
      );
    };

    const resizeObs =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncFrame) : undefined;
    resizeObs?.observe(canvas);
    resizeObs?.observe(slot);
    syncFrame();

    return () => {
      resizeObs?.disconnect();
      engine.destroy();
      engineRef.current = null;
    };
    // Intentionally omit lightMode so toggling theme never rebuilds the GPU particle cloud
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, frameClock]);

  useEffect(() => {
    engineRef.current?.setState(state);
  }, [state, reduced]);

  useEffect(() => {
    engineRef.current?.setLightMode(lightMode);
  }, [lightMode]);

  useEffect(() => {
    if (state !== 'voice') {
      levelRef.current = 0;
      return;
    }
    if (typeof level === 'number') {
      levelRef.current = level;
      return;
    }
    let rafId = 0;
    const origin = performance.now();
    const synthesize = (now: number) => {
      const t = (now - origin) / 1000;
      const envelope = Math.max(0, Math.sin(t * 1.3)) ** 0.4;
      const pulse = 0.5 + 0.5 * Math.sin(t * 17 + Math.sin(t * 5.3) * 2);
      levelRef.current = 0.12 + 0.55 * envelope * pulse;
      rafId = window.requestAnimationFrame(synthesize);
    };
    rafId = window.requestAnimationFrame(synthesize);
    return () => window.cancelAnimationFrame(rafId);
  }, [state, level]);

  const canTrack = followCursor && state === 'idle';
  useEffect(() => {
    if (!canTrack) pointerRef.current.active = false;
  }, [canTrack]);

  return (
    <div
      className={`modui-agent-root ${className}`}
      style={style}
      role="img"
      aria-label={`Particle AI agent figure in ${state} state`}
      onPointerMove={(e) => {
        if (e.pointerType === 'touch') return;
        pointerRef.current = { x: e.clientX, y: e.clientY, active: canTrack };
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
    >
      <canvas ref={canvasRef} className="modui-agent-canvas" aria-hidden="true" />
      <div className="modui-agent-slot-wrap" aria-hidden="true">
        <div ref={slotRef} className="modui-agent-slot" />
      </div>
    </div>
  );
});

export default InteractiveParticleAgent;
