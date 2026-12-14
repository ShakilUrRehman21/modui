import React, {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
} from 'react';
import './InteractiveGooeyAuraHero.css';

export type GooeyAuraVariant =
  | 'cobalt-aura'
  | 'emerald-aura'
  | 'obsidian-silver'
  | 'porcelain-ink';

export interface InteractiveGooeyAuraHeroProps {
  /** Color theme for the metaball aura and backdrop */
  variant?: GooeyAuraVariant;
  /** Number of liquid metaball blobs (2 to 6) */
  blobCount?: number;
  /** Gaussian blur intensity controlling surface-tension bridges */
  stdDeviation?: number;
  /** Enable Web Audio synthesized chime on click pulse */
  soundEnabled?: boolean;
  /** Compact sizing tuned for Explorer card previews */
  compact?: boolean;
  /** Optional foreground hero/card overlay content */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractiveGooeyAuraHeroHandle {
  pulse: () => void;
  reset: () => void;
}

interface BlobSpec {
  size: number;
  bx: number;
  by: number;
  sp: number;
  ph: number;
}

const BASE_BLOBS: BlobSpec[] = [
  { size: 124, bx: 0.3, by: 0.44, sp: 0.015, ph: 0 },
  { size: 96, bx: 0.52, by: 0.56, sp: 0.019, ph: 2.1 },
  { size: 112, bx: 0.7, by: 0.42, sp: 0.013, ph: 4.2 },
  { size: 84, bx: 0.5, by: 0.5, sp: 0.022, ph: 1.1 },
  { size: 92, bx: 0.4, by: 0.38, sp: 0.017, ph: 3.1 },
  { size: 78, bx: 0.62, by: 0.6, sp: 0.02, ph: 5.0 },
];

function playLiquidPulseTone() {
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
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(490, now + 0.14);

    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveGooeyAuraHero = forwardRef<
  InteractiveGooeyAuraHeroHandle,
  InteractiveGooeyAuraHeroProps
>(function InteractiveGooeyAuraHero(
  {
    variant = 'cobalt-aura',
    blobCount = 4,
    stdDeviation,
    soundEnabled = true,
    compact = false,
    children,
    className = '',
    style,
  },
  ref
) {
  const rawId = useId();
  const filterId = `gah-goo-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const stageRef = useRef<HTMLDivElement>(null);
  const blobRefs = useRef<(HTMLDivElement | null)[]>([]);
  const posRef = useRef<{ x: number; y: number }[]>(
    BASE_BLOBS.map((b) => ({ x: b.bx * 600, y: b.by * 300 }))
  );
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.5,
    active: false,
  });
  const pulseRef = useRef<number>(0);

  const clampedCount = Math.max(2, Math.min(6, blobCount));
  const resolvedBlur = stdDeviation ?? (compact ? 11 : 16);

  const triggerPulse = useCallback(() => {
    pulseRef.current = 1;
    if (soundEnabled) {
      playLiquidPulseTone();
    }
  }, [soundEnabled]);

  const resetAura = useCallback(() => {
    pulseRef.current = 0;
    pointerRef.current.active = false;
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      pulse: triggerPulse,
      reset: resetAura,
    }),
    [triggerPulse, resetAura]
  );

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let tick = 0;

    const renderFrame = () => {
      if (!reducedMotion) {
        tick += 1;
      }
      pulseRef.current *= 0.92;
      const w = Math.max(120, stage.clientWidth || 320);
      const h = Math.max(100, stage.clientHeight || (compact ? 156 : 300));
      const ptr = pointerRef.current;

      for (let i = 0; i < clampedCount; i++) {
        const spec = BASE_BLOBS[i];
        const el = blobRefs.current[i];
        if (!el) continue;

        const amp = 0.14 + pulseRef.current * 0.12;
        let tx = (spec.bx + Math.sin(tick * spec.sp + spec.ph) * amp) * w;
        let ty =
          (spec.by + Math.cos(tick * spec.sp * 1.1 + spec.ph) * amp) * h;

        if (ptr.active && i >= Math.floor(clampedCount / 2)) {
          const pull = i === clampedCount - 1 ? 0.85 : 0.42;
          tx += (ptr.x * w - tx) * pull;
          ty += (ptr.y * h - ty) * pull;
        }

        const p = posRef.current[i];
        p.x += (tx - p.x) * 0.08;
        p.y += (ty - p.y) * 0.08;

        el.style.left = `${p.x.toFixed(1)}px`;
        el.style.top = `${p.y.toFixed(1)}px`;
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();
    return () => cancelAnimationFrame(rafId);
  }, [clampedCount, compact]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerRef.current = {
      x: (e.clientX - rect.left) / Math.max(1, rect.width),
      y: (e.clientY - rect.top) / Math.max(1, rect.height),
      active: true,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerPulse();
    }
  };

  return (
    <div
      ref={stageRef}
      role="region"
      aria-label="Interactive Gooey Aura Hero"
      tabIndex={0}
      className={[
        'gooey-aura-hero',
        `gah--${variant}`,
        compact ? 'gah--compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={triggerPulse}
      onKeyDown={handleKeyDown}
    >
      <svg width="0" height="0" className="gah-svg-defs" aria-hidden="true">
        <defs>
          <filter id={filterId}>
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={resolvedBlur}
              result="blur"
            />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -9"
              result="goo"
            />
            <feBlend in="SourceGraphic" in2="goo" />
          </filter>
        </defs>
      </svg>

      <div
        className="gah-layer"
        style={{ filter: `url(#${filterId})` }}
        aria-hidden="true"
      >
        {BASE_BLOBS.slice(0, clampedCount).map((spec, idx) => {
          const scaledSize = compact ? Math.round(spec.size * 0.56) : spec.size;
          return (
            <div
              key={idx}
              ref={(el) => {
                blobRefs.current[idx] = el;
              }}
              className="gah-blob"
              style={{
                width: `${scaledSize}px`,
                height: `${scaledSize}px`,
              }}
            />
          );
        })}
      </div>

      <div className="gah-overlay">
        {children ?? (
          <div className="gah-default-copy">
            <h3 className="gah-title">Liquid Metaball Aura</h3>
            {!compact ? (
              <p className="gah-sub">
                SVG feColorMatrix surface-tension bridges reacting to your pointer
              </p>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
});
