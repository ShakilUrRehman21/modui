import React, {
  useState,
  useRef,
  useId,
  useCallback,
  useEffect,
  useImperativeHandle,
  forwardRef,
} from 'react';
import './InteractiveLiquidTextMorph.css';

export type LiquidTextMorphVariant =
  | 'obsidian-white'
  | 'cobalt-glow'
  | 'emerald-mint'
  | 'porcelain-ink';

export interface InteractiveLiquidTextMorphProps
  extends React.HTMLAttributes<HTMLDivElement> {
  words?: string[];
  variant?: LiquidTextMorphVariant;
  morphDuration?: number;
  soundEnabled?: boolean;
  compact?: boolean;
}

export interface InteractiveLiquidTextMorphHandle {
  triggerMorph: () => void;
  reset: () => void;
}

const DEFAULT_WORDS = ['ModUI', 'Motion', 'Physics', 'Tactile'];

export const InteractiveLiquidTextMorph = forwardRef<
  InteractiveLiquidTextMorphHandle,
  InteractiveLiquidTextMorphProps
>(function InteractiveLiquidTextMorph(
  {
    words = DEFAULT_WORDS,
    variant = 'obsidian-white',
    morphDuration = 520,
    soundEnabled = true,
    compact = false,
    className = '',
    onPointerEnter,
    onClick,
    ...rest
  },
  ref
) {
  const safeWords = words.length > 0 ? words : DEFAULT_WORDS;
  const uid = useId().replace(/:/g, '');
  const filterId = `modui-liquid-threshold-${uid}`;

  const [currentIdx, setCurrentIdx] = useState(0);
  const [nextIdx, setNextIdx] = useState(0);
  const [isMorphing, setIsMorphing] = useState(false);

  const w1Ref = useRef<HTMLSpanElement>(null);
  const w2Ref = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number | null>(null);
  const idxRef = useRef(0);
  const morphingRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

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

  const playMorphSound = useCallback(() => {
    if (!soundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(860, t + 0.12);
    gain.gain.setValueAtTime(0.045, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  }, [soundEnabled, getAudioContext]);

  const triggerMorph = useCallback(() => {
    if (safeWords.length < 2 || morphingRef.current) return;

    const from = idxRef.current;
    const to = (from + 1) % safeWords.length;
    setCurrentIdx(from);
    setNextIdx(to);
    setIsMorphing(true);
    morphingRef.current = true;
    playMorphSound();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      idxRef.current = to;
      setCurrentIdx(to);
      setIsMorphing(false);
      morphingRef.current = false;
      return;
    }

    const start = performance.now();
    const step = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / morphDuration);

      const w1 = w1Ref.current;
      const w2 = w2Ref.current;

      if (t >= 1) {
        idxRef.current = to;
        setCurrentIdx(to);
        setIsMorphing(false);
        morphingRef.current = false;
        if (w1) {
          w1.style.opacity = '1';
          w1.style.filter = '';
        }
        if (w2) {
          w2.style.opacity = '0';
          w2.style.filter = '';
        }
        rafRef.current = null;
        return;
      }

      const easeOut = 1 - Math.pow(1 - t, 2.2);
      const easeIn = Math.pow(t, 2.2);
      if (w1) {
        w1.style.opacity = String(1 - easeIn);
        w1.style.filter = `blur(${(Math.sin(t * Math.PI * 0.5) * 9.5).toFixed(2)}px)`;
      }
      if (w2) {
        w2.style.opacity = String(easeOut);
        w2.style.filter = `blur(${(Math.cos(t * Math.PI * 0.5) * 9.5).toFixed(2)}px)`;
      }

      rafRef.current = requestAnimationFrame(step);
    };

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(step);
  }, [safeWords.length, morphDuration, playMorphSound]);

  const reset = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    idxRef.current = 0;
    morphingRef.current = false;
    setCurrentIdx(0);
    setNextIdx(0);
    setIsMorphing(false);
    if (w1Ref.current) {
      w1Ref.current.style.opacity = '1';
      w1Ref.current.style.filter = '';
    }
    if (w2Ref.current) {
      w2Ref.current.style.opacity = '0';
      w2Ref.current.style.filter = '';
    }
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useImperativeHandle(ref, () => ({
    triggerMorph,
    reset,
  }));

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      triggerMorph();
      onPointerEnter?.(e);
    },
    [triggerMorph, onPointerEnter]
  );

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      triggerMorph();
      onClick?.(e);
    },
    [triggerMorph, onClick]
  );

  return (
    <div
      className={[
        'liquid-text-morph',
        `ltm-variant-${variant}`,
        isMorphing ? 'ltm-morphing' : '',
        compact ? 'ltm-compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      onPointerEnter={handlePointerEnter}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      aria-label={`Interactive liquid text: ${safeWords[currentIdx]}. Hover or click to morph.`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerMorph();
        }
      }}
      {...rest}
    >
      <svg className="ltm-svg-defs" aria-hidden="true">
        <defs>
          <filter id={filterId}>
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 28 -11"
            />
          </filter>
        </defs>
      </svg>

      <div className="ltm-stage" style={{ filter: `url(#${filterId})` }}>
        <span ref={w1Ref} className="ltm-word">
          {safeWords[currentIdx]}
        </span>
        <span ref={w2Ref} className="ltm-word ltm-word-next" aria-hidden="true">
          {safeWords[nextIdx]}
        </span>
      </div>

      {!compact && (
        <span className="ltm-hint">Hover to morph</span>
      )}
    </div>
  );
});
