import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import './InteractiveConstellationCanvas.css';

export type ConstellationCanvasVariant =
  | 'cobalt-mesh'
  | 'emerald-mesh'
  | 'obsidian-silver'
  | 'porcelain-ink';

export interface InteractiveConstellationCanvasProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  /** Color theme for nodes and connecting filaments */
  variant?: ConstellationCanvasVariant;
  /** Number of autonomous drifting nodes */
  nodeCount?: number;
  /** Maximum distance in pixels for node-to-node filament links */
  linkDistance?: number;
  /** Enable Web Audio synthesized chime when spawning node bursts */
  soundEnabled?: boolean;
  /** Compact sizing for Explorer card previews */
  compact?: boolean;
  /** Optional foreground hero/card overlay content */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractiveConstellationCanvasHandle {
  spawnBurst: (x?: number, y?: number) => void;
  reset: () => void;
}

interface MeshNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const VARIANT_PALETTES: Record<
  ConstellationCanvasVariant,
  { node: string; lineRgb: string; pointerRgb: string }
> = {
  'cobalt-mesh': {
    node: '#9BB1FF',
    lineRgb: '92, 124, 255',
    pointerRgb: '52, 211, 153',
  },
  'emerald-mesh': {
    node: '#6EE7B7',
    lineRgb: '52, 211, 153',
    pointerRgb: '92, 124, 255',
  },
  'obsidian-silver': {
    node: '#E4E4E7',
    lineRgb: '212, 212, 216',
    pointerRgb: '92, 124, 255',
  },
  'porcelain-ink': {
    node: '#2563EB',
    lineRgb: '37, 99, 235',
    pointerRgb: '5, 150, 105',
  },
};

function playBurstTone() {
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
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.11);

    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveConstellationCanvas = forwardRef<
  InteractiveConstellationCanvasHandle,
  InteractiveConstellationCanvasProps
>(function InteractiveConstellationCanvas(
  {
    frameClock = globalThis,
    variant = 'cobalt-mesh',
    nodeCount,
    linkDistance,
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
  const nodesRef = useRef<MeshNode[]>([]);
  const sizeRef = useRef<{ width: number; height: number }>({
    width: 600,
    height: compact ? 156 : 280,
  });
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  const resolvedCount = nodeCount ?? (compact ? 20 : 34);
  const resolvedLinkDist = linkDistance ?? (compact ? 85 : 115);

  const seedNodes = useCallback(
    (w: number, h: number) => {
      const next: MeshNode[] = [];
      for (let i = 0; i < resolvedCount; i++) {
        next.push({
          x: Math.random() * Math.max(120, w),
          y: Math.random() * Math.max(100, h),
          vx: (Math.random() - 0.5) * 0.75,
          vy: (Math.random() - 0.5) * 0.75,
        });
      }
      nodesRef.current = next;
    },
    [resolvedCount]
  );

  const spawnBurst = useCallback(
    (x?: number, y?: number) => {
      const { width, height } = sizeRef.current;
      const px = x ?? width * 0.5;
      const py = y ?? height * 0.5;
      for (let i = 0; i < 4; i++) {
        nodesRef.current.push({
          x: px,
          y: py,
          vx: (Math.random() - 0.5) * 2.1,
          vy: (Math.random() - 0.5) * 2.1,
        });
      }
      const maxCap = resolvedCount + 18;
      if (nodesRef.current.length > maxCap) {
        nodesRef.current.splice(0, nodesRef.current.length - maxCap);
      }
      if (soundEnabled) {
        playBurstTone();
      }
    },
    [resolvedCount, soundEnabled]
  );

  const resetMesh = useCallback(() => {
    const { width, height } = sizeRef.current;
    seedNodes(width, height);
    pointerRef.current.active = false;
  }, [seedNodes]);

  useImperativeHandle(
    ref,
    () => ({
      spawnBurst,
      reset: resetMesh,
    }),
    [spawnBurst, resetMesh]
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
      const height = Math.max(100, Math.round(rect.height) || (compact ? 156 : 280));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { width, height };

      if (nodesRef.current.length === 0) {
        seedNodes(width, height);
      }
    };

    updateSize();
    if (nodesRef.current.length !== resolvedCount) {
      seedNodes(sizeRef.current.width, sizeRef.current.height);
    }

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateSize);
      ro.observe(container);
    }

    let rafId = 0;
    const palette = VARIANT_PALETTES[variant];
    const pointerRadius = compact ? 110 : 150;

    const renderFrame = () => {
      const { width, height } = sizeRef.current;
      ctx.clearRect(0, 0, width, height);

      const list = nodesRef.current;
      const ptr = pointerRef.current;

      for (let i = 0; i < list.length; i++) {
        const n = list[i];
        if (!reducedMotion) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 4 || n.x > width - 4) n.vx *= -1;
          if (n.y < 4 || n.y > height - 4) n.vy *= -1;
        }

        for (let j = i + 1; j < list.length; j++) {
          const m = list[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < resolvedLinkDist) {
            ctx.strokeStyle = `rgba(${palette.lineRgb}, ${(1 - d / resolvedLinkDist) * 0.42})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        if (ptr.active) {
          const dp = Math.hypot(n.x - ptr.x, n.y - ptr.y);
          if (dp < pointerRadius) {
            ctx.strokeStyle = `rgba(${palette.pointerRgb}, ${(1 - dp / pointerRadius) * 0.72})`;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(ptr.x, ptr.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = palette.node;
        ctx.beginPath();
        ctx.arc(n.x, n.y, compact ? 1.9 : 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = frameClock.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      frameClock.cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [variant, resolvedCount, resolvedLinkDist, compact, seedNodes]);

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
      aria-label="Interactive Constellation Canvas"
      tabIndex={0}
      className={[
        'constellation-canvas-stage',
        `ccs--${variant}`,
        compact ? 'ccs--compact' : '',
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
      <canvas ref={canvasRef} className="ccs-canvas" aria-hidden="true" />
      {children ? <div className="ccs-overlay">{children}</div> : null}
    </div>
  );
});
