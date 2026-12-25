import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type ReactNode,
} from 'react';
import './InteractiveHalftoneReveal.css';

export type HalftoneVariant =
  | 'cobalt-halftone'
  | 'emerald-halftone'
  | 'amber-halftone'
  | 'porcelain-halftone';

export type HalftoneMode = 'radial' | 'diagonal' | 'top-down' | 'pointer-lens';

export interface InteractiveHalftoneRevealProps {
  variant?: HalftoneVariant;
  mode?: HalftoneMode;
  dotSpacing?: number;
  speed?: number;
  kicker?: string;
  headline?: string;
  subtitle?: string;
  children?: ReactNode;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
  style?: CSSProperties;
}

export interface InteractiveHalftoneRevealHandle {
  replay: () => void;
}

function playHalftoneTick() {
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
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.08);
    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveHalftoneReveal = forwardRef<
  InteractiveHalftoneRevealHandle,
  InteractiveHalftoneRevealProps
>(function InteractiveHalftoneReveal(
  {
    variant = 'cobalt-halftone',
    mode = 'radial',
    dotSpacing = 18,
    speed = 1,
    kicker = 'Halftone Matrix',
    headline = 'Crisp dot-grid reveal at 60fps',
    subtitle = 'Click anywhere to replay the halftone dissolve, or switch to Pointer Lens to reveal with your cursor.',
    children,
    soundEnabled = true,
    compact = false,
    className = '',
    style,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const progressRef = useRef(0);
  const directionRef = useRef<1 | -1>(1);
  const pointerRef = useRef({ x: 0.5, y: 0.5, inside: false });
  const configRef = useRef({ variant, mode, dotSpacing, speed });
  configRef.current = { variant, mode, dotSpacing, speed };

  const replay = useCallback(() => {
    progressRef.current = 0;
    directionRef.current = 1;
    if (soundEnabled) {
      playHalftoneTick();
    }
  }, [soundEnabled]);

  useImperativeHandle(ref, () => ({ replay }), [replay]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || typeof window === 'undefined') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reducedMotion) {
      progressRef.current = 1;
    }

    let rafId = 0;
    let lastTime = performance.now();
    let isDocVisible = !document.hidden;
    let isStageVisible = true;

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(syncSize)
        : null;
    ro?.observe(container);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isStageVisible = entry.isIntersecting;
              if (isDocVisible && isStageVisible && !rafId) {
                lastTime = performance.now();
                rafId = requestAnimationFrame(draw);
              }
            },
            { rootMargin: '100px 0px' }
          )
        : null;
    io?.observe(container);

    const onVis = () => {
      isDocVisible = !document.hidden;
      if (isDocVisible && isStageVisible && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(draw);
      }
    };
    document.addEventListener('visibilitychange', onVis);

    const draw = (now: number) => {
      rafId = 0;
      if (!isDocVisible || !isStageVisible) return;

      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;

      const {
        variant: activeVariant,
        mode: activeMode,
        dotSpacing: spacing,
        speed: spd,
      } = configRef.current;

      if (!reducedMotion && activeMode !== 'pointer-lens') {
        progressRef.current = Math.min(
          1.35,
          progressRef.current + dt * 0.75 * spd
        );
      }

      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      ctx.clearRect(0, 0, w, h);

      const dotColor =
        activeVariant === 'porcelain-halftone' ? '#f8fafc' : '#09090b';
      ctx.fillStyle = dotColor;

      const step = Math.max(10, spacing);
      const maxRadius = step * 0.74;
      const cols = Math.ceil(w / step) + 1;
      const rows = Math.ceil(h / step) + 1;
      const prog = progressRef.current;
      const ptr = pointerRef.current;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * step + (r % 2 === 1 ? step * 0.5 : 0);
          const y = r * step;
          const nx = x / w;
          const ny = y / h;

          let reveal = 0;
          if (activeMode === 'pointer-lens') {
            const dist = Math.hypot(nx - ptr.x, ny - ptr.y);
            reveal = ptr.inside ? Math.max(0, 1 - dist / 0.36) : 0;
          } else if (activeMode === 'radial') {
            const dist = Math.hypot(nx - 0.5, ny - 0.5) / 0.72;
            reveal = Math.max(0, Math.min(1, (prog - dist * 0.65) * 2.2));
          } else if (activeMode === 'diagonal') {
            const diag = (nx + ny) * 0.5;
            reveal = Math.max(0, Math.min(1, (prog - diag * 0.7) * 2.2));
          } else {
            reveal = Math.max(0, Math.min(1, (prog - ny * 0.7) * 2.2));
          }

          const radius = maxRadius * (1 - reveal);
          if (radius > 0.4) {
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      if (
        !reducedMotion &&
        (activeMode === 'pointer-lens' || progressRef.current < 1.35)
      ) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [mode, variant, dotSpacing]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    pointerRef.current = {
      x: (e.clientX - rect.left) / Math.max(rect.width, 1),
      y: (e.clientY - rect.top) / Math.max(rect.height, 1),
      inside: true,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.inside = false;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      replay();
    }
  };

  return (
    <div
      ref={containerRef}
      role="button"
      aria-label="Interactive Halftone Reveal"
      tabIndex={0}
      className={`modui-hrv modui-hrv--${variant} ${className}`.trim()}
      style={compact ? { minHeight: 260, ...style } : style}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={replay}
      onKeyDown={handleKeyDown}
    >
      <div className="modui-hrv-content">
        {children ?? (
          <>
            {kicker && <span className="modui-hrv-kicker">{kicker}</span>}
            {headline && <h2 className="modui-hrv-title">{headline}</h2>}
            {!compact && subtitle && (
              <p className="modui-hrv-sub">{subtitle}</p>
            )}
          </>
        )}
      </div>
      <canvas ref={canvasRef} className="modui-hrv-canvas" aria-hidden="true" />
    </div>
  );
});
