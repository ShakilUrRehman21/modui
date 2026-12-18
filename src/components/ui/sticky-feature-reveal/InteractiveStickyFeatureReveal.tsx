import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import './InteractiveStickyFeatureReveal.css';

export type StickyFeatureRevealVariant =
  | 'cobalt-rail'
  | 'emerald-rail'
  | 'obsidian-silver'
  | 'porcelain-ink';

export interface StickyFeatureItem {
  id: string;
  kicker: string;
  title: string;
  description: string;
  metric: string;
}

export interface InteractiveStickyFeatureRevealProps {
  /** Feature steps shown in the walkthrough */
  items?: StickyFeatureItem[];
  /** Color theme for the active rail indicator and preview panel */
  variant?: StickyFeatureRevealVariant;
  /** Enable Web Audio synthesized click/hover detent */
  soundEnabled?: boolean;
  /** Compact layout tuned for Explorer card previews */
  compact?: boolean;
  /** Callback fired when active step changes */
  onStepChange?: (item: StickyFeatureItem, index: number) => void;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractiveStickyFeatureRevealHandle {
  selectStep: (index: number) => void;
  next: () => void;
  reset: () => void;
}

const DEFAULT_ITEMS: StickyFeatureItem[] = [
  {
    id: 'routing',
    kicker: '01 · EDGE ROUTING',
    title: 'Anycast Dispatch',
    description:
      'Route every incoming request to the nearest healthy isolate in under 12ms.',
    metric: '11.4 ms p99',
  },
  {
    id: 'cold-starts',
    kicker: '02 · ZERO COLD STARTS',
    title: 'Pre-Warmed Snapshots',
    description:
      'Eliminate container spin-up spikes during sudden global traffic surges.',
    metric: '0.0 ms init',
  },
  {
    id: 'rollback',
    kicker: '03 · INSTANT ROLLBACK',
    title: 'Atomic Releases',
    description:
      'Promote or revert worldwide edge deployments in a single click.',
    metric: '320 ms global',
  },
];

function playRailTick(index: number) {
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
    const freq = 390 + (index % 4) * 55;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + 0.06);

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

export const InteractiveStickyFeatureReveal = forwardRef<
  InteractiveStickyFeatureRevealHandle,
  InteractiveStickyFeatureRevealProps
>(function InteractiveStickyFeatureReveal(
  {
    items = DEFAULT_ITEMS,
    variant = 'cobalt-rail',
    soundEnabled = true,
    compact = false,
    onStepChange,
    className = '',
    style,
  },
  ref
) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const displayItems = compact ? safeItems.slice(0, 2) : safeItems;
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [indicator, setIndicator] = useState<{ top: number; height: number }>({
    top: 0,
    height: 44,
  });

  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const updateIndicator = useCallback(() => {
    const el = itemRefs.current[activeIndex];
    if (!el) return;
    setIndicator({
      top: el.offsetTop,
      height: el.offsetHeight,
    });
  }, [activeIndex]);

  useLayoutEffect(() => {
    updateIndicator();
  }, [updateIndicator, displayItems.length, compact]);

  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateIndicator);
    ro.observe(list);
    return () => ro.disconnect();
  }, [updateIndicator]);

  const selectStep = useCallback(
    (index: number, withSound = true) => {
      const normalized =
        ((index % displayItems.length) + displayItems.length) %
        displayItems.length;
      if (normalized !== activeIndex && withSound && soundEnabled) {
        playRailTick(normalized);
      }
      setActiveIndex(normalized);
      onStepChange?.(displayItems[normalized], normalized);
    },
    [displayItems, activeIndex, soundEnabled, onStepChange]
  );

  useImperativeHandle(
    ref,
    () => ({
      selectStep: (index: number) => selectStep(index, true),
      next: () => selectStep(activeIndex + 1, true),
      reset: () => selectStep(0, false),
    }),
    [selectStep, activeIndex]
  );

  const activeItem = displayItems[activeIndex] ?? displayItems[0];

  return (
    <div
      role="region"
      aria-label="Interactive Sticky Feature Reveal"
      className={[
        'sticky-feature-reveal',
        `sfr--${variant}`,
        compact ? 'sfr--compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
    >
      <div className="sfr-list" ref={listRef} role="tablist">
        <div className="sfr-rail" aria-hidden="true">
          <div
            className="sfr-indicator"
            style={{
              top: `${indicator.top}px`,
              height: `${indicator.height}px`,
            }}
          />
        </div>

        {displayItems.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={item.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`sfr-item ${isActive ? 'sfr-item--active' : ''}`}
              onMouseEnter={() => selectStep(idx, true)}
              onFocus={() => selectStep(idx, false)}
              onClick={() => selectStep(idx, true)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                  e.preventDefault();
                  selectStep(idx + 1, true);
                } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                  e.preventDefault();
                  selectStep(idx - 1, true);
                }
              }}
            >
              <span className="sfr-item-title">{item.title}</span>
              {!compact ? (
                <span className="sfr-item-desc">{item.description}</span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="sfr-preview" role="tabpanel">
        <div className="sfr-preview-top">
          <span className="sfr-kicker">{activeItem.kicker}</span>
          <span className="sfr-metric">{activeItem.metric}</span>
        </div>
        <div className="sfr-preview-body">
          <h3 className="sfr-preview-title">{activeItem.title}</h3>
          <p className="sfr-preview-desc">{activeItem.description}</p>
        </div>
      </div>
    </div>
  );
});
