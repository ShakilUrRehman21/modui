import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import './InteractiveTrueFocusText.css';

export type TrueFocusTextVariant =
  | 'cobalt-reticle'
  | 'emerald-lock'
  | 'obsidian-silver'
  | 'porcelain-ink';

export interface InteractiveTrueFocusTextProps {
  /** Words to cycle or focus interactively */
  words?: string[];
  /** Visual theme variant for reticle corners and text */
  variant?: TrueFocusTextVariant;
  /** Blur radius in pixels applied to inactive words */
  blurAmount?: number;
  /** Auto-cycle interval in milliseconds */
  cycleInterval?: number;
  /** When true, focus changes only on hover, focus, or click */
  manualMode?: boolean;
  /** Enable Web Audio reticle lock-on tick */
  soundEnabled?: boolean;
  /** Compact sizing for card/grid previews */
  compact?: boolean;
  /** Callback fired when active word changes */
  onFocusChange?: (word: string, index: number) => void;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractiveTrueFocusTextHandle {
  focusIndex: (index: number) => void;
  next: () => void;
  reset: () => void;
}

const DEFAULT_WORDS = ['Ship', 'Tactile', 'React', 'Motion'];

function playReticleTick(index: number) {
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
    const freq = 420 + (index % 5) * 45;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.28, now + 0.06);

    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveTrueFocusText = forwardRef<
  InteractiveTrueFocusTextHandle,
  InteractiveTrueFocusTextProps
>(function InteractiveTrueFocusText(
  {
    words = DEFAULT_WORDS,
    variant = 'cobalt-reticle',
    blurAmount = 3.5,
    cycleInterval = 1700,
    manualMode = false,
    soundEnabled = true,
    compact = false,
    onFocusChange,
    className = '',
    style,
  },
  ref
) {
  const safeWords = words.length > 0 ? words : DEFAULT_WORDS;
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [frameRect, setFrameRect] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
  }>({ left: 0, top: 0, width: 0, height: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const updateFrameRect = useCallback(() => {
    const el = wordRefs.current[activeIndex];
    if (!el) return;
    setFrameRect({
      left: el.offsetLeft,
      top: el.offsetTop,
      width: el.offsetWidth,
      height: el.offsetHeight,
    });
  }, [activeIndex]);

  useLayoutEffect(() => {
    updateFrameRect();
  }, [updateFrameRect, safeWords, compact]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateFrameRect);
    ro.observe(container);
    return () => ro.disconnect();
  }, [updateFrameRect]);

  const setFocus = useCallback(
    (index: number, withSound = true) => {
      const normalized =
        ((index % safeWords.length) + safeWords.length) % safeWords.length;
      setActiveIndex(normalized);
      if (withSound && soundEnabled) {
        playReticleTick(normalized);
      }
      onFocusChange?.(safeWords[normalized], normalized);
    },
    [safeWords, soundEnabled, onFocusChange]
  );

  useImperativeHandle(
    ref,
    () => ({
      focusIndex: (index: number) => setFocus(index, true),
      next: () => setFocus(activeIndex + 1, true),
      reset: () => setFocus(0, false),
    }),
    [setFocus, activeIndex]
  );

  useEffect(() => {
    if (manualMode || isPaused || safeWords.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => {
        const nextIdx = (prev + 1) % safeWords.length;
        onFocusChange?.(safeWords[nextIdx], nextIdx);
        return nextIdx;
      });
    }, cycleInterval);
    return () => window.clearInterval(id);
  }, [manualMode, isPaused, cycleInterval, safeWords, onFocusChange]);

  const rootStyle: React.CSSProperties = {
    ['--tft-blur' as string]: `${blurAmount}px`,
    ...style,
  };

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label="Interactive True Focus Text"
      className={[
        'true-focus-text',
        `tft--${variant}`,
        compact ? 'tft--compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={rootStyle}
      onMouseLeave={() => setIsPaused(false)}
    >
      {safeWords.map((word, idx) => {
        const isActive = idx === activeIndex;
        return (
          <span
            key={`${word}-${idx}`}
            ref={(el) => {
              wordRefs.current[idx] = el;
            }}
            role="button"
            tabIndex={0}
            aria-pressed={isActive}
            className={`tft-word ${isActive ? 'tft-word--active' : ''}`}
            onMouseEnter={() => {
              setIsPaused(true);
              setFocus(idx, idx !== activeIndex);
            }}
            onFocus={() => {
              setIsPaused(true);
              setFocus(idx, idx !== activeIndex);
            }}
            onBlur={() => setIsPaused(false)}
            onClick={() => setFocus(idx, true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setFocus(idx, true);
              } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                setFocus(idx + 1, true);
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                setFocus(idx - 1, true);
              }
            }}
          >
            {word}
          </span>
        );
      })}

      <div
        className="tft-frame"
        aria-hidden="true"
        style={{
          left: `${frameRect.left}px`,
          top: `${frameRect.top}px`,
          width: `${frameRect.width}px`,
          height: `${frameRect.height}px`,
          opacity: frameRect.width > 0 ? 1 : 0,
        }}
      >
        <span className="tft-corner tft-corner--tl" />
        <span className="tft-corner tft-corner--tr" />
        <span className="tft-corner tft-corner--bl" />
        <span className="tft-corner tft-corner--br" />
      </div>
    </div>
  );
});
