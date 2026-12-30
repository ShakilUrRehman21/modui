import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import './InteractiveWebGLKaleidoPrismHero.css';

export type KaleidoPrismVariant =
  | 'prism-cobalt'
  | 'emerald-facet'
  | 'ultraviolet-cut'
  | 'porcelain-prism';

export interface InteractiveWebGLKaleidoPrismHeroProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  /** Color theme for optical kaleidoscope facets and hero typography */
  variant?: KaleidoPrismVariant;
  /** Animation speed multiplier */
  speed?: number;
  /** Number of mirror symmetry folds (4, 6, or 8) */
  folds?: number;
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
  /** Enable Web Audio harmonic chime on symmetry pulse */
  soundEnabled?: boolean;
  /** Compact sizing tuned for Explorer card previews */
  compact?: boolean;
  /** Custom hero foreground content */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractiveWebGLKaleidoPrismHeroHandle {
  triggerSymmetryPulse: () => void;
  reset: () => void;
}

interface KaleidoPalette {
  bg: [number, number, number];
  c1: [number, number, number];
  c2: [number, number, number];
  c3: [number, number, number];
  isLight: number;
}

const PALETTES: Record<KaleidoPrismVariant, KaleidoPalette> = {
  'prism-cobalt': {
    bg: [0.02, 0.025, 0.055],
    c1: [0.34, 0.54, 1.0],
    c2: [0.2, 0.88, 0.74],
    c3: [0.72, 0.42, 1.0],
    isLight: 0,
  },
  'emerald-facet': {
    bg: [0.015, 0.035, 0.04],
    c1: [0.14, 0.84, 0.64],
    c2: [0.18, 0.76, 0.96],
    c3: [0.46, 0.96, 0.8],
    isLight: 0,
  },
  'ultraviolet-cut': {
    bg: [0.03, 0.018, 0.055],
    c1: [0.68, 0.36, 1.0],
    c2: [0.96, 0.34, 0.62],
    c3: [0.36, 0.58, 1.0],
    isLight: 0,
  },
  'porcelain-prism': {
    bg: [0.95, 0.96, 0.99],
    c1: [0.22, 0.48, 0.96],
    c2: [0.1, 0.74, 0.68],
    c3: [0.58, 0.38, 0.96],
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
  uniform float uFolds;
  uniform float uPulse;
  uniform float uIsLight;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform vec3 uBgColor;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform vec3 uColor3;

  void main() {
    float asp = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (vUv - 0.5) * vec2(asp, 1.0);
    vec2 ptr = (uPointer - 0.5) * vec2(asp, 1.0);

    float r = length(p);
    float a = atan(p.y, p.x) + ptr.x * 0.65 + uTime * 0.14;

    float seg = 6.2831853 / max(uFolds, 2.0);
    a = mod(a, seg);
    a = abs(a - seg * 0.5);
    vec2 kp = vec2(cos(a), sin(a)) * r;

    float w = sin(kp.x * 9.0 - uTime * 0.8 + uPulse * 2.2) * cos(kp.y * 9.0 + uTime * 0.6);
    float facets = smoothstep(0.0, 0.85, abs(w));

    vec3 tint = mix(uColor1, mix(uColor2, uColor3, 0.5 + 0.5 * sin(r * 6.0 - uTime)), facets);

    vec3 col;
    if (uIsLight > 0.5) {
      col = mix(uBgColor, tint, clamp(facets * 0.48, 0.0, 0.65));
    } else {
      col = uBgColor + tint * facets * (0.78 + uPulse * 0.45) * exp(-r * 0.55);
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

function playKaleidoChime() {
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
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.14);

    gain.gain.setValueAtTime(0.02, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveWebGLKaleidoPrismHero = forwardRef<
  InteractiveWebGLKaleidoPrismHeroHandle,
  InteractiveWebGLKaleidoPrismHeroProps
>(function InteractiveWebGLKaleidoPrismHero(
  {
    frameClock = globalThis,
    variant = 'prism-cobalt',
    speed = 1,
    folds = 6,
    kicker = '6-Fold Kaleido Prism',
    headline = 'Symmetry engineered for impact',
    subtitle = 'Optical mirror-prism folding smooth light waves into crisp geometric facets that rotate with your pointer.',
    ctaLabel = 'Launch Studio →',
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

  const configRef = useRef({ variant, speed, folds });
  configRef.current = { variant, speed, folds };

  const triggerSymmetryPulse = useCallback(() => {
    pulseRef.current = 1.0;
    if (soundEnabled) {
      playKaleidoChime();
    }
  }, [soundEnabled]);

  const reset = useCallback(() => {
    pointerTargetRef.current = { x: 0.5, y: 0.5 };
    pulseRef.current = 0;
  }, []);

  useImperativeHandle(ref, () => ({ triggerSymmetryPulse, reset }), [
    triggerSymmetryPulse,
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
        uFolds: { value: configRef.current.folds },
        uPulse: { value: 0 },
        uIsLight: { value: pal.isLight },
        uResolution: { value: new THREE.Vector2(width * dpr, height * dpr) },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
        uBgColor: { value: new THREE.Color(...pal.bg) },
        uColor1: { value: new THREE.Color(...pal.c1) },
        uColor2: { value: new THREE.Color(...pal.c2) },
        uColor3: { value: new THREE.Color(...pal.c3) },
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

      const { variant: v, speed: spd, folds: f } = configRef.current;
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
      material.uniforms.uFolds.value = f;
      material.uniforms.uPulse.value = pulseRef.current;
      material.uniforms.uIsLight.value = activePal.isLight;
      material.uniforms.uPointer.value.set(pc.x, pc.y);
      material.uniforms.uBgColor.value.setRGB(...activePal.bg);
      material.uniforms.uColor1.value.setRGB(...activePal.c1);
      material.uniforms.uColor2.value.setRGB(...activePal.c2);
      material.uniforms.uColor3.value.setRGB(...activePal.c3);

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
      triggerSymmetryPulse();
    }
  };

  return (
    <div
      ref={containerRef}
      className={[
        'webgl-kaleido-prism-hero',
        `wkp--${variant}`,
        compact ? 'wkp--compact' : '',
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
        aria-label="Interactive WebGL Kaleido Prism Hero"
        tabIndex={0}
        className="wkp-stage"
        data-webgl-fallback={webglUnavailable ? 'true' : undefined}
        onClick={triggerSymmetryPulse}
        onKeyDown={handleKeyDown}
      >
        {webglUnavailable && (
          <div className="wkp-fallback-bg" aria-hidden="true" />
        )}
      </div>

      <div className="wkp-overlay">
        {children ?? (
          <>
            {kicker && <span className="wkp-kicker">{kicker}</span>}
            {headline && <h2 className="wkp-title">{headline}</h2>}
            {subtitle && <p className="wkp-sub">{subtitle}</p>}
            {ctaLabel && (
              <button
                type="button"
                className="wkp-cta"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerSymmetryPulse();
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
