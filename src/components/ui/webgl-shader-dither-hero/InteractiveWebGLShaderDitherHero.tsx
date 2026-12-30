import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import './InteractiveWebGLShaderDitherHero.css';

export type ShaderDitherVariant =
  | 'cobalt-ink'
  | 'amber-paper'
  | 'emerald-signal'
  | 'porcelain-ink';

export interface InteractiveWebGLShaderDitherHeroProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  /** Color theme for Bayer dithered fluid and hero typography */
  variant?: ShaderDitherVariant;
  /** Animation speed multiplier */
  speed?: number;
  /** Dither grid pixel scale (2 to 6) */
  pixelScale?: number;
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
  /** Enable Web Audio tactile pulse chime on click ripple */
  soundEnabled?: boolean;
  /** Compact sizing tuned for Explorer card previews */
  compact?: boolean;
  /** Custom hero foreground content */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractiveWebGLShaderDitherHeroHandle {
  triggerRipple: () => void;
  reset: () => void;
}

interface DitherPalette {
  bg: [number, number, number];
  fg: [number, number, number];
  accent: [number, number, number];
  isLight: number;
}

const PALETTES: Record<ShaderDitherVariant, DitherPalette> = {
  'cobalt-ink': {
    bg: [0.035, 0.04, 0.075],
    fg: [0.24, 0.38, 0.96],
    accent: [0.58, 0.74, 1.0],
    isLight: 0,
  },
  'amber-paper': {
    bg: [0.06, 0.04, 0.03],
    fg: [0.94, 0.44, 0.16],
    accent: [1.0, 0.76, 0.42],
    isLight: 0,
  },
  'emerald-signal': {
    bg: [0.025, 0.05, 0.045],
    fg: [0.1, 0.74, 0.56],
    accent: [0.52, 0.96, 0.78],
    isLight: 0,
  },
  'porcelain-ink': {
    bg: [0.955, 0.945, 0.925],
    fg: [0.16, 0.32, 0.88],
    accent: [0.46, 0.6, 0.98],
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
  uniform float uPixelScale;
  uniform float uPulse;
  uniform float uIsLight;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform vec3 uBgColor;
  uniform vec3 uFgColor;
  uniform vec3 uAccentColor;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  float bayer4(vec2 p) {
    vec2 m = mod(floor(p), 4.0);
    int x = int(m.x);
    int y = int(m.y);
    int idx = y * 4 + x;
    if (idx == 0) return 0.0 / 16.0;
    if (idx == 1) return 8.0 / 16.0;
    if (idx == 2) return 2.0 / 16.0;
    if (idx == 3) return 10.0 / 16.0;
    if (idx == 4) return 12.0 / 16.0;
    if (idx == 5) return 4.0 / 16.0;
    if (idx == 6) return 14.0 / 16.0;
    if (idx == 7) return 6.0 / 16.0;
    if (idx == 8) return 3.0 / 16.0;
    if (idx == 9) return 11.0 / 16.0;
    if (idx == 10) return 1.0 / 16.0;
    if (idx == 11) return 9.0 / 16.0;
    if (idx == 12) return 15.0 / 16.0;
    if (idx == 13) return 7.0 / 16.0;
    if (idx == 14) return 13.0 / 16.0;
    return 5.0 / 16.0;
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
    vec2 ptr = (uPointer - 0.5) * vec2(aspect, 1.0);

    float dist = length(p - ptr);
    float heat = exp(-dist * 3.1) * (0.48 + uPulse * 0.5);
    float ripple = sin((dist - (1.0 - uPulse) * 0.85) * 18.0) * exp(-dist * 2.5) * uPulse * 0.25;

    float t = uTime * 0.22;
    float n1 = fbm(p * 1.9 + vec2(t, -t * 0.7));
    float n2 = fbm(p * 2.5 - vec2(n1 * 0.8 + t * 0.5, n1 * 0.6));
    float field = clamp(n2 * 0.92 + heat + ripple - 0.08, 0.0, 1.0);

    float th = bayer4(gl_FragCoord.xy / max(uPixelScale, 1.0));
    float levels = 4.0;
    float q = floor(field * levels + th) / levels;

    vec3 col = mix(uBgColor, uFgColor, smoothstep(0.18, 0.82, q));
    float accentMix = smoothstep(0.68, 1.0, q) * (uIsLight > 0.5 ? 0.55 : 0.85);
    col = mix(col, uAccentColor, accentMix);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function playDitherPulseSound() {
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
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(330, now + 0.12);

    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveWebGLShaderDitherHero = forwardRef<
  InteractiveWebGLShaderDitherHeroHandle,
  InteractiveWebGLShaderDitherHeroProps
>(function InteractiveWebGLShaderDitherHero(
  {
    frameClock = globalThis,
    variant = 'cobalt-ink',
    speed = 1,
    pixelScale = 3,
    kicker = 'Ordered Bayer Dither Shader',
    headline = 'Design software with tactile texture',
    subtitle = 'Fluid FBM energy quantized through a crisp GPU 4x4 Bayer dithering matrix with pointer heat bloom.',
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

  const configRef = useRef({ variant, speed, pixelScale });
  configRef.current = { variant, speed, pixelScale };

  const triggerRipple = useCallback(() => {
    pulseRef.current = 1.0;
    if (soundEnabled) {
      playDitherPulseSound();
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
        uPixelScale: { value: configRef.current.pixelScale * dpr },
        uPulse: { value: 0 },
        uIsLight: { value: pal.isLight },
        uResolution: { value: new THREE.Vector2(width * dpr, height * dpr) },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
        uBgColor: { value: new THREE.Color(...pal.bg) },
        uFgColor: { value: new THREE.Color(...pal.fg) },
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

      const { variant: v, speed: spd, pixelScale: scale } = configRef.current;
      if (!reducedMotion) {
        elapsed += dt * spd;
      }

      const pc = pointerCurrentRef.current;
      const pt = pointerTargetRef.current;
      pc.x += (pt.x - pc.x) * 0.07;
      pc.y += (pt.y - pc.y) * 0.07;
      pulseRef.current *= 0.94;

      const activePal = PALETTES[v];
      material.uniforms.uTime.value = elapsed;
      material.uniforms.uPixelScale.value = scale * dpr;
      material.uniforms.uPulse.value = pulseRef.current;
      material.uniforms.uIsLight.value = activePal.isLight;
      material.uniforms.uPointer.value.set(pc.x, pc.y);
      material.uniforms.uBgColor.value.setRGB(...activePal.bg);
      material.uniforms.uFgColor.value.setRGB(...activePal.fg);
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
      aria-label="Interactive WebGL Shader Dither Hero"
      tabIndex={0}
      className={[
        'webgl-shader-dither-hero',
        `wsd--${variant}`,
        compact ? 'wsd--compact' : '',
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
        className="wsd-stage"
        data-webgl-fallback={webglUnavailable ? 'true' : undefined}
      >
        {webglUnavailable && (
          <div className="wsd-fallback-bg" aria-hidden="true" />
        )}
      </div>

      <div className="wsd-overlay">
        {children ?? (
          <>
            {kicker && <span className="wsd-kicker">{kicker}</span>}
            {headline && <h2 className="wsd-title">{headline}</h2>}
            {subtitle && <p className="wsd-sub">{subtitle}</p>}
            {ctaLabel && (
              <button
                type="button"
                className="wsd-cta"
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
