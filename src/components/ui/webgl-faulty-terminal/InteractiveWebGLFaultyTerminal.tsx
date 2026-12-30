import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import './InteractiveWebGLFaultyTerminal.css';

export type FaultyTerminalVariant =
  | 'phosphor-emerald'
  | 'cobalt-crt'
  | 'amber-terminal'
  | 'porcelain-crt';

export interface InteractiveWebGLFaultyTerminalProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  /** Color theme for CRT phosphor matrix and hero typography */
  variant?: FaultyTerminalVariant;
  /** Animation speed multiplier (lower = calmer drift) */
  speed?: number;
  /** Scanline contrast intensity (0 to 1) */
  scanlineIntensity?: number;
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
  /** Enable Web Audio CRT static chime on glitch burst */
  soundEnabled?: boolean;
  /** Compact sizing tuned for Explorer card previews */
  compact?: boolean;
  /** Custom hero foreground content */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractiveWebGLFaultyTerminalHandle {
  triggerGlitch: () => void;
  reset: () => void;
}

interface CrtPalette {
  bg: [number, number, number];
  phosphor: [number, number, number];
  glitch: [number, number, number];
  isLight: number;
}

const PALETTES: Record<FaultyTerminalVariant, CrtPalette> = {
  'phosphor-emerald': {
    bg: [0.015, 0.025, 0.03],
    phosphor: [0.16, 0.92, 0.66],
    glitch: [0.95, 0.25, 0.45],
    isLight: 0,
  },
  'cobalt-crt': {
    bg: [0.018, 0.024, 0.055],
    phosphor: [0.36, 0.6, 1.0],
    glitch: [0.76, 0.42, 1.0],
    isLight: 0,
  },
  'amber-terminal': {
    bg: [0.035, 0.024, 0.016],
    phosphor: [0.98, 0.68, 0.22],
    glitch: [0.96, 0.34, 0.22],
    isLight: 0,
  },
  'porcelain-crt': {
    bg: [0.945, 0.96, 0.955],
    phosphor: [0.06, 0.56, 0.44],
    glitch: [0.22, 0.44, 0.94],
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
  uniform float uPulse;
  uniform float uScanline;
  uniform float uIsLight;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform vec3 uBgColor;
  uniform vec3 uPhosphorColor;
  uniform vec3 uGlitchColor;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    // Subtle CRT barrel curvature
    vec2 uv = vUv * 2.0 - 1.0;
    uv = uv;
    uv = uv * 0.5 + 0.5;

    float glitch = uPulse * (hash(vec2(floor(uv.y * 28.0), floor(uTime * 14.0))) - 0.5) * 0.075;
    vec2 guv = vec2(uv.x + glitch, uv.y);

    vec2 grid = vec2(44.0, 22.0);
    vec2 id = floor(guv * grid);
    vec2 f = fract(guv * grid) - 0.5;

    // Slow, calm phosphor stream & gentle glyph turnover
    float stream = fract(
      hash(vec2(id.x, 1.0)) +
      uTime * (0.09 + hash(vec2(id.x, 2.0)) * 0.11) -
      id.y / grid.y
    );
    float glyph = step(max(abs(f.x), abs(f.y)), 0.34) * step(0.32, hash(id + floor(uTime * 1.4)));
    float scan = 1.0 - uScanline * (0.08 + 0.08 * sin(vUv.y * uResolution.y * 1.1));

    float aspect = uResolution.x / max(uResolution.y, 1.0);
    float ptrD = length((guv - uPointer) * vec2(aspect, 1.0));
    float trail = exp(-ptrD * 4.2);

    float val = glyph * (0.22 + pow(stream, 3.0) * 0.78) + glyph * trail * 0.75;

    vec3 col;
    if (uIsLight > 0.5) {
      col = mix(uBgColor, uPhosphorColor, clamp(val * 0.55, 0.0, 0.72));
      col = mix(col, uGlitchColor, clamp(abs(glitch) * 4.5, 0.0, 0.45));
    } else {
      col = (uBgColor + uPhosphorColor * val * 1.1 + uGlitchColor * abs(glitch) * 4.5) * scan;
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

function playCrtGlitchSound() {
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
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(92, now + 0.14);

    gain.gain.setValueAtTime(0.018, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveWebGLFaultyTerminal = forwardRef<
  InteractiveWebGLFaultyTerminalHandle,
  InteractiveWebGLFaultyTerminalProps
>(function InteractiveWebGLFaultyTerminal(
  {
    frameClock = globalThis,
    variant = 'phosphor-emerald',
    speed = 0.45,
    scanlineIntensity = 0.85,
    kicker = 'GPU CRT Phosphor Matrix',
    headline = 'Built for developer infrastructure',
    subtitle = 'Curved CRT scanline matrix with glowing phosphor trails and click-triggered RGB glitch bursts.',
    ctaLabel = 'Read Docs →',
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

  const configRef = useRef({ variant, speed, scanlineIntensity });
  configRef.current = { variant, speed, scanlineIntensity };

  const triggerGlitch = useCallback(() => {
    pulseRef.current = 1.0;
    if (soundEnabled) {
      playCrtGlitchSound();
    }
  }, [soundEnabled]);

  const reset = useCallback(() => {
    pointerTargetRef.current = { x: 0.5, y: 0.5 };
    pulseRef.current = 0;
  }, []);

  useImperativeHandle(ref, () => ({ triggerGlitch, reset }), [
    triggerGlitch,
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
        uPulse: { value: 0 },
        uScanline: { value: configRef.current.scanlineIntensity },
        uIsLight: { value: pal.isLight },
        uResolution: { value: new THREE.Vector2(width * dpr, height * dpr) },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
        uBgColor: { value: new THREE.Color(...pal.bg) },
        uPhosphorColor: { value: new THREE.Color(...pal.phosphor) },
        uGlitchColor: { value: new THREE.Color(...pal.glitch) },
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
        scanlineIntensity: scan,
      } = configRef.current;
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
      material.uniforms.uPulse.value = pulseRef.current;
      material.uniforms.uScanline.value = scan;
      material.uniforms.uIsLight.value = activePal.isLight;
      material.uniforms.uPointer.value.set(pc.x, pc.y);
      material.uniforms.uBgColor.value.setRGB(...activePal.bg);
      material.uniforms.uPhosphorColor.value.setRGB(...activePal.phosphor);
      material.uniforms.uGlitchColor.value.setRGB(...activePal.glitch);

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
      triggerGlitch();
    }
  };

  return (
    <div
      ref={containerRef}
      className={[
        'webgl-faulty-terminal',
        `wft--${variant}`,
        compact ? 'wft--compact' : '',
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
        aria-label="Interactive WebGL Faulty Terminal"
        tabIndex={0}
        className="wft-stage"
        data-webgl-fallback={webglUnavailable ? 'true' : undefined}
        onClick={triggerGlitch}
        onKeyDown={handleKeyDown}
      >
        {webglUnavailable && (
          <div className="wft-fallback-bg" aria-hidden="true" />
        )}
      </div>

      <div className="wft-overlay">
        {children ?? (
          <>
            {kicker && <span className="wft-kicker">{kicker}</span>}
            {headline && <h2 className="wft-title">{headline}</h2>}
            {subtitle && <p className="wft-sub">{subtitle}</p>}
            {ctaLabel && (
              <button
                type="button"
                className="wft-cta"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerGlitch();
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
