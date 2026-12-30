import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import './InteractiveWebGLSilkShader.css';

export type SilkShaderVariant =
  | 'cobalt-silk'
  | 'emerald-silk'
  | 'obsidian-chrome'
  | 'porcelain-silk';

export interface InteractiveWebGLSilkShaderProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  /** Color theme for silk folds and hero typography */
  variant?: SilkShaderVariant;
  /** Animation speed multiplier */
  speed?: number;
  /** Silk fold frequency scale */
  scale?: number;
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
  /** Enable Web Audio harmonic chime on click/ripple */
  soundEnabled?: boolean;
  /** Compact sizing tuned for Explorer card previews */
  compact?: boolean;
  /** Custom hero foreground content (replaces default hero copy) */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractiveWebGLSilkShaderHandle {
  triggerRipple: () => void;
  reset: () => void;
}

interface SilkPalette {
  base: [number, number, number];
  primary: [number, number, number];
  accent: [number, number, number];
  isLight: number;
}

const PALETTES: Record<SilkShaderVariant, SilkPalette> = {
  'cobalt-silk': {
    base: [0.03, 0.04, 0.08],
    primary: [0.24, 0.38, 0.92],
    accent: [0.16, 0.78, 0.66],
    isLight: 0,
  },
  'emerald-silk': {
    base: [0.02, 0.06, 0.06],
    primary: [0.1, 0.68, 0.5],
    accent: [0.14, 0.76, 0.9],
    isLight: 0,
  },
  'obsidian-chrome': {
    base: [0.04, 0.045, 0.06],
    primary: [0.42, 0.46, 0.56],
    accent: [0.84, 0.87, 0.94],
    isLight: 0,
  },
  'porcelain-silk': {
    base: [0.97, 0.98, 1.0],
    primary: [0.76, 0.84, 0.97],
    accent: [0.72, 0.91, 0.87],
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
  uniform vec2 uRes;
  uniform vec2 uPointer;
  uniform vec3 uBaseColor;
  uniform vec3 uPrimaryColor;
  uniform vec3 uAccentColor;

  void main() {
    vec2 uv = (vUv * 2.0 - 1.0) * uScale;
    uv.x *= uRes.x / max(uRes.y, 1.0);
    vec2 p = (uPointer * 2.0 - 1.0) * uScale;
    p.x *= uRes.x / max(uRes.y, 1.0);

    float d = length(uv - p);
    float ripple = sin(d * 9.0 - uTime * 5.0) * exp(-d * 2.0) * (0.18 + uPulse * 0.38);

    float f = sin(uv.x * 2.6 + uTime * 0.8 + sin(uv.y * 2.3 - uTime * 0.6))
            + cos(uv.y * 3.0 - uTime * 0.7 + uv.x * 1.4)
            + ripple * 4.0;

    float sheen = smoothstep(-0.5, 1.5, f);
    float ridge = pow(max(0.0, sin(f * 2.2)), 4.0);

    vec3 col;
    if (uIsLight > 0.5) {
      vec3 foldTone = mix(uPrimaryColor, uAccentColor, 0.5 + 0.5 * sin(uv.x + uTime * 0.5));
      col = mix(uBaseColor, foldTone, sheen * 0.78);
      col = mix(col, vec3(1.0), ridge * 0.62);
    } else {
      col = mix(uBaseColor, uPrimaryColor, sheen * 0.68)
          + mix(uPrimaryColor, uAccentColor, 0.5 + 0.5 * sin(uv.x + uTime * 0.5)) * ridge * 0.52;
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

function playSilkTone() {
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
    osc.frequency.setValueAtTime(293.66, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.14);

    gain.gain.setValueAtTime(0.028, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveWebGLSilkShader = forwardRef<
  InteractiveWebGLSilkShaderHandle,
  InteractiveWebGLSilkShaderProps
>(function InteractiveWebGLSilkShader(
  {
    frameClock = globalThis,
    variant = 'cobalt-silk',
    speed = 1,
    scale = 1,
    kicker = 'Liquid Silk Shader',
    headline = 'Fluid depth for modern product launches',
    subtitle = 'Zero-texture procedural silk folds rendered directly on the GPU.',
    ctaLabel = 'Explore Docs →',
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

  const configRef = useRef({ variant, speed, scale });
  configRef.current = { variant, speed, scale };

  const triggerRipple = useCallback(() => {
    pulseRef.current = 1.0;
    if (soundEnabled) {
      playSilkTone();
    }
  }, [soundEnabled]);

  const reset = useCallback(() => {
    pointerTargetRef.current = { x: 0.5, y: 0.5 };
    pulseRef.current = 0;
  }, []);

  useImperativeHandle(ref, () => ({ triggerRipple, reset }), [
    triggerRipple,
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
        uScale: { value: configRef.current.scale },
        uPulse: { value: 0 },
        uIsLight: { value: pal.isLight },
        uRes: { value: new THREE.Vector2(width, height) },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
        uBaseColor: { value: new THREE.Color(...pal.base) },
        uPrimaryColor: { value: new THREE.Color(...pal.primary) },
        uAccentColor: { value: new THREE.Color(...pal.accent) },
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
      material.uniforms.uRes.value.set(w, h);
    };

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(syncSize)
        : null;
    observer?.observe(stage);

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;

      const { variant: v, speed: spd, scale: scl } = configRef.current;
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
      material.uniforms.uScale.value = scl;
      material.uniforms.uPulse.value = pulseRef.current;
      material.uniforms.uIsLight.value = activePal.isLight;
      material.uniforms.uPointer.value.set(pc.x, pc.y);
      material.uniforms.uBaseColor.value.setRGB(...activePal.base);
      material.uniforms.uPrimaryColor.value.setRGB(...activePal.primary);
      material.uniforms.uAccentColor.value.setRGB(...activePal.accent);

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
      triggerRipple();
    }
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Interactive WebGL Silk Shader"
      tabIndex={0}
      className={[
        'webgl-silk-shader',
        `wss--${variant}`,
        compact ? 'wss--compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={triggerRipple}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={stageRef}
        className="wss-stage"
        data-webgl-fallback={webglUnavailable ? 'true' : undefined}
      >
        {webglUnavailable && (
          <div className="wss-fallback-bg" aria-hidden="true" />
        )}
      </div>

      <div className="wss-overlay">
        {children ?? (
          <>
            {kicker && <span className="wss-kicker">{kicker}</span>}
            {headline && <h2 className="wss-title">{headline}</h2>}
            {subtitle && <p className="wss-sub">{subtitle}</p>}
            {ctaLabel && (
              <button
                type="button"
                className="wss-cta"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerRipple();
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
