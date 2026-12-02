import React, {
  useState,
  useRef,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from 'react';
import './InteractiveKineticBorderCard.css';

export type KineticBorderVariant =
  | 'obsidian-silver'
  | 'indigo-prism'
  | 'emerald-edge'
  | 'amber-flare';

export interface InteractiveKineticBorderCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  badge?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  footer?: React.ReactNode;
  children?: React.ReactNode;
  variant?: KineticBorderVariant;
  glowRadius?: number;
  tiltEnabled?: boolean;
  soundEnabled?: boolean;
  compact?: boolean;
}

export interface InteractiveKineticBorderCardHandle {
  focus: () => void;
  pulseBorder: () => void;
}

export const InteractiveKineticBorderCard = forwardRef<
  InteractiveKineticBorderCardHandle,
  InteractiveKineticBorderCardProps
>(function InteractiveKineticBorderCard(
  {
    badge = 'Edge Runtime',
    title = 'Zero-Latency Routing',
    description = 'Pointer-tracking luminous border trace with subtle inner radial illumination and crisp micro-elevation.',
    footer = 'Move cursor along the card edges',
    children,
    variant = 'obsidian-silver',
    glowRadius = 180,
    tiltEnabled = true,
    soundEnabled = true,
    compact = false,
    className = '',
    style = {},
    onPointerMove,
    onPointerLeave,
    onClick,
    ...rest
  },
  ref
) {
  const cardRef = useRef<HTMLDivElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [coords, setCoords] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isPulsing, setIsPulsing] = useState(false);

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

  const playChime = useCallback(
    (freq: number) => {
      if (!soundEnabled) return;
      const ctx = getAudioContext();
      if (!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.6, t + 0.08);
      gain.gain.setValueAtTime(0.05, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    },
    [soundEnabled, getAudioContext]
  );

  useImperativeHandle(ref, () => ({
    focus: () => cardRef.current?.focus(),
    pulseBorder: () => {
      setIsPulsing(true);
      playChime(920);
      setTimeout(() => setIsPulsing(false), 650);
    },
  }));

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const card = cardRef.current;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setCoords({ x, y });

      if (tiltEnabled) {
        const dx = (x - rect.width / 2) / (rect.width / 2 || 1);
        const dy = (y - rect.height / 2) / (rect.height / 2 || 1);
        setTilt({ rx: -dy * 4.5, ry: dx * 4.5 });
      }

      if (!isHovered) {
        setIsHovered(true);
      }

      onPointerMove?.(e);
    },
    [tiltEnabled, isHovered, onPointerMove]
  );

  const handlePointerLeave = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      setIsHovered(false);
      setTilt({ rx: 0, ry: 0 });
      onPointerLeave?.(e);
    },
    [onPointerLeave]
  );

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      setIsPulsing(true);
      playChime(780);
      setTimeout(() => setIsPulsing(false), 500);
      onClick?.(e);
    },
    [playChime, onClick]
  );

  const cssVars = {
    '--kbc-x': `${coords.x}px`,
    '--kbc-y': `${coords.y}px`,
    '--kbc-radius-glow': `${glowRadius}px`,
    transform: tiltEnabled
      ? `perspective(800px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
      : undefined,
    ...style,
  } as React.CSSProperties;

  return (
    <div
      ref={cardRef}
      tabIndex={0}
      className={[
        'kinetic-border-card',
        `kbc-variant-${variant}`,
        isHovered ? 'kbc-hovered' : '',
        isPulsing ? 'kbc-pulsing' : '',
        compact ? 'kbc-compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={cssVars}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      {...rest}
    >
      <div className="kbc-border-trace" aria-hidden="true" />
      <div className="kbc-inner">
        <div className="kbc-inner-spotlight" aria-hidden="true" />
        {children ?? (
          <>
            <div className="kbc-header">
              {badge && <span className="kbc-badge">{badge}</span>}
              {title && <h3 className="kbc-title">{title}</h3>}
              {description && !compact && <p className="kbc-desc">{description}</p>}
            </div>
            {footer && <div className="kbc-footer">{footer}</div>}
          </>
        )}
      </div>
    </div>
  );
});
