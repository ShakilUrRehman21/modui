import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import './InteractiveFluidInkSimulation.css';

export type FluidInkVariant =
  | 'cobalt-mist'
  | 'emerald-aurora'
  | 'obsidian-silver'
  | 'porcelain-ink';

export type FluidInkDensity = 'airy-light' | 'balanced' | 'dense';

export interface InteractiveFluidInkSimulationProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  /** Color palette for ink plumes */
  variant?: FluidInkVariant;
  /** Plume spawn density and opacity profile */
  density?: FluidInkDensity;
  /** Enable Web Audio synthesized chime on click burst */
  soundEnabled?: boolean;
  /** Compact sizing tuned for Explorer card previews */
  compact?: boolean;
  /** Draw an initial ink sample until the user interacts. */
  showSample?: boolean;
  /** Optional foreground content layered above the fluid canvas */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractiveFluidInkSimulationHandle {
  triggerBurst: (x?: number, y?: number) => void;
  reset: () => void;
}

interface InkPlume {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  color: string;
  spin: number;
}

const DENSITY_PRESETS: Record<
  FluidInkDensity,
  {
    count: number;
    alpha: number;
    radius: number;
    fade: number;
    minStep: number;
    burst: number;
  }
> = {
  'airy-light': {
    count: 1,
    alpha: 0.16,
    radius: 22,
    fade: 0.22,
    minStep: 10,
    burst: 12,
  },
  balanced: {
    count: 2,
    alpha: 0.26,
    radius: 24,
    fade: 0.17,
    minStep: 6,
    burst: 16,
  },
  dense: {
    count: 3,
    alpha: 0.38,
    radius: 28,
    fade: 0.13,
    minStep: 2,
    burst: 22,
  },
};

const VARIANT_PALETTES: Record<
  FluidInkVariant,
  { colors: string[]; bgRgba: string; composite: GlobalCompositeOperation }
> = {
  'cobalt-mist': {
    colors: ['92, 124, 255', '52, 211, 153', '167, 139, 250'],
    bgRgba: '6, 7, 11',
    composite: 'lighter',
  },
  'emerald-aurora': {
    colors: ['52, 211, 153', '56, 189, 248', '92, 124, 255'],
    bgRgba: '6, 9, 10',
    composite: 'lighter',
  },
  'obsidian-silver': {
    colors: ['228, 228, 231', '161, 161, 170', '92, 124, 255'],
    bgRgba: '9, 9, 11',
    composite: 'lighter',
  },
  'porcelain-ink': {
    colors: ['37, 99, 235', '16, 185, 129', '99, 102, 241'],
    bgRgba: '248, 250, 252',
    composite: 'source-over',
  },
};

function playInkBurstTone() {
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
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.15);

    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveFluidInkSimulation = forwardRef<
  InteractiveFluidInkSimulationHandle,
  InteractiveFluidInkSimulationProps
>(function InteractiveFluidInkSimulation(
  {
    frameClock = globalThis,
    variant = 'cobalt-mist',
    density = 'airy-light',
    soundEnabled = true,
    compact = false,
    showSample = compact,
    children,
    className = '',
    style,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const interacted = useRef(false);
  const drawStill = useRef<(() => void) | null>(null);
  const plumesRef = useRef<InkPlume[]>([]);
  const lastPtrRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const sizeRef = useRef<{ width: number; height: number }>({
    width: 600,
    height: compact ? 156 : 320,
  });

  const spawnBurst = useCallback(
    (x?: number, y?: number) => {
      const preset = DENSITY_PRESETS[density];
      const palette = VARIANT_PALETTES[variant];
      interacted.current = true;
      const { width, height } = sizeRef.current;
      const cx = x ?? width * 0.5;
      const cy = y ?? height * 0.5;

      for (let k = 0; k < preset.burst; k++) {
        const a = (k / preset.burst) * Math.PI * 2;
        plumesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(a) * (2.1 + Math.random() * 2.2),
          vy: Math.sin(a) * (2.1 + Math.random() * 2.2),
          r: (compact ? 14 : preset.radius) + Math.random() * 14,
          alpha: preset.alpha * 1.4,
          color: palette.colors[k % palette.colors.length],
          spin: (Math.random() - 0.5) * 0.06,
        });
      }

      drawStill.current?.();
      if (soundEnabled) {
        playInkBurstTone();
      }
    },
    [density, variant, compact, soundEnabled]
  );

  const resetSimulation = useCallback(() => {
    interacted.current = true;
    plumesRef.current = [];
    const canvas = canvasRef.current;
    if (canvas) canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    lastPtrRef.current.active = false;
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      triggerBurst: spawnBurst,
      reset: resetSimulation,
    }),
    [spawnBurst, resetSimulation]
  );

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(120, Math.round(rect.width) || 320);
      const height = Math.max(100, Math.round(rect.height) || (compact ? 156 : 320));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { width, height };
      if (reducedMotion && showSample && !interacted.current) {
        const colors = VARIANT_PALETTES[variant].colors;
        for (let i = 0; i < 18; i++) {
          const t = i / 17;
          const x = width * (.22 + .56 * t);
          const y = height * (.5 + .16 * Math.sin(t * 6.28));
          const gradient = ctx.createRadialGradient(x, y, 0, x, y, height * .22);
          const rgb = colors[Math.floor(t * (colors.length - 1))];
          gradient.addColorStop(0, 'rgba(' + rgb + ', .48)');
          gradient.addColorStop(1, 'rgba(' + rgb + ', 0)');
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, width, height);
        }
      }
    };

    updateSize();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateSize);
      ro.observe(container);
    }

    let rafId = 0;
    let idleTick = 0;
    const preset = DENSITY_PRESETS[density];
    const palette = VARIANT_PALETTES[variant];

    const renderFrame = () => {
      idleTick += 0.03;
      const { width, height } = sizeRef.current;

      ctx.fillStyle = `rgba(${palette.bgRgba}, ${preset.fade})`;
      ctx.fillRect(0, 0, width, height);

      // Stop the ambient sample on first input, including Clear.
      if (showSample && !interacted.current && !reducedMotion && (idleTick === .03 || Math.random() < .28)) {
        const ix = width * 0.5 + Math.cos(idleTick) * (width * 0.28);
        const iy = height * 0.5 + Math.sin(idleTick * 1.3) * (height * 0.24);
        plumesRef.current.push({
          x: ix,
          y: iy,
          vx: Math.cos(idleTick + 1.2) * 0.8,
          vy: Math.sin(idleTick + 1.2) * 0.8,
          r: compact ? 16 : 32,
          alpha: preset.alpha * 0.9,
          color: palette.colors[Math.floor(idleTick) % palette.colors.length],
          spin: 0.03,
        });
      }

      ctx.globalCompositeOperation = palette.composite;
      const list = plumesRef.current;

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        const nvx = p.vx * Math.cos(p.spin) - p.vy * Math.sin(p.spin);
        const nvy = p.vx * Math.sin(p.spin) + p.vy * Math.cos(p.spin);
        p.vx = nvx * 0.955;
        p.vy = nvy * 0.955;
        p.x += p.vx;
        p.y += p.vy;
        p.r += 0.72;
        p.alpha *= 0.945;

        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(${p.color}, ${p.alpha})`);
        g.addColorStop(1, `rgba(${p.color}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        if (p.alpha < 0.01) {
          list.splice(i, 1);
        }
      }

      ctx.globalCompositeOperation = 'source-over';
      if (!reducedMotion) {
        rafId = frameClock.requestAnimationFrame(renderFrame);
      }
    };

    if (reducedMotion) {
      drawStill.current = () => {
        renderFrame();
        plumesRef.current = [];
      };
    } else {
      renderFrame();
    }

    return () => {
      drawStill.current = null;
      frameClock.cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [variant, density, compact, showSample]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const preset = DENSITY_PRESETS[density];
    const palette = VARIANT_PALETTES[variant];
    interacted.current = true;
    const last = lastPtrRef.current;

    if (last.active && Math.hypot(x - last.x, y - last.y) < preset.minStep) {
      return;
    }

    const vx = last.active ? (x - last.x) * 0.28 : 0;
    const vy = last.active ? (y - last.y) * 0.28 : 0;
    lastPtrRef.current = { x, y, active: true };

    for (let k = 0; k < preset.count; k++) {
      plumesRef.current.push({
        x,
        y,
        vx: vx + (Math.random() - 0.5) * 1.4,
        vy: vy + (Math.random() - 0.5) * 1.4,
        r: preset.radius + Math.random() * 14,
        alpha: preset.alpha,
        color:
          palette.colors[Math.floor(Math.random() * palette.colors.length)],
        spin: (Math.random() - 0.5) * 0.05,
      });
    }
    drawStill.current?.();
  };

  const handlePointerLeave = () => {
    lastPtrRef.current.active = false;
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    spawnBurst(e.clientX - rect.left, e.clientY - rect.top);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      spawnBurst();
    }
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Interactive Fluid Ink Simulation"
      tabIndex={0}
      className={[
        'fluid-ink-simulation',
        `fis--${variant}`,
        compact ? 'fis--compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <canvas ref={canvasRef} className="fis-canvas" aria-hidden="true" />
      {children ? <div className="fis-overlay">{children}</div> : null}
    </div>
  );
});
