import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import './InteractiveWebGLShaderRibbonPlane.css';

export type ShaderRibbonVariant =
  | 'cobalt-silk'
  | 'emerald-weave'
  | 'obsidian-silver'
  | 'porcelain-silk';

export type ShaderRibbonPattern = 'silk' | 'ripple' | 'ridged';

export interface InteractiveWebGLShaderRibbonPlaneProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  /** Color theme for contour lines and backdrop */
  variant?: ShaderRibbonVariant;
  /** Wave field topology */
  pattern?: ShaderRibbonPattern;
  /** Wave amplitude multiplier */
  amplitude?: number;
  /** Animation speed multiplier */
  speed?: number;
  /** Enable Web Audio synthesized chime on click/ripple */
  soundEnabled?: boolean;
  /** Compact sizing tuned for Explorer card previews */
  compact?: boolean;
  /** Optional foreground overlay content */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractiveWebGLShaderRibbonPlaneHandle {
  triggerRipple: () => void;
  reset: () => void;
}

interface RibbonPalette {
  low: [number, number, number];
  mid: [number, number, number];
  crest: [number, number, number];
}

const PALETTES: Record<ShaderRibbonVariant, RibbonPalette> = {
  'cobalt-silk': {
    low: [0.24, 0.36, 0.92],
    mid: [0.2, 0.85, 0.65],
    crest: [0.78, 0.9, 1.0],
  },
  'emerald-weave': {
    low: [0.06, 0.52, 0.44],
    mid: [0.2, 0.83, 0.6],
    crest: [0.65, 0.95, 0.88],
  },
  'obsidian-silver': {
    low: [0.32, 0.36, 0.44],
    mid: [0.72, 0.76, 0.84],
    crest: [0.98, 0.99, 1.0],
  },
  'porcelain-silk': {
    low: [0.15, 0.38, 0.92],
    mid: [0.05, 0.58, 0.53],
    crest: [0.31, 0.27, 0.9],
  },
};

const VERTEX_SHADER = `
  uniform float uTime;
  uniform float uAmplitude;
  uniform float uPattern;
  uniform vec2 uPointer;
  uniform float uPulse;
  varying float vElev;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 p = position;
    float dist = length(uv - (uPointer * 0.5 + 0.5));

    float wave = 0.0;
    if (uPattern < 0.5) {
      // Silk
      wave = sin(p.x * 1.45 + uTime * 1.55) * cos(p.y * 1.25 - uTime * 1.05) * 0.42;
      wave += sin((p.x + p.y) * 2.1 - uTime * 1.9) * 0.16;
    } else if (uPattern < 1.5) {
      // Ripple
      float r = length(p.xy);
      wave = sin(r * 3.1 - uTime * 2.6) * 0.38;
      wave += cos(p.x * 1.2 + uTime) * 0.12;
    } else {
      // Ridged
      float s1 = abs(sin(p.x * 1.6 + uTime * 1.3));
      float s2 = abs(cos(p.y * 1.5 - uTime * 1.1));
      wave = (0.5 - s1 * s2) * 0.72;
    }

    float lift = exp(-dist * 5.0) * (0.82 + uPulse * 0.55);
    float pulseWave = uPulse * 0.35 * sin(dist * 16.0 - uTime * 10.0) * exp(-dist * 2.6);

    p.z += wave * uAmplitude + lift + pulseWave;
    vElev = p.z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  varying float vElev;
  varying vec2 vUv;
  uniform vec3 uLowColor;
  uniform vec3 uMidColor;
  uniform vec3 uCrestColor;

  void main() {
    float t = clamp(vElev * 0.72 + 0.48, 0.0, 1.0);
    vec3 col = mix(uLowColor, uMidColor, t);
    col = mix(col, uCrestColor, smoothstep(0.68, 1.0, t) * 0.55);
    float edge = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x)
               * smoothstep(0.0, 0.10, vUv.y) * smoothstep(1.0, 0.90, vUv.y);
    gl_FragColor = vec4(col * (0.34 + 0.66 * edge), 0.32 + 0.68 * edge);
  }
`;

function playRibbonHarmonic() {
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
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.12);

    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveWebGLShaderRibbonPlane = forwardRef<
  InteractiveWebGLShaderRibbonPlaneHandle,
  InteractiveWebGLShaderRibbonPlaneProps
>(function InteractiveWebGLShaderRibbonPlane(
  {
    frameClock = globalThis,
    variant = 'cobalt-silk',
    pattern = 'silk',
    amplitude = 1,
    speed = 1,
    soundEnabled = true,
    compact = false,
    children,
    className = '',
    style,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerCurrentRef = useRef({ x: 0, y: 0 });
  const pulseRef = useRef(0);

  const configRef = useRef({ variant, pattern, amplitude, speed });
  configRef.current = { variant, pattern, amplitude, speed };

  const triggerRipple = useCallback(() => {
    pulseRef.current = 1.0;
    if (soundEnabled) {
      playRibbonHarmonic();
    }
  }, [soundEnabled]);

  const reset = useCallback(() => {
    pointerTargetRef.current = { x: 0, y: 0 };
    pulseRef.current = 0;
  }, []);

  useImperativeHandle(ref, () => ({ triggerRipple, reset }), [
    triggerRipple,
    reset,
  ]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof window === 'undefined') return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = stage.clientWidth || (compact ? 280 : 640);
    const height = stage.clientHeight || (compact ? 180 : 340);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    stage.innerHTML = '';
    stage.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(0, 0, compact ? 4.3 : 4.1);

    // Build full-width wireframe lattice BufferGeometry (horizontal + vertical lines)
    const cols = compact ? 64 : 112;
    const rows = compact ? 32 : 48;
    const planeW = 12.8;
    const planeH = 5.2;
    const positions = new Float32Array((cols + 1) * (rows + 1) * 3);
    const uvs = new Float32Array((cols + 1) * (rows + 1) * 2);
    const indices: number[] = [];

    let pIdx = 0;
    let uvIdx = 0;
    for (let y = 0; y <= rows; y++) {
      const v = y / rows;
      for (let x = 0; x <= cols; x++) {
        const u = x / cols;
        positions[pIdx++] = (u - 0.5) * planeW;
        positions[pIdx++] = (v - 0.5) * planeH;
        positions[pIdx++] = 0;
        uvs[uvIdx++] = u;
        uvs[uvIdx++] = v;

        const idx = y * (cols + 1) + x;
        if (x < cols) indices.push(idx, idx + 1);
        if (y < rows) indices.push(idx, idx + cols + 1);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geometry.setIndex(indices);

    const pal = PALETTES[configRef.current.variant];
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uAmplitude: { value: configRef.current.amplitude },
        uPattern: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uPulse: { value: 0 },
        uLowColor: { value: new THREE.Color(...pal.low) },
        uMidColor: { value: new THREE.Color(...pal.mid) },
        uCrestColor: { value: new THREE.Color(...pal.crest) },
      },
    });

    const lines = new THREE.LineSegments(geometry, material);
    lines.position.y = -0.15;
    lines.rotation.set(-0.88, 0, 0.08);
    scene.add(lines);

    const reducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    let rafId = 0;
    let isDocVisible = !document.hidden;
    let isStageVisible = true;
    const shouldRun = () => isDocVisible && isStageVisible;
    const startLoop = () => {
      if (!rafId && shouldRun()) rafId = frameClock.requestAnimationFrame(renderFrame);
    };
    const stopLoop = () => {
      if (rafId) { frameClock.cancelAnimationFrame(rafId); rafId = 0; }
    };
    const onVisChange = () => {
      isDocVisible = !document.hidden;
      if (shouldRun()) startLoop(); else stopLoop();
    };
    document.addEventListener('visibilitychange', onVisChange);
    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([entry]) => {
          isStageVisible = entry.isIntersecting;
          if (shouldRun()) startLoop(); else stopLoop();
        }, { rootMargin: '120px 0px' })
      : null;
    io?.observe(stage);
    let elapsed = 0;
    let lastTime = performance.now();

    const syncSize = () => {
      if (!renderer || !stage) return;
      const w = stage.clientWidth || 1;
      const h = stage.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(syncSize)
        : null;
    observer?.observe(stage);

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;

      const {
        variant: v,
        pattern: pat,
        amplitude: amp,
        speed: spd,
      } = configRef.current;

      if (!reducedMotion) {
        elapsed += dt * spd;
      }

      const pc = pointerCurrentRef.current;
      const pt = pointerTargetRef.current;
      pc.x += (pt.x - pc.x) * 0.08;
      pc.y += (pt.y - pc.y) * 0.08;
      pulseRef.current *= 0.93;

      lines.rotation.x = -0.88 + pc.y * 0.12;
      lines.rotation.y = pc.x * 0.18;

      const activePal = PALETTES[v];
      material.uniforms.uTime.value = elapsed;
      material.uniforms.uAmplitude.value = amp;
      material.uniforms.uPattern.value =
        pat === 'silk' ? 0 : pat === 'ripple' ? 1 : 2;
      material.uniforms.uPointer.value.set(pc.x, pc.y);
      material.uniforms.uPulse.value = pulseRef.current;
      material.uniforms.uLowColor.value.setRGB(...activePal.low);
      material.uniforms.uMidColor.value.setRGB(...activePal.mid);
      material.uniforms.uCrestColor.value.setRGB(...activePal.crest);

      renderer?.render(scene, camera);
      rafId = shouldRun() ? frameClock.requestAnimationFrame(renderFrame) : 0;
    };

    rafId = frameClock.requestAnimationFrame(renderFrame);

    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', onVisChange);
      io?.disconnect();
      observer?.disconnect();
      geometry.dispose();
      material.dispose();
      renderer?.dispose();
    };
  }, [compact]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
    pointerTargetRef.current = { x: nx, y: ny };
  };

  const handlePointerLeave = () => {
    pointerTargetRef.current = { x: 0, y: 0 };
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerRipple();
    }
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Interactive WebGL Shader Ribbon Plane"
      tabIndex={0}
      className={[
        'webgl-shader-ribbon-plane',
        `wsr--${variant}`,
        compact ? 'wsr--compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={triggerRipple}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={stageRef}
        className="wsr-stage"
        data-webgl-fallback={webglUnavailable ? 'true' : undefined}
      >
        {webglUnavailable && (
          <div className="wsr-fallback-mesh" aria-hidden="true" />
        )}
      </div>
      {children && <div className="wsr-overlay">{children}</div>}
    </div>
  );
});
