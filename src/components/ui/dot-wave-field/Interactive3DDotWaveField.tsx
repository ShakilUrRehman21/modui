import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import './Interactive3DDotWaveField.css';

export type DotWaveFieldVariant =
  | 'cobalt-tide'
  | 'emerald-lagoon'
  | 'obsidian-silver'
  | 'porcelain-ink';

export type DotWaveNodeShape = 'dot' | 'diamond' | 'cross' | 'ring';

export interface Interactive3DDotWaveFieldProps {
  /** Color theme for the 3D dot wave and sonar pulses */
  variant?: DotWaveFieldVariant;
  /** Node geometry drawn at each wave sample */
  shape?: DotWaveNodeShape;
  /** Wave phase increment per frame (defaults to 0.022 gentle drift) */
  speed?: number;
  /** Number of horizontal columns */
  cols?: number;
  /** Number of depth rows */
  rows?: number;
  /** Enable Web Audio synthesized sonar chime on click */
  soundEnabled?: boolean;
  /** Compact sizing tuned for Explorer card previews */
  compact?: boolean;
  /** Optional foreground hero/card overlay content */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export interface Interactive3DDotWaveFieldHandle {
  triggerSonar: (x?: number, y?: number) => void;
  reset: () => void;
}

interface SonarRing {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

const VARIANT_COLORS: Record<
  DotWaveFieldVariant,
  { baseRgb: string; boostRgb: string }
> = {
  'cobalt-tide': {
    baseRgb: '110, 140, 255',
    boostRgb: '52, 211, 153',
  },
  'emerald-lagoon': {
    baseRgb: '52, 211, 153',
    boostRgb: '110, 140, 255',
  },
  'obsidian-silver': {
    baseRgb: '212, 212, 216',
    boostRgb: '92, 124, 255',
  },
  'porcelain-ink': {
    baseRgb: '37, 99, 235',
    boostRgb: '5, 150, 105',
  },
};

function drawNode(
  ctx: CanvasRenderingContext2D,
  shape: DotWaveNodeShape,
  x: number,
  y: number,
  r: number,
  color: string
) {
  if (shape === 'diamond') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r * 1.25);
    ctx.lineTo(x + r * 1.25, y);
    ctx.lineTo(x, y + r * 1.25);
    ctx.lineTo(x - r * 1.25, y);
    ctx.closePath();
    ctx.fill();
    return;
  }

  if (shape === 'cross') {
    const arm = r * 1.25;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, r * 0.55);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - arm, y);
    ctx.lineTo(x + arm, y);
    ctx.moveTo(x, y - arm);
    ctx.lineTo(x, y + arm);
    ctx.stroke();
    return;
  }

  if (shape === 'ring') {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, r * 0.45);
    ctx.beginPath();
    ctx.arc(x, y, r * 1.15, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function playSonarTone() {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(540, now + 0.16);

    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
  } catch {
    // Ignore audio context restrictions
  }
}

export const Interactive3DDotWaveField = forwardRef<
  Interactive3DDotWaveFieldHandle,
  Interactive3DDotWaveFieldProps
>(function Interactive3DDotWaveField(
  {
    variant = 'cobalt-tide',
    shape = 'ring',
    speed = 0.022,
    cols,
    rows,
    soundEnabled = true,
    compact = false,
    children,
    className = '',
    style,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sonarsRef = useRef<SonarRing[]>([]);
  const pointerRef = useRef<{
    tx: number;
    ty: number;
    x: number;
    y: number;
    active: boolean;
  }>({
    tx: -999,
    ty: -999,
    x: -999,
    y: -999,
    active: false,
  });
  const sizeRef = useRef<{ width: number; height: number }>({
    width: 600,
    height: compact ? 156 : 310,
  });

  const resolvedCols = cols ?? (compact ? 22 : 36);
  const resolvedRows = rows ?? (compact ? 9 : 15);

  const spawnSonar = useCallback(
    (x?: number, y?: number) => {
      const { width, height } = sizeRef.current;
      sonarsRef.current.push({
        x: x ?? width * 0.5,
        y: y ?? height * 0.5,
        r: 0,
        alpha: 1,
      });
      if (soundEnabled) {
        playSonarTone();
      }
    },
    [soundEnabled]
  );

  const resetField = useCallback(() => {
    sonarsRef.current = [];
    pointerRef.current.active = false;
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      triggerSonar: spawnSonar,
      reset: resetField,
    }),
    [spawnSonar, resetField]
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
      const height = Math.max(
        100,
        Math.round(rect.height) || (compact ? 156 : 310)
      );
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { width, height };
    };

    updateSize();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateSize);
      ro.observe(container);
    }

    let rafId = 0;
    let phase = 0;
    const palette = VARIANT_COLORS[variant];

    const renderFrame = () => {
      if (!reducedMotion) {
        phase += speed;
      }
      const ptr = pointerRef.current;
      ptr.x += (ptr.tx - ptr.x) * 0.1;
      ptr.y += (ptr.ty - ptr.y) * 0.1;

      const { width, height } = sizeRef.current;
      ctx.clearRect(0, 0, width, height);

      const sonars = sonarsRef.current;
      for (let i = sonars.length - 1; i >= 0; i--) {
        sonars[i].r += 4.2;
        sonars[i].alpha *= 0.962;
        if (sonars[i].alpha < 0.025) {
          sonars.splice(i, 1);
        }
      }

      for (let r = 0; r < resolvedRows; r++) {
        const depth = resolvedRows > 1 ? r / (resolvedRows - 1) : 0.5;
        const yBase = height * (0.28 + depth * 0.65);
        const rowWidth = width * (0.68 + depth * 0.42);
        const startX = (width - rowWidth) * 0.5;

        for (let c = 0; c < resolvedCols; c++) {
          const u = resolvedCols > 1 ? c / (resolvedCols - 1) : 0.5;
          const x = startX + u * rowWidth;
          let waveY =
            Math.sin(u * 5.6 + phase + r * 0.42) *
            ((compact ? 5 : 9) + depth * (compact ? 6 : 11));
          let boost = 0;

          if (ptr.active) {
            const d = Math.hypot(x - ptr.x, yBase - ptr.y);
            if (d < 135) {
              const f = Math.pow(1 - d / 135, 1.4);
              waveY -= f * 24;
              boost = Math.max(boost, f);
            }
          }

          for (let s = 0; s < sonars.length; s++) {
            const sonar = sonars[s];
            const d = Math.hypot(x - sonar.x, yBase - sonar.y);
            const ring =
              Math.max(0, 1 - Math.abs(d - sonar.r) / 38) * sonar.alpha;
            if (ring > 0) {
              waveY -= ring * 20;
              boost = Math.max(boost, ring);
            }
          }

          const radius =
            (compact ? 0.95 : 1.15) +
            depth * (compact ? 1.3 : 1.85) +
            boost * 1.25;
          const alpha = 0.22 + depth * 0.46 + boost * 0.32;
          const color =
            boost > 0.24
              ? `rgba(${palette.boostRgb}, ${alpha})`
              : `rgba(${palette.baseRgb}, ${alpha})`;

          drawNode(ctx, shape, x, yBase + waveY, radius, color);
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [variant, shape, speed, resolvedCols, resolvedRows, compact]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = e.clientX - rect.left;
    const ny = e.clientY - rect.top;
    const ptr = pointerRef.current;
    ptr.tx = nx;
    ptr.ty = ny;
    if (!ptr.active) {
      ptr.x = nx;
      ptr.y = ny;
    }
    ptr.active = true;
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    spawnSonar(e.clientX - rect.left, e.clientY - rect.top);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      spawnSonar();
    }
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Interactive 3D Dot Wave Field"
      tabIndex={0}
      className={[
        'dot-wave-field',
        `dwf--${variant}`,
        compact ? 'dwf--compact' : '',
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
      <canvas ref={canvasRef} className="dwf-canvas" aria-hidden="true" />
      {children ? <div className="dwf-overlay">{children}</div> : null}
    </div>
  );
});
