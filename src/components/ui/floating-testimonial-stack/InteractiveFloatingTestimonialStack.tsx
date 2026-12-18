import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useState,
} from 'react';
import './InteractiveFloatingTestimonialStack.css';

export type FloatingTestimonialVariant =
  | 'cobalt-deck'
  | 'emerald-deck'
  | 'obsidian-silver'
  | 'porcelain-ink';

export interface TestimonialStackItem {
  id: string;
  name: string;
  role: string;
  company: string;
  initials: string;
  quote: string;
}

export interface InteractiveFloatingTestimonialStackProps {
  /** Customer testimonial entries displayed in the stacked deck */
  items?: TestimonialStackItem[];
  /** Visual color theme */
  variant?: FloatingTestimonialVariant;
  /** Enable automatic rotation when idle (pauses on hover/focus) */
  autoplay?: boolean;
  /** Interval in milliseconds for autoplay */
  autoplayInterval?: number;
  /** Enable Web Audio synthesized card-flip detent */
  soundEnabled?: boolean;
  /** Compact sizing tuned for Explorer card previews */
  compact?: boolean;
  /** Callback fired when active testimonial changes */
  onActiveChange?: (item: TestimonialStackItem, index: number) => void;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractiveFloatingTestimonialStackHandle {
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
}

const DEFAULT_ITEMS: TestimonialStackItem[] = [
  {
    id: 'sarah',
    name: 'Sarah Chen',
    role: 'Engineering Lead',
    company: 'Vektor',
    initials: 'SC',
    quote:
      'Switching our design system to copy-paste primitives cut onboarding time in half and gave every interactive flow consistent tactile feedback.',
  },
  {
    id: 'daniel',
    name: 'Daniel Ortiz',
    role: 'Product Director',
    company: 'Relay',
    initials: 'DO',
    quote:
      'Having full ownership of the TypeScript and CSS source meant our team shipped custom keyboard shortcuts and motion tokens without fighting a wrapper.',
  },
  {
    id: 'maya',
    name: 'Maya Lin',
    role: 'Frontend Architect',
    company: 'Northstar',
    initials: 'ML',
    quote:
      'Every interaction feels intentional and responsive across desktop and mobile, with accessibility and reduced-motion already handled cleanly.',
  },
];

function playCardFlipTone(direction: number) {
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
    const startFreq = direction >= 0 ? 340 : 440;
    const endFreq = direction >= 0 ? 480 : 310;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.08);

    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveFloatingTestimonialStack = forwardRef<
  InteractiveFloatingTestimonialStackHandle,
  InteractiveFloatingTestimonialStackProps
>(function InteractiveFloatingTestimonialStack(
  {
    items = DEFAULT_ITEMS,
    variant = 'cobalt-deck',
    autoplay = false,
    autoplayInterval = 4500,
    soundEnabled = true,
    compact = false,
    onActiveChange,
    className = '',
    style,
  },
  ref
) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const navigate = useCallback(
    (nextIndex: number, direction = 1, withSound = true) => {
      const normalized =
        ((nextIndex % safeItems.length) + safeItems.length) % safeItems.length;
      setActiveIndex(normalized);
      if (withSound && soundEnabled) {
        playCardFlipTone(direction);
      }
      onActiveChange?.(safeItems[normalized], normalized);
    },
    [safeItems, soundEnabled, onActiveChange]
  );

  useImperativeHandle(
    ref,
    () => ({
      next: () => navigate(activeIndex + 1, 1, true),
      prev: () => navigate(activeIndex - 1, -1, true),
      goTo: (index: number) => navigate(index, 1, true),
    }),
    [navigate, activeIndex]
  );

  useEffect(() => {
    if (!autoplay || isPaused || safeItems.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => {
        const nextIdx = (prev + 1) % safeItems.length;
        onActiveChange?.(safeItems[nextIdx], nextIdx);
        return nextIdx;
      });
    }, autoplayInterval);
    return () => window.clearInterval(id);
  }, [autoplay, isPaused, autoplayInterval, safeItems, onActiveChange]);

  const activeItem = safeItems[activeIndex] ?? safeItems[0];

  return (
    <div
      role="region"
      aria-label="Interactive Floating Testimonial Stack"
      className={[
        'floating-testimonial-stack',
        `fts--${variant}`,
        compact ? 'fts--compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div
        className="fts-deck"
        role="button"
        tabIndex={0}
        aria-label={`Cycle testimonial (${activeIndex + 1} of ${safeItems.length})`}
        onClick={() => navigate(activeIndex + 1, 1, true)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            navigate(activeIndex + 1, 1, true);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            navigate(activeIndex - 1, -1, true);
          }
        }}
      >
        {safeItems.map((item, idx) => {
          const offset = (idx - activeIndex + safeItems.length) % safeItems.length;
          const rot = offset === 0 ? 0 : offset === 1 ? -6 : 6;
          const scale = Math.max(0.84, 1 - offset * 0.06);
          const ty = offset * -10;
          const zIndex = safeItems.length - offset;
          const isFront = offset === 0;

          return (
            <div
              key={item.id}
              className={`fts-portrait-card ${isFront ? 'fts-portrait-card--front' : ''}`}
              style={{
                transform: `translate3d(0, ${ty}px, 0) rotate(${rot}deg) scale(${scale})`,
                zIndex,
                opacity: isFront ? 1 : 0.68,
              }}
            >
              <span className="fts-card-company">{item.company}</span>
              <span className="fts-card-initials">{item.initials}</span>
              <span className="fts-card-index">
                0{idx + 1} / 0{safeItems.length}
              </span>
            </div>
          );
        })}
      </div>

      <div className="fts-content">
        <blockquote className="fts-quote">“{activeItem.quote}”</blockquote>
        <div className="fts-meta">
          <div className="fts-name">{activeItem.name}</div>
          <div className="fts-role">
            {activeItem.role}, {activeItem.company}
          </div>
        </div>
        {!compact ? (
          <div className="fts-controls">
            <button
              type="button"
              className="fts-nav-btn"
              aria-label="Previous testimonial"
              onClick={() => navigate(activeIndex - 1, -1, true)}
            >
              ←
            </button>
            <button
              type="button"
              className="fts-nav-btn"
              aria-label="Next testimonial"
              onClick={() => navigate(activeIndex + 1, 1, true)}
            >
              →
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
});
