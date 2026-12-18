import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useState,
} from 'react';
import './InteractiveFocusCardGrid.css';

export type FocusCardGridVariant =
  | 'cobalt-focus'
  | 'emerald-focus'
  | 'obsidian-silver'
  | 'porcelain-ink';

export interface FocusCardItem {
  id: string;
  kicker?: string;
  title: string;
  description: string;
  metric?: string;
}

export interface InteractiveFocusCardGridProps {
  /** Cards displayed in the focus grid */
  items?: FocusCardItem[];
  /** Visual theme variant */
  variant?: FocusCardGridVariant;
  /** Blur radius in px applied to sibling cards while one is focused */
  blurAmount?: number;
  /** Enable Web Audio synthesized focus/select feedback */
  soundEnabled?: boolean;
  /** Compact sizing for card/grid previews */
  compact?: boolean;
  /** Controlled selected card ID */
  selectedId?: string;
  /** Callback fired when a card is selected */
  onSelect?: (item: FocusCardItem) => void;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractiveFocusCardGridHandle {
  selectCard: (id: string) => void;
  reset: () => void;
}

const DEFAULT_ITEMS: FocusCardItem[] = [
  {
    id: 'compute',
    kicker: '01 · Compute',
    title: 'Zero-Cold-Start Isolates',
    description:
      'Execute stateful edge workers within 12ms of every incoming request.',
    metric: 'p99: 11.4 ms',
  },
  {
    id: 'retrieval',
    kicker: '02 · Retrieval',
    title: 'Hybrid Semantic Index',
    description:
      'Sub-millisecond vector + lexical ranking across multi-tenant shards.',
    metric: 'Recall: 99.2%',
  },
  {
    id: 'security',
    kicker: '03 · Security',
    title: 'Hardware-Attested Keys',
    description:
      'Per-request ephemeral tokens with deterministic cryptographic audit logs.',
    metric: 'SOC2 Type II',
  },
];

function playFocusTone(isSelect = false) {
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
    osc.type = isSelect ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isSelect ? 520 : 380, now);
    osc.frequency.exponentialRampToValueAtTime(isSelect ? 720 : 440, now + 0.08);

    gain.gain.setValueAtTime(isSelect ? 0.045 : 0.02, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveFocusCardGrid = forwardRef<
  InteractiveFocusCardGridHandle,
  InteractiveFocusCardGridProps
>(function InteractiveFocusCardGrid(
  {
    items = DEFAULT_ITEMS,
    variant = 'cobalt-focus',
    blurAmount = 2,
    soundEnabled = true,
    compact = false,
    selectedId: controlledSelectedId,
    onSelect,
    className = '',
    style,
  },
  ref
) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(
    null
  );

  const activeSelectedId =
    controlledSelectedId !== undefined ? controlledSelectedId : internalSelectedId;

  const selectById = useCallback(
    (id: string) => {
      const found = items.find((item) => item.id === id);
      if (!found) return;
      if (controlledSelectedId === undefined) {
        setInternalSelectedId(id);
      }
      if (soundEnabled) {
        playFocusTone(true);
      }
      onSelect?.(found);
    },
    [items, controlledSelectedId, soundEnabled, onSelect]
  );

  const reset = useCallback(() => {
    setHoveredId(null);
    if (controlledSelectedId === undefined) {
      setInternalSelectedId(null);
    }
  }, [controlledSelectedId]);

  useImperativeHandle(
    ref,
    () => ({
      selectCard: selectById,
      reset,
    }),
    [selectById, reset]
  );

  const displayItems = compact ? items.slice(0, 2) : items;

  const rootStyle: React.CSSProperties = {
    ['--fcg-blur' as string]: `${blurAmount}px`,
    ...style,
  };

  return (
    <div
      role="list"
      aria-label="Interactive Focus Card Grid"
      className={[
        'focus-card-grid',
        `fcg--${variant}`,
        compact ? 'fcg--compact' : '',
        hoveredId ? 'fcg--has-focus' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={rootStyle}
      onMouseLeave={() => setHoveredId(null)}
    >
      {displayItems.map((item) => {
        const isHovered = hoveredId === item.id;
        const isSelected = activeSelectedId === item.id;

        return (
          <div
            key={item.id}
            role="listitem"
            tabIndex={0}
            aria-pressed={isSelected}
            className={[
              'fcg-card',
              isHovered ? 'fcg-card--hovered' : '',
              isSelected ? 'fcg-card--selected' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onMouseEnter={() => {
              if (hoveredId !== item.id && soundEnabled) {
                playFocusTone(false);
              }
              setHoveredId(item.id);
            }}
            onFocus={() => setHoveredId(item.id)}
            onBlur={() => setHoveredId(null)}
            onClick={() => selectById(item.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                selectById(item.id);
              }
            }}
          >
            <div className="fcg-top">
              {item.kicker ? (
                <div className="fcg-kicker">{item.kicker}</div>
              ) : null}
              <h3 className="fcg-title">{item.title}</h3>
              {!compact ? (
                <p className="fcg-desc">{item.description}</p>
              ) : null}
            </div>
            {item.metric ? (
              <div className="fcg-metric">{item.metric}</div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
});
