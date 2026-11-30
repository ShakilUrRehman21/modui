import React, {
  useState,
  useRef,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from 'react';
import './ReactorBorderPeelButton.css';

export type ReactorVariant =
  | 'chromatic-split'
  | 'neon-ice'
  | 'solar-fracture'
  | 'phantom-edges';

export type ReactorSize = 'sm' | 'md' | 'lg';

export interface ReactorBorderPeelButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  children?: React.ReactNode;
  icon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  variant?: ReactorVariant;
  size?: ReactorSize;
  peelDistance?: number;
  magnetic?: boolean;
  glowIntensity?: number;
  soundEnabled?: boolean;
  compact?: boolean;
}

export interface ReactorBorderPeelButtonHandle {
  focus: () => void;
  triggerPeel: () => void;
}

const DefaultArrowIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M7 17L17 7" />
    <path d="M7 7h10v10" />
  </svg>
);

export const ReactorBorderPeelButton = forwardRef<
  ReactorBorderPeelButtonHandle,
  ReactorBorderPeelButtonProps
>(function ReactorBorderPeelButton(
  {
    children = 'Explore Components',
    icon,
    trailingIcon = <DefaultArrowIcon />,
    variant = 'chromatic-split',
    size = 'md',
    peelDistance = 6,
    magnetic = true,
    glowIntensity = 1,
    soundEnabled = true,
    compact = false,
    disabled = false,
    type = 'button',
    className = '',
    style = {},
    onClick,
    onPointerMove,
    onPointerLeave,
    ...rest
  },
  ref
) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [tilt, setTilt] = useState<{ rx: number; ry: number; tx: number; ty: number }>({
    rx: 0, ry: 0, tx: 0, ty: 0,
  });
  const [isPeeled, setIsPeeled] = useState(false);
  const [forcePeel, setForcePeel] = useState(false);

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

  const playPeelSound = useCallback(() => {
    if (!soundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    // Short metallic split sound
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1200, t);
    osc.frequency.exponentialRampToValueAtTime(600, t + 0.08);
    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.12);

    // Secondary high harmonic
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(2400, t);
    osc2.frequency.exponentialRampToValueAtTime(1800, t + 0.06);
    gain2.gain.setValueAtTime(0.03, t);
    gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(t);
    osc2.stop(t + 0.08);
  }, [soundEnabled, getAudioContext]);

  const playClickSound = useCallback(() => {
    if (!soundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.exponentialRampToValueAtTime(440, t + 0.1);
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  }, [soundEnabled, getAudioContext]);

  useImperativeHandle(ref, () => ({
    focus: () => buttonRef.current?.focus(),
    triggerPeel: () => {
      setForcePeel(true);
      playPeelSound();
      setTimeout(() => setForcePeel(false), 600);
    },
  }));

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (disabled) return;
      const btn = buttonRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const dx = (x - cx) / cx;
      const dy = (y - cy) / cy;

      if (magnetic) {
        setTilt({
          rx: -dy * 8,
          ry: dx * 8,
          tx: dx * 3,
          ty: dy * 3,
        });
      }

      if (!isPeeled) {
        setIsPeeled(true);
        playPeelSound();
      }

      onPointerMove?.(e);
    },
    [disabled, magnetic, isPeeled, playPeelSound, onPointerMove]
  );

  const handlePointerLeave = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      setTilt({ rx: 0, ry: 0, tx: 0, ty: 0 });
      setIsPeeled(false);
      onPointerLeave?.(e);
    },
    [onPointerLeave]
  );

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (disabled) return;
      playClickSound();
      onClick?.(e);
    },
    [disabled, playClickSound, onClick]
  );

  const isActive = isPeeled || forcePeel;

  const transformStyle = magnetic
    ? `perspective(600px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translate(${tilt.tx}px, ${tilt.ty}px)`
    : undefined;

  const cssVars = {
    '--reactor-peel-distance': `${peelDistance}px`,
    '--reactor-glow-intensity': glowIntensity,
  } as React.CSSProperties;

  return (
    <button
      ref={buttonRef}
      type={type}
      disabled={disabled}
      className={[
        'reactor-border-peel-btn',
        `reactor-variant-${variant}`,
        `reactor-size-${size}`,
        isActive ? 'reactor-peeled' : '',
        compact ? 'reactor-compact' : '',
        disabled ? 'reactor-disabled' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ ...cssVars, transform: transformStyle, ...style }}
      onClick={handleClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...rest}
    >
      {/* Corner bracket elements */}
      <span className="reactor-corner reactor-corner-tl" aria-hidden="true" />
      <span className="reactor-corner reactor-corner-tr" aria-hidden="true" />
      <span className="reactor-corner reactor-corner-bl" aria-hidden="true" />
      <span className="reactor-corner reactor-corner-br" aria-hidden="true" />

      {/* Background glow */}
      <span className="reactor-bg-glow" aria-hidden="true" />

      {/* Content */}
      <span className="reactor-content">
        {icon && <span className="reactor-icon reactor-icon-leading">{icon}</span>}
        <span className="reactor-label">{children}</span>
        {trailingIcon && (
          <span className="reactor-icon reactor-icon-trailing">{trailingIcon}</span>
        )}
      </span>
    </button>
  );
});
