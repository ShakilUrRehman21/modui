import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import './InteractiveWebGLOpticalCausticsHero.css';

export type OpticalCausticsVariant =
  | 'ocean-caustics'
  | 'cobalt-pool'
  | 'emerald-lagoon'
  | 'porcelain-caustics';

export interface InteractiveWebGLOpticalCausticsHeroProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  /** Color theme for Voronoi optical caustics and hero typography */
  variant?: OpticalCausticsVariant;
  /** Animation speed multiplier */
  speed?: number;
  /** Caustic pattern scale (2 to 5) */
  causticScale?: number;
  /** Hero kicker badge text */
  kicker?: string;
  /** Hero headline text */
  headline?: string;
  /** Hero subtitle text */
  subtitle?: string;
  /** Optional primary CTA button label */
  ctaLabel?: string;
  /** Callback fired when CTA is clicked */
  onCtaClick?: () => void;
  /** Enable Web Audio harmonic chime on click surge */
  soundEnabled?: boolean;
  /** Compact sizing tuned for Explorer card previews */
  compact?: boolean;
  /** Custom hero foreground content */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractiveWebGLOpticalCausticsHeroHandle {
  triggerCausticSurge: () => void;
  reset: () => void;
}

interface CausticPalette {
  bg: [number, number, number];
  c1: [number, number, number];
  c2: [number, number, number];
  isLight: number;
}

const PALETTES: Record<OpticalCausticsVariant, CausticPalette> = {
  'ocean-caustics': {
    bg: [0.015, 0.03, 0.08],
    c1: [0.22, 0.56, 1.0],
    c2: [0.16, 0.92, 0.84],
    isLight: 0,
  },
  'cobalt-pool': {
    bg: [0.02, 0.025, 0.065],
    c1: [0.32, 0.48, 1.0],
    c2: [0.58, 0.72, 1.0],
    isLight: 0,
  },
  'emerald-lagoon': {
    bg: [0.01, 0.04, 0.045],
    c1: [0.14, 0.84, 0.68],
    c2: [0.24, 0.92, 0.88],
    isLight: 0,
  },
  'porcelain-caustics': {
    bg: [0.93, 0.96, 1.0],
    c1: [0.14, 0.46, 0.96],
    c2: [0.08, 0.76, 0.72],
    isLight: 1,
  },
};

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uScale;
  uniform float uPulse;
  uniform float uIsLight;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform vec3 uBgColor;
  uniform vec3 uColor1;
  uniform vec3 uColor2;

  vec2 hash2(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return fract(sin(p) * 43758.5453);
  }

  float voronoi(vec2 x, float t) {
    vec2 n = floor(x);
    vec2 f = fract(x);
    float m = 8.0;
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        vec2 o = hash2(n + g);
        o = 0.5 + 0.42 * sin(t + 6.2831 * o);
        vec2 r = g + o - f;
        m = min(m, dot(r, r));
      }
    }
    return sqrt(m);
  }

  void main() {
    float asp = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (vUv - 0.5) * vec2(asp, 1.0);
    vec2 ptr = (uPointer - 0.5) * vec2(asp, 1.0);
    float d = length(p - ptr);
    float rip = exp(-d * 3.0) * (0.35 + uPulse * 0.55);

    float t = uTime * 0.65;
    vec2 q = p * uScale + normalize(p - ptr + vec2(0.0001)) * rip * 0.4;
    float v1 = pow(voronoi(q, t), 2.4);
    float v2 = pow(voronoi(q * 1.15 + vec2(0.03, -0.02), t * 0.9 + 1.5), 2.4);
    float c = clamp(v1 * 0.7 + v2 * 0.65, 0.0, 1.2);

    vec3 col;
    if (uIsLight > 0.5) {
      col = mix(uBgColor, mix(uColor1, uColor2, v1), clamp(c * 0.48, 0.0, 0.65));
    } else {
      col = uBgColor + mix(uColor1, uColor2, v2) * c * (0.95 + uPulse * 0.6);
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

function playCausticChime() {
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
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.16);

    gain.gain.setValueAtTime(0.02, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.23);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveWebGLOpticalCausticsHero = forwardRef<
  InteractiveWebGLOpticalCausticsHeroHandle,
  InteractiveWebGLOpticalCausticsHeroProps
>(function InteractiveWebGLOpticalCausticsHero(
  {
    frameClock = globalThis,
    variant = 'ocean-caustics',
    speed = 1,
    causticScale = 3.2,
    kicker = 'Optical Caustics Shader',
    headline = 'Fluid clarity in every interaction',
    subtitle = 'Dual-layer Voronoi light interference with chromatic dispersion and pointer ripple distortion.',
    ctaLabel = 'Explore Now →',
    onCtaClick,
    soundEnabled = true,
    compact = false,
    children,
    className = '',
    style,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const pointerTargetRef = useRef({ x: 0.5, y: 0.5 });
  const pointerCurrentRef = useRef({ x: 0.5, y: 0.5 });
  const pulseRef = useRef(0);

  const configRef = useRef({ variant, speed, causticScale });
  configRef.current = { variant, speed, causticScale };

  const triggerCausticSurge = useCallback(() => {
    pulseRef.current = 1.0;
    if (soundEnabled) {
      playCausticChime();
    }
  }, [soundEnabled]);

  const reset = useCallback(() => {
    pointerTargetRef.current = { x: 0.5, y: 0.5 };
    pulseRef.current = 0;
  }, []);

  useImperativeHandle(ref, () => ({ triggerCausticSurge, reset }), [
    triggerCausticSurge,
    reset,
  ]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof window === 'undefined') return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = stage.clientWidth || (compact ? 280 : 640);
    const height = stage.clientHeight || (compact ? 180 : 360);

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    const canvasEl = renderer.domElement;
    stage.appendChild(canvasEl);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);

    const pal = PALETTES[configRef.current.variant];
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uScale: { value: configRef.current.causticScale },
        uPulse: { value: 0 },
        uIsLight: { value: pal.isLight },
        uResolution: { value: new THREE.Vector2(width * dpr, height * dpr) },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
        uBgColor: { value: new THREE.Color(...pal.bg) },
        uColor1: { value: new THREE.Color(...pal.c1) },
        uColor2: { value: new THREE.Color(...pal.c2) },
      },
    });

    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    const reducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    let rafId = 0;
    let isDocVisible = !document.hidden;
    let isStageVisible = true;
    const shouldRun = () => isDocVisible && isStageVisible;
    const startLoop = () => {
      if (!rafId && shouldRun()) rafId = frameClock.requestAnimationFrame(renderFrame);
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

    let elapsed = 0;
    let lastTime = performance.now();

    const syncSize = () => {
      if (!renderer || !stage) return;
      const w = stage.clientWidth || 1;
      const h = stage.clientHeight || 1;
      renderer.setSize(w, h, false);
      material.uniforms.uResolution.value.set(w * dpr, h * dpr);
    };

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(syncSize)
        : null;
    observer?.observe(stage);

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;

      const {
        variant: v,
        speed: spd,
        causticScale: scale,
      } = configRef.current;
      if (!reducedMotion) {
        elapsed += dt * spd;
      }

      const pc = pointerCurrentRef.current;
      const pt = pointerTargetRef.current;
      pc.x += (pt.x - pc.x) * 0.08;
      pc.y += (pt.y - pc.y) * 0.08;
      pulseRef.current *= 0.94;

      const activePal = PALETTES[v];
      material.uniforms.uTime.value = elapsed;
      material.uniforms.uScale.value = scale;
      material.uniforms.uPulse.value = pulseRef.current;
      material.uniforms.uIsLight.value = activePal.isLight;
      material.uniforms.uPointer.value.set(pc.x, pc.y);
      material.uniforms.uBgColor.value.setRGB(...activePal.bg);
      material.uniforms.uColor1.value.setRGB(...activePal.c1);
      material.uniforms.uColor2.value.setRGB(...activePal.c2);

      renderer?.render(scene, camera);
      rafId = shouldRun() ? frameClock.requestAnimationFrame(renderFrame) : 0;
    };

    rafId = frameClock.requestAnimationFrame(renderFrame);

    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', onVisChange);
      io?.disconnect();
      observer?.disconnect();
      geometry.dispose();
      material.dispose();
      renderer?.dispose();
      if (canvasEl.parentNode === stage) {
        stage.removeChild(canvasEl);
      }
    };
  }, [compact]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    pointerTargetRef.current = {
      x: (e.clientX - rect.left) / Math.max(rect.width, 1),
      y: 1 - (e.clientY - rect.top) / Math.max(rect.height, 1),
    };
  };

  const handlePointerLeave = () => {
    pointerTargetRef.current = { x: 0.5, y: 0.5 };
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerCausticSurge();
    }
  };

  return (
    <div
      ref={containerRef}
      className={[
        'webgl-optical-caustics-hero',
        `woc--${variant}`,
        compact ? 'woc--compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div
        ref={stageRef}
        role="button"
        aria-label="Interactive WebGL Optical Caustics Hero"
        tabIndex={0}
        className="woc-stage"
        data-webgl-fallback={webglUnavailable ? 'true' : undefined}
        onClick={triggerCausticSurge}
        onKeyDown={handleKeyDown}
      >
        {webglUnavailable && (
          <div className="woc-fallback-bg" aria-hidden="true" />
        )}
      </div>

      <div className="woc-overlay">
        {children ?? (
          <>
            {kicker && <span className="woc-kicker">{kicker}</span>}
            {headline && <h2 className="woc-title">{headline}</h2>}
            {subtitle && <p className="woc-sub">{subtitle}</p>}
            {ctaLabel && (
              <button
                type="button"
                className="woc-cta"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerCausticSurge();
                  onCtaClick?.();
                }}
              >
                {ctaLabel}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
});
