import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import './InteractiveWebGLAuroraBackdrop.css';

export type AuroraBackdropVariant =
  | 'cobalt-aurora'
  | 'emerald-borealis'
  | 'solar-horizon'
  | 'porcelain-aurora';

export interface InteractiveWebGLAuroraBackdropProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  /** Color theme for aurora bands and hero typography */
  variant?: AuroraBackdropVariant;
  /** Aurora animation speed multiplier */
  speed?: number;
  /** Aurora band intensity (0.5 to 1.6) */
  intensity?: number;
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

export interface InteractiveWebGLAuroraBackdropHandle {
  triggerSurge: () => void;
  reset: () => void;
}

interface AuroraPalette {
  bg: [number, number, number];
  c1: [number, number, number];
  c2: [number, number, number];
  c3: [number, number, number];
  isLight: number;
}

const PALETTES: Record<AuroraBackdropVariant, AuroraPalette> = {
  'cobalt-aurora': {
    bg: [0.025, 0.03, 0.06],
    c1: [0.32, 0.48, 1.0],
    c2: [0.18, 0.88, 0.68],
    c3: [0.62, 0.36, 1.0],
    isLight: 0,
  },
  'emerald-borealis': {
    bg: [0.015, 0.045, 0.045],
    c1: [0.16, 0.84, 0.6],
    c2: [0.15, 0.78, 0.94],
    c3: [0.36, 0.48, 1.0],
    isLight: 0,
  },
  'solar-horizon': {
    bg: [0.055, 0.025, 0.04],
    c1: [0.96, 0.56, 0.14],
    c2: [0.94, 0.34, 0.56],
    c3: [0.58, 0.38, 1.0],
    isLight: 0,
  },
  'porcelain-aurora': {
    bg: [0.97, 0.98, 1.0],
    c1: [0.22, 0.48, 0.96],
    c2: [0.08, 0.76, 0.62],
    c3: [0.54, 0.38, 0.96],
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
  uniform float uIntensity;
  uniform float uPulse;
  uniform float uIsLight;
  uniform vec2 uPointer;
  uniform vec3 uBgColor;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform vec3 uColor3;

  float wave(vec2 p, float t) {
    return sin(p.x * 3.1 + t * 0.9 + sin(p.y * 2.2 - t * 0.6))
         + 0.5 * cos(p.x * 5.3 - t * 1.1 + p.y * 3.4);
  }

  void main() {
    vec2 uv = vUv;
    float dist = length(uv - uPointer);
    float warp = exp(-dist * 3.8) * (0.35 + uPulse * 0.45);
    float w1 = wave(uv + vec2(warp * 0.4, 0.0), uTime);
    float w2 = wave(uv * 1.4 - vec2(0.0, warp * 0.3), uTime * 0.75 + 2.0);

    float band1 = exp(-abs(uv.y - (0.58 + w1 * 0.14)) * 5.2);
    float band2 = exp(-abs(uv.y - (0.46 + w2 * 0.16)) * 6.0);
    float pointerGlow = exp(-dist * 4.2) * 0.34;

    vec3 col;
    if (uIsLight > 0.5) {
      float b1 = smoothstep(0.05, 0.95, band1);
      float b2 = smoothstep(0.05, 0.95, band2);
      vec3 sky = vec3(0.75, 0.85, 1.0);
      vec3 mint = vec3(0.68, 0.93, 0.86);
      vec3 lav = vec3(0.83, 0.77, 1.0);
      col = uBgColor;
      col = mix(col, sky, clamp(b1 * 0.65 * uIntensity, 0.0, 0.75));
      col = mix(col, mint, clamp(b2 * 0.58 * uIntensity, 0.0, 0.7));
      col = mix(col, lav, clamp(b1 * b2 * 0.72 * uIntensity, 0.0, 0.75));
      col = mix(col, vec3(0.58, 0.74, 1.0), clamp(pointerGlow * (0.9 + uPulse * 0.8), 0.0, 0.5));
    } else {
      col = uBgColor
        + uColor1 * band1 * (0.85 + uPulse * 0.5) * uIntensity
        + uColor2 * band2 * 0.75 * uIntensity
        + uColor3 * band1 * band2 * 0.85 * uIntensity
        + uColor1 * pointerGlow;
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

function playAuroraChord() {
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
    [329.63, 493.88].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.16);

      gain.gain.setValueAtTime(0.022, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.23);
    });
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveWebGLAuroraBackdrop = forwardRef<
  InteractiveWebGLAuroraBackdropHandle,
  InteractiveWebGLAuroraBackdropProps
>(function InteractiveWebGLAuroraBackdrop(
  {
    frameClock = globalThis,
    variant = 'cobalt-aurora',
    speed = 1,
    intensity = 1,
    kicker = 'WebGL Aurora Shader',
    headline = 'Ship interfaces that feel alive at 60fps',
    subtitle = 'Real-time multi-octave aurora shader with pointer-reactive energy waves.',
    ctaLabel = 'Get Started →',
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

  const configRef = useRef({ variant, speed, intensity });
  configRef.current = { variant, speed, intensity };

  const triggerSurge = useCallback(() => {
    pulseRef.current = 1.0;
    if (soundEnabled) {
      playAuroraChord();
    }
  }, [soundEnabled]);

  const reset = useCallback(() => {
    pointerTargetRef.current = { x: 0.5, y: 0.5 };
    pulseRef.current = 0;
  }, []);

  useImperativeHandle(ref, () => ({ triggerSurge, reset }), [
    triggerSurge,
    reset,
  ]);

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

    const width = stage.clientWidth || (compact ? 280 : 640);
    const height = stage.clientHeight || (compact ? 180 : 360);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    stage.innerHTML = '';
    stage.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);

    const pal = PALETTES[configRef.current.variant];
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: configRef.current.intensity },
        uPulse: { value: 0 },
        uIsLight: { value: pal.isLight },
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
      if (rafId) { frameClock.cancelAnimationFrame(rafId); rafId = 0; }
    };
    const onVisChange = () => {
      isDocVisible = !document.hidden;
      if (shouldRun()) startLoop(); else stopLoop();
    };
    document.addEventListener('visibilitychange', onVisChange);
    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([entry]) => {
          isStageVisible = entry.isIntersecting;
          if (shouldRun()) startLoop(); else stopLoop();
        }, { rootMargin: '120px 0px' })
      : null;
    io?.observe(stage);
    let elapsed = 0;
    let lastTime = performance.now();

    const syncSize = () => {
      if (!renderer || !stage) return;
      const w = stage.clientWidth || 1;
      const h = stage.clientHeight || 1;
      renderer.setSize(w, h, false);
    };

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(syncSize)
        : null;
    observer?.observe(stage);

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;

      const { variant: v, speed: spd, intensity: inten } = configRef.current;
      if (!reducedMotion) {
        elapsed += dt * spd;
      }

      const pc = pointerCurrentRef.current;
      const pt = pointerTargetRef.current;
      pc.x += (pt.x - pc.x) * 0.07;
      pc.y += (pt.y - pc.y) * 0.07;
      pulseRef.current *= 0.93;

      const activePal = PALETTES[v];
      material.uniforms.uTime.value = elapsed;
      material.uniforms.uIntensity.value = inten;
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
      triggerSurge();
    }
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Interactive WebGL Aurora Backdrop"
      tabIndex={0}
      className={[
        'webgl-aurora-backdrop',
        `wab--${variant}`,
        compact ? 'wab--compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={triggerSurge}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={stageRef}
        className="wab-stage"
        data-webgl-fallback={webglUnavailable ? 'true' : undefined}
      >
        {webglUnavailable && (
          <div className="wab-fallback-bg" aria-hidden="true" />
        )}
      </div>

      <div className="wab-overlay">
        {children ?? (
          <>
            {kicker && <span className="wab-kicker">{kicker}</span>}
            {headline && <h2 className="wab-title">{headline}</h2>}
            {subtitle && <p className="wab-sub">{subtitle}</p>}
            {ctaLabel && (
              <button
                type="button"
                className="wab-cta"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerSurge();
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
