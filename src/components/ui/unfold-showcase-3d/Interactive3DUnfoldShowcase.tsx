import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import './Interactive3DUnfoldShowcase.css';

export type UnfoldShowcaseVariant =
  | 'cobalt-console'
  | 'emerald-matrix'
  | 'obsidian-silver'
  | 'porcelain-ink';

export interface Interactive3DUnfoldShowcaseProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  /** Color theme for the unfolding console frame */
  variant?: UnfoldShowcaseVariant;
  /** Maximum isometric pitch angle in degrees when folded */
  maxPitch?: number;
  /** Header label inside the console frame */
  title?: string;
  /** Status badge text inside the console frame */
  statusText?: string;
  /** Enable Web Audio detent feedback on fold/unfold toggle */
  soundEnabled?: boolean;
  /** Compact sizing for card/grid previews */
  compact?: boolean;
  /** Optional custom content inside the 3D frame */
  children?: React.ReactNode;
  /** Callback fired when unfold progress (0 to 1) updates */
  onProgressChange?: (progress: number) => void;
  className?: string;
  style?: React.CSSProperties;
}

export interface Interactive3DUnfoldShowcaseHandle {
  unfold: () => void;
  fold: () => void;
  toggle: () => void;
}

function playUnfoldDetent(unfolding: boolean) {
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
    osc.frequency.setValueAtTime(unfolding ? 340 : 480, now);
    osc.frequency.exponentialRampToValueAtTime(unfolding ? 560 : 280, now + 0.12);

    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  } catch {
    // Ignore audio context restrictions
  }
}

export const Interactive3DUnfoldShowcase = forwardRef<
  Interactive3DUnfoldShowcaseHandle,
  Interactive3DUnfoldShowcaseProps
>(function Interactive3DUnfoldShowcase(
  {
    frameClock = globalThis,
    variant = 'cobalt-console',
    maxPitch = 24,
    title = 'MODUI · TELEMETRY CONSOLE',
    statusText = 'ONLINE',
    soundEnabled = true,
    compact = false,
    children,
    onProgressChange,
    className = '',
    style,
  },
  ref
) {
  const stageRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<number>(compact ? 0.35 : 0);
  const currentRef = useRef<number>(compact ? 0.35 : 0);
  const [progress, setProgress] = useState<number>(compact ? 0.35 : 0);

  const reducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const setTargetProgress = useCallback(
    (next: number, playAudio = false) => {
      const clamped = Math.max(0, Math.min(1, next));
      const wasFlat = targetRef.current > 0.5;
      targetRef.current = clamped;
      if (reducedMotion) {
        currentRef.current = clamped;
        setProgress(clamped);
        onProgressChange?.(clamped);
      }
      if (playAudio && soundEnabled) {
        playUnfoldDetent(!wasFlat);
      }
    },
    [reducedMotion, soundEnabled, onProgressChange]
  );

  useImperativeHandle(
    ref,
    () => ({
      unfold: () => setTargetProgress(1, true),
      fold: () => setTargetProgress(0, true),
      toggle: () =>
        setTargetProgress(targetRef.current > 0.5 ? 0 : 1, true),
    }),
    [setTargetProgress]
  );

  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;

    const tick = () => {
      const diff = targetRef.current - currentRef.current;
      if (Math.abs(diff) > 0.001) {
        currentRef.current += diff * 0.12;
        setProgress(currentRef.current);
        onProgressChange?.(currentRef.current);
      }
      rafId = frameClock.requestAnimationFrame(tick);
    };

    rafId = frameClock.requestAnimationFrame(tick);
    return () => frameClock.cancelAnimationFrame(rafId);
  }, [reducedMotion, onProgressChange]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const ratio = (e.clientY - rect.top) / Math.max(1, rect.height);
    setTargetProgress(ratio, false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    setTargetProgress(targetRef.current + e.deltaY * 0.002, false);
  };

  const handleClick = () => {
    setTargetProgress(targetRef.current > 0.5 ? 0 : 1, true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      setTargetProgress(targetRef.current + 0.2, false);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setTargetProgress(targetRef.current - 0.2, false);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setTargetProgress(targetRef.current > 0.5 ? 0 : 1, true);
    }
  };

  const pitch = reducedMotion ? 0 : maxPitch * (1 - progress);
  const scale = reducedMotion ? 1 : 0.88 + progress * 0.12;

  return (
    <div
      ref={stageRef}
      role="region"
      aria-label="Interactive 3D Unfold Showcase"
      tabIndex={0}
      className={[
        'unfold-showcase-stage',
        `us3d--${variant}`,
        compact ? 'us3d--compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      onPointerMove={handlePointerMove}
      onWheel={handleWheel}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <div
        className="us3d-frame"
        style={{
          transform: `rotateX(${pitch.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
        }}
      >
        <div className="us3d-header">
          <span className="us3d-title">{title}</span>
          <span className="us3d-status">{statusText}</span>
        </div>

        {children ? (
          <div className="us3d-body">{children}</div>
        ) : (
          <div className="us3d-grid">
            <div className="us3d-tile">
              <span className="us3d-label">Throughput</span>
              <strong className="us3d-value">1.4M/s</strong>
            </div>
            <div className="us3d-tile">
              <span className="us3d-label">p99 Latency</span>
              <strong className="us3d-value us3d-value--ok">11 ms</strong>
            </div>
            <div className="us3d-tile">
              <span className="us3d-label">Zero-Dep</span>
              <strong className="us3d-value">100%</strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});
