import React, {
  useState,
  useRef,
  useMemo,
  useEffect,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from 'react';
import './InteractivePixelTransitionCard.css';

export type PixelTransitionVariant =
  | 'obsidian-matrix'
  | 'porcelain-ink'
  | 'cyber-prism'
  | 'amber-studio';

export type PixelTransitionSize = 'sm' | 'md' | 'lg';
export type PixelShape = 'square' | 'rounded' | 'circle';
export type PixelPattern = 'random' | 'diagonal' | 'ripple';
export type PixelTrigger = 'hover' | 'click' | 'both';

export interface InteractivePixelTransitionCardProps {
  frontImage?: string;
  frontTitle?: string;
  frontTag?: string;
  frontHint?: string;
  backTitle?: string;
  backBadge?: string;
  backDescription?: string;
  backMetrics?: string[];
  firstContent?: React.ReactNode;
  secondContent?: React.ReactNode;
  gridSize?: number;
  pixelShape?: PixelShape;
  pattern?: PixelPattern;
  trigger?: PixelTrigger;
  stepDurationMs?: number;
  variant?: PixelTransitionVariant;
  size?: PixelTransitionSize;
  defaultRevealed?: boolean;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
  style?: React.CSSProperties;
  onTransitionChange?: (revealed: boolean) => void;
}

export interface InteractivePixelTransitionCardHandle {
  reveal: () => void;
  conceal: () => void;
  toggle: () => void;
  isRevealed: () => boolean;
}

const DEFAULT_FRONT_IMAGE =
  'https://images.unsplash.com/photo-1618005198919-d3d4b5a92ead?auto=format&fit=crop&w=900&q=80';

export const InteractivePixelTransitionCard = forwardRef<
  InteractivePixelTransitionCardHandle,
  InteractivePixelTransitionCardProps
>(function InteractivePixelTransitionCard(
  {
    frontImage = DEFAULT_FRONT_IMAGE,
    frontTitle = 'Chromatic Mesh Study',
    frontTag = 'Pixel Mosaic',
    frontHint = 'Hover or click to dissolve',
    backTitle = 'Zero-Runtime CSS Mosaic',
    backBadge = 'Revealed',
    backDescription = 'Staggered hardware-accelerated pixel grid transitions cleanly between showcase artwork and technical specs without external animation libraries.',
    backMetrics = ['64 Cells', '60fps GPU', 'Zero Deps'],
    firstContent,
    secondContent,
    gridSize = 8,
    pixelShape = 'rounded',
    pattern = 'random',
    trigger = 'both',
    stepDurationMs = 260,
    variant = 'obsidian-matrix',
    size = 'md',
    defaultRevealed = false,
    soundEnabled = true,
    compact = false,
    className = '',
    style = {},
    onTransitionChange,
  },
  ref
) {
  const [revealed, setRevealed] = useState<boolean>(defaultRevealed);
  const [isCovering, setIsCovering] = useState<boolean>(false);

  const revealedRef = useRef<boolean>(defaultRevealed);
  revealedRef.current = revealed;

  const timer1Ref = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timer2Ref = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const clampedGrid = Math.max(3, Math.min(12, gridSize));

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

  const playPixelShimmer = useCallback(
    (opening: boolean) => {
      if (!soundEnabled) return;
      try {
        const ctx = getAudioContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const notes = opening ? [440, 587.33, 783.99] : [659.25, 493.88, 392.0];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + i * 0.04;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.045, t);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.09);
        });
      } catch {
        // Ignore audio context restrictions
      }
    },
    [soundEnabled, getAudioContext]
  );

  // Compute deterministic per-cell stagger delays in ms
  const cellDelays = useMemo(() => {
    const total = clampedGrid * clampedGrid;
    const center = (clampedGrid - 1) / 2;
    const maxDist = Math.hypot(center, center) || 1;
    const delays: number[] = [];

    for (let idx = 0; idx < total; idx++) {
      const row = Math.floor(idx / clampedGrid);
      const col = idx % clampedGrid;

      if (pattern === 'diagonal') {
        const ratio = (row + col) / ((clampedGrid - 1) * 2 || 1);
        delays.push(Math.round(ratio * stepDurationMs));
      } else if (pattern === 'ripple') {
        const dist = Math.hypot(row - center, col - center);
        delays.push(Math.round((dist / maxDist) * stepDurationMs));
      } else {
        // Deterministic pseudo-random scatter
        const hash = Math.abs(Math.sin(idx * 12.9898 + clampedGrid * 78.233) * 43758.5453) % 1;
        delays.push(Math.round(hash * stepDurationMs));
      }
    }
    return delays;
  }, [clampedGrid, pattern, stepDurationMs]);

  const clearTimers = useCallback(() => {
    if (timer1Ref.current) clearTimeout(timer1Ref.current);
    if (timer2Ref.current) clearTimeout(timer2Ref.current);
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const animateTo = useCallback(
    (targetRevealed: boolean) => {
      if (revealedRef.current === targetRevealed) return;
      clearTimers();
      setIsCovering(true);
      playPixelShimmer(targetRevealed);

      const swapDelay = Math.max(120, Math.round(stepDurationMs * 0.85));
      timer1Ref.current = setTimeout(() => {
        revealedRef.current = targetRevealed;
        setRevealed(targetRevealed);
        onTransitionChange?.(targetRevealed);

        timer2Ref.current = setTimeout(() => {
          setIsCovering(false);
        }, 45);
      }, swapDelay);
    },
    [clearTimers, playPixelShimmer, stepDurationMs, onTransitionChange]
  );

  useImperativeHandle(
    ref,
    () => ({
      reveal: () => animateTo(true),
      conceal: () => animateTo(false),
      toggle: () => animateTo(!revealedRef.current),
      isRevealed: () => revealedRef.current,
    }),
    [animateTo]
  );

  const handleMouseEnter = () => {
    if (trigger === 'hover' || trigger === 'both') {
      animateTo(true);
    }
  };

  const handleMouseLeave = () => {
    if (trigger === 'hover' || trigger === 'both') {
      animateTo(false);
    }
  };

  const handleClick = () => {
    if (trigger === 'click' || trigger === 'both') {
      animateTo(!revealedRef.current);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      animateTo(!revealedRef.current);
    }
  };

  return (
    <div
      className={`pix-root pix-variant-${variant} pix-size-${size} ${
        compact ? 'pix-compact' : ''
      } ${className}`}
      style={style}
    >
      <div
        className="pix-card"
        role="button"
        tabIndex={0}
        aria-pressed={revealed}
        aria-label={`${frontTitle} pixel transition card`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      >
        {/* Front Face */}
        <div className={`pix-layer ${revealed ? 'pix-layer--hidden' : 'pix-layer--visible'}`}>
          {firstContent || (
            <div className="pix-front-art">
              <img className="pix-front-img" src={frontImage} alt={frontTitle} loading="lazy" />
              <div className="pix-front-scrim" aria-hidden="true" />
              <div className="pix-front-content">
                <span className="pix-tag-pill">{frontTag}</span>
                <div className="pix-front-title">{frontTitle}</div>
                {!compact && <div className="pix-front-hint">{frontHint}</div>}
              </div>
            </div>
          )}
        </div>

        {/* Back Reveal Face */}
        <div className={`pix-layer ${revealed ? 'pix-layer--visible' : 'pix-layer--hidden'}`}>
          {secondContent || (
            <div className="pix-back-face">
              <div>
                <div className="pix-back-top">
                  <span className="pix-back-badge">{backBadge}</span>
                </div>
                <div className="pix-back-title" style={{ marginTop: '8px' }}>
                  {backTitle}
                </div>
                <p className="pix-back-desc" style={{ marginTop: '6px' }}>
                  {backDescription}
                </p>
              </div>
              {!compact && backMetrics.length > 0 && (
                <div className="pix-back-metrics">
                  {backMetrics.map((m) => (
                    <span key={m} className="pix-metric-chip">
                      {m}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Animated Pixel Grid */}
        <div
          className={`pix-grid-overlay ${isCovering ? 'pix-grid-overlay--covering' : ''}`}
          style={{
            gridTemplateColumns: `repeat(${clampedGrid}, 1fr)`,
            gridTemplateRows: `repeat(${clampedGrid}, 1fr)`,
          }}
          aria-hidden="true"
        >
          {cellDelays.map((delay, idx) => (
            <div
              key={idx}
              className={`pix-cell pix-cell--${pixelShape}`}
              style={{ transitionDelay: `${delay}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
});
