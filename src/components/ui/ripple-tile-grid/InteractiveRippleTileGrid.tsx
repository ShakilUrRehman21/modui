import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import './InteractiveRippleTileGrid.css';

export type RippleTileGridVariant =
  | 'cobalt-grid'
  | 'emerald-matrix'
  | 'obsidian-silver'
  | 'porcelain-ink';

export interface InteractiveRippleTileGridProps {
  /** Color theme for the tile grid and shockwaves */
  variant?: RippleTileGridVariant;
  /** Number of grid rows */
  rows?: number;
  /** Number of grid columns */
  cols?: number;
  /** Delay in milliseconds per Manhattan-distance ring */
  waveSpeed?: number;
  /** Enable Web Audio synthesized chime on tile wave */
  soundEnabled?: boolean;
  /** Compact sizing for card/grid previews */
  compact?: boolean;
  /** Show a sample effect in a non-interactive catalog card. */
  preview?: boolean;
  /** Optional foreground content layered above the tile grid */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractiveRippleTileGridHandle {
  triggerWave: (row?: number, col?: number) => void;
  reset: () => void;
}

function playRippleTone(distanceFactor = 0.5) {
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
    const baseFreq = 360 + distanceFactor * 180;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.14);

    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveRippleTileGrid = forwardRef<
  InteractiveRippleTileGridHandle,
  InteractiveRippleTileGridProps
>(function InteractiveRippleTileGrid(
  {
    variant = 'cobalt-grid',
    rows,
    cols,
    waveSpeed = 32,
    soundEnabled = true,
    compact = false,
    preview = false,
    children,
    className = '',
    style,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [autoSize, setAutoSize] = useState<{ rows: number; cols: number }>(() =>
    compact ? { rows: 8, cols: 10 } : { rows: 10, cols: 20 }
  );

  useEffect(() => {
    if (rows !== undefined && cols !== undefined) return undefined;
    const el = containerRef.current;
    if (!el || typeof window === 'undefined') return undefined;

    const targetCell = compact ? 34 : 44;
    const update = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w <= 0 || h <= 0) return;
      const nextCols = Math.max(4, Math.round(w / targetCell));
      const nextRows = Math.max(3, Math.round(h / targetCell));
      setAutoSize((prev) =>
        prev.rows === nextRows && prev.cols === nextCols
          ? prev
          : { rows: nextRows, cols: nextCols }
      );
    };

    update();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [compact, rows, cols]);

  const resolvedRows = rows ?? autoSize.rows;
  const resolvedCols = cols ?? autoSize.cols;

  const [litCells, setLitCells] = useState<Set<string>>(() => new Set());
  const [waveCells, setWaveCells] = useState<Set<string>>(() => new Set());
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const resetGrid = useCallback(() => {
    clearTimers();
    setLitCells(new Set());
    setWaveCells(new Set());
  }, [clearTimers]);

  const triggerWave = useCallback(
    (originRow?: number, originCol?: number) => {
      const r0 = originRow ?? Math.floor(resolvedRows / 2);
      const c0 = originCol ?? Math.floor(resolvedCols / 2);

      if (soundEnabled) {
        playRippleTone((r0 + c0) / Math.max(1, resolvedRows + resolvedCols));
      }

      const reducedMotion =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reducedMotion) {
        const key = `${r0}-${c0}`;
        setWaveCells(new Set([key]));
        const t = window.setTimeout(() => setWaveCells(new Set()), 220);
        timersRef.current.push(t);
        return;
      }

      for (let r = 0; r < resolvedRows; r++) {
        for (let c = 0; c < resolvedCols; c++) {
          const dist = Math.abs(r - r0) + Math.abs(c - c0);
          const key = `${r}-${c}`;
          const startTimer = window.setTimeout(() => {
            setWaveCells((prev) => {
              const next = new Set(prev);
              next.add(key);
              return next;
            });
            const endTimer = window.setTimeout(() => {
              setWaveCells((prev) => {
                if (!prev.has(key)) return prev;
                const next = new Set(prev);
                next.delete(key);
                return next;
              });
            }, 260);
            timersRef.current.push(endTimer);
          }, dist * waveSpeed);
          timersRef.current.push(startTimer);
        }
      }
    },
    [resolvedRows, resolvedCols, waveSpeed, soundEnabled]
  );

  useImperativeHandle(
    ref,
    () => ({
      triggerWave,
      reset: resetGrid,
    }),
    [triggerWave, resetGrid]
  );

  const handleCellEnter = (r: number, c: number) => {
    const key = `${r}-${c}`;
    setLitCells((prev) => {
      const next = new Set(prev);
      next.add(key);
      return next;
    });
    const timer = window.setTimeout(() => {
      setLitCells((prev) => {
        if (!prev.has(key)) return prev;
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }, 300);
    timersRef.current.push(timer);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerWave();
    }
  };

  const gridStyle: React.CSSProperties = {
    gridTemplateColumns: `repeat(${resolvedCols}, 1fr)`,
    gridTemplateRows: `repeat(${resolvedRows}, 1fr)`,
  };

  const cells: React.ReactNode[] = [];
  const centerR = (resolvedRows - 1) / 2;
  const centerC = (resolvedCols - 1) / 2;
  for (let r = 0; r < resolvedRows; r++) {
    for (let c = 0; c < resolvedCols; c++) {
      const key = `${r}-${c}`;
      const distance = Math.abs(r - centerR) + Math.abs(c - centerC);
      const isLit = litCells.has(key);
      const isWave = waveCells.has(key);
      const previewClass = preview
        ? distance <= 1.1
          ? 'rtg-cell--preview-core'
          : distance <= 2.6
            ? 'rtg-cell--preview-mid'
            : distance <= 4.1
              ? 'rtg-cell--preview-outer'
              : ''
        : '';
      cells.push(
        <div
          key={key}
          className={[
            'rtg-cell',
            isLit ? 'rtg-cell--lit' : '',
            isWave ? 'rtg-cell--wave' : '',
            previewClass,
          ]
            .filter(Boolean)
            .join(' ')}
          onMouseEnter={() => handleCellEnter(r, c)}
          onClick={() => triggerWave(r, c)}
        />
      );
    }
  }

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Interactive Ripple Tile Grid"
      tabIndex={0}
      className={[
        'ripple-tile-grid',
        `rtg--${variant}`,
        compact ? 'rtg--compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      onKeyDown={handleKeyDown}
    >
      <div className="rtg-grid" style={gridStyle} aria-hidden="true">
        {cells}
      </div>
      {children ? <div className="rtg-overlay">{children}</div> : null}
    </div>
  );
});
