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
import './InteractiveWebGLLightfallHero.css';

export type LightfallVariant =
  | 'cobalt-lightfall'
  | 'emerald-lightfall'
  | 'amber-lightfall'
  | 'porcelain-lightfall';

export interface InteractiveWebGLLightfallHeroProps {
  variant?: LightfallVariant;
  speed?: number;
  streakCount?: number;
  glow?: number;
  kicker?: string;
  headline?: string;
  subtitle?: string;
  ctaLabel?: string;
  onCtaClick?: () => void;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
  style?: CSSProperties;
}

export interface InteractiveWebGLLightfallHeroHandle {
  triggerWarp: () => void;
}

interface LightfallPalette {
  bg: [number, number, number];
  c1: [number, number, number];
  c2: [number, number, number];
  isLight: number;
}

const PALETTES: Record<LightfallVariant, LightfallPalette> = {
  'cobalt-lightfall': {
    bg: [0.02, 0.027, 0.055],
    c1: [0.38, 0.65, 1.0],
    c2: [0.68, 0.48, 1.0],
    isLight: 0,
  },
  'emerald-lightfall': {
    bg: [0.015, 0.043, 0.035],
    c1: [0.2, 0.85, 0.62],
    c2: [0.22, 0.78, 0.92],
    isLight: 0,
  },
  'amber-lightfall': {
    bg: [0.05, 0.027, 0.016],
    c1: [0.98, 0.72, 0.22],
    c2: [0.96, 0.42, 0.62],
    isLight: 0,
  },
  'porcelain-lightfall': {
    bg: [1.0, 1.0, 1.0],
    c1: [0.32, 0.32, 0.36],
    c2: [0.24, 0.52, 0.96],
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

// Original ModUI GLSL curved-tunnel lightfall shader
const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 vUv;

  uniform float uTime;
  uniform float uStreakCount;
  uniform float uGlow;
  uniform float uWarp;
  uniform float uIsLight;
  uniform vec2 uPointer;
  uniform vec2 uResolution;
  uniform vec3 uBgColor;
  uniform vec3 uColor1;
  uniform vec3 uColor2;

  float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 screen = (vUv - 0.5) * vec2(aspect, 1.0);

    // Subtle pointer lens refraction
    vec2 ptr = (uPointer - 0.5) * vec2(aspect, 1.0);
    vec2 toPtr = screen - ptr;
    float ptrDist = length(toPtr);
    float lens = 0.22 * exp(-ptrDist * ptrDist * 8.0);
    vec2 p = screen - toPtr * lens;

    // Curved tunnel perspective projection
    float tunnelDepth = 1.15 - p.y * 0.45;
    float laneCoord = p.x / max(tunnelDepth, 0.25);

    // Soft top-center ambient bloom
    float topGlow = exp(-pow(screen.x * 1.4, 2.0) - pow((vUv.y - 1.02) * 3.2, 2.0)) * 0.65;

    float accumStreaks = 0.0;
    float accumHeads = 0.0;
    float layers = clamp(uStreakCount, 2.0, 16.0);

    for (float i = 0.0; i < 16.0; i += 1.0) {
      if (i >= layers) break;
      float seed = i * 17.13 + 3.1;
      float xPos = (hash11(seed) - 0.5) * 1.55;
      float spd = 0.45 + hash11(seed + 1.9) * 0.85;
      float phase = hash11(seed + 4.7);
      float twinkle = 0.72 + 0.28 * sin(uTime * 4.5 + seed * 2.0);

      float dx = abs(laneCoord - xPos);
      float yProg = fract(1.0 - vUv.y + uTime * spd + phase);

      // Tapered tail + bright orb head
      float tailLen = mix(0.20, 0.58, uWarp);
      float tail = smoothstep(tailLen, 0.0, yProg) * smoothstep(0.0, 0.025, yProg);
      float width = mix(0.0028, 0.0065, hash11(seed + 7.3));

      float core = exp(-dx / width) * tail;
      float halo = exp(-dx / (width * 4.5)) * tail * 0.35;
      float head = exp(-length(vec2(dx * 1.2, yProg * 0.8)) / (width * 3.2));

      accumStreaks += (core + halo) * twinkle;
      accumHeads += head * twinkle;
    }

    // Pointer proximity boost
    float ptrBoost = 1.0 + 1.15 * exp(-ptrDist * ptrDist * 6.0);
    float depthFade = exp(-max(0.7 - vUv.y, 0.0) * 0.85);

    vec3 streakTint = mix(uColor1, uColor2, vUv.x * 0.75 + 0.125);
    float totalEnergy = (accumStreaks * 0.85 + accumHeads * 0.9) * ptrBoost * depthFade * uGlow;

    vec3 col;
    if (uIsLight > 0.5) {
      float ink = clamp(totalEnergy * 0.55, 0.0, 0.88);
      col = mix(uBgColor, streakTint, ink);
    } else {
      vec3 light = streakTint * (totalEnergy + topGlow * uGlow);
      vec3 hot = vec3(1.0) * pow(clamp(accumHeads * 0.55, 0.0, 1.0), 1.8) * uGlow;
      // Soft filmic tone-map
      col = uBgColor + (light + hot) / (1.0 + (light + hot) * 0.35);
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

function playLightfallChime() {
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
    [440, 659.25].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.15, now + 0.16);
      gain.gain.setValueAtTime(0.02, now);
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

export const InteractiveWebGLLightfallHero = forwardRef<
  InteractiveWebGLLightfallHeroHandle,
  InteractiveWebGLLightfallHeroProps
>(function InteractiveWebGLLightfallHero(
  {
    variant = 'cobalt-lightfall',
    speed = 0.35,
    streakCount = 10,
    glow = 1,
    kicker = 'WebGL Lightfall',
    headline = 'Precision light shafts at 60fps',
    subtitle = 'Curved-tunnel light streaks with pointer lens refraction and click-triggered warp trails.',
    ctaLabel = 'Explore Now →',
    onCtaClick,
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

  const pointerTargetRef = useRef({ x: 0.5, y: 0.5 });
  const pointerCurrentRef = useRef({ x: 0.5, y: 0.5 });
  const warpRef = useRef(0);

  const configRef = useRef({ variant, speed, streakCount, glow });
  configRef.current = { variant, speed, streakCount, glow };

  const triggerWarp = useCallback(() => {
    warpRef.current = 1.0;
    if (soundEnabled) {
      playLightfallChime();
    }
  }, [soundEnabled]);

  useImperativeHandle(ref, () => ({ triggerWarp }), [triggerWarp]);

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

    const pal = PALETTES[configRef.current.variant];
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uStreakCount: { value: configRef.current.streakCount },
        uGlow: { value: configRef.current.glow },
        uWarp: { value: 0 },
        uIsLight: { value: pal.isLight },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
        uResolution: { value: new THREE.Vector2(width, height) },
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
      if (!rafId && shouldRun()) rafId = requestAnimationFrame(renderFrame);
    };
    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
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
      material.uniforms.uResolution.value.set(w, h);
    };

    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    observer?.observe(stage);

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;

      const { variant: v, speed: spd, streakCount: sc, glow: gl } = configRef.current;
      if (!reducedMotion) {
        elapsed += dt * spd * (1 + warpRef.current * 2.4);
      }

      const pc = pointerCurrentRef.current;
      const pt = pointerTargetRef.current;
      pc.x += (pt.x - pc.x) * 0.08;
      pc.y += (pt.y - pc.y) * 0.08;
      warpRef.current *= 0.94;

      const activePal = PALETTES[v];
      material.uniforms.uTime.value = elapsed;
      material.uniforms.uStreakCount.value = sc;
      material.uniforms.uGlow.value = gl;
      material.uniforms.uWarp.value = warpRef.current;
      material.uniforms.uIsLight.value = activePal.isLight;
      material.uniforms.uPointer.value.set(pc.x, pc.y);
      material.uniforms.uBgColor.value.setRGB(...activePal.bg);
      material.uniforms.uColor1.value.setRGB(...activePal.c1);
      material.uniforms.uColor2.value.setRGB(...activePal.c2);

      renderer?.render(scene, camera);
      rafId = shouldRun() ? requestAnimationFrame(renderFrame) : 0;
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', onVisChange);
      io?.disconnect();
      observer?.disconnect();
      canvasEl.remove();
      geometry.dispose();
      material.dispose();
      renderer?.dispose();
    };
  }, []);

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
      triggerWarp();
    }
  };

  return (
    <div
      ref={containerRef}
      role="button"
      aria-label="Interactive WebGL Lightfall Hero"
      tabIndex={0}
      className={`modui-wlf modui-wlf--${variant} ${className}`.trim()}
      style={compact ? { minHeight: 260, ...style } : style}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={triggerWarp}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={stageRef}
        className="modui-wlf-stage"
        data-webgl-fallback={webglUnavailable ? 'true' : undefined}
      />

      {!compact && (
        <div className="modui-wlf-overlay">
          {kicker && <span className="modui-wlf-kicker">{kicker}</span>}
          {headline && <h2 className="modui-wlf-title">{headline}</h2>}
          {subtitle && <p className="modui-wlf-sub">{subtitle}</p>}
          {ctaLabel && (
            <button
              type="button"
              className="modui-wlf-cta"
              onClick={(e) => {
                e.stopPropagation();
                triggerWarp();
                onCtaClick?.();
              }}
            >
              {ctaLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
});
