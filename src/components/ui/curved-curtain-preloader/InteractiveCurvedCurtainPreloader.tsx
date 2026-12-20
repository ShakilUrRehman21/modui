import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import './InteractiveCurvedCurtainPreloader.css';

export type CurvedCurtainVariant =
  | 'obsidian-curtain'
  | 'cobalt-curtain'
  | 'emerald-curtain'
  | 'porcelain-curtain';

export interface InteractiveCurvedCurtainPreloaderProps {
  /** Color theme for the curtain and revealed stage */
  variant?: CurvedCurtainVariant;
  /** Sequence of greetings or brand words displayed before curtain lifts */
  words?: string[];
  /** Delay before advancing from the first word (ms) */
  initialDelayMs?: number;
  /** Interval between subsequent words (ms) */
  wordIntervalMs?: number;
  /** Render as a fixed fullscreen page-entry overlay */
  fullscreen?: boolean;
  /** Loop automatically in preview/compact showcases */
  loop?: boolean;
  /** Show a subtle replay pill after the curtain reveals content */
  showReplayButton?: boolean;
  /** Enable subtle Web Audio harmonic chime when curtain lifts */
  soundEnabled?: boolean;
  /** Compact sizing tuned for Explorer card previews */
  compact?: boolean;
  /** Revealed page content behind the curtain */
  children?: React.ReactNode;
  /** Callback fired once the curtain finishes lifting */
  onComplete?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractiveCurvedCurtainPreloaderHandle {
  replay: () => void;
}

const DEFAULT_WORDS = ['Hello', 'Bonjour', 'Ciao', 'こんにちは', 'ModUI'];

function playCurtainLiftChime() {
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
    osc.frequency.setValueAtTime(392, now);
    osc.frequency.exponentialRampToValueAtTime(587.33, now + 0.18);

    gain.gain.setValueAtTime(0.02, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveCurvedCurtainPreloader = forwardRef<
  InteractiveCurvedCurtainPreloaderHandle,
  InteractiveCurvedCurtainPreloaderProps
>(function InteractiveCurvedCurtainPreloader(
  {
    variant = 'obsidian-curtain',
    words = DEFAULT_WORDS,
    initialDelayMs = 460,
    wordIntervalMs = 190,
    fullscreen = false,
    loop = false,
    showReplayButton = true,
    soundEnabled = true,
    compact = false,
    children,
    onComplete,
    className = '',
    style,
  },
  ref
) {
  const safeWords = words.length > 0 ? words : DEFAULT_WORDS;
  const [wordIndex, setWordIndex] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);
  const [runId, setRunId] = useState(0);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const replay = useCallback(() => {
    setWordIndex(0);
    setExiting(false);
    setDone(false);
    setRunId((n) => n + 1);
  }, []);

  useImperativeHandle(ref, () => ({ replay }), [replay]);

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

    if (reducedMotion) {
      setWordIndex(safeWords.length - 1);
      setExiting(true);
      setDone(true);
      onCompleteRef.current?.();
      return;
    }

    const timers: number[] = [];
    let current = 0;

    const advance = () => {
      current += 1;
      if (current < safeWords.length) {
        setWordIndex(current);
        timers.push(window.setTimeout(advance, wordIntervalMs));
      } else {
        timers.push(
          window.setTimeout(() => {
            setExiting(true);
            if (soundEnabled && !compact) {
              playCurtainLiftChime();
            }
            timers.push(
              window.setTimeout(() => {
                setDone(true);
                onCompleteRef.current?.();
                if (loop) {
                  timers.push(
                    window.setTimeout(() => {
                      replay();
                    }, 1500)
                  );
                }
              }, 820)
            );
          }, 260)
        );
      }
    };

    timers.push(window.setTimeout(advance, initialDelayMs));

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [runId, safeWords, initialDelayMs, wordIntervalMs, loop, soundEnabled, compact, replay]);

  return (
    <div
      className={[
        'curved-curtain-preloader',
        `ccp--${variant}`,
        fullscreen ? 'ccp--fullscreen' : '',
        compact ? 'ccp--compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
    >
      <div className="ccp-stage-content">
        {children ?? (
          <div className="ccp-default-landing">
            <span className="ccp-badge">Page Revealed</span>
            <h3 className="ccp-heading">Crafted Entry Experience</h3>
            <p className="ccp-sub">
              Smooth curved Bezier curtain lifts once your initial greeting sequence completes.
            </p>
            {showReplayButton && !compact && (
              <button
                type="button"
                className="ccp-replay-btn"
                onClick={replay}
              >
                ↻ Replay Preloader
              </button>
            )}
          </div>
        )}
      </div>

      <div
        role="status"
        aria-live="polite"
        aria-label="Page loading curtain"
        className={[
          'ccp-curtain',
          exiting ? 'ccp-curtain--exit' : '',
          done ? 'ccp-curtain--done' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div className="ccp-word-row">
          <span className="ccp-dot" aria-hidden="true" />
          <span key={`${runId}-${wordIndex}`} className="ccp-word">
            {safeWords[wordIndex]}
          </span>
        </div>

        <svg
          className="ccp-curve"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            className="ccp-curve-path"
            d="M0,0 L1440,0 L1440,0 Q720,120 0,0 Z"
          />
        </svg>
      </div>
    </div>
  );
});
