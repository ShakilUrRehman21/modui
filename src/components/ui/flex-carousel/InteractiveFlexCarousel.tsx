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
import './InteractiveFlexCarousel.css';

export type FlexPreset = 'liquid' | 'ribbon' | 'vortex' | 'arch';
export type FlexCurl = 'twist' | 'rise' | 'fall';
export type FlexIntro = 'rise' | 'bloom' | 'spin' | 'deal' | 'none';
export type FlexFit = 'natural' | 'portrait' | 'square' | 'landscape';
export type FlexTheme = 'obsidian' | 'porcelain';

export interface FlexCarouselItem {
  src: string;
  alt?: string;
  title?: string;
  subtitle?: string;
}

export interface InteractiveFlexCarouselProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  items?: FlexCarouselItem[];
  variant?: FlexTheme;
  preset?: FlexPreset;
  intro?: FlexIntro;
  cardHeight?: number;
  gap?: number;
  radius?: number;
  fit?: FlexFit;
  squeeze?: number;
  focusOnClick?: boolean;
  captions?: boolean;
  captureWheel?: boolean;
  autoplay?: boolean;
  interval?: number;
  bend?: number;
  dispersion?: number;
  tilt?: number;
  curl?: FlexCurl;
  followCursor?: boolean;
  soundEnabled?: boolean;
  compact?: boolean;
  onChange?: (index: number, item: FlexCarouselItem) => void;
  onSelect?: (index: number, item: FlexCarouselItem) => void;
  className?: string;
  style?: CSSProperties;
}

export interface InteractiveFlexCarouselHandle {
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  replayIntro: () => void;
}

interface PresetConfig {
  lensWidth: number;
  lensHeight: number;
  tilt: number;
  roundness: number;
  bend: number;
  reach: number;
  curl: FlexCurl;
  dispersion: number;
}

const PRESETS: Record<FlexPreset, PresetConfig> = {
  liquid: {
    lensWidth: 0.74,
    lensHeight: 1.18,
    tilt: 62,
    roundness: 1,
    bend: 0.34,
    reach: 0.38,
    curl: 'twist',
    dispersion: 0.45,
  },
  ribbon: {
    lensWidth: 0.8,
    lensHeight: 0.8,
    tilt: 0,
    roundness: 1,
    bend: 0.34,
    reach: 0.34,
    curl: 'twist',
    dispersion: 0.4,
  },
  vortex: {
    lensWidth: 0.7,
    lensHeight: 0.95,
    tilt: 30,
    roundness: 1,
    bend: 0.46,
    reach: 0.3,
    curl: 'twist',
    dispersion: 0.5,
  },
  arch: {
    lensWidth: 0.8,
    lensHeight: 0.8,
    tilt: 0,
    roundness: 1,
    bend: 0.3,
    reach: 0.36,
    curl: 'rise',
    dispersion: 0.4,
  },
};

export const DEFAULT_FLEX_ITEMS: FlexCarouselItem[] = [
  {
    src: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&q=80&auto=format&fit=crop',
    alt: 'Iridescent abstract glass sculpture',
    title: 'Iridescence',
    subtitle: 'Optical Form 01',
  },
  {
    src: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1000&q=80&auto=format&fit=crop',
    alt: 'Minimalist studio hardware composition',
    title: 'White Room',
    subtitle: 'Studio 02',
  },
  {
    src: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=1000&q=80&auto=format&fit=crop',
    alt: 'Fluid twisted chrome sculpture',
    title: 'Liquid Metal',
    subtitle: 'Chrome Study 03',
  },
  {
    src: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1000&q=80&auto=format&fit=crop',
    alt: 'Classical bust in dramatic studio light',
    title: 'Clay Study',
    subtitle: 'Studio 04',
  },
  {
    src: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1000&q=80&auto=format&fit=crop',
    alt: 'Minimalist product watch silhouette',
    title: 'Chronograph',
    subtitle: 'Edition 05',
  },
  {
    src: 'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=1000&q=80&auto=format&fit=crop',
    alt: 'Luminous gradient mesh wave',
    title: 'Aurora Fold',
    subtitle: 'Prism 06',
  },
  {
    src: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=1000&q=80&auto=format&fit=crop',
    alt: 'Anodized studio camera lens',
    title: 'Aperture',
    subtitle: 'Optics 07',
  },
  {
    src: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1000&q=80&auto=format&fit=crop',
    alt: 'Editorial tailored monochrome portrait',
    title: 'Monolith',
    subtitle: 'Profile 08',
  },
];

const FIT_RATIO: Record<string, number> = {
  portrait: 0.75,
  square: 1,
  landscape: 4 / 3,
};

const wrapDelta = (val: number, period: number) =>
  ((((val + period / 2) % period) + period) % period) - period / 2;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutCubic = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);
const easeOutQuint = (v: number) => 1 - Math.pow(1 - clamp01(v), 5);
const easeInOutCubic = (v: number) => {
  const t = clamp01(v);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

function createFallbackCardTexture(
  title: string,
  idx: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  const palettes = [
    ['#1e293b', '#3b82f6'],
    ['#27120b', '#f97316'],
    ['#052e16', '#10b981'],
    ['#2e1065', '#a855f7'],
  ];
  const [c1, c2] = palettes[idx % palettes.length];
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 512, 640);
    g.addColorStop(0, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 640);

    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.arc(256, 290, 140, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '600 28px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 256, 560);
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

function playDetentTick() {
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
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);
    gain.gain.setValueAtTime(0.015, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  } catch {
    // Ignore audio context restrictions
  }
}

// Pass 1: Card quad vertex/fragment shaders (original ModUI Three.js)
const CARD_VERT = /* glsl */ `
  varying vec2 vLocal;
  uniform vec4 uRect;
  uniform vec2 uResolution;

  void main() {
    // position.xy in [-0.5, 0.5]
    vLocal = vec2(position.x, -position.y) * uRect.zw;
    vec2 px = uRect.xy + vLocal;
    vec2 ndc = vec2(
      (px.x / max(uResolution.x, 1.0)) * 2.0 - 1.0,
      1.0 - (px.y / max(uResolution.y, 1.0)) * 2.0
    );
    gl_Position = vec4(ndc, 0.0, 1.0);
  }
`;

const CARD_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vLocal;

  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform vec2 uImageSize;
  uniform float uRadius;
  uniform float uAlpha;
  uniform float uShift;
  uniform float uDpr;

  float sdRoundBox(vec2 p, vec2 halfSize, float r) {
    vec2 q = abs(p) - halfSize + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    float r = min(uRadius, min(uSize.x, uSize.y) * 0.5);
    float d = sdRoundBox(vLocal, uSize * 0.5, r);
    float mask = clamp(0.5 - d * uDpr, 0.0, 1.0);
    if (mask <= 0.001) discard;

    vec2 local = vLocal / max(uSize, vec2(1.0)) + 0.5;
    float cardAspect = uSize.x / max(uSize.y, 1.0);
    float imgAspect = uImageSize.x / max(uImageSize.y, 1.0);
    vec2 scale = imgAspect > cardAspect
      ? vec2(cardAspect / imgAspect, 1.0)
      : vec2(1.0, imgAspect / cardAspect);
    scale /= 1.06;

    vec2 uv = vec2(local.x, 1.0 - local.y);
    uv = (uv - 0.5) * scale + 0.5;
    uv.x += uShift * (1.0 - scale.x) * 0.45;

    vec3 col = texture2D(uMap, clamp(uv, 0.0, 1.0)).rgb;
    float a = mask * uAlpha;
    gl_FragColor = vec4(col * a, a);
  }
`;

// Pass 2: Super-ellipse liquid-lens post-process shader (original ModUI Three.js)
const LENS_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const LENS_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uScene;
  uniform vec2 uResolution;
  uniform vec2 uCenter;
  uniform vec2 uHalf;
  uniform float uAngle;
  uniform float uExponent;
  uniform float uInner;
  uniform float uOuter;
  uniform float uFlow;
  uniform float uCurl;
  uniform float uDispersion;
  uniform float uStrength;
  uniform float uSceneAlpha;

  void main() {
    vec2 frag = vUv * uResolution;
    vec2 rel = frag - vec2(uCenter.x, uResolution.y - uCenter.y);

    float ca = cos(uAngle);
    float sa = sin(uAngle);
    vec2 local = vec2(ca * rel.x + sa * rel.y, -sa * rel.x + ca * rel.y);
    vec2 k = max(abs(local) / max(uHalf, vec2(1.0)), vec2(1e-5));

    float nd = pow(pow(k.x, uExponent) + pow(k.y, uExponent), 1.0 / uExponent);
    vec2 grad = pow(k, vec2(uExponent - 1.0)) * sign(local) / max(uHalf, vec2(1.0)) * pow(nd, 1.0 - uExponent);
    float glen = max(length(grad), 1e-6);
    float edge = (nd - 1.0) / glen;
    vec2 outward = grad / glen;
    vec2 normal = vec2(ca * outward.x - sa * outward.y, sa * outward.x + ca * outward.y);
    vec2 along = vec2(-normal.y, normal.x);

    float t = clamp((edge + uInner) / max(uInner + uOuter, 1.0), 0.0, 1.0);
    float ramp = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
    float slope = 16.0 * t * t * (1.0 - t) * (1.0 - t);

    float reachX = rel.x / max(uResolution.x * 0.5, 1.0);
    float side = smoothstep(0.02, 0.3, abs(reachX)) * (uCurl == 0.0 ? sign(reachX) : uCurl);

    float lift = ramp * side * uFlow * uStrength;
    vec2 swirl = along * along.y * side * slope * uFlow * uStrength * 0.48;
    vec2 edgePull = normal * slope * uFlow * uStrength * 0.18;
    vec2 drift = vec2(0.0, -lift) - swirl - edgePull;
    vec2 sampleUv = clamp(vUv + drift / max(uResolution, vec2(1.0)), 0.0, 1.0);

    vec2 spread = (vec2(0.0, side * slope * uFlow * uStrength) + edgePull * 0.65) / max(uResolution, vec2(1.0)) * uDispersion;
    float spreadPx = length(spread * uResolution);
    vec4 centerSample = texture2D(uScene, sampleUv);

    if (centerSample.a > 0.002 && spreadPx > 0.15) {
      vec3 base = centerSample.rgb / centerSample.a;
      vec3 acc = vec3(0.0);
      vec3 wsum = vec3(0.0);
      for (int i = 0; i < 12; i++) {
        float s = (float(i) + 0.5) / 12.0;
        vec4 tap = texture2D(uScene, clamp(sampleUv + spread * (s - 0.5), 0.0, 1.0));
        vec3 w = max(1.0 - abs(vec3(s) - vec3(0.15, 0.5, 0.85)) * 2.6, 0.0) * tap.a;
        acc += tap.rgb * (w / max(tap.a, 0.002));
        wsum += w;
      }
      vec3 split = mix(base, acc / max(wsum, vec3(1e-4)), clamp(wsum * 2.2, 0.0, 1.0));
      centerSample.rgb = mix(
        centerSample.rgb,
        clamp(split, 0.0, 1.0) * centerSample.a,
        smoothstep(0.15, 1.1, spreadPx)
      );
    }

    // Tactile glass-edge specular rim & frosted bevel along the super-ellipse boundary
    float rim = slope * uStrength * smoothstep(0.05, 0.45, abs(reachX));
    float sheen = pow(max(0.0, dot(normal, normalize(vec2(-0.6, 0.8)))), 2.0);
    vec3 glassRim = vec3(0.88, 0.94, 1.0) * rim * (0.14 + 0.22 * sheen) * centerSample.a;
    centerSample.rgb = clamp(centerSample.rgb + glassRim, 0.0, 1.0);

    gl_FragColor = centerSample * uSceneAlpha;
  }
`;

const OdometerDigits = ({ value }: { value: number }) => (
  <span className="modui-flx-digits">
    {String(value)
      .padStart(2, '0')
      .split('')
      .map((digit, i) => (
        <span key={i} className="modui-flx-digit">
          <span
            className="modui-flx-reel"
            style={{ transform: `translateY(${-Number(digit) * 10}%)` }}
          >
            {'0123456789'.split('').map((n) => (
              <span key={n}>{n}</span>
            ))}
          </span>
        </span>
      ))}
  </span>
);

export const InteractiveFlexCarousel = forwardRef<
  InteractiveFlexCarouselHandle,
  InteractiveFlexCarouselProps
>(function InteractiveFlexCarousel(
  {
    frameClock = globalThis,
    items = DEFAULT_FLEX_ITEMS,
    variant = 'obsidian',
    preset = 'liquid',
    intro = 'rise',
    cardHeight = 0.52,
    gap = 12,
    radius = 0,
    fit = 'natural',
    squeeze = 0.2,
    focusOnClick = true,
    captions = true,
    captureWheel = true,
    autoplay = false,
    interval = 4,
    bend,
    dispersion,
    tilt,
    curl,
    followCursor = false,
    soundEnabled = true,
    compact = false,
    onChange,
    onSelect,
    className = '',
    style,
  },
  ref
) {
  const safeItems = items.length > 0 ? items : DEFAULT_FLEX_ITEMS;
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [revealed, setRevealed] = useState(intro === 'none');
  const [focusOpen, setFocusOpen] = useState(false);

  const pBase = PRESETS[preset] ?? PRESETS.liquid;
  const configRef = useRef({
    intro,
    cardHeight,
    gap,
    radius,
    fit,
    squeeze,
    focusOnClick,
    captureWheel,
    autoplay,
    interval,
    lensWidth: pBase.lensWidth,
    lensHeight: pBase.lensHeight,
    roundness: pBase.roundness,
    reach: pBase.reach,
    bend: bend ?? pBase.bend,
    dispersion: dispersion ?? pBase.dispersion,
    tilt: tilt ?? pBase.tilt,
    curl: curl ?? pBase.curl,
    followCursor,
    soundEnabled,
  });

  configRef.current = {
    intro,
    cardHeight,
    gap,
    radius,
    fit,
    squeeze,
    focusOnClick,
    captureWheel,
    autoplay,
    interval,
    lensWidth: pBase.lensWidth,
    lensHeight: pBase.lensHeight,
    roundness: pBase.roundness,
    reach: pBase.reach,
    bend: bend ?? pBase.bend,
    dispersion: dispersion ?? pBase.dispersion,
    tilt: tilt ?? pBase.tilt,
    curl: curl ?? pBase.curl,
    followCursor,
    soundEnabled,
  };

  const apiRef = useRef<{
    step: (d: number) => void;
    goTo: (idx: number) => void;
    replayIntro: () => void;
  } | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      next: () => apiRef.current?.step(1),
      prev: () => apiRef.current?.step(-1),
      goTo: (idx: number) => apiRef.current?.goTo(idx),
      replayIntro: () => apiRef.current?.replayIntro(),
    }),
    []
  );

  useEffect(() => {
    const container = containerRef.current;
    const stage = stageRef.current;
    if (!container || !stage || typeof window === 'undefined') return undefined;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = stage.clientWidth || 640;
    let height = stage.clientHeight || 440;
    renderer.autoClear = false;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x000000, 0);
    const canvasEl = renderer.domElement;
    stage.appendChild(canvasEl);

    const rt = new THREE.WebGLRenderTarget(
      Math.max(2, Math.round(width * dpr)),
      Math.max(2, Math.round(height * dpr)),
      {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
      }
    );

    const sceneCards = new THREE.Scene();
    const camCards = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const cardGeo = new THREE.PlaneGeometry(1, 1);

    const sceneLens = new THREE.Scene();
    const camLens = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const lensGeo = new THREE.PlaneGeometry(2, 2);

    const cardMat = new THREE.ShaderMaterial({
      vertexShader: CARD_VERT,
      fragmentShader: CARD_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: {
        uMap: { value: null },
        uRect: { value: new THREE.Vector4(0, 0, 1, 1) },
        uResolution: { value: new THREE.Vector2(width, height) },
        uSize: { value: new THREE.Vector2(1, 1) },
        uImageSize: { value: new THREE.Vector2(1, 1) },
        uRadius: { value: 0 },
        uAlpha: { value: 1 },
        uShift: { value: 0 },
        uDpr: { value: dpr },
      },
    });
    const cardMesh = new THREE.Mesh(cardGeo, cardMat);
    sceneCards.add(cardMesh);

    const lensMat = new THREE.ShaderMaterial({
      vertexShader: LENS_VERT,
      fragmentShader: LENS_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: {
        uScene: { value: rt.texture },
        uResolution: { value: new THREE.Vector2(width, height) },
        uCenter: { value: new THREE.Vector2(width / 2, height / 2) },
        uHalf: { value: new THREE.Vector2(width * 0.37, width * 0.59) },
        uAngle: { value: (62 * Math.PI) / 180 },
        uExponent: { value: 2 },
        uInner: { value: 80 },
        uOuter: { value: 120 },
        uFlow: { value: 100 },
        uCurl: { value: 0 },
        uDispersion: { value: 0.05 },
        uStrength: { value: 1 },
        uSceneAlpha: { value: 1 },
      },
    });
    const lensMesh = new THREE.Mesh(lensGeo, lensMat);
    sceneLens.add(lensMesh);

    interface Slot {
      tex: THREE.Texture;
      fallback: THREE.CanvasTexture;
      aspect: number;
      imgW: number;
      imgH: number;
      dispose: () => void;
    }

    let disposed = false;
    const slots: Slot[] = safeItems.map((item, idx) => {
      const fb = createFallbackCardTexture(item.title || `Slide ${idx + 1}`, idx);
      const slot: Slot = {
        tex: fb,
        fallback: fb,
        aspect: 0.8,
        imgW: 512,
        imgH: 640,
        dispose: () => fb.dispose(),
      };
      if (item.src && typeof Image !== 'undefined') {
        const img = new Image();
        if (item.src.startsWith('http://') || item.src.startsWith('https://')) {
          img.crossOrigin = 'anonymous';
        }
        img.onload = () => {
          if (disposed) return;
          const tex = new THREE.Texture(img);
          tex.generateMipmaps = false;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          tex.needsUpdate = true;
          slot.tex = tex;
          slot.imgW = img.naturalWidth || 1;
          slot.imgH = img.naturalHeight || 1;
          slot.aspect = slot.imgW / slot.imgH;
          slot.dispose = () => {
            fb.dispose();
            tex.dispose();
          };
        };
        img.src = item.src;
      }
      return slot;
    });

    const reducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    let pos = 0;
    let vel = 0;
    let goal = 0;
    let mode: 'spring' | 'wheel' = 'spring';
    let wheelAt = 0;
    let currActive = 0;
    let energy = 0;
    let lastPos = 0;
    let interactedAt = -Infinity;
    let autoplayAt = performance.now();
    let lift = 1;

    const focus = { index: -1, target: 0, t: 0, v: 0, pending: -1 };
    const introState = {
      t: reducedMotion || intro === 'none' ? 1 : 0,
      done: reducedMotion || intro === 'none',
    };
    const lensPos = { x: width / 2, y: height / 2, vx: 0, vy: 0 };
    const ptr = {
      x: width / 2,
      y: height / 2,
      over: false,
      down: false,
      dragging: false,
      id: -1,
      startX: 0,
      startY: 0,
      startPos: 0,
      samples: [] as { x: number; t: number }[],
    };
    let hitBoxes: { idx: number; x0: number; x1: number; y0: number; y1: number }[] = [];

    const computeMetrics = () => {
      const c = configRef.current;
      const cardH = Math.max(40, c.cardHeight * height);
      const fixed = FIT_RATIO[c.fit];
      const widths = slots.map((s) => (fixed || s.aspect) * cardH);
      const centers: number[] = [];
      let cursor = 0;
      for (let i = 0; i < widths.length; i++) {
        centers.push(cursor + widths[i] / 2);
        cursor += widths[i] + c.gap;
      }
      return { cardH, widths, centers, gap: c.gap, loop: Math.max(cursor, 1) };
    };

    const findNearest = (m: ReturnType<typeof computeMetrics>, at: number) => {
      let best = 0;
      let bestD = Infinity;
      for (let i = 0; i < m.centers.length; i++) {
        const d = Math.abs(wrapDelta(m.centers[i] - at, m.loop));
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      return best;
    };

    const snapGoal = (m: ReturnType<typeof computeMetrics>, at: number) => {
      const i = findNearest(m, at);
      return at + wrapDelta(m.centers[i] - at, m.loop);
    };

    const step = (delta: number) => {
      const m = computeMetrics();
      let at = snapGoal(m, goal);
      let idx = findNearest(m, at);
      const n = m.centers.length;
      for (let k = 0; k < Math.abs(delta); k++) {
        const next = (idx + (delta > 0 ? 1 : n - 1)) % n;
        const dist =
          delta > 0
            ? m.widths[idx] / 2 + m.gap + m.widths[next] / 2
            : -(m.widths[next] / 2 + m.gap + m.widths[idx] / 2);
        at += dist;
        idx = next;
      }
      goal = at;
      mode = 'spring';
    };

    const goTo = (index: number) => {
      const m = computeMetrics();
      const i = ((index % m.centers.length) + m.centers.length) % m.centers.length;
      goal = goal + wrapDelta(m.centers[i] - goal, m.loop);
      mode = 'spring';
    };

    const closeFocus = () => {
      focus.pending = -1;
      if (focus.target === 0) return false;
      focus.target = 0;
      setFocusOpen(false);
      return true;
    };

    const openFocus = (index: number) => {
      focus.index = index;
      focus.pending = -1;
      focus.target = 1;
      setFocusOpen(true);
    };

    apiRef.current = {
      step,
      goTo,
      replayIntro: () => {
        if (!reducedMotion && configRef.current.intro !== 'none') {
          introState.t = 0;
          introState.done = false;
          setRevealed(false);
        }
      },
    };

    // Initial snap to slide 0 center
    {
      const m0 = computeMetrics();
      pos = m0.centers[0] ?? 0;
      goal = pos;
    }

    let rafId = 0;
    let isDocVisible = !document.hidden;
    let isStageVisible = true;
    let lastTime = performance.now();

    const syncSize = () => {
      if (!renderer || !stage) return;
      const curDpr = Math.min(window.devicePixelRatio || 1, 2);
      width = stage.clientWidth || 1;
      height = stage.clientHeight || 1;
      renderer.setPixelRatio(curDpr);
      renderer.setSize(width, height, false);
      rt.setSize(
        Math.max(2, Math.round(width * curDpr)),
        Math.max(2, Math.round(height * curDpr))
      );
    };
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    ro?.observe(stage);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([entry]) => {
            isStageVisible = entry.isIntersecting;
          })
        : null;
    io?.observe(stage);

    const onVis = () => {
      isDocVisible = !document.hidden;
      lastTime = performance.now();
    };
    document.addEventListener('visibilitychange', onVis);

    const renderFrame = (now: number) => {
      rafId = frameClock.requestAnimationFrame(renderFrame);
      if (!isDocVisible || !isStageVisible || !renderer) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const c = configRef.current;
      const m = computeMetrics();
      const n = slots.length;

      // Intro progress
      if (!introState.done) {
        introState.t = Math.min(1, introState.t + dt / 1.85);
        if (introState.t >= 1) {
          introState.done = true;
          setRevealed(true);
        }
      }

      if (mode === 'wheel' && now - wheelAt > 150) {
        goal = snapGoal(m, goal);
        mode = 'spring';
      }

      if (!ptr.dragging) {
        const k = mode === 'wheel' ? 80 : 55;
        const d = 2 * Math.sqrt(k);
        const sub = Math.ceil(dt / (1 / 240));
        const h = dt / sub;
        for (let s = 0; s < sub; s++) {
          const acc = k * (goal - pos) - d * vel;
          vel += acc * h;
          pos += vel * h;
        }
        if (Math.abs(goal - pos) < 0.05 && Math.abs(vel) < 0.5) {
          pos = goal;
          vel = 0;
        }
      }

      if (Math.abs(pos) > m.loop * 8) {
        const shift = Math.round(pos / m.loop) * m.loop;
        pos -= shift;
        goal -= shift;
        ptr.startPos -= shift;
      }

      const nearestIdx = findNearest(m, pos);
      if (nearestIdx !== currActive) {
        currActive = nearestIdx;
        setActiveIndex(nearestIdx);
        onChange?.(nearestIdx, safeItems[nearestIdx]);
        if (c.soundEnabled && introState.done) {
          playDetentTick();
        }
      }

      if (
        focus.pending >= 0 &&
        mode === 'spring' &&
        Math.abs(goal - pos) < 1.5 &&
        Math.abs(vel) < 30
      ) {
        if (nearestIdx === focus.pending) openFocus(nearestIdx);
        else focus.pending = -1;
      }

      if (
        c.autoplay &&
        !reducedMotion &&
        introState.done &&
        focus.target === 0 &&
        !ptr.over &&
        !ptr.down &&
        now - interactedAt > 2500 &&
        now - autoplayAt > c.interval * 1000
      ) {
        autoplayAt = now;
        step(1);
      }

      const travel = Math.abs(pos - lastPos) / dt;
      lastPos = pos;
      const eTarget = reducedMotion ? 0 : Math.min(travel / 2600, 1);
      energy += (eTarget - energy) * (1 - Math.exp(-dt / (eTarget > energy ? 0.07 : 0.35)));

      // Focus spring
      const fk = 64;
      focus.v += (fk * (focus.target - focus.t) - 2 * Math.sqrt(fk) * focus.v) * dt;
      focus.t += focus.v * dt;
      if (Math.abs(focus.target - focus.t) < 0.0005 && Math.abs(focus.v) < 0.001) {
        focus.t = focus.target;
        focus.v = 0;
      }
      const focusAmt = clamp01(focus.t);
      const focusEase = easeInOutCubic(focusAmt);
      const fw = focus.index >= 0 && focus.index < n ? m.widths[focus.index] : m.cardH;
      const fScale = Math.max(
        1,
        Math.min(1.3, (height * 0.84) / m.cardH, (width * 0.92) / fw)
      );
      const nextLift = 1 + (fScale - 1) * focusEase;
      if (Math.abs(nextLift - lift) > 0.0005) {
        lift = nextLift;
        container.style.setProperty('--flx-lift', lift.toFixed(4));
      }

      // Lens spring follow
      const homeX = width / 2;
      const homeY = height / 2;
      const aimX = c.followCursor && ptr.over && !ptr.dragging && focus.target === 0 ? ptr.x : homeX;
      const aimY = c.followCursor && ptr.over && !ptr.dragging && focus.target === 0 ? ptr.y : homeY;
      const lk = 110;
      const lc = 2 * Math.sqrt(lk) * 0.8;
      lensPos.vx += (lk * (aimX - lensPos.x) - lc * lensPos.vx) * dt;
      lensPos.vy += (lk * (aimY - lensPos.y) - lc * lensPos.vy) * dt;
      lensPos.x += lensPos.vx * dt;
      lensPos.y += lensPos.vy * dt;

      // Pass 1: Render cards into RenderTarget
      const curDpr = renderer.getPixelRatio();
      cardMat.uniforms.uResolution.value.set(width, height);
      cardMat.uniforms.uDpr.value = curDpr;
      cardMat.uniforms.uRadius.value = c.radius;

      const shrink = 1 - clamp01(c.squeeze) * energy;
      const draws: {
        idx: number;
        rel: number;
        x: number;
        y: number;
        cw: number;
        ch: number;
        alpha: number;
      }[] = [];

      const introT = introState.t;
      const introStrength =
        c.intro === 'none' ? 1 : easeInOutCubic((introT - 0.25) / 0.7);

      for (let i = 0; i < n; i++) {
        const w = m.widths[i];
        const baseRel = wrapDelta(m.centers[i] - pos, m.loop);
        for (let k = -2; k <= 2; k++) {
          const rel = baseRel + k * m.loop;
          if (Math.abs(rel) - w / 2 > width + 40) continue;

          let fxX = 0;
          let fxY = 0;
          let fxScale = 1;
          let fxAlpha = 1;

          if (!introState.done) {
            const delay = Math.min(Math.abs(rel) / (width * 0.6), 1) * 0.34;
            const local = clamp01((introT - delay) / 0.6);
            if (c.intro === 'rise') {
              fxAlpha = clamp01(local * 4);
              fxY = (1 - easeOutQuint(local)) * height * 0.58;
              fxScale = 0.55 + 0.45 * easeInOutCubic((local - 0.18) / 0.82);
            } else if (c.intro === 'bloom') {
              fxAlpha = easeOutCubic(local);
              fxScale = 0.9 + 0.1 * fxAlpha;
            } else if (c.intro === 'deal') {
              fxAlpha = easeOutCubic(local * 2);
              fxX = -rel * (1 - easeOutCubic(local));
            }
          }

          let x = homeX + rel + fxX;
          let scale = shrink * fxScale;
          let alpha = fxAlpha;

          if (focusAmt > 0) {
            if (i === focus.index && Math.abs(rel) < w) {
              scale *= 1 + (fScale - 1) * focusEase;
            } else {
              const order = Math.min(Math.abs(rel) / width, 1) * 0.25;
              const part = easeInOutCubic(focusAmt * 1.25 - order);
              x += Math.sign(rel) * part * width * 0.7;
              alpha *= 1 - part;
            }
          }

          const cw = w * scale;
          if (alpha <= 0.001 || x + cw / 2 < -40 || x - cw / 2 > width + 40) continue;
          draws.push({
            idx: i,
            rel,
            x,
            y: homeY + fxY,
            cw,
            ch: m.cardH * scale,
            alpha,
          });
        }
      }

      draws.sort((a, b) => Math.abs(b.rel) - Math.abs(a.rel));

      renderer.setRenderTarget(rt);
      renderer.clear();
      hitBoxes = [];

      for (const draw of draws) {
        const slot = slots[draw.idx];
        cardMat.uniforms.uMap.value = slot.tex;
        cardMat.uniforms.uRect.value.set(draw.x, draw.y, draw.cw + 2, draw.ch + 2);
        cardMat.uniforms.uSize.value.set(draw.cw, draw.ch);
        cardMat.uniforms.uImageSize.value.set(slot.imgW, slot.imgH);
        cardMat.uniforms.uAlpha.value = draw.alpha;
        cardMat.uniforms.uShift.value = reducedMotion
          ? 0
          : Math.max(-1, Math.min(1, draw.rel / (width * 0.75)));
        renderer.render(sceneCards, camCards);

        hitBoxes.push({
          idx: draw.idx,
          x0: draw.x - draw.cw / 2,
          x1: draw.x + draw.cw / 2,
          y0: draw.y - draw.ch / 2,
          y1: draw.y + draw.ch / 2,
        });
      }

      // Pass 2: Liquid super-ellipse lens to screen
      renderer.setRenderTarget(null);
      renderer.clear();

      const halfW = Math.max((c.lensWidth * width) / 2, 1);
      const halfH = Math.max((c.lensHeight * width) / 2, 1);
      const inner = Math.max(4, c.reach * (halfW + halfH) * 0.5);

      lensMat.uniforms.uResolution.value.set(width, height);
      lensMat.uniforms.uCenter.value.set(lensPos.x, lensPos.y);
      lensMat.uniforms.uHalf.value.set(halfW, halfH);
      lensMat.uniforms.uAngle.value = (c.tilt * Math.PI) / 180;
      lensMat.uniforms.uExponent.value = 2 + Math.pow(1 - clamp01(c.roundness), 1.5) * 10;
      lensMat.uniforms.uInner.value = inner;
      lensMat.uniforms.uOuter.value = inner * 1.6;
      lensMat.uniforms.uFlow.value = c.bend * (halfW + halfH) * 0.72;
      lensMat.uniforms.uCurl.value = c.curl === 'rise' ? 1 : c.curl === 'fall' ? -1 : 0;
      lensMat.uniforms.uDispersion.value = c.dispersion * 0.22;
      lensMat.uniforms.uStrength.value = introStrength * (1 - focusEase);
      lensMat.uniforms.uSceneAlpha.value = 1;

      renderer.render(sceneLens, camLens);

      // Update hover cursor attribute
      if (ptr.over && !ptr.dragging && introState.done && c.focusOnClick) {
        const hit = hitBoxes.find(
          (b) => ptr.x >= b.x0 && ptr.x <= b.x1 && ptr.y >= b.y0 && ptr.y <= b.y1
        );
        if (focus.target > 0) container.setAttribute('data-hover', 'close');
        else if (hit) container.setAttribute('data-hover', 'open');
        else container.removeAttribute('data-hover');
      } else {
        container.removeAttribute('data-hover');
      }
    };

    rafId = frameClock.requestAnimationFrame(renderFrame);

    // Input handlers
    const localPoint = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      return [e.clientX - rect.left, e.clientY - rect.top];
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== undefined && e.button > 0) return;
      introState.t = 1;
      introState.done = true;
      setRevealed(true);
      const [x, y] = localPoint(e);
      ptr.down = true;
      ptr.id = e.pointerId;
      ptr.startX = x;
      ptr.startY = y;
      ptr.x = x;
      ptr.y = y;
      ptr.startPos = pos;
      ptr.dragging = false;
      ptr.samples = [{ x, t: performance.now() }];
      interactedAt = performance.now();
      if (Math.abs(vel) > 40) {
        goal = pos;
        vel = 0;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const [x, y] = localPoint(e);
      ptr.x = x;
      ptr.y = y;
      ptr.over = true;
      if (ptr.down && e.pointerId === ptr.id) {
        const dx = x - ptr.startX;
        if (!ptr.dragging && Math.abs(dx) > 5) {
          ptr.dragging = true;
          ptr.startX = x;
          ptr.startPos = pos;
          closeFocus();
          try {
            container.setPointerCapture(e.pointerId);
          } catch {
            // Ignore capture error
          }
          container.setAttribute('data-dragging', 'true');
        }
        if (ptr.dragging) {
          pos = ptr.startPos - (x - ptr.startX);
          goal = pos;
          vel = 0;
          const now = performance.now();
          ptr.samples.push({ x, t: now });
          while (ptr.samples.length > 2 && now - ptr.samples[0].t > 100) {
            ptr.samples.shift();
          }
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!ptr.down || e.pointerId !== ptr.id) return;
      ptr.down = false;
      container.removeAttribute('data-dragging');
      const m = computeMetrics();
      interactedAt = performance.now();

      if (ptr.dragging) {
        ptr.dragging = false;
        const now = performance.now();
        const first = ptr.samples[0];
        const last = ptr.samples[ptr.samples.length - 1];
        let v = 0;
        if (first && last && last.t > first.t && now - last.t < 70) {
          v = -((last.x - first.x) / (last.t - first.t)) * 1000;
        }
        vel = v;
        const landing = snapGoal(m, pos + v * 0.32);
        goal = landing;
        if (Math.abs(v) > 400 && Math.abs(landing - pos) < 1) {
          step(v > 0 ? 1 : -1);
        }
        mode = 'spring';
        return;
      }

      if (closeFocus()) return;
      const [x, y] = localPoint(e);
      const hit = hitBoxes.find((b) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1);
      if (!hit) return;

      if (hit.idx === currActive && Math.abs(goal - pos) < 2) {
        onSelect?.(hit.idx, safeItems[hit.idx]);
        if (configRef.current.focusOnClick) openFocus(hit.idx);
      } else {
        const rel = (hit.x0 + hit.x1) / 2 - width / 2;
        goal = snapGoal(m, pos + rel);
        mode = 'spring';
        if (configRef.current.focusOnClick) focus.pending = hit.idx;
      }
    };

    const onPointerLeave = () => {
      ptr.over = false;
    };

    const onWheel = (e: WheelEvent) => {
      const c = configRef.current;
      if (e.ctrlKey) return;
      let dx = e.deltaX;
      const dy = e.deltaY;
      if (e.shiftKey && Math.abs(dx) < Math.abs(dy)) dx = dy;
      const horiz = Math.abs(dx) > Math.abs(dy);
      if (!horiz && !c.captureWheel) return;
      e.preventDefault();
      introState.t = 1;
      introState.done = true;
      setRevealed(true);
      interactedAt = performance.now();
      if (closeFocus()) return;
      const delta = Math.max(-120, Math.min(120, horiz ? dx : dy));
      goal += delta * 1.25;
      mode = 'wheel';
      wheelAt = performance.now();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        closeFocus();
        interactedAt = performance.now();
        step(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        closeFocus();
        interactedAt = performance.now();
        step(-1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        closeFocus();
        goTo(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        closeFocus();
        goTo(slots.length - 1);
      } else if (e.key === 'Escape') {
        if (closeFocus()) e.preventDefault();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (closeFocus()) return;
        onSelect?.(currActive, safeItems[currActive]);
        if (configRef.current.focusOnClick) openFocus(currActive);
      }
    };

    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerup', onPointerUp);
    container.addEventListener('pointerleave', onPointerLeave);
    container.addEventListener('wheel', onWheel, { passive: false });
    container.addEventListener('keydown', onKeyDown);

    return () => {
      disposed = true;
      frameClock.cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointerleave', onPointerLeave);
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('keydown', onKeyDown);
      canvasEl.remove();
      cardGeo.dispose();
      cardMat.dispose();
      lensGeo.dispose();
      lensMat.dispose();
      rt.dispose();
      slots.forEach((s) => s.dispose());
      renderer?.dispose();
    };
  }, [safeItems, intro]);

  const current = safeItems[activeIndex] ?? safeItems[0];
  const label = current?.title || current?.alt || `Slide ${activeIndex + 1}`;

  return (
    <div
      ref={containerRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Flex Carousel"
      tabIndex={0}
      className={`modui-flx ${variant === 'porcelain' ? 'modui-flx--porcelain' : ''} ${className}`.trim()}
      style={
        {
          '--flx-half': `${Math.min(Math.max(cardHeight, 0.1), 0.9) * 50}%`,
          ...(compact ? { minHeight: 260 } : null),
          ...style,
        } as CSSProperties
      }
    >
      <div ref={stageRef} className="modui-flx-stage" />

      {!compact && captions && current && revealed && (
        <div className="modui-flx-caption" aria-hidden="true">
          <span key={activeIndex} className="modui-flx-title">
            {current.title || current.alt}
            {current.subtitle && (
              <span className="modui-flx-subtitle">{current.subtitle}</span>
            )}
          </span>
          <span
            className="modui-flx-count"
            data-hidden={focusOpen ? 'true' : undefined}
          >
            <OdometerDigits value={activeIndex + 1} />
            <span>/</span>
            <span>{String(safeItems.length).padStart(2, '0')}</span>
          </span>
        </div>
      )}

      <div className="modui-flx-live" aria-live="polite" aria-atomic="true">
        {`${label}, ${activeIndex + 1} of ${safeItems.length}`}
      </div>
    </div>
  );
});
