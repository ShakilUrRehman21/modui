import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import './InteractiveMagneticVectorGrid.css';

export type MagneticVectorGridVariant =
  | 'cobalt-field'
  | 'emerald-pulse'
  | 'obsidian-silver'
  | 'porcelain-ink';

export interface InteractiveMagneticVectorGridProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  /** Color theme for the vector field */
  variant?: MagneticVectorGridVariant;
  /** Grid spacing between vectors in pixels */
  cellSize?: number;
  /** Radius in pixels within which vectors orient toward the pointer */
  magneticRadius?: number;
  /** Enable subtle ambient wave when pointer is idle */
  idleWave?: boolean;
  /** Enable Web Audio synthesized pulse chime on click */
  soundEnabled?: boolean;
  /** Compact mode for card/grid previews */
  compact?: boolean;
  /** Optional foreground content layered over the vector canvas */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractiveMagneticVectorGridHandle {
  triggerPulse: (x?: number, y?: number) => void;
  reset: () => void;
}

interface PulseWave {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

const VARIANT_COLORS: Record<
  MagneticVectorGridVariant,
  { idle: string; activeRgb: string; ringRgb: string }
> = {
  'cobalt-field': {
    idle: 'rgba(142, 142, 154, 0.46)',
    activeRgb: '92, 124, 255',
    ringRgb: '140, 165, 255',
  },
  'emerald-pulse': {
    idle: 'rgba(142, 142, 154, 0.46)',
    activeRgb: '52, 211, 153',
    ringRgb: '110, 231, 183',
  },
  'obsidian-silver': {
    idle: 'rgba(161, 161, 170, 0.46)',
    activeRgb: '244, 244, 246',
    ringRgb: '212, 212, 216',
  },
  'porcelain-ink': {
    idle: 'rgba(82, 82, 91, 0.46)',
    activeRgb: '37, 99, 235',
    ringRgb: '59, 130, 246',
  },
};

function lerpAngle(current: number, target: number, t: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * t;
}

function playPulseTone() {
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
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.14);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveMagneticVectorGrid = forwardRef<
  InteractiveMagneticVectorGridHandle,
  InteractiveMagneticVectorGridProps
>(function InteractiveMagneticVectorGrid(
  {
    frameClock = globalThis,
    variant = 'cobalt-field',
    cellSize,
    magneticRadius = 220,
    idleWave = true,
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
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });
  const pulsesRef = useRef<PulseWave[]>([]);
  const anglesRef = useRef<Float32Array | null>(null);
  const sizeRef = useRef<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  const resolvedCellSize = cellSize ?? (compact ? 22 : 30);

  const spawnPulse = useCallback(
    (x?: number, y?: number) => {
      const { width, height } = sizeRef.current;
      const px = x ?? width * 0.5;
      const py = y ?? height * 0.5;
      pulsesRef.current.push({ x: px, y: py, radius: 0, alpha: 1 });
      if (soundEnabled) {
        playPulseTone();
      }
    },
    [soundEnabled]
  );

  const resetField = useCallback(() => {
    pulsesRef.current = [];
    pointerRef.current.active = false;
    if (anglesRef.current) {
      anglesRef.current.fill(0);
    }
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      triggerPulse: spawnPulse,
      reset: resetField,
    }),
    [spawnPulse, resetField]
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

    const updateCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { width, height };

      const cols = Math.max(1, Math.floor((width - resolvedCellSize) / resolvedCellSize) + 1);
      const rows = Math.max(1, Math.floor((height - resolvedCellSize) / resolvedCellSize) + 1);
      anglesRef.current = new Float32Array(cols * rows);
    };

    updateCanvasSize();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateCanvasSize);
      resizeObserver.observe(container);
    }

    let rafId = 0;
    let tick = 0;
    const palette = VARIANT_COLORS[variant];

    const renderFrame = () => {
      tick += 0.025;
      const { width, height } = sizeRef.current;
      ctx.clearRect(0, 0, width, height);

      const pulses = pulsesRef.current;
      for (let i = pulses.length - 1; i >= 0; i--) {
        pulses[i].radius += compact ? 4.5 : 6.2;
        pulses[i].alpha *= 0.958;
        if (pulses[i].alpha < 0.03) {
          pulses.splice(i, 1);
        }
      }

      const halfGap = resolvedCellSize * 0.5;
      const cols = Math.max(1, Math.floor((width - resolvedCellSize) / resolvedCellSize) + 1);
      const angles = anglesRef.current;
      const ptr = pointerRef.current;
      const baseLen = compact ? 6 : 8;

      let rowIdx = 0;
      for (let y = halfGap; y <= height - halfGap + 0.5; y += resolvedCellSize) {
        let colIdx = 0;
        for (let x = halfGap; x <= width - halfGap + 0.5; x += resolvedCellSize) {
          const cellIndex = rowIdx * cols + colIdx;
          let targetAngle =
            idleWave && !reducedMotion
              ? Math.sin(x * 0.015 + y * 0.012 + tick) * 0.45
              : 0;
          let boost = 0;

          if (ptr.active) {
            const dx = ptr.x - x;
            const dy = ptr.y - y;
            const dist = Math.hypot(dx, dy);
            if (dist < magneticRadius) {
              const strength = 1 - dist / magneticRadius;
              targetAngle = Math.atan2(dy, dx);
              boost = Math.max(boost, strength);
            }
          }

          for (let p = 0; p < pulses.length; p++) {
            const pulse = pulses[p];
            const d = Math.hypot(x - pulse.x, y - pulse.y);
            const ringBand = Math.max(0, 1 - Math.abs(d - pulse.radius) / 42);
            const ringStrength = ringBand * pulse.alpha;
            if (ringStrength > 0.04) {
              boost = Math.max(boost, ringStrength);
              if (!ptr.active) {
                targetAngle = Math.atan2(y - pulse.y, x - pulse.x);
              }
            }
          }

          let drawAngle = targetAngle;
          if (angles && cellIndex < angles.length && !reducedMotion) {
            angles[cellIndex] = lerpAngle(angles[cellIndex], targetAngle, 0.22);
            drawAngle = angles[cellIndex];
          }

          const len = baseLen + boost * (compact ? 5 : 8);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(drawAngle);
          ctx.strokeStyle =
            boost > 0.06
              ? `rgba(${palette.activeRgb}, ${0.32 + boost * 0.68})`
              : palette.idle;
          ctx.lineWidth = (compact ? 1.35 : 1.6) + boost * 1.1;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-len * 0.5, 0);
          ctx.lineTo(len * 0.5, 0);
          ctx.stroke();

          if (boost > 0.35) {
            ctx.fillStyle = `rgba(${palette.ringRgb}, ${boost * 0.85})`;
            ctx.beginPath();
            ctx.arc(len * 0.5, 0, compact ? 1.3 : 1.7, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          colIdx++;
        }
        rowIdx++;
      }

      if (!reducedMotion) {
        rafId = frameClock.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      frameClock.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
    };
  }, [variant, resolvedCellSize, magneticRadius, idleWave, compact]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    spawnPulse(e.clientX - rect.left, e.clientY - rect.top);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      spawnPulse();
    }
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Interactive Magnetic Vector Grid"
      tabIndex={0}
      className={[
        'magnetic-vector-grid',
        `mvg--${variant}`,
        compact ? 'mvg--compact' : '',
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
      <canvas ref={canvasRef} className="mvg-canvas" aria-hidden="true" />
      {children ? <div className="mvg-overlay">{children}</div> : null}
    </div>
  );
});
