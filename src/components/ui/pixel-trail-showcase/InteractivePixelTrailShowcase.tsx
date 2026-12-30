import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import './InteractivePixelTrailShowcase.css';

export type PixelTrailVariant =
  | 'cobalt-pixel'
  | 'emerald-matrix'
  | 'obsidian-silver'
  | 'porcelain-ink';

export type PixelTrailShape = 'square' | 'rounded' | 'circle';

export interface InteractivePixelTrailShowcaseProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  /** Color theme for illuminated pixel trail cells */
  variant?: PixelTrailVariant;
  /** Geometry of each pixel cell */
  shape?: PixelTrailShape;
  /** Size of each pixel cell in pixels */
  pixelSize?: number;
  /** Trail decay duration in milliseconds */
  fadeDuration?: number;
  /** Enable Web Audio synthesized chime on click burst */
  soundEnabled?: boolean;
  /** Compact sizing tuned for Explorer card previews */
  compact?: boolean;
  /** Optional foreground hero/card overlay content */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractivePixelTrailShowcaseHandle {
  triggerBurst: (x?: number, y?: number) => void;
  reset: () => void;
}

interface ActivePixel {
  col: number;
  row: number;
  bornAt: number;
  intensity: number;
}

const VARIANT_COLORS: Record<
  PixelTrailVariant,
  { rgb: string; accentRgb: string }
> = {
  'cobalt-pixel': {
    rgb: '92, 124, 255',
    accentRgb: '52, 211, 153',
  },
  'emerald-matrix': {
    rgb: '52, 211, 153',
    accentRgb: '92, 124, 255',
  },
  'obsidian-silver': {
    rgb: '228, 228, 231',
    accentRgb: '92, 124, 255',
  },
  'porcelain-ink': {
    rgb: '37, 99, 235',
    accentRgb: '16, 185, 129',
  },
};

function playPixelTone() {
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
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.09);

    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractivePixelTrailShowcase = forwardRef<
  InteractivePixelTrailShowcaseHandle,
  InteractivePixelTrailShowcaseProps
>(function InteractivePixelTrailShowcase(
  {
    frameClock = globalThis,
    variant = 'cobalt-pixel',
    shape = 'rounded',
    pixelSize,
    fadeDuration = 680,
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
  const pixelsRef = useRef<Map<string, ActivePixel>>(new Map());
  const sizeRef = useRef<{ width: number; height: number }>({
    width: 600,
    height: compact ? 156 : 300,
  });

  const resolvedSize = pixelSize ?? (compact ? 16 : 24);

  const igniteCell = useCallback((col: number, row: number, intensity = 1) => {
    const key = `${col}:${row}`;
    pixelsRef.current.set(key, {
      col,
      row,
      bornAt: performance.now(),
      intensity,
    });
  }, []);

  const triggerBurst = useCallback(
    (x?: number, y?: number) => {
      const { width, height } = sizeRef.current;
      const cx = Math.floor((x ?? width * 0.5) / resolvedSize);
      const cy = Math.floor((y ?? height * 0.5) / resolvedSize);
      const radius = compact ? 2 : 3;

      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const dist = Math.hypot(dx, dy);
          if (dist <= radius + 0.35) {
            igniteCell(cx + dx, cy + dy, Math.max(0.45, 1 - dist / (radius + 1)));
          }
        }
      }

      if (soundEnabled) {
        playPixelTone();
      }
    },
    [resolvedSize, compact, igniteCell, soundEnabled]
  );

  const resetTrail = useCallback(() => {
    pixelsRef.current.clear();
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      triggerBurst,
      reset: resetTrail,
    }),
    [triggerBurst, resetTrail]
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
        Math.round(rect.height) || (compact ? 156 : 300)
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
    let idleTick = 0;
    const palette = VARIANT_COLORS[variant];

    const renderFrame = () => {
      const now = performance.now();
      const { width, height } = sizeRef.current;
      ctx.clearRect(0, 0, width, height);

      if (compact && !reducedMotion) {
        idleTick += 0.045;
        if (Math.random() < 0.35) {
          const cols = Math.max(1, Math.floor(width / resolvedSize));
          const rows = Math.max(1, Math.floor(height / resolvedSize));
          const ix = Math.floor(((Math.cos(idleTick) * 0.38 + 0.5) * cols));
          const iy = Math.floor(((Math.sin(idleTick * 1.4) * 0.34 + 0.5) * rows));
          igniteCell(ix, iy, 0.85);
        }
      }

      const gap = compact ? 2 : 3;
      const cellDim = Math.max(4, resolvedSize - gap);

      pixelsRef.current.forEach((cell, key) => {
        const age = now - cell.bornAt;
        if (age >= fadeDuration) {
          pixelsRef.current.delete(key);
          return;
        }
        const progress = 1 - age / fadeDuration;
        const alpha = Math.max(0, Math.min(1, progress * cell.intensity));
        const px = cell.col * resolvedSize + gap * 0.5;
        const py = cell.row * resolvedSize + gap * 0.5;

        const rgb = progress > 0.72 ? palette.accentRgb : palette.rgb;
        ctx.fillStyle = `rgba(${rgb}, ${(alpha * 0.88).toFixed(3)})`;

        if (shape === 'circle') {
          ctx.beginPath();
          ctx.arc(
            px + cellDim * 0.5,
            py + cellDim * 0.5,
            cellDim * 0.48 * (0.65 + progress * 0.35),
            0,
            Math.PI * 2
          );
          ctx.fill();
        } else if (shape === 'rounded' && typeof ctx.roundRect === 'function') {
          ctx.beginPath();
          ctx.roundRect(px, py, cellDim, cellDim, Math.min(6, cellDim * 0.28));
          ctx.fill();
        } else {
          ctx.fillRect(px, py, cellDim, cellDim);
        }
      });

      if (!reducedMotion) {
        rafId = frameClock.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      frameClock.cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [variant, shape, resolvedSize, fadeDuration, compact, igniteCell]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const col = Math.floor((e.clientX - rect.left) / resolvedSize);
    const row = Math.floor((e.clientY - rect.top) / resolvedSize);
    igniteCell(col, row, 1);
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    triggerBurst(e.clientX - rect.left, e.clientY - rect.top);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerBurst();
    }
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Interactive Pixel Trail Showcase"
      tabIndex={0}
      className={[
        'pixel-trail-showcase',
        `pts--${variant}`,
        compact ? 'pts--compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      onPointerMove={handlePointerMove}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <canvas ref={canvasRef} className="pts-canvas" aria-hidden="true" />
      <div className="pts-overlay">
        {children ?? (
          <div className="pts-default-copy">
            <h3 className="pts-title">Pixel Trail Showcase</h3>
            {!compact ? (
              <p className="pts-sub">
                Sweep pointer to paint decaying pixel trails &bull; Click to burst
              </p>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
});
