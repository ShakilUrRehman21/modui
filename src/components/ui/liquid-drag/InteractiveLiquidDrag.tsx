import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import * as THREE from 'three';
import './InteractiveLiquidDrag.css';

export interface LiquidDragItem {
  title: string;
  subtitle?: string;
  background: string;
  color: string;
  accent: string;
  image?: string;
}

export interface InteractiveLiquidDragProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  items?: LiquidDragItem[];
  initialIndex?: number;
  draggable?: boolean;
  keyboard?: boolean;
  dragSensitivity?: number;
  distortion?: number;
  dispersion?: number;
  shine?: number;
  rotateImages?: boolean;
  autoPlay?: boolean;
  autoPlayInterval?: number;
  soundEnabled?: boolean;
  compact?: boolean;
  onIndexChange?: (index: number) => void;
  className?: string;
  style?: CSSProperties;
}

export interface InteractiveLiquidDragHandle {
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
}

export const DEFAULT_LIQUID_ITEMS: LiquidDragItem[] = [
  {
    title: 'Studio CRT',
    background: '#d9f2f7',
    color: '#0f2027',
    accent: '#0891b2',
    image: '/liquid-drag-1.jpg',
  },
  {
    title: 'Clamshell Air',
    background: '#fde8d2',
    color: '#2b1608',
    accent: '#ea580c',
    image: '/liquid-drag-2.jpg',
  },
  {
    title: 'Pocket Synth',
    background: '#eae6ff',
    color: '#17112b',
    accent: '#7c3aed',
    image: '/liquid-drag-3.jpg',
  },
  {
    title: 'Monolith Hi-Fi',
    background: '#dff5ea',
    color: '#0b2219',
    accent: '#059669',
    image: '/liquid-drag-4.jpg',
  },
];

function drawSlideCanvas(
  ctx: CanvasRenderingContext2D,
  item: LiquidDragItem,
  w: number,
  h: number,
  img?: HTMLImageElement
) {
  // Soft studio radial gradient background
  const bgGrad = ctx.createRadialGradient(
    w * 0.5,
    h * 0.42,
    h * 0.08,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.68
  );
  bgGrad.addColorStop(0, '#ffffff');
  bgGrad.addColorStop(0.4, item.background);
  bgGrad.addColorStop(1, `${item.accent}2e`);
  ctx.fillStyle = item.background;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Upper-third crisp editorial title + TM mark
  const fontSize = Math.round(Math.min(w * 0.115, h * 0.21));
  ctx.save();
  ctx.fillStyle = item.color;
  ctx.font = `500 ${fontSize}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const titleY = h * 0.21;
  ctx.fillText(item.title, w * 0.48, titleY);

  const textW = ctx.measureText(item.title).width;
  ctx.font = `600 ${Math.round(fontSize * 0.18)}px system-ui, sans-serif`;
  ctx.fillText('™', w * 0.48 + textW * 0.5 + fontSize * 0.14, titleY - fontSize * 0.28);
  ctx.restore();

  // Real 3D product render overlapping lower edge of title
  if (img && img.naturalWidth > 0) {
    const targetH = h * 0.68;
    const targetW = targetH * (img.naturalWidth / Math.max(img.naturalHeight, 1));
    const dx = (w - targetW) * 0.5;
    const dy = h * 0.28;

    // Draw into an offscreen feathered mask so edges melt seamlessly into the slide gradient
    const temp = document.createElement('canvas');
    temp.width = Math.max(1, Math.round(targetW));
    temp.height = Math.max(1, Math.round(targetH));
    const tctx = temp.getContext('2d');
    if (tctx) {
      tctx.drawImage(img, 0, 0, temp.width, temp.height);
      tctx.globalCompositeOperation = 'destination-in';
      const mask = tctx.createRadialGradient(
        temp.width * 0.5,
        temp.height * 0.5,
        Math.min(temp.width, temp.height) * 0.3,
        temp.width * 0.5,
        temp.height * 0.5,
        Math.min(temp.width, temp.height) * 0.5
      );
      mask.addColorStop(0, 'rgba(0,0,0,1)');
      mask.addColorStop(0.75, 'rgba(0,0,0,0.92)');
      mask.addColorStop(1, 'rgba(0,0,0,0)');
      tctx.fillStyle = mask;
      tctx.fillRect(0, 0, temp.width, temp.height);
      ctx.drawImage(temp, dx, dy);
    } else {
      ctx.drawImage(img, dx, dy, targetW, targetH);
    }
  }
}

function createSlideTexture(
  item: LiquidDragItem,
  _index: number,
  width: number,
  height: number,
  onReady?: () => void
): THREE.CanvasTexture {
  const aspect = Math.max(0.5, width / Math.max(height, 1));
  const h = 720;
  const w = Math.round(h * aspect);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    drawSlideCanvas(ctx, item, w, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;

  if (item.image && typeof Image !== 'undefined') {
    const img = new Image();
    if (item.image.startsWith('http://') || item.image.startsWith('https://')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (ctx) {
        drawSlideCanvas(ctx, item, w, h, img);
        tex.needsUpdate = true;
        onReady?.();
      }
    };
    img.src = item.image;
  }

  return tex;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

// Original ModUI GLSL Liquid-Glass Slide & Chromatic Refraction shader
const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uTexCurr;
  uniform sampler2D uTexNext;
  uniform float uProgress;
  uniform float uDirection;
  uniform float uDistortion;
  uniform float uDispersion;
  uniform float uShine;
  uniform float uRotate;
  uniform float uPointerY;
  uniform float uTime;

  vec2 rotateUv(vec2 uv, float angle) {
    vec2 p = uv - 0.5;
    float s = sin(angle);
    float c = cos(angle);
    return vec2(p.x * c - p.y * s, p.x * s + p.y * c) + 0.5;
  }

  vec3 sampleChromatic(sampler2D tex, vec2 uv, vec2 offset) {
    float r = texture2D(tex, clamp(uv + offset * (1.0 + uDispersion), 0.0, 1.0)).r;
    float g = texture2D(tex, clamp(uv + offset, 0.0, 1.0)).g;
    float b = texture2D(tex, clamp(uv + offset * (1.0 - uDispersion), 0.0, 1.0)).b;
    return vec3(r, g, b);
  }

  void main() {
    float prog = clamp(uProgress, 0.0, 1.0);
    float dir = uDirection >= 0.0 ? 1.0 : -1.0;

    // Smooth S-curve easing for liquid slide
    float ease = prog * prog * (3.0 - 2.0 * prog);
    float midBell = sin(prog * 3.14159);

    // Liquid meniscus wave along the moving boundary
    float pointerPull = exp(-pow((vUv.y - uPointerY) * 2.5, 2.0));
    float ripple =
      sin(vUv.y * 6.5 + uTime * 2.0) * 0.035 +
      sin(vUv.y * 12.0 - uTime * 1.3) * 0.015 +
      pointerPull * 0.05;

    float front = mix(-0.15, 1.15, ease);
    float coord = dir > 0.0 ? vUv.x : (1.0 - vUv.x);
    float edgeDist = coord - (front + ripple * midBell);

    // Smooth boundary blend
    float blend = 1.0 - smoothstep(-0.07, 0.07, edgeDist);
    float lensBand = exp(-pow(edgeDist / 0.09, 2.0)) * midBell;

    // Physical slide + liquid bend
    float slideShiftCurr = ease * 0.32 * dir;
    float slideShiftNext = (1.0 - ease) * -0.32 * dir;

    float tilt = uRotate * midBell * 0.09 * dir;
    vec2 uvCurr = rotateUv(vUv + vec2(slideShiftCurr, 0.0), -tilt * (1.0 - blend));
    vec2 uvNext = rotateUv(vUv + vec2(slideShiftNext, 0.0), tilt * blend);

    vec2 bendVec = vec2(
      -edgeDist * 0.58 * uDistortion * lensBand * dir,
      (vUv.y - uPointerY) * 0.22 * uDistortion * lensBand
    );

    // Optical glass magnification inside the meniscus band
    vec2 centerPull = (vUv - 0.5) * -0.14 * lensBand * uDistortion;
    vec3 colCurr = sampleChromatic(uTexCurr, uvCurr + centerPull, bendVec);
    vec3 colNext = sampleChromatic(uTexNext, uvNext + centerPull, -bendVec);
    vec3 col = mix(colCurr, colNext, blend);

    // Multi-layered glossy liquid glass highlight along the wave crest
    float sharpCrest = exp(-pow(edgeDist / 0.018, 2.0)) * midBell;
    float wideGloss = exp(-pow((edgeDist - 0.025 * dir) / 0.085, 2.0)) * midBell;
    float rimHighlight = exp(-pow((edgeDist + 0.02 * dir) / 0.032, 2.0)) * midBell;
    col += vec3(1.0) * (sharpCrest * 0.85 + wideGloss * 0.34 + rimHighlight * 0.24) * uShine;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function playLiquidWhoosh() {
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
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.14);
    gain.gain.setValueAtTime(0.022, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveLiquidDrag = forwardRef<
  InteractiveLiquidDragHandle,
  InteractiveLiquidDragProps
>(function InteractiveLiquidDrag(
  {
    frameClock = globalThis,
    items = DEFAULT_LIQUID_ITEMS,
    initialIndex = 0,
    draggable = true,
    keyboard = true,
    dragSensitivity = 1,
    distortion = 1.2,
    dispersion = 0.32,
    shine = 1.25,
    rotateImages = true,
    autoPlay = false,
    autoPlayInterval = 3800,
    soundEnabled = true,
    compact = false,
    onIndexChange,
    className = '',
    style,
  },
  ref
) {
  const safeItems = items.length > 0 ? items : DEFAULT_LIQUID_ITEMS;
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(
    Math.max(0, Math.min(safeItems.length - 1, initialIndex))
  );
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const dragRef = useRef({
    dragging: false,
    startX: 0,
    currIndex: Math.max(0, Math.min(safeItems.length - 1, initialIndex)),
    targetIndex: Math.max(0, Math.min(safeItems.length - 1, initialIndex)),
    progress: 0,
    targetProgress: 0,
    direction: 1,
    pointerY: 0.5,
  });

  const configRef = useRef({
    distortion,
    dispersion,
    shine,
    rotateImages,
    dragSensitivity,
    soundEnabled,
  });
  configRef.current = {
    distortion,
    dispersion,
    shine,
    rotateImages,
    dragSensitivity,
    soundEnabled,
  };

  const stepSlide = useCallback(
    (delta: number) => {
      const d = dragRef.current;
      const len = safeItems.length;
      const nextIdx = (d.currIndex + delta + len) % len;
      d.targetIndex = nextIdx;
      d.direction = delta >= 0 ? 1 : -1;
      d.targetProgress = 1;
      if (configRef.current.soundEnabled) {
        playLiquidWhoosh();
      }
    },
    [safeItems.length]
  );

  const goTo = useCallback(
    (index: number) => {
      const d = dragRef.current;
      const clamped = ((index % safeItems.length) + safeItems.length) % safeItems.length;
      if (clamped === d.currIndex) return;
      d.direction = clamped > d.currIndex ? 1 : -1;
      d.targetIndex = clamped;
      d.targetProgress = 1;
      if (configRef.current.soundEnabled) {
        playLiquidWhoosh();
      }
    },
    [safeItems.length]
  );

  useEffect(() => {
    if (!autoPlay) return undefined;
    const reduced =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    if (reduced) return undefined;

    const timer = window.setInterval(() => {
      if (!dragRef.current.dragging && dragRef.current.targetProgress === 0) {
        stepSlide(1);
      }
    }, Math.max(1500, autoPlayInterval));

    return () => window.clearInterval(timer);
  }, [autoPlay, autoPlayInterval, stepSlide]);

  useImperativeHandle(
    ref,
    () => ({
      next: () => stepSlide(1),
      prev: () => stepSlide(-1),
      goTo,
    }),
    [stepSlide, goTo]
  );

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof window === 'undefined') return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = stage.clientWidth || 640;
    const height = stage.clientHeight || 440;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    const canvasEl = renderer.domElement;
    stage.appendChild(canvasEl);

    const textures = safeItems.map((item, idx) =>
      createSlideTexture(
        item,
        idx,
        Math.round(width * dpr),
        Math.round(height * dpr),
        () => renderer?.render(scene, camera)
      )
    );

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);

    const d = dragRef.current;
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uTexCurr: { value: textures[d.currIndex] },
        uTexNext: { value: textures[d.targetIndex] },
        uProgress: { value: 0 },
        uDirection: { value: 1 },
        uDistortion: { value: distortion },
        uDispersion: { value: dispersion },
        uShine: { value: shine },
        uRotate: { value: rotateImages ? 1 : 0 },
        uPointerY: { value: 0.5 },
        uTime: { value: 0 },
      },
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const reducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    let rafId = 0;
    let isDocVisible = !document.hidden;
    let isStageVisible = true;
    let elapsed = 0;
    let lastTime = performance.now();

    const shouldRun = () => isDocVisible && isStageVisible;
    const startLoop = () => {
      if (!rafId && shouldRun()) {
        lastTime = performance.now();
        rafId = frameClock.requestAnimationFrame(renderFrame);
      }
    };
    const stopLoop = () => {
      if (rafId) {
        frameClock.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisChange = () => {
      isDocVisible = !document.hidden;
      if (shouldRun()) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVisChange);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isStageVisible = entry.isIntersecting;
              if (shouldRun()) startLoop();
              else stopLoop();
            },
            { rootMargin: '120px 0px' }
          )
        : null;
    io?.observe(stage);

    const syncSize = () => {
      if (!renderer || !stage) return;
      const w = stage.clientWidth || 1;
      const h = stage.clientHeight || 1;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      renderer.render(scene, camera);
    };
    syncSize();

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(syncSize)
        : null;
    ro?.observe(stage);

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;
      if (!reducedMotion) elapsed += dt;

      const c = configRef.current;
      const st = dragRef.current;

      if (!st.dragging) {
        const speedFactor = reducedMotion ? 1 : 1 - Math.exp(-dt * 2.6);
        st.progress += (st.targetProgress - st.progress) * speedFactor;

        if (st.targetProgress >= 1 && st.progress > 0.994) {
          st.currIndex = st.targetIndex;
          st.progress = 0;
          st.targetProgress = 0;
          setActiveIndex(st.currIndex);
          onIndexChange?.(st.currIndex);
        } else if (st.targetProgress <= 0 && st.progress < 0.006) {
          st.progress = 0;
          st.targetIndex = st.currIndex;
        }
      }

      material.uniforms.uTexCurr.value = textures[st.currIndex];
      material.uniforms.uTexNext.value = textures[st.targetIndex];
      material.uniforms.uProgress.value = st.progress;
      material.uniforms.uDirection.value = st.direction;
      material.uniforms.uDistortion.value = c.distortion;
      material.uniforms.uDispersion.value = c.dispersion;
      material.uniforms.uShine.value = c.shine;
      material.uniforms.uRotate.value = c.rotateImages ? 1 : 0;
      material.uniforms.uPointerY.value = st.pointerY;
      material.uniforms.uTime.value = elapsed;

      renderer?.render(scene, camera);
      rafId = shouldRun() ? frameClock.requestAnimationFrame(renderFrame) : 0;
    };

    rafId = frameClock.requestAnimationFrame(renderFrame);

    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', onVisChange);
      io?.disconnect();
      ro?.disconnect();
      canvasEl.remove();
      geometry.dispose();
      material.dispose();
      textures.forEach((t) => t.dispose());
      renderer?.dispose();
    };
  }, [safeItems]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggable) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const d = dragRef.current;
    if (d.targetProgress >= 1 && d.progress > 0.35) {
      d.currIndex = d.targetIndex;
      setActiveIndex(d.currIndex);
      onIndexChange?.(d.currIndex);
    }
    d.progress = 0;
    d.targetProgress = 0;
    d.dragging = true;
    d.startX = e.clientX;
    d.pointerY = 1 - (e.clientY - rect.top) / Math.max(rect.height, 1);
    el.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const d = dragRef.current;
    d.pointerY = 1 - (e.clientY - rect.top) / Math.max(rect.height, 1);

    if (!d.dragging) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) < 2) return;
    const dir = dx < 0 ? 1 : -1;
    const len = safeItems.length;
    d.direction = dir;
    d.targetIndex = (d.currIndex + dir + len) % len;
    const norm = Math.min(
      0.98,
      (Math.abs(dx) / Math.max(rect.width * 0.42, 140)) * configRef.current.dragSensitivity
    );
    d.progress = norm;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.dragging) return;
    d.dragging = false;
    try {
      containerRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if not captured
    }

    if (d.progress > 0.08) {
      d.targetProgress = 1;
      if (configRef.current.soundEnabled) {
        playLiquidWhoosh();
      }
    } else {
      d.targetProgress = 0;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!keyboard) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepSlide(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepSlide(-1);
    }
  };

  const currentItem = safeItems[activeIndex] ?? safeItems[0];

  return (
    <div
      ref={containerRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Interactive Liquid Drag Carousel"
      tabIndex={0}
      className={`modui-ldrg ${className}`.trim()}
      style={{
        ['--ldrg-bg' as string]: currentItem.background,
        ['--ldrg-text' as string]: currentItem.color,
        ['--ldrg-accent' as string]: currentItem.accent,
        ...(compact ? { minHeight: 260 } : null),
        ...style,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={stageRef}
        className="modui-ldrg-stage"
        data-webgl-fallback={webglUnavailable ? 'true' : undefined}
      >
        {webglUnavailable && (
          <div className="modui-ldrg-fallback">
            <strong>{currentItem.title}</strong>
            {currentItem.subtitle && <span>{currentItem.subtitle}</span>}
          </div>
        )}
      </div>

      {!compact && (
        <div className="modui-ldrg-hud">
          <div className="modui-ldrg-dots" role="tablist" aria-label="Slide selector">
            {safeItems.map((item, idx) => (
              <button
                key={item.title}
                type="button"
                role="tab"
                aria-selected={activeIndex === idx}
                aria-label={`Go to ${item.title}`}
                className="modui-ldrg-dot"
                data-active={activeIndex === idx}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  goTo(idx);
                }}
              />
            ))}
          </div>
          <span className="modui-ldrg-hint">Drag or ← / →</span>
        </div>
      )}
    </div>
  );
});
