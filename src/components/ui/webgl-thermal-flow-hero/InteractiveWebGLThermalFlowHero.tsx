import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import './InteractiveWebGLThermalFlowHero.css';

export type ThermalFlowVariant =
  | 'infrared-studio'
  | 'cobalt-heat'
  | 'solar-ember'
  | 'porcelain-thermal';

export interface InteractiveWebGLThermalFlowHeroProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  /** Color theme for thermal curl-flow and hero typography */
  variant?: ThermalFlowVariant;
  /** Fluid animation speed multiplier */
  speed?: number;
  /** Pointer heat radius intensity (0.5 to 1.5) */
  heatIntensity?: number;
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
  /** Enable Web Audio harmonic pulse on click */
  soundEnabled?: boolean;
  /** Compact sizing tuned for Explorer card previews */
  compact?: boolean;
  /** Custom hero foreground content */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractiveWebGLThermalFlowHeroHandle {
  triggerThermalWave: () => void;
  reset: () => void;
}

const VARIANT_INDEX: Record<ThermalFlowVariant, number> = {
  'infrared-studio': 0,
  'cobalt-heat': 1,
  'solar-ember': 2,
  'porcelain-thermal': 3,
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
  uniform float uHeat;
  uniform float uPulse;
  uniform float uVariant;
  uniform vec2 uResolution;
  uniform vec2 uPointer;

  vec3 thermalRamp(float t, float variant) {
    if (variant > 2.5) {
      // porcelain-thermal (light mode)
      vec3 bg = vec3(0.955, 0.96, 0.985);
      vec3 cool = vec3(0.38, 0.56, 0.98);
      vec3 warm = vec3(0.95, 0.44, 0.58);
      vec3 hot = vec3(0.99, 0.78, 0.36);
      vec3 grad = t < 0.5 ? mix(cool, warm, t * 2.0) : mix(warm, hot, (t - 0.5) * 2.0);
      return mix(bg, grad, 0.54);
    }
    if (variant > 1.5) {
      // solar-ember
      vec3 a = vec3(0.05, 0.025, 0.03);
      vec3 b = vec3(0.55, 0.14, 0.24);
      vec3 c = vec3(0.96, 0.44, 0.16);
      vec3 d = vec3(1.0, 0.84, 0.42);
      if (t < 0.35) return mix(a, b, t / 0.35);
      if (t < 0.70) return mix(b, c, (t - 0.35) / 0.35);
      return mix(c, d, (t - 0.70) / 0.30);
    }
    if (variant > 0.5) {
      // cobalt-heat
      vec3 a = vec3(0.02, 0.03, 0.08);
      vec3 b = vec3(0.16, 0.42, 0.96);
      vec3 c = vec3(0.14, 0.86, 0.76);
      vec3 d = vec3(0.76, 0.94, 1.0);
      if (t < 0.35) return mix(a, b, t / 0.35);
      if (t < 0.70) return mix(b, c, (t - 0.35) / 0.35);
      return mix(c, d, (t - 0.70) / 0.30);
    }
    // infrared-studio
    vec3 a = vec3(0.05, 0.04, 0.14);
    vec3 b = vec3(0.22, 0.45, 0.98);
    vec3 c = vec3(0.95, 0.34, 0.52);
    vec3 d = vec3(1.0, 0.78, 0.32);
    if (t < 0.35) return mix(a, b, t / 0.35);
    if (t < 0.70) return mix(b, c, (t - 0.35) / 0.35);
    return mix(c, d, (t - 0.70) / 0.30);
  }

  void main() {
    float asp = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (vUv - 0.5) * vec2(asp, 1.0);
    vec2 ptr = (uPointer - 0.5) * vec2(asp, 1.0);
    float d = length(p - ptr);
    float heat = exp(-d * 2.8) * (0.38 * uHeat + uPulse * 0.45);
    float wave = exp(-abs(d - (1.0 - uPulse) * 0.85) * 12.0) * uPulse * 0.35;

    float t = uTime * 0.35;
    float w = sin(p.x * 3.2 + t + cos(p.y * 2.8 - t)) * 0.5 + 0.5;
    float w2 = cos(p.y * 3.8 - t * 0.8 + sin(p.x * 2.6 + t)) * 0.5 + 0.5;
    float val = clamp(w * 0.48 + w2 * 0.42 + heat + wave, 0.0, 1.0);

    gl_FragColor = vec4(thermalRamp(val, uVariant), 1.0);
  }
`;

function playThermalPulseSound() {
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
    osc.frequency.setValueAtTime(261.63, now);
    osc.frequency.exponentialRampToValueAtTime(392.0, now + 0.16);

    gain.gain.setValueAtTime(0.022, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.23);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveWebGLThermalFlowHero = forwardRef<
  InteractiveWebGLThermalFlowHeroHandle,
  InteractiveWebGLThermalFlowHeroProps
>(function InteractiveWebGLThermalFlowHero(
  {
    frameClock = globalThis,
    variant = 'infrared-studio',
    speed = 1,
    heatIntensity = 1,
    kicker = 'Thermal Curl-Flow Shader',
    headline = 'Real-time energy, sculpted by you',
    subtitle = 'Multi-octave fluid turbulence mapped to an infrared spectrum where your cursor radiates live heat.',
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

  const configRef = useRef({ variant, speed, heatIntensity });
  configRef.current = { variant, speed, heatIntensity };

  const triggerThermalWave = useCallback(() => {
    pulseRef.current = 1.0;
    if (soundEnabled) {
      playThermalPulseSound();
    }
  }, [soundEnabled]);

  const reset = useCallback(() => {
    pointerTargetRef.current = { x: 0.5, y: 0.5 };
    pulseRef.current = 0;
  }, []);

  useImperativeHandle(ref, () => ({ triggerThermalWave, reset }), [
    triggerThermalWave,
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

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uHeat: { value: configRef.current.heatIntensity },
        uPulse: { value: 0 },
        uVariant: { value: VARIANT_INDEX[configRef.current.variant] },
        uResolution: { value: new THREE.Vector2(width * dpr, height * dpr) },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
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
        heatIntensity: heat,
      } = configRef.current;
      if (!reducedMotion) {
        elapsed += dt * spd;
      }

      const pc = pointerCurrentRef.current;
      const pt = pointerTargetRef.current;
      pc.x += (pt.x - pc.x) * 0.07;
      pc.y += (pt.y - pc.y) * 0.07;
      pulseRef.current *= 0.94;

      material.uniforms.uTime.value = elapsed;
      material.uniforms.uHeat.value = heat;
      material.uniforms.uPulse.value = pulseRef.current;
      material.uniforms.uVariant.value = VARIANT_INDEX[v];
      material.uniforms.uPointer.value.set(pc.x, pc.y);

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
      triggerThermalWave();
    }
  };

  return (
    <div
      ref={containerRef}
      className={[
        'webgl-thermal-flow-hero',
        `wtf--${variant}`,
        compact ? 'wtf--compact' : '',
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
        aria-label="Interactive WebGL Thermal Flow Hero"
        tabIndex={0}
        className="wtf-stage"
        data-webgl-fallback={webglUnavailable ? 'true' : undefined}
        onClick={triggerThermalWave}
        onKeyDown={handleKeyDown}
      >
        {webglUnavailable && (
          <div className="wtf-fallback-bg" aria-hidden="true" />
        )}
      </div>

      <div className="wtf-overlay">
        {children ?? (
          <>
            {kicker && <span className="wtf-kicker">{kicker}</span>}
            {headline && <h2 className="wtf-title">{headline}</h2>}
            {subtitle && <p className="wtf-sub">{subtitle}</p>}
            {ctaLabel && (
              <button
                type="button"
                className="wtf-cta"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerThermalWave();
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
