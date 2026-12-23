import { useEffect, useRef } from 'react';

// One point per vertex. The first rows form a perspective grid, with a
// second population of suspended motes above it. No per-frame geometry uploads.
const vertex = `#version 300 es
precision highp float;
uniform vec2 grid;
uniform float clock;
uniform float drift;
uniform float pixelRatio;
uniform float narrow;
uniform bool dark;
out vec3 tint;
out float opacity;
out float glow;

vec3 random3(float id) {
  vec3 p = fract(vec3(id) * vec3(.1031, .1030, .0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

float ridge(float distance, float radius) {
  float v = distance / radius;
  return exp(-v*v);
}

void main() {
  float id = float(gl_VertexID);
  vec3 seed = random3(id);
  float x, y, size;
  float t = clock * .48;
  float shine = .5 + .5 * sin(2.7*t + seed.y*35.);
  if (id < grid.x * grid.y) {
    float col = mod(id, grid.x);
    float row = floor(id / grid.x);
    float z = fract((row + seed.x * .52) / grid.y + clock * .022);
    float nearZ = z*z;
    x = ((col + seed.z*.66) / grid.x * 2. - 1.) * (1.06 + .85*nearZ);
    x += .025*sin(7.*z+t) + drift * (.025 + .078*nearZ);

    // The silhouette is lower in the middle to leave the copy unobstructed.
    float edge = smoothstep(.15, 1.08, abs(x));
    float farPeak = ridge(z - .19 - .085*sin(4.*x+t*.56), .145);
    float midPeak = ridge(z - .52 + .1*sin(5.*x-t*.73), .145);
    float front = ridge(z - .79 + .09*sin(5.*x+t*.42), .13);
    float fold = .5 + .5*cos(7.*x - 3.*z + t*.7);
    float relief = edge * (.13 + (.24+.115*fold)*farPeak + (.21-.09*fold)*midPeak);
    relief += front * (.095 + .06*sin(6.*x+t));
    relief += (.014 + .032*edge) * sin(8.*x + 9.*z + t);
    relief += .012*sin(15.*x - 12.*z - t*.6);
    y = mix(.795 + .39*nearZ - relief, .845 + .27*nearZ - .49*relief, narrow);

    // A small fraction of the grains lift off the surface like spray.
    float spray = pow(seed.y, 12.);
    y -= spray * (.045 + edge*.15) * (.55 + .45*shine);
    float light = .5 + .5*sin(9.*x + 14.*z - t*1.6);
    float crest = max(farPeak, max(midPeak, front));
    float energy = clamp(.08 + crest*.45 + light*.26 + seed.z*.23, 0., 1.);
    tint = dark ? mix(vec3(.026,.105,.65), vec3(.19,.53,1.), energy*energy)
                : mix(vec3(.035,.14,.84), vec3(.12,.42,1.), energy*energy);
    float spark = smoothstep(.952, 1., seed.x) * shine;
    if (dark) tint += vec3(.65,.49,.24) * spark;
    size = (1.14 + 2.3*nearZ + seed.x*.85 + crest*.44 + spark*2.4) * (1. - .28*narrow);
    opacity = (.28 + .54*energy + spark*.18) * (.42 + seed.z*.58);
    if (dark) tint += vec3(.13,.32,.56) * pow(crest, 5.) * (.5 + .5*light);
    opacity *= smoothstep(0., .09, z) * (1. - smoothstep(.84, 1., z));
    opacity *= (1. - .7*spray) * (1. - smoothstep(.87, 1., y));
    if (!dark) {
      // A narrow cyan rim follows the moving ridges above the cobalt field.
      float rim = smoothstep(.91, 1., crest) * (.42 + .58*light);
      tint = mix(tint, vec3(.04,.79,1.), rim);
      tint = mix(tint, vec3(.93,.99,1.), spark);
      size *= 1.08 + .24*rim;
      opacity *= .89 + .11*rim;
      y += .08*(1. - y) - .065*edge*crest*(1. - narrow);
    }
    glow = spark;
  } else {
    x = seed.x*2.14 - 1.07 + drift*.034 + .012*sin(t+seed.z*10.);
    y = fract(seed.y - t * (.003 + .009*seed.z));
    float sides = smoothstep(.34, 1., abs(x));
    float visibility = max(sides, smoothstep(.52,.84,y));
    size = 1. + seed.z*1.4;
    glow = smoothstep(.96, 1., seed.z) * shine;
    size += glow*4.;
    opacity = (.12 + .76*visibility) * (.24 + .76*shine);
    opacity *= smoothstep(0.,.18,y) * (1. - smoothstep(.72,.99,y));
    tint = dark ? mix(vec3(.21,.44,1.), vec3(.82,.94,1.), seed.z)
                : vec3(.12,.32,.96);
    if (!dark) opacity *= .58;
  }

  gl_Position = vec4(x, 1. - 2.*y, 0., 1.);
  gl_PointSize = max(1., size * pixelRatio);
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 tint;
in float opacity;
in float glow;
out vec4 color;
void main() {
  vec2 uv = gl_PointCoord*2. - 1.;
  float r = dot(uv,uv);
  float a = opacity * (1. - smoothstep(.02,1.,r)) * mix(1.,exp(-2.*r),glow);
  color = vec4(tint*a, a);
}`;

function makeProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

interface TerrainProps { playing: boolean; dark: boolean }

export function HeroTerrain({ playing, dark }: TerrainProps) {
  const surface = useRef<HTMLCanvasElement>(null);
  const controls = useRef<((state: TerrainProps) => void) | null>(null);

  useEffect(() => {
    const canvas = surface.current;
    const hero = canvas?.parentElement;
    const gl = canvas?.getContext('webgl2', {
      alpha: true, antialias: false, depth: false, powerPreference: 'low-power',
    });
    if (!gl || !canvas || !hero) return;

    let program: WebGLProgram | null = null;
    let frame = 0, last = 0, seconds = 0;
    let target = 0, drift = 0, count = 0;
    let visible = false, active = false, night = false;
    let width = 0, height = 0;
    let timeLocation: WebGLUniformLocation | null;
    let driftLocation: WebGLUniformLocation | null;
    let darkLocation: WebGLUniformLocation | null;

    const paint = () => {
      if (!program) return;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.blendFunc(gl.ONE, night ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(timeLocation, seconds);
      gl.uniform1f(driftLocation, drift);
      gl.uniform1i(darkLocation, Number(night));
      gl.drawArrays(gl.POINTS, 0, count);
    };

    function tick(now: number) {
      if (now - last >= 32) {
        if (last) seconds += Math.min(now - last, 64) / 1000;
        drift += (target - drift) * .07;
        last = now;
        paint();
      }
      frame = requestAnimationFrame(tick);
    }

    const sync = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (program && visible && active && !document.hidden) frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      if (!program || !canvas.clientWidth || !canvas.clientHeight) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const ratio = Math.min(devicePixelRatio, 1.65, 2048/w, 1200/h);
      if (width === w && height === h && canvas.width === Math.round(w*ratio)) return;
      width = w;
      height = h;
      canvas.width = Math.round(w*ratio);
      canvas.height = Math.round(h*ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const columns = Math.min(460, Math.ceil(w / 3.35));
      const rows = Math.min(184, Math.ceil(h / 4.3));
      count = columns * rows + Math.ceil(w*h/1050);
      gl.uniform2f(gl.getUniformLocation(program, 'grid'), columns, rows);
      gl.uniform1f(gl.getUniformLocation(program, 'pixelRatio'), ratio);
      gl.uniform1f(gl.getUniformLocation(program, 'narrow'), Math.max(0, Math.min(1, (940-w)/380)));
      paint();
    };

    const initialize = () => {
      program = makeProgram(gl);
      if (!program) return;
      width = height = 0;
      gl.useProgram(program);
      gl.enable(gl.BLEND);
      timeLocation = gl.getUniformLocation(program, 'clock');
      driftLocation = gl.getUniformLocation(program, 'drift');
      darkLocation = gl.getUniformLocation(program, 'dark');
      resize();
      canvas.dataset.ready = 'true';
      sync();
    };
    const lost = (event: Event) => {
      event.preventDefault();
      program = null;
      delete canvas.dataset.ready;
      sync();
    };
    const move = (event: PointerEvent) => {
      if (active) target = event.clientX / window.innerWidth - .5;
    };
    const reset = () => { target = 0; };
    controls.current = state => {
      active = state.playing;
      if (night !== state.dark) {
        night = state.dark;
        paint();
      }
      sync();
    };
    const size = new ResizeObserver(resize);
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    initialize();
    size.observe(canvas);
    view.observe(canvas);
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerleave', reset);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', initialize);
    document.addEventListener('visibilitychange', sync);
    return () => {
      controls.current = null;
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', reset);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', initialize);
      document.removeEventListener('visibilitychange', sync);
      gl.useProgram(null);
      gl.deleteProgram(program);
      delete canvas.dataset.ready;
    };
  }, []);

  useEffect(() => { controls.current?.({ playing, dark }); }, [playing, dark]);

  return <canvas className="hero-terrain" ref={surface} aria-hidden="true" />;
}
