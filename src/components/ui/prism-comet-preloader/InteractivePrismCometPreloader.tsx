import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  PORTAL_REST_ANGLE,
  PORTAL_REST_RADIUS,
  PORTAL_REST_Y,
  COMET_STAR_RADIUS,
  clampUnit,
  computeCometAnchor,
  computeCoordinateRig,
  computePassLabelIndex,
  computePortalFlight,
  computeStageIndex,
  evaluateLoadCurve,
  mix,
  parseHexColor,
  smoothHermite,
} from './cometMath';
import './InteractivePrismCometPreloader.css';

export interface PrismCometColorPalette {
  background: string;
  deep: string;
  mid: string;
  hot: string;
  edge: string;
  accent: string;
}

export interface PrismCometPreloaderHandle {
  replay: () => void;
}

export interface InteractivePrismCometPreloaderProps {
  children?: React.ReactNode;
  loop?: boolean;
  progress?: number;
  durationMs?: number;
  word?: string;
  caption?: string;
  passes?: string[];
  palette?: Partial<PrismCometColorPalette>;
  intensity?: number;
  speed?: number;
  quality?: number;
  grid?: boolean;
  hud?: boolean;
  grain?: boolean;
  lightMode?: boolean;
  fontFamily?: string;
  height?: string;
  onComplete?: () => void;
  className?: string;
  style?: React.CSSProperties;
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
}

type SequenceStage = 'loading' | 'igniting' | 'portal' | 'entering' | 'complete';

const DEFAULT_PALETTE: PrismCometColorPalette = {
  background: '#03030b',
  deep: '#2c55ff',
  mid: '#8a3dff',
  hot: '#ff3fc8',
  edge: '#86e6ff',
  accent: '#ffc35c',
};

const DEFAULT_PASSES = [
  'Fractal noise\nOptical flare',
  'Polar warp',
  'Sphere fold\nMesh gather',
  'Radial streaks\nWave drift',
  'Portal ready',
];

const IGNITE_DURATION_MS = 2500;
const PORTAL_HOLD_MS = 3100;
const ENTER_DURATION_MS = 1650;

const QUAD_VERTEX_SHADER = `
attribute vec2 aVertex;
void main() {
  gl_Position = vec4(aVertex, 0.0, 1.0);
}
`;

const COMET_FRAGMENT_SHADER = `
precision highp float;

uniform vec2 uCanvasSize;
uniform float uViewZoom;
uniform float uClock;

uniform vec2 uRigApex;
uniform float uRigDir;
uniform float uRigSweep;
uniform float uRigInnerR;
uniform float uRigRate;
uniform float uRigDepth;
uniform float uRigSampleW;
uniform float uRigWave;
uniform float uRigPinch;
uniform float uRigFeather;
uniform float uRigClosed;
uniform float uCometMask;
uniform float uStreakMask;
uniform float uStreakDir;

uniform vec2 uPortalPos;
uniform float uPortalR;
uniform float uStarBlend;
uniform float uPortalBlend;
uniform float uPortalAngle;
uniform float uPortalTwist;
uniform vec2 uPortalTilt;
uniform float uMaskOpen;
uniform float uIgnitionFlash;

uniform vec3 uPointer;
uniform vec3 uColBg;
uniform vec3 uColDeep;
uniform vec3 uColMid;
uniform vec3 uColHot;
uniform vec3 uColEdge;
uniform vec3 uColAccent;
uniform float uGain;
uniform float uNoiseAmount;
uniform float uLightMode;

const float PI_VAL = 3.14159265;
const float TAU_VAL = 6.28318531;

float pseudoHash(vec2 coord) {
  vec3 p = fract(vec3(coord.xyx) * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float periodicNoise(vec2 p, float periodX) {
  vec2 cell = floor(p);
  vec2 local = fract(p);
  vec2 smoothL = local * local * (3.0 - 2.0 * local);
  float xa = mod(cell.x, periodX);
  float xb = mod(cell.x + 1.0, periodX);
  float n00 = pseudoHash(vec2(xa, cell.y));
  float n10 = pseudoHash(vec2(xb, cell.y));
  float n01 = pseudoHash(vec2(xa, cell.y + 1.0));
  float n11 = pseudoHash(vec2(xb, cell.y + 1.0));
  return mix(mix(n00, n10, smoothL.x), mix(n01, n11, smoothL.x), smoothL.y);
}

float layeredFbm(vec2 p, float periodX) {
  float accum = 0.0;
  float weight = 0.5;
  for (int octave = 0; octave < 4; octave++) {
    accum += weight * periodicNoise(p, periodX);
    p = p * 2.0 + vec2(0.0, 17.3);
    periodX *= 2.0;
    weight *= 0.5;
  }
  return accum / 0.9375;
}

mat2 rotate2D(float theta) {
  float cs = cos(theta);
  float sn = sin(theta);
  return mat2(cs, -sn, sn, cs);
}

vec3 renderAuroraCurtain(float uCoord, float vCoord, float time) {
  float spanX = uCoord * 20.0;
  float depthY = vCoord * uRigDepth;

  float drift = layeredFbm(vec2(spanX * 0.5, depthY * 1.3 - time * 0.12), 10.0);
  float ripple = sin(vCoord * 9.0 - time * 2.2) * uRigWave * 0.9;
  float ridgeSample = layeredFbm(vec2(spanX + (drift - 0.5) * 5.0 + ripple, depthY * 1.6 - time * 0.22), 20.0);
  float crest = 1.0 - abs(ridgeSample * 2.0 - 1.0);
  float strands = pow(crest, mix(5.0, 2.6, uRigWave));

  float cluster = periodicNoise(vec2(spanX * 0.25, vCoord * 2.2 - time * 0.18), 5.0);
  float tailLen = 0.5 + 0.42 * periodicNoise(vec2(spanX * 0.5, 3.7 + time * 0.03), 10.0);
  float envelope = smoothstep(tailLen + 0.08, tailLen - 0.42, vCoord) * smoothstep(-0.02, 0.07, vCoord);
  float energy = strands * envelope * (0.3 + 1.25 * cluster);

  float pigment = periodicNoise(vec2(spanX * 0.5, vCoord * 0.7 + time * 0.04 + 9.0), 10.0);
  vec3 tint = mix(uColDeep, uColMid, smoothstep(0.22, 0.58, pigment));
  tint = mix(tint, uColHot, smoothstep(0.6, 0.9, pigment) * 0.85);
  vec3 result = tint * energy * 1.72;

  float chromatic = smoothstep(0.42, 0.62, energy) * smoothstep(1.0, 0.68, energy);
  result += mix(uColAccent, uColEdge, smoothstep(0.3, 0.7, pigment)) * chromatic * 0.55;
  result += vec3(1.0, 0.97, 0.93) * smoothstep(0.72, 1.25, energy) * 1.4;

  float acrossMask = mix(1.0 - 0.7 * smoothstep(0.0, 0.5, abs(uCoord - 0.5)), 1.0, uRigClosed);
  float topFlare = exp(-abs(vCoord) * 6.5) * 0.6 + exp(-abs(vCoord) * 30.0) * 1.3;
  result += mix(uColEdge, vec3(1.0), 0.45) * topFlare * acrossMask;

  vec2 sparkCell = vec2(uCoord * 64.0, vCoord * 20.0 - time * 0.7);
  vec2 sparkId = floor(sparkCell);
  sparkId.x = mod(sparkId.x, 64.0);
  float sparkSeed = pseudoHash(sparkId + 11.0);
  vec2 jitter = vec2(pseudoHash(sparkId + 3.7), pseudoHash(sparkId + 9.1)) - 0.5;
  float sparkDot = step(0.93, sparkSeed) * smoothstep(0.17, 0.0, length(fract(sparkCell) - 0.5 - jitter * 0.6));
  sparkDot *= (0.55 + 0.45 * sin(time * 6.0 + sparkSeed * 40.0));
  sparkDot *= smoothstep(0.05, 0.2, vCoord) * smoothstep(1.15, 0.6, vCoord);
  result += mix(uColAccent, vec3(1.0), 0.35) * sparkDot * 1.5;

  return result;
}

void main() {
  vec2 norm = (gl_FragCoord.xy - 0.5 * uCanvasSize) / uCanvasSize.y;
  vec2 space = norm * uViewZoom;
  float time = uClock;

  vec2 toPtr = space - uPointer.xy;
  float ptrDistSq = dot(toPtr, toPtr);
  vec2 warped = uPointer.xy + rotate2D(uPointer.z * 1.5 * exp(-ptrDistSq * 14.0)) * toPtr * (1.0 - uPointer.z * 0.22 * exp(-ptrDistSq * 24.0));

  vec3 color = uColBg + uColDeep * 0.05 * smoothstep(1.2, 0.0, length(norm));
  vec3 fx = vec3(0.0);
  float alpha = 1.0;

  if (uCometMask > 0.001) {
    vec2 rel = warped - uRigApex;
    float radius = length(rel);
    float angle = mod(atan(rel.y, rel.x) - uRigDir + PI_VAL, TAU_VAL) - PI_VAL;
    float vCoord = (radius - uRigInnerR) * uRigRate;
    float uCoord = angle / uRigSweep * (1.0 - uRigPinch * 0.45 * sin(clamp(vCoord, 0.0, 1.0) * PI_VAL)) + 0.5;
    float sideFade = mix(1.0, smoothstep(0.0, 0.07, uCoord) * smoothstep(1.0, 0.93, uCoord), uRigFeather);
    fx += renderAuroraCurtain(0.5 + (uCoord - 0.5) * uRigSampleW, vCoord, time) * sideFade * uCometMask;
    fx += mix(uColMid, uColEdge, 0.5) * exp(-ptrDistSq * 70.0) * uPointer.z * 0.1;
  }

  if (uStreakMask > 0.001) {
    vec2 axis = vec2(cos(uStreakDir), sin(uStreakDir));
    float along = dot(space, axis);
    float crossPos = dot(space, vec2(-axis.y, axis.x)) * 38.0;
    float laneSeed = pseudoHash(vec2(floor(crossPos), 3.1));
    float laneOffset = fract(crossPos) - 0.5;
    float dash = fract(along * 0.45 - time * (0.5 + laneSeed * 1.3) + laneSeed * 9.0);
    float streak = step(0.8, laneSeed) * exp(-laneOffset * laneOffset * 40.0) * smoothstep(0.0, 0.08, dash) * smoothstep(0.42, 0.1, dash);
    fx += mix(uColDeep, uColMid, pseudoHash(vec2(laneSeed, 1.0))) * streak * uStreakMask * 0.85;
  }

  float portalOverride = 0.0;
  vec3 portalOut = vec3(0.0);

  if (uStarBlend > 0.001) {
    vec2 local = space - uPortalPos;
    float persp = max(0.2, 1.0 + dot(local, uPortalTilt));
    local /= persp;
    float dist = length(local);
    float rad = max(uPortalR, 0.0001);
    local = rotate2D(uPortalAngle + uPortalTwist * min(dist / rad, 3.0)) * local;

    float exponent = mix(0.46, 0.6, uPortalBlend);
    vec2 scaled = abs(local) / rad + 0.00001;
    float starDist = pow(pow(scaled.x, exponent) + pow(scaled.y, exponent), 1.0 / exponent);
    float polarAng = atan(local.y, local.x);

    vec3 headSpark = vec3(1.0) * smoothstep(1.0, 0.5, starDist) * 2.4;
    headSpark += mix(uColHot, uColMid, 0.35) * (0.7 / (1.0 + starDist * starDist * 0.5));
    headSpark += uColHot * exp(-dist / rad * 0.8) * 0.5;
    fx += headSpark * uStarBlend * (1.0 - uPortalBlend);

    if (uPortalBlend > 0.001) {
      float aa = 2.5 * uViewZoom * persp / (uCanvasSize.y * rad);
      float interior = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, starDist);
      float bandField = starDist + 0.05 * sin(polarAng * 2.0 + time * 0.6) + 0.03 * sin(dist / rad * 9.0 - time);

      vec3 innerCol = mix(vec3(2.6, 2.55, 2.7), vec3(0.98, 0.99, 1.0), uLightMode);
      innerCol = mix(innerCol, mix(vec3(1.6), uColHot * 1.9, 0.65), smoothstep(0.42, 0.66, bandField));
      innerCol = mix(innerCol, uColMid * 1.7, smoothstep(0.66, 0.82, bandField));
      innerCol = mix(innerCol, uColEdge * 1.7, smoothstep(0.82, 0.94, bandField));
      innerCol += vec3(0.9, 0.95, 1.0) * smoothstep(0.93, 1.0, starDist) * 1.3;

      float outside = max(starDist - 1.0, 0.0);
      float fold = 0.5 + 0.5 * sin(polarAng * 2.0 + 0.7);
      vec3 membraneDark = mix(uColBg, uColDeep, 0.1) * 1.3;
      membraneDark += uColDeep * (0.1 + 0.16 * fold) * exp(-outside * 0.55);
      membraneDark += uColDeep * 0.45 * exp(-outside * 4.5) + uColEdge * 0.75 * exp(-outside * 26.0);
      membraneDark -= vec3(0.05) * exp(-outside * 9.0) * (1.0 - exp(-outside * 60.0));
      float rays = pow(0.5 + 0.5 * sin(polarAng * 6.0 + sin(polarAng * 3.0 + time * 0.2) * 1.6 + time * 0.05), 7.0);
      membraneDark += mix(uColEdge, vec3(1.0), 0.4) * rays * exp(-dist / rad * 0.7) * 0.7;
      membraneDark += mix(uColEdge, vec3(1.0), 0.6) * exp(-outside * 7.0) * 0.32;

      vec3 membraneLight = uColBg;
      membraneLight = mix(membraneLight, mix(uColDeep, uColMid, fold), 0.26 * exp(-outside * 0.7));
      membraneLight = mix(membraneLight, uColHot, 0.22 * exp(-outside * 6.0));
      membraneLight += uColDeep * rays * exp(-dist / rad * 0.8) * 0.14;

      vec3 membrane = mix(max(membraneDark, vec3(0.0)), clamp(membraneLight, 0.0, 1.0), uLightMode);
      portalOut = mix(membrane, innerCol, interior);
      portalOverride = uPortalBlend;
      float aperture = interior * (1.0 - smoothstep(0.5, 0.88, starDist));
      alpha = 1.0 - uMaskOpen * aperture * uPortalBlend;
    }
  }

  float flashDist = length(space - uPortalPos);
  vec3 flashAdd = vec3(1.0, 0.95, 1.0) * uIgnitionFlash * (exp(-flashDist * 18.0) * 3.0 + exp(-flashDist * 5.5) * 1.1 + 0.03);

  vec3 darkResult = 1.0 - exp(-(color + fx + flashAdd) * uGain);
  darkResult = mix(darkResult, 1.0 - exp(-portalOut * uGain), portalOverride);
  darkResult *= 1.0 - 0.5 * smoothstep(0.35, 1.25, length(norm * vec2(0.9, 1.05)));

  // Light mode: ink-tinted ribbons and luminous prism portal over a bright porcelain canvas
  vec3 energyTone = 1.0 - exp(-fx * uGain * 0.95);
  float energyMag = clamp(max(max(energyTone.r, energyTone.g), energyTone.b), 0.0, 1.0);
  vec3 tintHue = mix(uColDeep, uColHot, smoothstep(0.15, 0.9, energyMag));
  tintHue = mix(tintHue, uColMid, 0.35);
  vec3 lightResult = mix(uColBg, tintHue, energyMag * 0.86);
  lightResult = mix(lightResult, clamp(portalOut * 0.88 + vec3(0.08), 0.0, 1.0), portalOverride);
  lightResult = mix(lightResult, vec3(1.0), clamp(uIgnitionFlash * 0.65 * exp(-flashDist * 4.5), 0.0, 0.85));
  lightResult *= 1.0 - 0.08 * smoothstep(0.45, 1.3, length(norm * vec2(0.9, 1.05)));

  color = mix(darkResult, lightResult, uLightMode);

  if (uNoiseAmount > 0.001) {
    float grainVal = pseudoHash(gl_FragCoord.xy + fract(time * 7.13) * 100.0) - 0.5;
    color += grainVal * uNoiseAmount * mix(1.0, 0.55, uLightMode);
  }

  gl_FragColor = vec4(clamp(color, 0.0, 1.0) * alpha, alpha);
}
`;

function compileShader(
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

function resolveColor(hex: string, fallback: string): [number, number, number] {
  return parseHexColor(hex) ?? parseHexColor(fallback) ?? [0, 0, 0];
}

export const InteractivePrismCometPreloader = forwardRef<
  PrismCometPreloaderHandle,
  InteractivePrismCometPreloaderProps
>(function InteractivePrismCometPreloader(
  {
    children,
    loop = false,
    progress,
    durationMs = 6400,
    word = 'ModUI',
    caption = 'Interactive Motion Primitives',
    passes = DEFAULT_PASSES,
    palette,
    intensity = 1.05,
    speed = 1,
    quality = 0.65,
    grid = true,
    hud = true,
    grain = true,
    lightMode = false,
    fontFamily,
    height = '540px',
    onComplete,
    className = '',
    style,
    frameClock,
  },
  ref
) {
  const mergedPalette = useMemo<PrismCometColorPalette>(
    () => ({ ...DEFAULT_PALETTE, ...palette }),
    [palette]
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const onCompleteRef = useRef(onComplete);
  const progressPropRef = useRef(progress);
  const configRef = useRef({
    loop,
    durationMs,
    intensity,
    speed,
    quality,
    grain,
    lightMode,
    palette: mergedPalette,
    passes,
  });

  useEffect(() => {
    onCompleteRef.current = onComplete;
    progressPropRef.current = progress;
    configRef.current = {
      loop,
      durationMs,
      intensity,
      speed,
      quality,
      grain,
      lightMode,
      palette: mergedPalette,
      passes,
    };
  });

  const [stage, setStage] = useState<SequenceStage>('loading');
  const [percent, setPercent] = useState(0);
  const [activePass, setActivePass] = useState(0);
  const [webglReady, setWebglReady] = useState(true);

  const simRef = useRef({
    stage: 'loading' as SequenceStage,
    loadElapsed: 0,
    stageElapsed: 0,
    progress: 0,
    rush: false,
    clock: 0,
    ptrX: 0,
    ptrY: 0,
    ptrActive: 0,
    targetPtrX: 0,
    targetPtrY: 0,
    targetPtrActive: 0,
    lastPercent: -1,
    lastPass: -1,
    visible: true,
    reducedMotion: false,
    completedNotified: false,
  });

  const resetSequence = useCallback(() => {
    const sim = simRef.current;
    sim.stage = 'loading';
    sim.loadElapsed = 0;
    sim.stageElapsed = 0;
    sim.progress = 0;
    sim.rush = false;
    sim.lastPercent = -1;
    sim.lastPass = -1;
    sim.completedNotified = false;
    if (flashRef.current) flashRef.current.style.opacity = '0';
    setStage('loading');
    setPercent(0);
    setActivePass(0);
  }, []);

  const handleAdvance = useCallback(() => {
    const sim = simRef.current;
    if (sim.stage === 'loading') {
      sim.rush = true;
    } else if (sim.stage === 'portal') {
      if (configRef.current.loop) {
        resetSequence();
      } else {
        sim.stage = 'entering';
        sim.stageElapsed = 0;
        setStage('entering');
      }
    } else if (sim.stage === 'complete') {
      resetSequence();
    }
  }, [resetSequence]);

  useImperativeHandle(ref, () => ({ replay: resetSequence }), [resetSequence]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    simRef.current.reducedMotion = mq?.matches ?? false;
    const handleMotionChange = (e: MediaQueryListEvent) => {
      simRef.current.reducedMotion = e.matches;
    };
    mq?.addEventListener?.('change', handleMotionChange);

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          simRef.current.visible = entry.isIntersecting;
        },
        { threshold: 0.05 }
      );
      observer.observe(root);
    }

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      setWebglReady(false);
    }

    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    let uniforms: Record<string, WebGLUniformLocation | null> = {};

    const initPipeline = (ctx: WebGLRenderingContext) => {
      const vs = compileShader(ctx, ctx.VERTEX_SHADER, QUAD_VERTEX_SHADER);
      const fs = compileShader(ctx, ctx.FRAGMENT_SHADER, COMET_FRAGMENT_SHADER);
      if (!vs || !fs) return false;
      const prog = ctx.createProgram();
      if (!prog) return false;
      ctx.attachShader(prog, vs);
      ctx.attachShader(prog, fs);
      ctx.linkProgram(prog);
      ctx.deleteShader(vs);
      ctx.deleteShader(fs);
      if (!ctx.getProgramParameter(prog, ctx.LINK_STATUS)) {
        ctx.deleteProgram(prog);
        return false;
      }

      const quad = ctx.createBuffer();
      ctx.bindBuffer(ctx.ARRAY_BUFFER, quad);
      ctx.bufferData(
        ctx.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        ctx.STATIC_DRAW
      );
      const loc = ctx.getAttribLocation(prog, 'aVertex');
      ctx.enableVertexAttribArray(loc);
      ctx.vertexAttribPointer(loc, 2, ctx.FLOAT, false, 0, 0);

      const names = [
        'uCanvasSize',
        'uViewZoom',
        'uClock',
        'uRigApex',
        'uRigDir',
        'uRigSweep',
        'uRigInnerR',
        'uRigRate',
        'uRigDepth',
        'uRigSampleW',
        'uRigWave',
        'uRigPinch',
        'uRigFeather',
        'uRigClosed',
        'uCometMask',
        'uStreakMask',
        'uStreakDir',
        'uPortalPos',
        'uPortalR',
        'uStarBlend',
        'uPortalBlend',
        'uPortalAngle',
        'uPortalTwist',
        'uPortalTilt',
        'uMaskOpen',
        'uIgnitionFlash',
        'uPointer',
        'uColBg',
        'uColDeep',
        'uColMid',
        'uColHot',
        'uColEdge',
        'uColAccent',
        'uGain',
        'uNoiseAmount',
        'uLightMode',
      ];
      const nextUniforms: Record<string, WebGLUniformLocation | null> = {};
      for (const name of names) {
        nextUniforms[name] = ctx.getUniformLocation(prog, name);
      }

      program = prog;
      buffer = quad;
      uniforms = nextUniforms;
      ctx.useProgram(prog);
      return true;
    };

    if (gl && !initPipeline(gl)) {
      setWebglReady(false);
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglReady(false);
    };
    const onContextRestored = () => {
      if (gl && initPipeline(gl)) setWebglReady(true);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const scheduleFrame = frameClock
      ? frameClock.requestAnimationFrame.bind(frameClock)
      : window.requestAnimationFrame.bind(window);
    const cancelFrame = frameClock
      ? frameClock.cancelAnimationFrame.bind(frameClock)
      : window.cancelAnimationFrame.bind(window);

    let rafId = 0;
    let lastTime = performance.now();
    let disposed = false;

    const tick = (now: number) => {
      if (disposed) return;
      rafId = scheduleFrame(tick);

      const dtMs = Math.min(80, Math.max(0, now - lastTime));
      lastTime = now;
      const dt = dtMs / 1000;
      const sim = simRef.current;
      const cfg = configRef.current;

      if (!sim.visible) return;

      sim.clock += dt * (sim.reducedMotion ? 0.25 : cfg.speed);
      const ptrEase = 1 - Math.exp(-dt * 8);
      sim.ptrX = mix(sim.ptrX, sim.targetPtrX, ptrEase);
      sim.ptrY = mix(sim.ptrY, sim.targetPtrY, ptrEase);
      sim.ptrActive = mix(sim.ptrActive, sim.targetPtrActive, ptrEase);

      const rect = root.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const heightPx = Math.max(1, rect.height);
      const aspect = width / heightPx;

      // Advance sequence state machine
      if (sim.stage === 'loading') {
        const external = progressPropRef.current;
        if (typeof external === 'number') {
          const target = clampUnit(external / 100);
          sim.progress = mix(sim.progress, target, 1 - Math.exp(-dt * 9));
          if (target >= 1 && sim.progress > 0.992) sim.progress = 1;
        } else {
          const stepRate = sim.rush ? 4.2 : 1;
          sim.loadElapsed += dtMs * stepRate;
          sim.progress = evaluateLoadCurve(
            sim.loadElapsed / Math.max(600, cfg.durationMs)
          );
        }

        const nextPct = Math.round(sim.progress * 100);
        if (nextPct !== sim.lastPercent) {
          sim.lastPercent = nextPct;
          setPercent(nextPct);
        }

        const morph = computeStageIndex(sim.progress);
        const passIdx = computePassLabelIndex(morph, cfg.passes.length);
        if (passIdx !== sim.lastPass) {
          sim.lastPass = passIdx;
          setActivePass(passIdx);
        }

        if (sim.progress >= 0.999) {
          sim.progress = 1;
          sim.stage = 'igniting';
          sim.stageElapsed = 0;
          setPercent(100);
          setStage('igniting');
        }
      } else if (sim.stage === 'igniting') {
        sim.stageElapsed += dtMs * (sim.reducedMotion ? 2.2 : 1);
        if (sim.stageElapsed >= IGNITE_DURATION_MS) {
          sim.stage = 'portal';
          sim.stageElapsed = 0;
          setStage('portal');
        }
      } else if (sim.stage === 'portal') {
        sim.stageElapsed += dtMs;
        if (sim.stageElapsed >= PORTAL_HOLD_MS) {
          sim.stage = 'entering';
          sim.stageElapsed = 0;
          setStage('entering');
        }
      } else if (sim.stage === 'entering') {
        sim.stageElapsed += dtMs * (sim.reducedMotion ? 2.0 : 1);
        const t = clampUnit(sim.stageElapsed / ENTER_DURATION_MS);
        if (cfg.loop && flashRef.current) {
          flashRef.current.style.opacity = String(smoothHermite(clampUnit((t - 0.55) / 0.42)));
        }
        if (sim.stageElapsed >= ENTER_DURATION_MS) {
          if (cfg.loop) {
            resetSequence();
          } else {
            sim.stage = 'complete';
            setStage('complete');
            if (!sim.completedNotified) {
              sim.completedNotified = true;
              onCompleteRef.current?.();
            }
          }
        }
      }

      if (!gl || !program || sim.stage === 'complete') return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const scale = Math.max(0.35, Math.min(1, cfg.quality)) * dpr;
      const targetW = Math.max(2, Math.round(width * scale));
      const targetH = Math.max(2, Math.round(heightPx * scale));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      gl.viewport(0, 0, targetW, targetH);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      const rig = computeCoordinateRig(computeStageIndex(sim.progress), aspect);
      const anchor = computeCometAnchor(aspect);

      let cometMask = 1;
      let streakMask = rig.streakLines;
      let starBlend = rig.headStar;
      let portalBlend = 0;
      let portalPosX = anchor.headX;
      let portalPosY = anchor.headY;
      let portalR = COMET_STAR_RADIUS;
      let portalAngle = sim.clock * 0.45;
      let portalTwist = 0;
      let maskOpen = 0;
      let ignitionFlash = 0;
      let innerR = rig.innerRadius;
      let tiltX = 0;
      let tiltY = 0;

      if (sim.stage === 'igniting') {
        const flight = computePortalFlight(
          sim.stageElapsed / IGNITE_DURATION_MS,
          aspect
        );
        cometMask = flight.cometAlpha;
        streakMask = flight.streakAlpha;
        starBlend = 1;
        portalBlend = flight.portalMix;
        portalPosX = flight.centerX;
        portalPosY = flight.centerY;
        portalR = flight.radius;
        portalAngle = flight.rotation;
        ignitionFlash = flight.flashPulse;
        innerR = mix(rig.innerRadius, rig.innerRadius - 1.2, flight.tailPull);
      } else if (sim.stage === 'portal') {
        cometMask = 0;
        streakMask = 0;
        starBlend = 1;
        portalBlend = 1;
        portalPosX = 0;
        portalPosY = PORTAL_REST_Y;
        portalR = PORTAL_REST_RADIUS + Math.sin(sim.clock * 1.4) * 0.008;
        portalAngle = PORTAL_REST_ANGLE + Math.sin(sim.clock * 0.55) * 0.05;
        tiltX = sim.ptrX * 0.28;
        tiltY = sim.ptrY * 0.22;
      } else if (sim.stage === 'entering') {
        const t = clampUnit(sim.stageElapsed / ENTER_DURATION_MS);
        const zoomEase = t * t * t;
        cometMask = 0;
        streakMask = 0;
        starBlend = 1;
        portalBlend = 1;
        portalPosX = 0;
        portalPosY = mix(PORTAL_REST_Y, 0, smoothHermite(t));
        portalR = mix(PORTAL_REST_RADIUS, 4.4, zoomEase);
        portalAngle = PORTAL_REST_ANGLE + t * 1.15;
        portalTwist = t * 0.22;
        maskOpen = cfg.loop ? 0 : smoothHermite(clampUnit((t - 0.14) / 0.55));
        ignitionFlash = Math.exp(-Math.pow((t - 0.28) / 0.22, 2)) * 0.45;
      }

      const bgRgb = resolveColor(cfg.palette.background, DEFAULT_PALETTE.background);
      const deepRgb = resolveColor(cfg.palette.deep, DEFAULT_PALETTE.deep);
      const midRgb = resolveColor(cfg.palette.mid, DEFAULT_PALETTE.mid);
      const hotRgb = resolveColor(cfg.palette.hot, DEFAULT_PALETTE.hot);
      const edgeRgb = resolveColor(cfg.palette.edge, DEFAULT_PALETTE.edge);
      const accentRgb = resolveColor(cfg.palette.accent, DEFAULT_PALETTE.accent);

      gl.uniform2f(uniforms.uCanvasSize, targetW, targetH);
      gl.uniform1f(uniforms.uViewZoom, rig.zoom);
      gl.uniform1f(uniforms.uClock, sim.clock);
      gl.uniform2f(uniforms.uRigApex, rig.apexX, rig.apexY);
      gl.uniform1f(uniforms.uRigDir, rig.direction);
      gl.uniform1f(uniforms.uRigSweep, rig.sweep);
      gl.uniform1f(uniforms.uRigInnerR, innerR);
      gl.uniform1f(uniforms.uRigRate, rig.radialRate);
      gl.uniform1f(uniforms.uRigDepth, rig.depthStretch);
      gl.uniform1f(uniforms.uRigSampleW, rig.sampleWidth);
      gl.uniform1f(uniforms.uRigWave, rig.waveAmount);
      gl.uniform1f(uniforms.uRigPinch, rig.pinchAmount);
      gl.uniform1f(uniforms.uRigFeather, rig.sideFeather);
      gl.uniform1f(uniforms.uRigClosed, rig.ringClosed);
      gl.uniform1f(uniforms.uCometMask, cometMask);
      gl.uniform1f(uniforms.uStreakMask, streakMask);
      gl.uniform1f(uniforms.uStreakDir, anchor.tailAngle);

      gl.uniform2f(uniforms.uPortalPos, portalPosX, portalPosY);
      gl.uniform1f(uniforms.uPortalR, portalR);
      gl.uniform1f(uniforms.uStarBlend, starBlend);
      gl.uniform1f(uniforms.uPortalBlend, portalBlend);
      gl.uniform1f(uniforms.uPortalAngle, portalAngle);
      gl.uniform1f(uniforms.uPortalTwist, portalTwist);
      gl.uniform2f(uniforms.uPortalTilt, tiltX, tiltY);
      gl.uniform1f(uniforms.uMaskOpen, maskOpen);
      gl.uniform1f(uniforms.uIgnitionFlash, ignitionFlash);

      gl.uniform3f(
        uniforms.uPointer,
        sim.ptrX * aspect * rig.zoom * 0.5,
        sim.ptrY * rig.zoom * 0.5,
        sim.ptrActive
      );
      gl.uniform3f(uniforms.uColBg, bgRgb[0], bgRgb[1], bgRgb[2]);
      gl.uniform3f(uniforms.uColDeep, deepRgb[0], deepRgb[1], deepRgb[2]);
      gl.uniform3f(uniforms.uColMid, midRgb[0], midRgb[1], midRgb[2]);
      gl.uniform3f(uniforms.uColHot, hotRgb[0], hotRgb[1], hotRgb[2]);
      gl.uniform3f(uniforms.uColEdge, edgeRgb[0], edgeRgb[1], edgeRgb[2]);
      gl.uniform3f(uniforms.uColAccent, accentRgb[0], accentRgb[1], accentRgb[2]);
      gl.uniform1f(uniforms.uGain, Math.max(0.4, Math.min(2, cfg.intensity)));
      gl.uniform1f(uniforms.uNoiseAmount, cfg.grain ? 0.032 : 0);
      gl.uniform1f(uniforms.uLightMode, cfg.lightMode ? 1 : 0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    rafId = scheduleFrame(tick);

    return () => {
      disposed = true;
      cancelFrame(rafId);
      observer?.disconnect();
      mq?.removeEventListener?.('change', handleMotionChange);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      if (gl && program) gl.deleteProgram(program);
      if (gl && buffer) gl.deleteBuffer(buffer);
    };
  }, [frameClock, resetSequence]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    simRef.current.targetPtrX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    simRef.current.targetPtrY = 1 - ((e.clientY - rect.top) / rect.height) * 2;
    simRef.current.targetPtrActive = 1;
  };

  const handlePointerLeave = () => {
    simRef.current.targetPtrActive = 0;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleAdvance();
    }
  };

  const showBars = stage === 'igniting' || stage === 'portal';
  const showWordmark = stage === 'portal';
  const showHud = hud && stage === 'loading';
  const showGrid = grid && stage === 'loading';
  const currentPassLabel = passes[Math.min(passes.length - 1, Math.max(0, activePass))] ?? '';

  const rootVars = {
    height,
    '--comet-bg': mergedPalette.background,
    '--comet-cyan': mergedPalette.edge,
    '--comet-magenta': mergedPalette.hot,
    ...(fontFamily ? { '--comet-font': fontFamily } : {}),
    ...style,
  } as React.CSSProperties;

  return (
    <div
      ref={rootRef}
      className={`modui-comet-root ${lightMode ? 'modui-comet-root--light' : ''} ${className}`}
      style={rootVars}
    >
      {children ? <div className="modui-comet-content">{children}</div> : null}

      {stage !== 'complete' && (
        <div
          role="button"
          tabIndex={0}
          aria-label={
            stage === 'portal'
              ? loop
                ? 'Click to replay prism comet preloader'
                : 'Click to enter'
              : 'Loading prism comet preloader. Click to advance.'
          }
          className="modui-comet-overlay"
          onClick={handleAdvance}
          onKeyDown={handleKeyDown}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          {webglReady ? (
            <canvas ref={canvasRef} className="modui-comet-canvas" aria-hidden="true" />
          ) : (
            <div className="modui-comet-fallback" aria-hidden="true">
              <svg viewBox="-1.2 -1.2 2.4 2.4" className="modui-comet-fallback-star">
                <path
                  fill="currentColor"
                  d="M0-1C.07-.24.24-.07 1 0 .24.07.07.24 0 1-.07.24-.24.07-1 0-.24-.07-.07-.24 0-1Z"
                />
              </svg>
            </div>
          )}

          <div
            className="modui-comet-grid"
            style={{ opacity: showGrid ? 1 : 0 }}
            aria-hidden="true"
          />

          <div
            className={`modui-comet-bar modui-comet-bar--top ${showBars ? 'modui-comet-bar--open' : ''}`}
            aria-hidden="true"
          />
          <div
            className={`modui-comet-bar modui-comet-bar--bottom ${showBars ? 'modui-comet-bar--open' : ''}`}
            aria-hidden="true"
          />

          {hud && (
            <div
              className="modui-comet-hud"
              style={{ opacity: showHud ? 1 : 0 }}
              aria-hidden="true"
            >
              <div className="modui-comet-hud-meta">
                <span className="modui-comet-pass">{currentPassLabel}</span>
                <div className="modui-comet-segments">
                  {[0, 1, 2, 3].map((segIdx) => {
                    const fill = clampUnit((percent / 100) * 4 - segIdx);
                    return (
                      <span key={segIdx} className="modui-comet-segment">
                        <span
                          className="modui-comet-segment-fill"
                          style={{ transform: `scaleX(${fill})` }}
                        />
                      </span>
                    );
                  })}
                </div>
              </div>
              <div className="modui-comet-counter">
                {String(percent).padStart(3, '0')}
                <span className="modui-comet-counter-unit">%</span>
              </div>
            </div>
          )}

          <div
            className={`modui-comet-reveal ${showWordmark ? 'modui-comet-reveal--visible' : ''}`}
            aria-hidden={!showWordmark}
          >
            <h2 className="modui-comet-wordmark">
              {Array.from(word).map((ch, idx) => (
                <span
                  key={`${ch}-${idx}`}
                  className="modui-comet-char"
                  style={{ transitionDelay: `${idx * 42}ms` }}
                >
                  {ch === ' ' ? '\u00A0' : ch}
                </span>
              ))}
            </h2>
            {caption ? <p className="modui-comet-caption">{caption}</p> : null}
            <span className="modui-comet-hint">
              {loop ? 'Click to replay' : 'Click to enter'}
            </span>
          </div>

          <div ref={flashRef} className="modui-comet-flash" aria-hidden="true" />
          <span className="modui-comet-sr" aria-live="polite">
            {`${currentPassLabel.replace(/\n/g, ' ')} — ${percent}%`}
          </span>
        </div>
      )}
    </div>
  );
});

export default InteractivePrismCometPreloader;
