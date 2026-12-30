import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import * as THREE from 'three';
import './InteractiveHalftoneReveal.css';

export type HalftoneMode = 'mono' | 'duotone' | 'color';
export type HalftoneShape =
  | 'dot'
  | 'ellipse'
  | 'square'
  | 'diamond'
  | 'line'
  | 'cross';

export interface InteractiveHalftoneRevealProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  src?: string;
  mode?: HalftoneMode;
  shape?: HalftoneShape;
  cellSize?: number;
  angle?: number;
  dotScale?: number;
  inkColor?: string;
  accentColor?: string;
  paperColor?: string;
  contrast?: number;
  brightness?: number;
  invert?: boolean;
  roughness?: number;
  misregistration?: number;
  revealRadius?: number;
  wander?: boolean;
  intro?: boolean;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
  style?: CSSProperties;
}

export interface InteractiveHalftoneRevealHandle {
  replay: () => void;
  triggerBurst: () => void;
}

const DEFAULT_IMAGE = '/halftone-portrait.png';

const SHAPE_INDEX: Record<HalftoneShape, number> = {
  dot: 0,
  ellipse: 1,
  square: 2,
  diamond: 3,
  line: 4,
  cross: 5,
};

function setHexColorSrgb(target: THREE.Color, hex: string) {
  const clean = hex.replace('#', '');
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    target.setRGB(r, g, b);
  } else {
    target.set(hex);
  }
}

const MODE_INDEX: Record<HalftoneMode, number> = {
  mono: 0,
  duotone: 1,
  color: 2,
};

function createFallbackPortraitTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Transparent background (zero box edges)
    ctx.clearRect(0, 0, 768, 768);

    // Sculptural 3D-lit sphere cutout
    const orb = ctx.createRadialGradient(295, 255, 20, 384, 370, 260);
    orb.addColorStop(0, '#ffffff');
    orb.addColorStop(0.28, '#e2e8f0');
    orb.addColorStop(0.66, '#475569');
    orb.addColorStop(1, '#09090b');
    ctx.fillStyle = orb;
    ctx.beginPath();
    ctx.arc(384, 370, 225, 0, Math.PI * 2);
    ctx.fill();

    // Sweeping studio accent ribbon
    const accent = ctx.createLinearGradient(140, 560, 620, 180);
    accent.addColorStop(0, '#ff4f2a');
    accent.addColorStop(0.5, '#f59e0b');
    accent.addColorStop(1, '#2563eb');
    ctx.strokeStyle = accent;
    ctx.lineWidth = 44;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(384, 370, 285, -Math.PI * 0.22, Math.PI * 0.78);
    ctx.stroke();

    // Floating highlight rim arc
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(384, 370, 285, Math.PI * 1.05, Math.PI * 1.55);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

// Original ModUI GLSL ES 1.00 Halftone Print & Cursor Reveal shader
const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uTexture;
  uniform vec2 uResolution;
  uniform vec2 uImageSize;
  uniform float uCellSize;
  uniform float uAngleRad;
  uniform float uDotScale;
  uniform float uContrast;
  uniform float uBrightness;
  uniform float uInvert;
  uniform float uRoughness;
  uniform float uMisreg;
  uniform vec3 uInkColor;
  uniform vec3 uAccentColor;
  uniform vec3 uPaperColor;
  uniform float uMode;
  uniform float uShape;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uRevealRadius;
  uniform float uIntro;
  uniform float uBurstTime;
  uniform vec2 uBurstCenter;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  vec2 computeMediaUv(vec2 uv) {
    float canvasAspect = uResolution.x / max(uResolution.y, 1.0);
    float imgAspect = uImageSize.x / max(uImageSize.y, 1.0);
    vec2 scale = vec2(1.0, 1.0);

    if (canvasAspect > imgAspect) scale.x = canvasAspect / imgAspect;
    else scale.y = imgAspect / canvasAspect;

    return (uv - 0.5) * scale + 0.5;
  }

  float calcLuma(vec3 c) {
    return dot(c, vec3(0.299, 0.587, 0.114));
  }

  vec3 gradeColor(vec3 c) {
    vec3 g = (c - 0.5) * uContrast + 0.5 + uBrightness;
    g = clamp(g, 0.0, 1.0);
    if (uInvert > 0.5) g = 1.0 - g;
    return g;
  }

  mat2 rot2d(float a) {
    float s = sin(a);
    float c = cos(a);
    return mat2(c, -s, s, c);
  }

  float shapeMask(vec2 localUv, float density, float aa, float jitter) {
    vec2 p = localUv - 0.5;
    float r = clamp(density, 0.0, 1.15) * 0.52 * uDotScale;
    float roughOffset = (jitter - 0.5) * 0.14 * uRoughness;

    float d = 1.0;
    if (uShape < 0.5) {
      d = length(p) - (r + roughOffset);
    } else if (uShape < 1.5) {
      d = length(p * vec2(0.82, 1.24)) - (r + roughOffset);
    } else if (uShape < 2.5) {
      vec2 q = abs(p) - vec2(r * 0.92 + roughOffset);
      d = max(q.x, q.y);
    } else if (uShape < 3.5) {
      d = (abs(p.x) + abs(p.y)) * 0.72 - (r + roughOffset);
    } else if (uShape < 4.5) {
      d = abs(p.y) - (r * 0.85 + roughOffset);
    } else {
      float arm = r * 0.95 + roughOffset;
      float thick = r * 0.34;
      float h = max(abs(p.x) - arm, abs(p.y) - thick);
      float v = max(abs(p.y) - arm, abs(p.x) - thick);
      d = min(h, v);
    }

    return 1.0 - smoothstep(-aa, aa, d);
  }

  vec4 sampleScreen(vec2 fragPx, float angle, vec2 offsetPx) {
    float cell = max(uCellSize, 3.0);
    vec2 shifted = fragPx + offsetPx;
    mat2 R = rot2d(angle);
    mat2 Rinv = rot2d(-angle);
    vec2 grid = (R * shifted) / cell;
    vec2 cellIdx = floor(grid);
    vec2 local = fract(grid);

    vec2 cellCenterPx = Rinv * ((cellIdx + 0.5) * cell);
    vec2 cellMediaUv = clamp(computeMediaUv(cellCenterPx / max(uResolution, vec2(1.0))), 0.0, 1.0);
    vec4 texel = texture2D(uTexture, cellMediaUv);
    float whiteCut = 1.0 - smoothstep(0.94, 0.99, min(texel.r, min(texel.g, texel.b)));
    float alpha = texel.a * whiteCut;
    vec3 sampledRgb = gradeColor(texel.rgb);

    float inkDensity = (1.0 - calcLuma(sampledRgb)) * alpha;
    float aa = max(1.1 / cell, 0.025);
    float jitter = hash21(cellIdx + floor(local * 5.0) * 0.13);
    float mask = shapeMask(local, sqrt(max(inkDensity, 0.0)), aa, jitter) * alpha;

    return vec4(sampledRgb, mask);
  }

  void main() {
    vec2 fragPx = vUv * uResolution;
    vec2 mediaUv = computeMediaUv(vUv);

    if (mediaUv.x < 0.0 || mediaUv.x > 1.0 || mediaUv.y < 0.0 || mediaUv.y > 1.0) {
      gl_FragColor = vec4(uPaperColor, 1.0);
      return;
    }

    vec4 photoTexel = texture2D(uTexture, mediaUv);
    float photoWhiteCut = 1.0 - smoothstep(0.94, 0.99, min(photoTexel.r, min(photoTexel.g, photoTexel.b)));
    vec3 photoColor = mix(uPaperColor, photoTexel.rgb, photoTexel.a * photoWhiteCut);
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    // Cursor reveal mask
    vec2 toPtr = (vUv - uPointer) * vec2(aspect, 1.0);
    float distPtr = length(toPtr);
    float hoverReveal = smoothstep(uRevealRadius, uRevealRadius * 0.22, distPtr) * uPointerActive;

    // Click burst rippling ring (no negative-base pow)
    float burstReveal = 0.0;
    if (uBurstTime > 0.0 && uBurstTime < 1.6) {
      vec2 toBurst = (vUv - uBurstCenter) * vec2(aspect, 1.0);
      float bd = length(toBurst);
      float ringPos = uBurstTime * 0.72;
      float dRing = (bd - ringPos) / 0.14;
      float ring = exp(-dRing * dRing);
      burstReveal = ring * (1.0 - uBurstTime / 1.6) * 0.92;
    }

    // Center-out intro animation
    vec2 fromCenter = (vUv - 0.5) * vec2(aspect, 1.0);
    float centerDist = length(fromCenter) / max(0.75 * max(aspect, 1.0), 0.5);
    float introMask = smoothstep(centerDist * 0.85, centerDist * 0.85 + 0.18, uIntro * 1.15);

    vec3 printCol = uPaperColor;
    vec2 misOffset = vec2(uMisreg * uCellSize * 0.65, -uMisreg * uCellSize * 0.4);

    if (uMode < 0.5) {
      vec4 s = sampleScreen(fragPx, uAngleRad, vec2(0.0));
      printCol = mix(uPaperColor, uInkColor, s.a * introMask);
    } else if (uMode < 1.5) {
      vec4 sA = sampleScreen(fragPx, uAngleRad, -misOffset * 0.5);
      vec4 sB = sampleScreen(fragPx, uAngleRad + 0.5236, misOffset * 0.5);
      float warmBias = clamp((sB.r - sB.b) * 1.4 + 0.45, 0.0, 1.0);
      printCol = mix(uPaperColor, uAccentColor, sB.a * introMask * warmBias * 0.92);
      printCol = mix(printCol, uInkColor, sA.a * introMask * 0.94);
    } else {
      vec4 sR = sampleScreen(fragPx, uAngleRad, -misOffset);
      vec4 sG = sampleScreen(fragPx, uAngleRad + 0.2618, vec2(0.0));
      vec4 sB = sampleScreen(fragPx, uAngleRad + 0.7854, misOffset);
      float mR = sR.a * introMask;
      float mG = sG.a * introMask;
      float mB = sB.a * introMask;
      vec3 plateInk = vec3(
        mix(uPaperColor.r, sR.r, mR),
        mix(uPaperColor.g, sG.g, mG),
        mix(uPaperColor.b, sB.b, mB)
      );
      float avgMask = max(mR, max(mG, mB));
      printCol = mix(uPaperColor, plateInk, avgMask);
    }

    float revealAmount = clamp(max(hoverReveal, burstReveal), 0.0, 1.0);
    vec3 finalCol = mix(printCol, photoColor, revealAmount);

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

function playPrintClick() {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const holder = AudioCtx as unknown as { __moduiSharedCtx?: AudioContext };
    if (!holder.__moduiSharedCtx || holder.__moduiSharedCtx.state === 'closed') {
      holder.__moduiSharedCtx = new AudioCtx();
    }
    const ctx = holder.__moduiSharedCtx;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.09);
    gain.gain.setValueAtTime(0.02, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveHalftoneReveal = forwardRef<
  InteractiveHalftoneRevealHandle,
  InteractiveHalftoneRevealProps
>(function InteractiveHalftoneReveal(
  {
    frameClock = globalThis,
    src = DEFAULT_IMAGE,
    mode = 'mono',
    shape = 'dot',
    cellSize = 4,
    angle = 45,
    dotScale = 1,
    inkColor = '#120f17',
    accentColor = '#ff4f2a',
    paperColor = '#ffffff',
    contrast = 1.15,
    brightness = 0,
    invert = false,
    roughness = 0,
    misregistration = 0,
    revealRadius = 0.24,
    wander = true,
    intro = true,
    soundEnabled = true,
    compact = false,
    className = '',
    style,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const pointerTargetRef = useRef({ x: 0.5, y: 0.5, active: 0 });
  const pointerCurrentRef = useRef({ x: 0.5, y: 0.5, active: 0 });
  const lastMoveTimeRef = useRef(0);
  const introRef = useRef(intro ? 0 : 1);
  const burstRef = useRef({ time: -1, x: 0.5, y: 0.5 });

  const configRef = useRef({
    mode,
    shape,
    cellSize,
    angle,
    dotScale,
    inkColor,
    accentColor,
    paperColor,
    contrast,
    brightness,
    invert,
    roughness,
    misregistration,
    revealRadius,
    wander,
  });
  configRef.current = {
    mode,
    shape,
    cellSize,
    angle,
    dotScale,
    inkColor,
    accentColor,
    paperColor,
    contrast,
    brightness,
    invert,
    roughness,
    misregistration,
    revealRadius,
    wander,
  };

  const triggerBurst = useCallback(
    (nx?: number, ny?: number) => {
      burstRef.current = {
        time: 0.001,
        x: nx ?? pointerCurrentRef.current.x,
        y: ny ?? pointerCurrentRef.current.y,
      };
      if (soundEnabled) {
        playPrintClick();
      }
    },
    [soundEnabled]
  );

  const replay = useCallback(() => {
    introRef.current = 0;
    if (soundEnabled) {
      playPrintClick();
    }
  }, [soundEnabled]);

  useImperativeHandle(
    ref,
    () => ({
      replay,
      triggerBurst: () => triggerBurst(0.5, 0.5),
    }),
    [replay, triggerBurst]
  );

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof window === 'undefined') return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = stage.clientWidth || 640;
    const height = stage.clientHeight || 440;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    const canvasEl = renderer.domElement;
    stage.appendChild(canvasEl);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);

    const fallbackTex = createFallbackPortraitTexture();
    let activeTex: THREE.Texture = fallbackTex;
    let disposed = false;

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uTexture: { value: activeTex },
        uResolution: { value: new THREE.Vector2(width, height) },
        uImageSize: { value: new THREE.Vector2(768, 768) },
        uCellSize: { value: cellSize * Math.min(window.devicePixelRatio || 1, 2) },
        uAngleRad: { value: (angle * Math.PI) / 180 },
        uDotScale: { value: dotScale },
        uContrast: { value: contrast },
        uBrightness: { value: brightness },
        uInvert: { value: invert ? 1 : 0 },
        uRoughness: { value: roughness },
        uMisreg: { value: misregistration },
        uInkColor: { value: new THREE.Color(inkColor) },
        uAccentColor: { value: new THREE.Color(accentColor) },
        uPaperColor: { value: new THREE.Color(paperColor) },
        uMode: { value: MODE_INDEX[mode] },
        uShape: { value: SHAPE_INDEX[shape] },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
        uPointerActive: { value: 0 },
        uRevealRadius: { value: revealRadius },
        uIntro: { value: intro ? 0 : 1 },
        uBurstTime: { value: -1 },
        uBurstCenter: { value: new THREE.Vector2(0.5, 0.5) },
      },
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    // Load real image when provided (avoid setting crossOrigin on same-origin paths)
    if (src) {
      const img = new Image();
      if (src.startsWith('http://') || src.startsWith('https://')) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => {
        if (disposed) return;
        const loadedTex = new THREE.Texture(img);
        loadedTex.generateMipmaps = false;
        loadedTex.minFilter = THREE.LinearFilter;
        loadedTex.magFilter = THREE.LinearFilter;
        loadedTex.wrapS = THREE.ClampToEdgeWrapping;
        loadedTex.wrapT = THREE.ClampToEdgeWrapping;
        loadedTex.needsUpdate = true;
        activeTex = loadedTex;
        material.uniforms.uTexture.value = loadedTex;
        material.uniforms.uImageSize.value.set(
          img.naturalWidth || 1,
          img.naturalHeight || 1
        );
        renderer?.render(scene, camera);
      };
      img.onerror = () => {
        // Keep crisp built-in procedural fallback texture
      };
      img.src = src;
    }

    const reducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reducedMotion) {
      introRef.current = 1;
    }

    let rafId = 0;
    let isDocVisible = !document.hidden;
    let isStageVisible = true;
    let elapsed = 0;
    let lastTime = performance.now();

    const shouldRun = () => isDocVisible && isStageVisible;
    const startLoop = () => {
      if (!rafId && shouldRun()) {
        lastTime = performance.now();
        rafId = frameClock.requestAnimationFrame(renderFrame);
      }
    };
    const stopLoop = () => {
      if (rafId) {
        frameClock.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisChange = () => {
      isDocVisible = !document.hidden;
      if (shouldRun()) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVisChange);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isStageVisible = entry.isIntersecting;
              if (shouldRun()) startLoop();
              else stopLoop();
            },
            { rootMargin: '120px 0px' }
          )
        : null;
    io?.observe(stage);

    const syncSize = () => {
      if (!renderer || !stage) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = stage.clientWidth || 1;
      const h = stage.clientHeight || 1;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      material.uniforms.uResolution.value.set(w * dpr, h * dpr);
      renderer.render(scene, camera);
    };
    renderer.setClearColor(0x000000, 0);
    syncSize();

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(syncSize)
        : null;
    ro?.observe(stage);

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;
      elapsed += dt;

      const c = configRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (introRef.current < 1) {
        introRef.current = Math.min(1, introRef.current + dt * 1.15);
      }

      if (burstRef.current.time > 0) {
        burstRef.current.time += dt;
        if (burstRef.current.time > 1.6) burstRef.current.time = -1;
      }

      const pt = pointerTargetRef.current;
      const pc = pointerCurrentRef.current;
      const idle = now - lastMoveTimeRef.current > 2400;

      if (!reducedMotion && c.wander && (pt.active < 0.1 || idle)) {
        const wx = 0.5 + Math.sin(elapsed * 0.65) * 0.28;
        const wy = 0.5 + Math.cos(elapsed * 0.48) * 0.22;
        pc.x += (wx - pc.x) * 0.04;
        pc.y += (wy - pc.y) * 0.04;
        pc.active += (0.85 - pc.active) * 0.04;
      } else {
        pc.x += (pt.x - pc.x) * 0.14;
        pc.y += (pt.y - pc.y) * 0.14;
        pc.active += (pt.active - pc.active) * 0.1;
      }

      material.uniforms.uCellSize.value = Math.max(3, c.cellSize) * dpr;
      material.uniforms.uAngleRad.value = (c.angle * Math.PI) / 180;
      material.uniforms.uDotScale.value = c.dotScale;
      material.uniforms.uContrast.value = c.contrast;
      material.uniforms.uBrightness.value = c.brightness;
      material.uniforms.uInvert.value = c.invert ? 1 : 0;
      material.uniforms.uRoughness.value = c.roughness;
      material.uniforms.uMisreg.value = c.misregistration;
      setHexColorSrgb(material.uniforms.uInkColor.value, c.inkColor);
      setHexColorSrgb(material.uniforms.uAccentColor.value, c.accentColor);
      setHexColorSrgb(material.uniforms.uPaperColor.value, c.paperColor);
      material.uniforms.uMode.value = MODE_INDEX[c.mode];
      material.uniforms.uShape.value = SHAPE_INDEX[c.shape];
      material.uniforms.uPointer.value.set(pc.x, pc.y);
      material.uniforms.uPointerActive.value = pc.active;
      material.uniforms.uRevealRadius.value = c.revealRadius;
      material.uniforms.uIntro.value = introRef.current;
      material.uniforms.uBurstTime.value = burstRef.current.time;
      material.uniforms.uBurstCenter.value.set(
        burstRef.current.x,
        burstRef.current.y
      );

      renderer?.render(scene, camera);
      rafId = shouldRun() ? frameClock.requestAnimationFrame(renderFrame) : 0;
    };

    rafId = frameClock.requestAnimationFrame(renderFrame);

    return () => {
      disposed = true;
      stopLoop();
      document.removeEventListener('visibilitychange', onVisChange);
      io?.disconnect();
      ro?.disconnect();
      canvasEl.remove();
      geometry.dispose();
      material.dispose();
      fallbackTex.dispose();
      if (activeTex !== fallbackTex) activeTex.dispose();
      renderer?.dispose();
    };
  }, [src]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    pointerTargetRef.current = {
      x: (e.clientX - rect.left) / Math.max(rect.width, 1),
      y: 1 - (e.clientY - rect.top) / Math.max(rect.height, 1),
      active: 1,
    };
    lastMoveTimeRef.current = performance.now();
  };

  const handlePointerLeave = () => {
    pointerTargetRef.current.active = 0;
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    triggerBurst(
      (e.clientX - rect.left) / Math.max(rect.width, 1),
      1 - (e.clientY - rect.top) / Math.max(rect.height, 1)
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerBurst(0.5, 0.5);
    }
  };

  return (
    <div
      ref={containerRef}
      role="button"
      aria-label="Interactive Halftone Reveal"
      tabIndex={0}
      className={`modui-hrv ${className}`.trim()}
      style={{
        ['--hrv-paper' as string]: paperColor,
        ['--hrv-accent' as string]: accentColor,
        ...(compact ? { minHeight: 260 } : null),
        ...style,
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={stageRef}
        className="modui-hrv-stage"
        data-webgl-fallback={webglUnavailable ? 'true' : undefined}
      >
        {webglUnavailable && (
          <div className="modui-hrv-fallback" aria-hidden="true" />
        )}
      </div>

      {!compact && (
        <span className="modui-hrv-badge">
          {mode} · {shape} · move cursor / click
        </span>
      )}
    </div>
  );
});
