import React, {
  useRef,
  useEffect,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from 'react';
import './InteractiveCursorSparkTrail.css';

export type CursorSparkTrailVariant =
  | 'monochrome'
  | 'prism-cyan'
  | 'solar-amber'
  | 'violet-pulse';

export interface InteractiveCursorSparkTrailProps
  extends React.HTMLAttributes<HTMLDivElement> {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  children?: React.ReactNode;
  variant?: CursorSparkTrailVariant;
  sparkCount?: number;
  ringCount?: number;
  trailWidth?: number;
  enableTrail?: boolean;
  enableSpark?: boolean;
  soundEnabled?: boolean;
  compact?: boolean;
  /** Show a sample effect in a non-interactive catalog card. */
  preview?: boolean;
}

export interface InteractiveCursorSparkTrailHandle {
  triggerBurst: (x?: number, y?: number) => void;
  clearTrail: () => void;
}

interface TrailPoint {
  x: number;
  y: number;
  life: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
}

interface ShockRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
}

const VARIANT_COLORS: Record<CursorSparkTrailVariant, { stroke: string; spark: string; ring: string }> = {
  monochrome: {
    stroke: '250, 250, 250',
    spark: '250, 250, 250',
    ring: '250, 250, 250',
  },
  'prism-cyan': {
    stroke: '56, 189, 248',
    spark: '125, 211, 252',
    ring: '34, 211, 238',
  },
  'solar-amber': {
    stroke: '251, 191, 36',
    spark: '253, 224, 71',
    ring: '245, 158, 11',
  },
  'violet-pulse': {
    stroke: '167, 139, 250',
    spark: '232, 121, 249',
    ring: '192, 132, 252',
  },
};

export const InteractiveCursorSparkTrail = forwardRef<
  InteractiveCursorSparkTrailHandle,
  InteractiveCursorSparkTrailProps
>(function InteractiveCursorSparkTrail(
  {
    frameClock = globalThis,
    children,
    variant = 'monochrome',
    sparkCount = 10,
    ringCount = 2,
    trailWidth = 3,
    enableTrail = true,
    enableSpark = true,
    soundEnabled = true,
    compact = false,
    preview = false,
    className = '',
    onPointerMove,
    onPointerDown,
    ...rest
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const trailRef = useRef<TrailPoint[]>([]);
  const sparksRef = useRef<SparkParticle[]>([]);
  const ringsRef = useRef<ShockRing[]>([]);
  const rafRef = useRef<number | null>(null);

  const getAudioContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    if (!audioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const playSparkSound = useCallback(() => {
    if (!soundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1040, t);
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.09);
    gain.gain.setValueAtTime(0.07, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.11);
  }, [soundEnabled, getAudioContext]);

  const spawnBurstAt = useCallback(
    (x: number, y: number) => {
      if (!enableSpark) return;

      for (let r = 0; r < ringCount; r++) {
        ringsRef.current.push({
          x,
          y,
          radius: 4 + r * 4,
          maxRadius: 42 + r * 20,
          life: 1,
        });
      }

      for (let i = 0; i < sparkCount; i++) {
        const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.25;
        const speed = 1.8 + Math.random() * 2.6;
        sparksRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          size: 1.8 + Math.random() * 1.6,
        });
      }

      playSparkSound();
    },
    [enableSpark, ringCount, sparkCount, playSparkSound]
  );

  useImperativeHandle(ref, () => ({
    triggerBurst: (x?: number, y?: number) => {
      const container = containerRef.current;
      if (!container) return;
      const cx = x ?? container.clientWidth / 2;
      const cy = y ?? container.clientHeight / 2;
      spawnBurstAt(cx, cy);
    },
    clearTrail: () => {
      trailRef.current = [];
      sparksRef.current = [];
      ringsRef.current = [];
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const staticPreview = preview && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const resize = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      if (staticPreview) {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.fillStyle = 'rgb(' + VARIANT_COLORS[variant].stroke + ')';
        for (let i = 0; i <= 36; i++) {
          const t = i / 36;
          ctx.globalAlpha = .18 + .82 * t;
          ctx.beginPath();
          ctx.arc(canvas.width * (.2 + t * .6), canvas.height * (.5 + .18 * Math.sin(t * 6.28)), 1 + t * 3, 0, 2 * Math.PI);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    };
    resize();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(resize);
      ro.observe(container);
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let lastBurst = -Infinity;
    const render = () => {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const palette = VARIANT_COLORS[variant];

        // Update & draw trail ribbon
        const pts = trailRef.current;
        if (preview && !prefersReduced && !soundEnabled) {
          const now = performance.now();
          const x = canvas.width * (.5 + .32 * Math.sin(now / 620));
          const y = canvas.height * (.5 + .22 * Math.sin(now / 310));
          if (enableTrail) pts.push({ x, y, life: 1 });
          if (now - lastBurst > 680) {
            spawnBurstAt(x, y);
            lastBurst = now;
          }
        }
        for (let i = pts.length - 1; i >= 0; i--) {
          pts[i].life -= prefersReduced ? 0.2 : 0.04;
          if (pts[i].life <= 0) pts.splice(i, 1);
        }
        if (enableTrail && pts.length > 1) {
          for (let i = 1; i < pts.length; i++) {
            ctx.beginPath();
            ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
            ctx.lineTo(pts[i].x, pts[i].y);
            ctx.strokeStyle = `rgba(${palette.stroke}, ${pts[i].life * 0.78})`;
            ctx.lineWidth = Math.max(0.5, pts[i].life * trailWidth);
            ctx.lineCap = 'round';
            ctx.stroke();
          }
        }

        // Update & draw shockwave rings
        const rings = ringsRef.current;
        for (let i = rings.length - 1; i >= 0; i--) {
          const ring = rings[i];
          ring.radius += (ring.maxRadius - ring.radius) * 0.14;
          ring.life -= prefersReduced ? 0.2 : 0.045;
          if (ring.life <= 0) {
            rings.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${palette.ring}, ${ring.life * 0.75})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Update & draw radial sparks
        const sparks = sparksRef.current;
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vx *= 0.94;
          sp.vy *= 0.94;
          sp.life -= prefersReduced ? 0.2 : 0.045;
          if (sp.life <= 0) {
            sparks.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size * sp.life, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${palette.spark}, ${sp.life})`;
          ctx.fill();
        }
      }

      rafRef.current = frameClock.requestAnimationFrame(render);
    };

    if (!staticPreview) rafRef.current = frameClock.requestAnimationFrame(render);

    return () => {
      if (rafRef.current !== null) frameClock.cancelAnimationFrame(rafRef.current);
      ro?.disconnect();
    };
  }, [variant, enableTrail, trailWidth, preview, soundEnabled, spawnBurstAt]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (enableTrail && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        trailRef.current.push({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          life: 1,
        });
      }
      onPointerMove?.(e);
    },
    [enableTrail, onPointerMove]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        spawnBurstAt(e.clientX - rect.left, e.clientY - rect.top);
      }
      onPointerDown?.(e);
    },
    [spawnBurstAt, onPointerDown]
  );

  return (
    <div
      ref={containerRef}
      className={[
        'cursor-spark-trail-surface',
        `cursor-spark-variant-${variant}`,
        compact ? 'cursor-spark-compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      {...rest}
    >
      <canvas ref={canvasRef} className="cursor-spark-trail-canvas" aria-hidden="true" />
      <div className="cursor-spark-trail-content">
        {!preview && (children ?? (
          <div className="cursor-spark-trail-placeholder">
            <span className="cursor-spark-trail-title">Move &amp; Click Anywhere</span>
            <span className="cursor-spark-trail-sub">
              Vector velocity ribbon + radial spark burst
            </span>
          </div>
        ))}
      </div>
    </div>
  );
});
