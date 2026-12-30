import React, { useEffect, useRef, type CSSProperties } from 'react';
import './InteractiveSilkRibbons.css';

export type SilkRibbonsTheme = 'obsidian' | 'porcelain';

export interface InteractiveSilkRibbonsProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  /** Strand colors ordered from front to back. */
  colors?: string[];
  /** Surface theme palette. */
  variant?: SilkRibbonsTheme;
  /** Maximum base width of the leading strand in CSS pixels. */
  thickness?: number;
  /** Number of spring points sampled per strand. */
  segments?: number;
  /** Orbit spread radius separating adjacent strand heads. */
  spread?: number;
  /** Spring stiffness (0–1). Higher values chase the cursor tighter. */
  stiffness?: number;
  /** Spring friction / bounce control (0–1). Higher values overshoot longer. */
  bounce?: number;
  /** Multiplier controlling how strongly cursor speed swells the ribbon width. */
  speedInfluence?: number;
  /** Gentle vertical ripple amplitude along each strand (0–1). */
  wave?: number;
  /** Draw the crisp translucent specular ridge along each ribbon spine. */
  specular?: boolean;
  /** Render the subtle atmospheric dot matrix beneath the ribbons. */
  showGrid?: boolean;
  /** Global ribbon opacity (0–1). */
  opacity?: number;
  /** Automatically fly a smooth figure-8 when the pointer is idle. */
  autoPlay?: boolean;
  /** Compact thumbnail presentation without bottom caption chrome. */
  compact?: boolean;
  className?: string;
  style?: CSSProperties;
}

export const DEFAULT_SILK_RIBBONS_DARK = [
  '#34d399',
  '#6ee7b7',
  '#fbbf24',
  '#fb7185',
];

export const DEFAULT_SILK_RIBBONS_LIGHT = [
  '#196346',
  '#2f855a',
  '#d69e2e',
  '#b8422a',
];

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.trim().replace('#', '');
  const full =
    clean.length === 3
      ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
      : clean;
  if (full.length !== 6) return `rgba(52, 211, 153, ${alpha})`;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return `rgba(52, 211, 153, ${alpha})`;
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

interface StrandPoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Strand {
  color: string;
  pts: StrandPoint[];
  spring: number;
  friction: number;
  phase: number;
}

export const InteractiveSilkRibbons: React.FC<InteractiveSilkRibbonsProps> = ({
  frameClock = globalThis,
  colors,
  variant = 'obsidian',
  thickness = 28,
  segments = 38,
  spread = 11,
  stiffness = 0.55,
  bounce = 0.5,
  speedInfluence = 0.95,
  wave = 0.45,
  specular = true,
  showGrid = false,
  opacity = 0.9,
  autoPlay = true,
  compact = false,
  className = '',
  style,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const resolvedColors =
    colors && colors.length > 0
      ? colors
      : variant === 'porcelain'
        ? DEFAULT_SILK_RIBBONS_LIGHT
        : DEFAULT_SILK_RIBBONS_DARK;

  const configRef = useRef({
    colors: resolvedColors,
    variant,
    thickness,
    segments,
    spread,
    stiffness,
    bounce,
    speedInfluence,
    wave,
    specular,
    showGrid,
    opacity,
    autoPlay,
  });

  configRef.current = {
    colors: resolvedColors,
    variant,
    thickness,
    segments,
    spread,
    stiffness,
    bounce,
    speedInfluence,
    wave,
    specular,
    showGrid,
    opacity,
    autoPlay,
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || typeof window === 'undefined') return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    let width = Math.max(240, container.clientWidth || 640);
    let height = Math.max(200, container.clientHeight || 360);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = {
      x: width * 0.5,
      y: height * 0.5,
      vx: 0,
      vy: 0,
      active: false,
    };
    const lastPointer = { x: width * 0.5, y: height * 0.5 };
    let lastUserMove = -Infinity;
    let time = 0;

    let strands: Strand[] = [];
    let builtKey = '';

    const rebuildStrands = () => {
      const c = configRef.current;
      const segCount = Math.max(12, Math.min(72, Math.round(c.segments)));
      const key = `${c.colors.join(',')}|${segCount}|${c.stiffness.toFixed(2)}|${c.bounce.toFixed(2)}`;
      if (key === builtKey) return;
      builtKey = key;

      const baseSpring = 0.12 + Math.max(0, Math.min(1, c.stiffness)) * 0.22;
      const baseFriction = 0.52 + Math.max(0, Math.min(1, c.bounce)) * 0.2;

      strands = c.colors.map((color, idx) => ({
        color,
        pts: Array.from({ length: segCount }, () => ({
          x: pointer.x,
          y: pointer.y,
          vx: 0,
          vy: 0,
        })),
        spring: Math.max(0.06, baseSpring - idx * 0.026),
        friction: Math.min(0.86, baseFriction + idx * 0.032),
        phase: (idx / Math.max(1, c.colors.length)) * Math.PI * 2,
      }));
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(200, container.clientWidth || 640);
      height = Math.max(180, container.clientHeight || 360);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
      lastUserMove = performance.now();
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
      lastUserMove = performance.now();
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerdown', onPointerDown, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(container);

    let isVisible = true;
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([entry]) => {
            isVisible = entry.isIntersecting;
          })
        : null;
    io?.observe(container);

    let isDocVisible = !document.hidden;
    const onVisibility = () => {
      isDocVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    resize();
    rebuildStrands();

    const drawRibbon = (
      pts: StrandPoint[],
      color: string,
      baseWidth: number,
      alpha: number,
      drawSpecular: boolean,
      speedFactor: number,
      isLight: boolean
    ) => {
      if (pts.length < 3) return;
      const left: { x: number; y: number }[] = [];
      const right: { x: number; y: number }[] = [];

      for (let i = 0; i < pts.length; i++) {
        const u = i / (pts.length - 1);
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(pts.length - 1, i + 1)];
        let dx = next.x - prev.x;
        let dy = next.y - prev.y;
        const len = Math.hypot(dx, dy) || 1;
        dx /= len;
        dy /= len;
        const nx = -dy;
        const ny = dx;

        const profile =
          Math.sin(u * Math.PI) *
          (0.55 + speedFactor * configRef.current.speedInfluence);
        const hw = Math.max(0.5, baseWidth * profile * 0.5);
        left.push({ x: pts[i].x + nx * hw, y: pts[i].y + ny * hw });
        right.push({ x: pts[i].x - nx * hw, y: pts[i].y - ny * hw });
      }

      const head = pts[0];
      const tail = pts[pts.length - 1];
      const grad = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y);
      grad.addColorStop(0, hexToRgba(color, alpha * 0.96));
      grad.addColorStop(0.45, hexToRgba(color, alpha * 0.85));
      grad.addColorStop(1, hexToRgba(color, 0));

      ctx.beginPath();
      ctx.moveTo(left[0].x, left[0].y);
      for (let i = 1; i < left.length; i++) ctx.lineTo(left[i].x, left[i].y);
      for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      if (drawSpecular) {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        const limit = Math.floor(pts.length * 0.76);
        for (let i = 1; i < limit; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.strokeStyle = isLight
          ? 'rgba(255, 255, 255, 0.44)'
          : 'rgba(255, 255, 255, 0.30)';
        ctx.lineWidth = 1.25;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    };

    let rafId = 0;
    const render = () => {
      rafId = frameClock.requestAnimationFrame(render);
      if (!isVisible || !isDocVisible) return;

      const c = configRef.current;
      rebuildStrands();

      if (!reducedMotion) time += 0.016;

      const now = performance.now();
      const idle = !pointer.active || now - lastUserMove > 2200;

      let tx = pointer.x;
      let ty = pointer.y;
      if (c.autoPlay && idle && !reducedMotion) {
        tx =
          width * 0.5 +
          Math.sin(time * 1.15) * (width * 0.29) +
          Math.sin(time * 2.3) * (width * 0.06);
        ty =
          height * 0.48 +
          Math.sin(time * 2.15) * (height * 0.24) +
          Math.cos(time * 0.9) * (height * 0.05);
      }

      pointer.vx = tx - lastPointer.x;
      pointer.vy = ty - lastPointer.y;
      lastPointer.x = tx;
      lastPointer.y = ty;
      const speed = Math.min(1, Math.hypot(pointer.vx, pointer.vy) / 22);

      const waveScale = Math.max(0, c.wave) * 0.5;
      strands.forEach((rb, rIdx) => {
        const head = rb.pts[0];
        const centerOffset = rIdx - (strands.length - 1) / 2;
        const ox = centerOffset * c.spread * Math.cos(time * 1.5 + rIdx);
        const oy = centerOffset * c.spread * Math.sin(time * 1.2 + rIdx);

        head.vx = (head.vx + (tx + ox - head.x) * rb.spring) * rb.friction;
        head.vy = (head.vy + (ty + oy - head.y) * rb.spring) * rb.friction;
        head.x += head.vx;
        head.y += head.vy;

        for (let i = 1; i < rb.pts.length; i++) {
          const prev = rb.pts[i - 1];
          const curr = rb.pts[i];
          curr.x += (prev.x - curr.x) * 0.46;
          curr.y += (prev.y - curr.y) * 0.46;
          if (!reducedMotion && waveScale > 0) {
            curr.y += Math.sin(time * 3.2 - i * 0.2 + rb.phase) * waveScale;
          }
        }
      });

      ctx.clearRect(0, 0, width, height);

      const isLight = c.variant === 'porcelain';
      if (c.showGrid) {
        ctx.fillStyle = isLight
          ? 'rgba(22, 36, 27, 0.055)'
          : 'rgba(255, 255, 255, 0.05)';
        const gap = 24;
        for (let gx = gap / 2; gx < width; gx += gap) {
          for (let gy = gap / 2; gy < height; gy += gap) {
            ctx.fillRect(gx, gy, 1.5, 1.5);
          }
        }
      }

      for (let i = strands.length - 1; i >= 0; i--) {
        const rb = strands[i];
        const w = Math.max(6, c.thickness - i * 3);
        drawRibbon(
          rb.pts,
          rb.color,
          w,
          Math.max(0, Math.min(1, c.opacity)),
          c.specular,
          speed,
          isLight
        );
      }
    };

    rafId = frameClock.requestAnimationFrame(render);

    return () => {
      frameClock.cancelAnimationFrame(rafId);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      ro?.disconnect();
      io?.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`modui-sr${variant === 'porcelain' ? ' modui-sr--porcelain' : ''}${
        className ? ` ${className}` : ''
      }`}
      style={style}
      role="img"
      aria-label="Interactive velocity-reactive silk ribbon trail"
    >
      <canvas ref={canvasRef} className="modui-sr-canvas" aria-hidden="true" />
      {!compact && (
        <div className="modui-sr-caption">
          <span className="modui-sr-meta">Velocity Calligraphy</span>
          <span className="modui-sr-hint">Move cursor to paint silk trails</span>
        </div>
      )}
    </div>
  );
};

export default InteractiveSilkRibbons;
