import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import './InteractiveWebGLCrystalFacet.css';

export type CrystalFacetVariant =
  | 'cobalt-sapphire'
  | 'emerald-jade'
  | 'obsidian-chrome'
  | 'porcelain-quartz';

export type CrystalCutType =
  | 'platonic'
  | 'brilliant'
  | 'octahedron'
  | 'obelisk';

export interface InteractiveWebGLCrystalFacetProps {
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
  /** Color palette preset */
  variant?: CrystalFacetVariant;
  /** Controlled crystal cut preset */
  cut?: CrystalCutType;
  /** Show subtle cut label pill in bottom-left */
  showLabel?: boolean;
  /** Enable Web Audio crystalline chime on click morph */
  soundEnabled?: boolean;
  /** Compact sizing tuned for Explorer card previews */
  compact?: boolean;
  /** Callback fired when the user clicks to cycle cuts */
  onCutChange?: (cut: CrystalCutType) => void;
  className?: string;
  style?: React.CSSProperties;
}

export interface InteractiveWebGLCrystalFacetHandle {
  nextCut: () => void;
  reset: () => void;
}

interface PaletteSpec {
  base: [number, number, number];
  keyLight: [number, number, number];
  fillLight: [number, number, number];
  fresnel: [number, number, number];
}

const PALETTES: Record<CrystalFacetVariant, PaletteSpec> = {
  'cobalt-sapphire': {
    base: [0.06, 0.08, 0.16],
    keyLight: [0.36, 0.5, 1.0],
    fillLight: [0.2, 0.85, 0.65],
    fresnel: [0.7, 0.45, 1.0],
  },
  'emerald-jade': {
    base: [0.03, 0.1, 0.1],
    keyLight: [0.2, 0.84, 0.62],
    fillLight: [0.15, 0.78, 0.92],
    fresnel: [0.4, 0.96, 0.76],
  },
  'obsidian-chrome': {
    base: [0.07, 0.08, 0.1],
    keyLight: [0.85, 0.88, 0.94],
    fillLight: [0.55, 0.74, 0.98],
    fresnel: [1.0, 1.0, 1.0],
  },
  'porcelain-quartz': {
    base: [0.15, 0.24, 0.44],
    keyLight: [0.24, 0.46, 0.98],
    fillLight: [0.08, 0.74, 0.58],
    fresnel: [0.68, 0.82, 1.0],
  },
};

const SEGS = 8;

function buildRingShape(
  topApex: [number, number, number],
  topRingR: number,
  topRingY: number,
  botRingR: number,
  botRingY: number,
  botApex: [number, number, number],
  twistRad: number
): Float32Array {
  const tris: number[] = [];
  for (let i = 0; i < SEGS; i++) {
    const a0 = (i / SEGS) * Math.PI * 2;
    const a1 = ((i + 1) / SEGS) * Math.PI * 2;
    const b0 = a0 + twistRad;
    const b1 = a1 + twistRad;

    const T0: [number, number, number] = [
      Math.cos(a0) * topRingR,
      topRingY,
      Math.sin(a0) * topRingR,
    ];
    const T1: [number, number, number] = [
      Math.cos(a1) * topRingR,
      topRingY,
      Math.sin(a1) * topRingR,
    ];
    const B0: [number, number, number] = [
      Math.cos(b0) * botRingR,
      botRingY,
      Math.sin(b0) * botRingR,
    ];
    const B1: [number, number, number] = [
      Math.cos(b1) * botRingR,
      botRingY,
      Math.sin(b1) * botRingR,
    ];

    tris.push(...topApex, ...T1, ...T0);
    tris.push(...T0, ...T1, ...B1);
    tris.push(...T0, ...B1, ...B0);
    tris.push(...B0, ...B1, ...botApex);
  }
  return new Float32Array(tris);
}

const CUT_ORDER: CrystalCutType[] = [
  'platonic',
  'brilliant',
  'octahedron',
  'obelisk',
];

const CUT_META: Record<CrystalCutType, { label: string; verts: Float32Array }> = {
  platonic: {
    label: 'Platonic Crystal',
    verts: buildRingShape(
      [0, 1.38, 0],
      0.96,
      0.56,
      0.96,
      -0.56,
      [0, -1.38, 0],
      Math.PI / SEGS
    ),
  },
  brilliant: {
    label: 'Brilliant Cut Gem',
    verts: buildRingShape(
      [0, 0.86, 0],
      0.72,
      0.86,
      1.28,
      0.24,
      [0, -1.32, 0],
      0
    ),
  },
  octahedron: {
    label: 'Octahedral Diamond',
    verts: buildRingShape(
      [0, 1.52, 0],
      1.18,
      0.0,
      1.18,
      0.0,
      [0, -1.52, 0],
      0
    ),
  },
  obelisk: {
    label: 'Quartz Obelisk',
    verts: buildRingShape(
      [0, 1.65, 0],
      0.58,
      0.82,
      0.74,
      -1.25,
      [0, -1.25, 0],
      0
    ),
  },
};

const VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorldPos = w.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  uniform vec2 uPointer;
  uniform float uSurge;
  uniform vec3 uBaseColor;
  uniform vec3 uKeyColor;
  uniform vec3 uFillColor;
  uniform vec3 uFresnelColor;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.3);

    vec3 L1 = normalize(vec3(uPointer.x * 3.2, uPointer.y * 2.4, 2.5));
    vec3 L2 = normalize(vec3(-2.5, -1.6, 1.8));
    vec3 H1 = normalize(L1 + V);
    vec3 H2 = normalize(L2 + V);

    float d1 = max(dot(N, L1), 0.0);
    float d2 = max(dot(N, L2), 0.0);
    float s1 = pow(max(dot(N, H1), 0.0), 72.0);
    float s2 = pow(max(dot(N, H2), 0.0), 48.0);

    vec3 col = uBaseColor
      + uKeyColor * (d1 * 0.68 + s1 * (1.25 + uSurge * 0.7))
      + uFillColor * (d2 * 0.48 + s2 * 0.90)
      + uFresnelColor * fresnel * (0.95 + uSurge * 0.5);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function recomputeFlatNormals(pos: Float32Array, norm: Float32Array) {
  for (let i = 0; i < pos.length; i += 9) {
    const ax = pos[i],
      ay = pos[i + 1],
      az = pos[i + 2];
    const bx = pos[i + 3],
      by = pos[i + 4],
      bz = pos[i + 5];
    const cx = pos[i + 6],
      cy = pos[i + 7],
      cz = pos[i + 8];
    const e1x = bx - ax,
      e1y = by - ay,
      e1z = bz - az;
    const e2x = cx - ax,
      e2y = cy - ay,
      e2z = cz - az;
    const nx = e1y * e2z - e1z * e2y;
    const ny = e1z * e2x - e1x * e2z;
    const nz = e1x * e2y - e1y * e2x;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const fx = nx / nl,
      fy = ny / nl,
      fz = nz / nl;
    norm[i] = fx;
    norm[i + 1] = fy;
    norm[i + 2] = fz;
    norm[i + 3] = fx;
    norm[i + 4] = fy;
    norm[i + 5] = fz;
    norm[i + 6] = fx;
    norm[i + 7] = fy;
    norm[i + 8] = fz;
  }
}

function playCrystalChime(step: number) {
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
    const baseFreq = [523.25, 587.33, 659.25, 783.99][step % 4];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.14);

    gain.gain.setValueAtTime(0.032, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
  } catch {
    // Ignore audio context restrictions
  }
}

export const InteractiveWebGLCrystalFacet = forwardRef<
  InteractiveWebGLCrystalFacetHandle,
  InteractiveWebGLCrystalFacetProps
>(function InteractiveWebGLCrystalFacet(
  {
    frameClock = globalThis,
    variant = 'cobalt-sapphire',
    cut,
    showLabel = true,
    soundEnabled = true,
    compact = false,
    onCutChange,
    className = '',
    style,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [internalCut, setInternalCut] = useState<CrystalCutType>('platonic');

  const activeCut = cut ?? internalCut;

  const surgeRef = useRef(0);
  const dragRef = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    dist: 0,
    vx: 0.005,
    vy: 0,
    rotX: 0.26,
    rotY: 0.4,
  });
  const pointerRef = useRef({ x: 0, y: 0 });

  const configRef = useRef({ variant, activeCut });
  configRef.current = { variant, activeCut };

  const cycleCut = useCallback(() => {
    const idx = CUT_ORDER.indexOf(configRef.current.activeCut);
    const next = CUT_ORDER[(idx + 1) % CUT_ORDER.length];
    if (cut === undefined) {
      setInternalCut(next);
    }
    onCutChange?.(next);
    surgeRef.current = 1.0;
    dragRef.current.vx += 0.055;
    if (soundEnabled) {
      playCrystalChime(idx + 1);
    }
  }, [cut, onCutChange, soundEnabled]);

  const reset = useCallback(() => {
    if (cut === undefined) {
      setInternalCut('platonic');
    }
    onCutChange?.('platonic');
    surgeRef.current = 0;
    dragRef.current.vx = 0.005;
    dragRef.current.vy = 0;
    dragRef.current.rotX = 0.26;
    dragRef.current.rotY = 0.4;
    pointerRef.current = { x: 0, y: 0 };
  }, [cut, onCutChange]);

  useImperativeHandle(ref, () => ({ nextCut: cycleCut, reset }), [
    cycleCut,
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
    const height = stage.clientHeight || (compact ? 180 : 360);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    stage.innerHTML = '';
    stage.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 0, compact ? 4.4 : 4.55);

    const currentPos = new Float32Array(CUT_META.platonic.verts);
    const currentNorm = new Float32Array(currentPos.length);
    recomputeFlatNormals(currentPos, currentNorm);

    const geometry = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(currentPos, 3);
    const normAttr = new THREE.BufferAttribute(currentNorm, 3);
    geometry.setAttribute('position', posAttr);
    geometry.setAttribute('normal', normAttr);

    const pal = PALETTES[configRef.current.variant];
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uPointer: { value: new THREE.Vector2(0, 0) },
        uSurge: { value: 0 },
        uBaseColor: { value: new THREE.Color(...pal.base) },
        uKeyColor: { value: new THREE.Color(...pal.keyLight) },
        uFillColor: { value: new THREE.Color(...pal.fillLight) },
        uFresnelColor: { value: new THREE.Color(...pal.fresnel) },
      },
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.z = 0.1;
    scene.add(mesh);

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

    const renderFrame = () => {
      const { variant: v, activeCut: c } = configRef.current;
      const target = CUT_META[c].verts;

      let changed = false;
      for (let i = 0; i < currentPos.length; i++) {
        const diff = target[i] - currentPos[i];
        if (Math.abs(diff) > 0.0004) {
          currentPos[i] += reducedMotion ? diff : diff * 0.13;
          changed = true;
        }
      }
      if (changed) {
        recomputeFlatNormals(currentPos, currentNorm);
        posAttr.needsUpdate = true;
        normAttr.needsUpdate = true;
      }

      const d = dragRef.current;
      if (!d.active) {
        d.vx *= 0.94;
        d.vy *= 0.94;
        if (!reducedMotion) {
          d.rotY += 0.0055;
        }
      }
      d.rotY += d.vx;
      d.rotX += d.vy;
      surgeRef.current *= 0.92;

      mesh.rotation.x = d.rotX;
      mesh.rotation.y = d.rotY;

      const activePal = PALETTES[v];
      material.uniforms.uPointer.value.set(
        pointerRef.current.x,
        pointerRef.current.y
      );
      material.uniforms.uSurge.value = surgeRef.current;
      material.uniforms.uBaseColor.value.setRGB(...activePal.base);
      material.uniforms.uKeyColor.value.setRGB(...activePal.keyLight);
      material.uniforms.uFillColor.value.setRGB(...activePal.fillLight);
      material.uniforms.uFresnelColor.value.setRGB(...activePal.fresnel);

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

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current.active = true;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    dragRef.current.dist = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    pointerRef.current = {
      x: ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
      y: -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1),
    };
    const d = dragRef.current;
    if (d.active) {
      d.dist += Math.hypot(e.clientX - d.lastX, e.clientY - d.lastY);
      d.vx = (e.clientX - d.lastX) * 0.012;
      d.vy = (e.clientY - d.lastY) * 0.012;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
    }
  };

  const handlePointerUp = () => {
    if (dragRef.current.active && dragRef.current.dist < 6) {
      cycleCut();
    }
    dragRef.current.active = false;
  };

  const handlePointerLeave = () => {
    dragRef.current.active = false;
    pointerRef.current = { x: 0, y: 0 };
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      cycleCut();
    }
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Interactive WebGL Crystal Facet"
      tabIndex={0}
      className={[
        'webgl-crystal-facet',
        `wcf--${variant}`,
        compact ? 'wcf--compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={stageRef}
        className="wcf-stage"
        data-webgl-fallback={webglUnavailable ? 'true' : undefined}
      >
        {webglUnavailable && (
          <div className="wcf-fallback-gem" aria-hidden="true" />
        )}
      </div>

      {!compact && showLabel && (
        <div className="wcf-hud" aria-hidden="true">
          <span className="wcf-pill">{CUT_META[activeCut].label}</span>
        </div>
      )}
    </div>
  );
});
