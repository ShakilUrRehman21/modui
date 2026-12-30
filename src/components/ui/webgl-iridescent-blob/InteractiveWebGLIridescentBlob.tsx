import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import './InteractiveWebGLIridescentBlob.css';

export type IridescentBlobVariant =
  | 'cobalt-prism'
  | 'emerald-aurora'
  | 'obsidian-chrome'
  | 'solar-amber'
  | 'porcelain-prism';

export type IridescentBlobSurface = 'iridescent' | 'wireframe' | 'hybrid';

export interface InteractiveWebGLIridescentBlobProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  /** Iridescent palette preset */
  variant?: IridescentBlobVariant;
  /** Surface rendering mode */
  surface?: IridescentBlobSurface;
  /** Organic vertex displacement amplitude (0.04 to 0.35) */
  displacement?: number;
  /** Morph animation speed multiplier */
  speed?: number;
  /** Enable Web Audio harmonic chime on click/pulse */
  soundEnabled?: boolean;
  /** Compact sizing tuned for Explorer card previews */
  compact?: boolean;
  /** Optional foreground overlay content */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractiveWebGLIridescentBlobHandle {
  triggerPulse: () => void;
  reset: () => void;
}

interface PaletteSpec {
  base: [number, number, number];
  primary: [number, number, number];
  secondary: [number, number, number];
  highlight: [number, number, number];
}

const PALETTES: Record<IridescentBlobVariant, PaletteSpec> = {
  'cobalt-prism': {
    base: [0.05, 0.07, 0.16],
    primary: [0.36, 0.49, 1.0],
    secondary: [0.2, 0.85, 0.65],
    highlight: [0.72, 0.45, 1.0],
  },
  'emerald-aurora': {
    base: [0.03, 0.1, 0.11],
    primary: [0.2, 0.83, 0.6],
    secondary: [0.13, 0.83, 0.93],
    highlight: [0.36, 0.49, 1.0],
  },
  'obsidian-chrome': {
    base: [0.06, 0.07, 0.09],
    primary: [0.85, 0.87, 0.92],
    secondary: [0.58, 0.77, 0.99],
    highlight: [1.0, 1.0, 1.0],
  },
  'solar-amber': {
    base: [0.12, 0.05, 0.05],
    primary: [0.96, 0.62, 0.04],
    secondary: [0.98, 0.44, 0.52],
    highlight: [0.99, 0.88, 0.28],
  },
  'porcelain-prism': {
    base: [0.16, 0.25, 0.46],
    primary: [0.22, 0.45, 0.98],
    secondary: [0.08, 0.74, 0.56],
    highlight: [0.68, 0.84, 1.0],
  },
};

const VERTEX_SHADER = `
  uniform float uTime;
  uniform float uDisplacement;
  uniform vec2 uPointer;
  uniform float uPulse;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisp;

  float evalDisp(vec3 p, float t, float amp, float pulse) {
    float d = sin(p.x * 2.6 + t * 1.35) * cos(p.y * 2.4 - t * 1.1) * amp;
    d += sin(p.z * 3.8 + t * 1.95) * (amp * 0.52);
    d += sin((p.x + p.y + p.z) * 5.2 - t * 2.35) * (amp * 0.25);
    d += pulse * 0.19 * sin(length(p.xy - uPointer) * 8.0 - t * 9.0);
    return d;
  }

  void main() {
    vec3 n = normalize(position);
    float d = evalDisp(n, uTime, uDisplacement, uPulse);
    vec3 displaced = n * (1.18 + d);

    vec3 up = abs(n.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 t1 = normalize(cross(up, n));
    vec3 t2 = normalize(cross(n, t1));
    float eps = 0.02;
    vec3 n1 = normalize(n + t1 * eps);
    vec3 n2 = normalize(n + t2 * eps);
    vec3 p1 = n1 * (1.18 + evalDisp(n1, uTime, uDisplacement, uPulse));
    vec3 p2 = n2 * (1.18 + evalDisp(n2, uTime, uDisplacement, uPulse));
    vec3 calcN = normalize(cross(p1 - displaced, p2 - displaced));

    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPos.xyz;
    vNormal = normalize(mat3(modelMatrix) * calcN);
    vDisp = d;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisp;
  uniform vec2 uPointer;
  uniform float uPulse;
  uniform vec3 uBaseColor;
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;
  uniform vec3 uHighlightColor;
  uniform float uWireOpacity;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.35);

    vec3 L1 = normalize(vec3(uPointer.x * 2.5, uPointer.y * 2.0, 2.4));
    vec3 L2 = normalize(vec3(-1.8, -1.2, 1.5));
    vec3 H1 = normalize(L1 + V);

    float diff1 = max(dot(N, L1), 0.0);
    float spec1 = pow(max(dot(N, H1), 0.0), 42.0);
    float diff2 = max(dot(N, L2), 0.0);

    vec3 rim = mix(
      uPrimaryColor,
      uSecondaryColor,
      0.5 + 0.5 * sin(vDisp * 14.0 + uPointer.x * 2.5)
    );
    rim = mix(rim, uHighlightColor, fresnel * 0.45);

    vec3 col = uBaseColor
      + uPrimaryColor * diff1 * 0.34
      + uSecondaryColor * diff2 * 0.22
      + rim * fresnel * (1.35 + uPulse * 0.6)
      + vec3(0.9, 0.95, 1.0) * spec1 * 0.65;

    gl_FragColor = vec4(col, uWireOpacity);
  }
`;

function playHarmonicPulse() {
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
    [220, 329.63].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + 0.14);

      gain.gain.setValueAtTime(0.028, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    });
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveWebGLIridescentBlob = forwardRef<
  InteractiveWebGLIridescentBlobHandle,
  InteractiveWebGLIridescentBlobProps
>(function InteractiveWebGLIridescentBlob(
  {
    frameClock = globalThis,
    variant = 'cobalt-prism',
    surface = 'iridescent',
    displacement = 0.15,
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
  const dragRef = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    vx: 0,
    vy: 0,
    rotX: 0.12,
    rotY: 0.25,
  });

  const uniformsRef = useRef({
    displacement,
    speed,
    variant,
    surface,
  });
  uniformsRef.current = { displacement, speed, variant, surface };

  const triggerPulse = useCallback(() => {
    pulseRef.current = 1.0;
    if (soundEnabled) {
      playHarmonicPulse();
    }
  }, [soundEnabled]);

  const reset = useCallback(() => {
    pointerTargetRef.current = { x: 0, y: 0 };
    pulseRef.current = 0;
    dragRef.current.vx = 0;
    dragRef.current.vy = 0;
    dragRef.current.rotX = 0.12;
    dragRef.current.rotY = 0.25;
  }, []);

  useImperativeHandle(ref, () => ({ triggerPulse, reset }), [
    triggerPulse,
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
    const height = stage.clientHeight || (compact ? 156 : 340);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    stage.innerHTML = '';
    stage.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 0, compact ? 4.4 : 4.15);

    const geometry = new THREE.SphereGeometry(1.0, compact ? 44 : 68, compact ? 32 : 52);

    const palette = PALETTES[uniformsRef.current.variant];
    const makeUniforms = (wireOpacity: number) => ({
      uTime: { value: 0 },
      uDisplacement: { value: uniformsRef.current.displacement },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPulse: { value: 0 },
      uBaseColor: { value: new THREE.Color(...palette.base) },
      uPrimaryColor: { value: new THREE.Color(...palette.primary) },
      uSecondaryColor: { value: new THREE.Color(...palette.secondary) },
      uHighlightColor: { value: new THREE.Color(...palette.highlight) },
      uWireOpacity: { value: wireOpacity },
    });

    const solidMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: makeUniforms(1.0),
      transparent: false,
    });

    const wireMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: makeUniforms(0.45),
      wireframe: true,
      transparent: true,
    });

    const solidMesh = new THREE.Mesh(geometry, solidMat);
    const wireMesh = new THREE.Mesh(geometry, wireMat);
    wireMesh.scale.setScalar(1.018);

    const group = new THREE.Group();
    group.add(solidMesh);
    group.add(wireMesh);
    scene.add(group);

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
        displacement: disp,
        speed: spd,
        variant: v,
        surface: surf,
      } = uniformsRef.current;

      if (!reducedMotion) {
        elapsed += dt * spd;
      }

      const pc = pointerCurrentRef.current;
      const pt = pointerTargetRef.current;
      pc.x += (pt.x - pc.x) * 0.08;
      pc.y += (pt.y - pc.y) * 0.08;
      pulseRef.current *= 0.93;

      const d = dragRef.current;
      if (!d.active) {
        d.vx *= 0.94;
        d.vy *= 0.94;
        if (!reducedMotion) {
          d.rotY += dt * 0.22 * spd;
        }
      }
      d.rotY += d.vx;
      d.rotX += d.vy;

      group.rotation.x = d.rotX + pc.y * 0.28;
      group.rotation.y = d.rotY + pc.x * 0.42;

      const pal = PALETTES[v];
      solidMesh.visible = surf === 'iridescent' || surf === 'hybrid';
      wireMesh.visible = surf === 'wireframe' || surf === 'hybrid';
      wireMat.uniforms.uWireOpacity.value = surf === 'wireframe' ? 0.92 : 0.34;

      [solidMat, wireMat].forEach((mat) => {
        mat.uniforms.uTime.value = elapsed;
        mat.uniforms.uDisplacement.value = disp;
        mat.uniforms.uPointer.value.set(pc.x, pc.y);
        mat.uniforms.uPulse.value = pulseRef.current;
        mat.uniforms.uBaseColor.value.setRGB(...pal.base);
        mat.uniforms.uPrimaryColor.value.setRGB(...pal.primary);
        mat.uniforms.uSecondaryColor.value.setRGB(...pal.secondary);
        mat.uniforms.uHighlightColor.value.setRGB(...pal.highlight);
      });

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
      solidMat.dispose();
      wireMat.dispose();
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

    const d = dragRef.current;
    if (d.active) {
      d.vx = (e.clientX - d.lastX) * 0.01;
      d.vy = (e.clientY - d.lastY) * 0.01;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current.active = true;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    triggerPulse();
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handlePointerLeave = () => {
    dragRef.current.active = false;
    pointerTargetRef.current = { x: 0, y: 0 };
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerPulse();
    }
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Interactive WebGL Iridescent Blob"
      tabIndex={0}
      className={[
        'webgl-iridescent-blob',
        `wib--${variant}`,
        compact ? 'wib--compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={stageRef}
        className="wib-stage"
        data-webgl-fallback={webglUnavailable ? 'true' : undefined}
      >
        {webglUnavailable && <div className="wib-fallback-orb" aria-hidden="true" />}
      </div>
      {children && <div className="wib-overlay">{children}</div>}
    </div>
  );
});
