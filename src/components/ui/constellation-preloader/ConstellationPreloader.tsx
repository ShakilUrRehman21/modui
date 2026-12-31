import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from 'react';

const motionQuery = '(prefers-reduced-motion: reduce)';

const subscribeMotion = (onChange: () => void) => {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia(motionQuery);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
};

const getReducedMotionSnapshot = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia(motionQuery).matches;

const usePrefersReducedMotion = () =>
  useSyncExternalStore(subscribeMotion, getReducedMotionSnapshot, () => false);

export type ConstellationExitStyle = 'expand' | 'collapse' | 'fade';

export interface ConstellationPreloaderProps {
  /** Dots on the ring (8–16) */
  dots?: number;
  /** Seconds each shape holds */
  stepDuration?: number;
  /** Size of the figure in px; scales down with 50cqmin on small containers */
  size?: number;
  backgroundColor?: string;
  /** Dots and lines color */
  color?: string;
  /** Opacity of the lines (0–1) */
  lineOpacity?: number;
  /** "expand": centre dot opens radial mask · "collapse": clip-path shrinks into dot · "fade" */
  exitStyle?: ConstellationExitStyle;
  /** Seconds for the reveal transition */
  exitDuration?: number;
  /** Cover the viewport (true) or fill the nearest positioned parent (false) */
  fullscreen?: boolean;
  /** Prevent page scrolling while visible (fullscreen only) */
  lockScroll?: boolean;
  showOncePerSession?: boolean;
  zIndex?: number;
  /** Replay the sequence once it finishes (useful for contained showcases) */
  loop?: boolean;
  onComplete?: () => void;
  className?: string;
}

export interface ConstellationPreloaderHandle {
  replay: () => void;
}

const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const EASE_IN_OUT = 'cubic-bezier(0.76, 0, 0.24, 1)';

const R = 96;
const DOT_R = 4.4;
type Point = readonly [number, number];

const polar = (deg: number, radius: number): Point => {
  const rad = (deg * Math.PI) / 180;
  const round = (v: number) => Math.round(v * 1000) / 1000;
  return [round(Math.cos(rad) * radius), round(Math.sin(rad) * radius)];
};

const SESSION_KEY = 'modui-constellation-preloader-shown';
const noopSubscribe = () => () => {};

function readShownThisSession(): boolean {
  try {
    return (
      typeof sessionStorage !== 'undefined' &&
      sessionStorage.getItem(SESSION_KEY) === 'true'
    );
  } catch {
    return false;
  }
}

/** 0 one dot · 1 ring · 2 star · 3 sunburst · 4 fold back · 5 reveal · 6 done */
type Phase = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

function cubicBezierExpand(t: number): number {
  // Smooth ease similar to [0.7, 0, 0.2, 1]
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export const ConstellationPreloader = forwardRef<
  ConstellationPreloaderHandle,
  ConstellationPreloaderProps
>(function ConstellationPreloader(
  {
    dots = 12,
    stepDuration = 1.2,
    size = 220,
    backgroundColor = '#000000',
    color = '#FFFFFF',
    lineOpacity = 0.8,
    exitStyle = 'expand',
    exitDuration = 0.9,
    fullscreen = true,
    lockScroll = true,
    showOncePerSession = false,
    zIndex = 9999,
    loop = false,
    onComplete,
    className,
  },
  ref
) {
  const reduceMotion = usePrefersReducedMotion();
  const n = Math.max(8, Math.min(16, Math.round(dots)));
  const step = Math.max(0.5, stepDuration);

  const [phase, setPhase] = useState<Phase>(0);
  const [runId, setRunId] = useState(0);
  const [rippleOn, setRippleOn] = useState(false);
  const [holePct, setHolePct] = useState(0);
  const [inView, setInView] = useState(true);

  const exit: ConstellationExitStyle = reduceMotion ? 'fade' : exitStyle;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  const replay = useCallback(() => {
    setHolePct(0);
    setRippleOn(false);
    setPhase(0);
    setRunId((id) => id + 1);
  }, []);

  useImperativeHandle(ref, () => ({ replay }), [replay]);

  const shownThisSession = useSyncExternalStore(
    noopSubscribe,
    readShownThisSession,
    () => false
  );
  const skipped =
    showOncePerSession && shownThisSession && phase === 0 && runId === 0;

  useEffect(() => {
    if (skipped) onCompleteRef.current?.();
  }, [skipped]);

  // Trigger initial ripple ring expansion after mount in phase 0
  useEffect(() => {
    if (phase !== 0 || reduceMotion || skipped) {
      setRippleOn(false);
      return undefined;
    }
    const id = window.setTimeout(() => setRippleOn(true), 60);
    return () => window.clearTimeout(id);
  }, [phase, runId, reduceMotion, skipped]);

  // Animate radial mask hole 0 -> 100% on phase 5 when exitStyle === 'expand'
  useEffect(() => {
    if (phase !== 5 || exit !== 'expand') {
      setHolePct(0);
      return undefined;
    }
    const durMs = Math.max(200, exitDuration * 1000);
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const raw = Math.min(1, (now - start) / durMs);
      setHolePct(cubicBezierExpand(raw) * 100);
      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase, exit, exitDuration, runId]);

  useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [phase, runId]);

  useEffect(() => {
    if (!fullscreen || !lockScroll || phase === 6 || skipped) return;
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = previous;
    };
  }, [fullscreen, lockScroll, phase, skipped]);

  const paused = phase < 4 && !inView;

  useEffect(() => {
    if (skipped || paused || phase === 6) return;
    const ms =
      phase === 0
        ? step * 650
        : phase === 2
          ? step * 1000 + 400
          : phase < 4
            ? step * 1000
            : phase === 4
              ? 650
              : exitDuration * 1000 + 80;

    const timer = window.setTimeout(() => {
      if (phase === 5) {
        if (showOncePerSession) {
          try {
            sessionStorage.setItem(SESSION_KEY, 'true');
          } catch {
            // ignore storage errors
          }
        }
        onCompleteRef.current?.();
        if (loop) {
          setHolePct(0);
          setRippleOn(false);
          setPhase(0);
          setRunId((id) => id + 1);
          return;
        }
      }
      setPhase((p) => (p + 1) as Phase);
    }, ms);

    return () => window.clearTimeout(timer);
  }, [
    phase,
    paused,
    skipped,
    step,
    exitDuration,
    showOncePerSession,
    loop,
    runId,
  ]);

  if (phase === 6 || skipped) return null;

  const revealing = phase === 5;
  const shaped = phase >= 1 && phase <= 3;
  const bloom = phase === 3;
  const pos = (i: number): Point =>
    shaped ? polar(-90 + (360 / n) * i, R) : [0, 0];
  const points = Array.from({ length: n }, (_, i) => pos(i));

  let skip = Math.floor(n / 2) - 1;
  while (skip > 2 && gcd(n, skip) !== 1) skip--;
  const order = Array.from({ length: n }, (_, k) => (k * skip) % n);
  const threadTime = 0.9 + step * 0.3;

  const dotTransition = (i: number) =>
    reduceMotion
      ? 'opacity 300ms ease, r 300ms ease'
      : phase === 1
        ? `cx 850ms ${EASE_OUT} ${i * 25}ms, cy 850ms ${EASE_OUT} ${i * 25}ms, r 850ms ${EASE_OUT} ${i * 25}ms`
        : `cx 550ms ${EASE_IN_OUT}, cy 550ms ${EASE_IN_OUT}, r 550ms ${EASE_IN_OUT}`;

  const dotR =
    revealing && exit !== 'collapse'
      ? 0
      : phase === 0 || phase === 4
        ? DOT_R * 1.3
        : DOT_R;

  const maskValue =
    exit === 'expand'
      ? `radial-gradient(circle at 50% 50%, transparent ${holePct.toFixed(2)}%, #000 ${(holePct === 0 ? 0 : holePct + 0.4).toFixed(2)}%)`
      : undefined;

  const rootStyle: CSSProperties = {
    position: fullscreen ? 'fixed' : 'absolute',
    inset: 0,
    zIndex,
    overflow: 'hidden',
    containerType: 'size' as CSSProperties['containerType'],
    background: backgroundColor,
    userSelect: 'none',
    WebkitUserSelect: 'none',
    pointerEvents: revealing ? 'none' : 'auto',
    opacity: revealing && exit === 'fade' ? 0 : 1,
    clipPath:
      revealing && exit === 'collapse'
        ? 'circle(0% at 50% 50%)'
        : 'circle(150% at 50% 50%)',
    transition:
      revealing && exit !== 'expand'
        ? `clip-path ${exitDuration}s ${EASE_IN_OUT}, opacity ${exitDuration}s ${EASE_IN_OUT}`
        : 'none',
    ...(maskValue ? { maskImage: maskValue, WebkitMaskImage: maskValue } : {}),
  };

  return (
    <div
      key={runId}
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label="Loading"
      aria-busy={!revealing}
      className={className}
      style={rootStyle}
    >
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: `min(${size}px, 50cqmin)`,
          aspectRatio: '1',
          transform: 'translate(-50%, -50%)',
        }}
      >
        <svg
          viewBox="-120 -120 240 240"
          aria-hidden="true"
          style={{
            display: 'block',
            width: '100%',
            height: '100%',
            overflow: 'visible',
          }}
        >
          {phase === 0 && !reduceMotion && (
            <circle
              cx={0}
              cy={0}
              r={rippleOn ? 40 : DOT_R}
              fill="none"
              stroke={color}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={{
                opacity: rippleOn ? 0 : 0.6,
                transition: `r ${Math.max(0.6, step * 0.65)}s ease-out, opacity ${Math.max(0.6, step * 0.65)}s ease-out`,
              }}
            />
          )}

          <g
            style={{
              transformOrigin: '0px 0px',
              transform: `rotate(${phase >= 3 ? 360 / n : 0}deg)`,
              transition:
                phase === 3 && !reduceMotion
                  ? `transform 900ms ${EASE_IN_OUT} 350ms`
                  : 'none',
            }}
          >
            {/* Sunburst spokes */}
            {points.map((_, i) => {
              const [x, y] = polar(-90 + (360 / n) * i, R);
              return (
                <line
                  key={`s${i}`}
                  x1={0}
                  y1={0}
                  x2={x}
                  y2={y}
                  pathLength={1}
                  stroke={color}
                  strokeOpacity={lineOpacity}
                  strokeWidth={1.1}
                  vectorEffect="non-scaling-stroke"
                  fill="none"
                  strokeLinecap="round"
                  style={{
                    strokeDasharray: 1,
                    strokeDashoffset: bloom ? 0 : 1,
                    opacity: bloom ? 1 : 0,
                    transition: reduceMotion
                      ? 'opacity 300ms ease'
                      : bloom
                        ? `stroke-dashoffset 500ms ${EASE_OUT} ${i * 20}ms, opacity 150ms ease ${i * 20}ms`
                        : 'stroke-dashoffset 300ms ease, opacity 300ms ease',
                  }}
                />
              );
            })}

            {/* Single-thread star chords */}
            {order.map((a, k) => {
              const b = order[(k + 1) % n];
              const on = phase === 2 || bloom;
              const chordDurMs = Math.round((threadTime / n + 0.12) * 1000);
              const chordDelayMs = Math.round(((k * threadTime) / n) * 1000);
              return (
                <line
                  key={`c${a}-${b}`}
                  x1={points[a][0]}
                  y1={points[a][1]}
                  x2={points[b][0]}
                  y2={points[b][1]}
                  pathLength={1}
                  stroke={color}
                  strokeOpacity={lineOpacity}
                  strokeWidth={1.1}
                  vectorEffect="non-scaling-stroke"
                  fill="none"
                  strokeLinecap="round"
                  style={{
                    strokeDasharray: 1,
                    strokeDashoffset: on ? 0 : 1,
                    opacity: on ? 1 : 0,
                    transition: reduceMotion
                      ? 'opacity 300ms ease'
                      : phase === 2
                        ? `stroke-dashoffset ${chordDurMs}ms linear ${chordDelayMs}ms, opacity 50ms linear ${chordDelayMs}ms`
                        : `stroke-dashoffset 300ms ease, opacity 300ms ease, x1 550ms ${EASE_IN_OUT}, y1 550ms ${EASE_IN_OUT}, x2 550ms ${EASE_IN_OUT}, y2 550ms ${EASE_IN_OUT}`,
                  }}
                />
              );
            })}

            {/* Centre dot */}
            <circle
              fill={color}
              cx={0}
              cy={0}
              r={dotR}
              style={{ transition: `r 450ms ${EASE_OUT}` }}
            />

            {/* Ring dots */}
            {points.map(([x, y], i) => (
              <circle
                key={`d${i}`}
                fill={color}
                cx={x}
                cy={y}
                r={phase === 0 ? 0 : shaped ? DOT_R : dotR}
                style={{ transition: dotTransition(i) }}
              />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
});

export default ConstellationPreloader;
