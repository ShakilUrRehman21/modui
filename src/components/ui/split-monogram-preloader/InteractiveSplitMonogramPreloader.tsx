import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import './InteractiveSplitMonogramPreloader.css';

export type SplitMonogramTheme = 'obsidian' | 'porcelain';

export interface InteractiveSplitMonogramPreloaderProps {
  /** Wordmark or monogram displayed across the horizontal split seam. */
  wordmark?: string;
  /** Status label shown beside the percentage counter. */
  statusLabel?: string;
  /** Progress duration in milliseconds before the split opens. */
  duration?: number;
  /** Surface theme palette. */
  variant?: SplitMonogramTheme;
  /** Fixed fullscreen overlay mode vs. contained preview mode. */
  fullscreen?: boolean;
  /** Optional subtle Web Audio unlock chime when splitting open. */
  soundEnabled?: boolean;
  /** Show the live percentage label beneath the wordmark. */
  showCounter?: boolean;
  /** Static showcase frame for catalog cards (no looping). */
  preview?: boolean;
  /** Compact typography scaling for card thumbnails. */
  compact?: boolean;
  /** Content revealed behind the split veil. */
  children?: ReactNode;
  /** Fired once the split veil finishes opening. */
  onComplete?: () => void;
  className?: string;
  style?: CSSProperties;
}

export interface InteractiveSplitMonogramPreloaderHandle {
  replay: () => void;
}

function playSplitChime() {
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
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.14);
    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveSplitMonogramPreloader = forwardRef<
  InteractiveSplitMonogramPreloaderHandle,
  InteractiveSplitMonogramPreloaderProps
>(function InteractiveSplitMonogramPreloader(
  {
    wordmark = 'MODUI',
    statusLabel = 'Initializing',
    duration = 1550,
    variant = 'obsidian',
    fullscreen = false,
    soundEnabled = false,
    showCounter = true,
    preview = false,
    compact = false,
    children,
    onComplete,
    className = '',
    style,
  },
  ref
) {
  const [runId, setRunId] = useState(0);
  const [ready, setReady] = useState(preview);
  const [progress, setProgress] = useState(preview ? 64 : 0);
  const [isOpen, setIsOpen] = useState(false);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const replay = useCallback(() => {
    setIsOpen(false);
    setReady(false);
    setProgress(0);
    setRunId((n) => n + 1);
  }, []);

  useImperativeHandle(ref, () => ({ replay }), [replay]);

  useEffect(() => {
    if (preview) {
      setReady(true);
      setProgress(64);
      setIsOpen(false);
      return undefined;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const readyRaf = requestAnimationFrame(() => setReady(true));
    let rafId = 0;
    let openTimer = 0;
    let doneTimer = 0;

    if (reducedMotion) {
      setProgress(100);
      openTimer = window.setTimeout(() => {
        setIsOpen(true);
        doneTimer = window.setTimeout(() => onCompleteRef.current?.(), 220);
      }, 180);
      return () => {
        cancelAnimationFrame(readyRaf);
        window.clearTimeout(openTimer);
        window.clearTimeout(doneTimer);
      };
    }

    const safeDuration = Math.max(400, duration);
    const startTime = performance.now();

    const tick = (now: number) => {
      const raw = Math.min(1, (now - startTime) / safeDuration);
      const eased = 1 - Math.pow(1 - raw, 2.2);
      setProgress(Math.round(eased * 100));

      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        openTimer = window.setTimeout(() => {
          setIsOpen(true);
          if (soundRef.current) playSplitChime();
          doneTimer = window.setTimeout(() => {
            onCompleteRef.current?.();
          }, 880);
        }, 160);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(readyRaf);
      cancelAnimationFrame(rafId);
      window.clearTimeout(openTimer);
      window.clearTimeout(doneTimer);
    };
  }, [runId, duration, preview]);

  const formattedPct = String(Math.max(0, Math.min(100, progress))).padStart(
    2,
    '0'
  );

  return (
    <div
      className={[
        'modui-smp',
        variant === 'porcelain' ? 'modui-smp--porcelain' : '',
        fullscreen ? 'modui-smp--fullscreen' : '',
        compact ? 'modui-smp--compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
    >
      {children && <div className="modui-smp-underlay">{children}</div>}

      <div
        className={[
          'modui-smp-veil',
          ready ? 'modui-smp-veil--ready' : '',
          isOpen ? 'modui-smp-veil--open' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        role="status"
        aria-live="polite"
        aria-label={`${statusLabel} ${formattedPct}%`}
        aria-hidden={isOpen}
      >
        <div className="modui-smp-half modui-smp-half--top">
          <div className="modui-smp-word">{wordmark}</div>
        </div>
        <div className="modui-smp-half modui-smp-half--bottom">
          <div className="modui-smp-word">{wordmark}</div>
        </div>
        <div className="modui-smp-seam">
          <div
            className="modui-smp-seam-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
        {showCounter && (
          <div className="modui-smp-meta">
            {statusLabel} · {formattedPct}%
          </div>
        )}
      </div>
    </div>
  );
});

export default InteractiveSplitMonogramPreloader;
