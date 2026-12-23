import { NAME_FIELD, REST, topOf } from "@/lib/corte";
import { COLORS, STRATA } from "@/lib/design";

/**
 * Orthographic ray march of four extruded slabs cut with the shape of the name. The name is a
 * distance field, so walls, soft shadows and antialiasing come from the same texture. There is no
 * mesh and no library: one triangle covers the canvas. Frames are drawn on demand only.
 */

const VERTEX = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
out vec4 color;
uniform sampler2D field;
uniform vec2 size, center, resolution;
uniform vec2 view;      // rotation, elevation
uniform float zoom, spread, thickness;
uniform vec4 base;      // height of the underside of each slab
uniform vec4 presence;  // 1 solid, 0 see-through
uniform vec3 paint[4];
uniform int samples;

const vec2 LIGHT = vec2(.5, .58);

float sd(vec2 p) {
  vec2 uv = p / size, inside = clamp(uv, 0., 1.);
  return (texture(field, inside).r - .5) * 2. * spread + length((uv - inside) * size);
}

float light(vec2 p, float z, int above) {
  float lit = 1.;
  for (int i = 0; i < above; i++) {
    float h = base[i] - z;
    if (h <= 0.) continue;
    float soft = min(1.5 + h * .3, 44.);
    lit *= mix(mix(1., .5, presence[i]), 1., smoothstep(-soft, soft, sd(p - LIGHT * h)));
  }
  return lit;
}

float rule(float v, float period, float width) {
  float edge = .6 / zoom;
  return smoothstep(width + edge, width - edge, abs(fract(v / period) - .5) * period);
}

vec3 hatch(int i, vec2 p, vec3 c) {
  if (i == 1) return mix(c, c * .28, rule(p.y, 8.5, .75));
  if (i == 2) { vec2 g = (fract(p / 11.) - .5) * 11.; float e = .6 / zoom; return mix(c, vec3(.3, .62, .47), smoothstep(1.7 + e, 1.7 - e, length(g))); }
  if (i == 3) return mix(c, c * .3, rule((p.x + p.y) * .7071, 10., .8));
  return c;
}

vec4 trace(vec2 pixel) {
  float ca = cos(view.x), sa = sin(view.x), ce = cos(view.y), se = sin(view.y);
  mat2 turn = mat2(ca, -sa, sa, ca);
  vec2 q = (pixel - center) / zoom;
  vec2 origin = turn * vec2(q.x, q.y / se) + size * .5;
  vec2 lean = turn * vec2(0., ce / se);
  float reach = max(length(lean), .02);
  vec4 seen = vec4(0.);     // composited front to back

  for (int i = 0; i < 4; i++) {
    float z = base[i] + thickness;
    vec2 p = origin + lean * z;
    float d = sd(p), solid = mix(.13, 1., presence[i]) * (1. - seen.a);
    if (d < 0.) {
      vec3 c = hatch(i, p, paint[i]);
      c = mix(c, vec3(1.), smoothstep(-1.8, 0., d) * .22);
      seen += vec4(c * light(p, z, i), 1.) * solid;
      if (seen.a > .99) return seen;
      continue;
    }
    for (int k = 0; k < 16; k++) {
      z -= max(d / reach, .7);
      if (z < base[i]) break;
      p = origin + lean * z;
      d = sd(p);
      if (d < .25) {
        vec2 e = vec2(1.5, 0.);
        vec2 n = normalize(vec2(sd(p + e) - sd(p - e), sd(p + e.yx) - sd(p - e.yx)) + 1e-5);
        float shade = .5 + .34 * max(0., dot(n, normalize(vec2(-.85, .4)))) + .1 * n.y;
        seen += vec4(paint[i] * shade * mix(.72, 1., light(p, z, i)), 1.) * solid;
        if (seen.a > .99) return seen;
        break;
      }
    }
  }
  return seen + vec4(0., 0., 0., (1. - light(origin, -2., 4)) * .62 * (1. - seen.a));
}

void main() {
  vec2 pixel = vec2(gl_FragCoord.x, resolution.y - gl_FragCoord.y);
  vec4 sum = vec4(0.);
  for (int i = 0; i < samples; i++) {
    float f = float(i);
    vec2 jitter = samples == 1 ? vec2(0.) : vec2(fract((f + .5) * .7548777), fract((f + .5) * .5698403)) - .5;
    sum += trace(pixel + jitter);
  }
  color = sum / float(samples);
}`;

/** Slowest acceptable frame in ms. Beyond it, not even the reduced resolution would move smoothly. */
const FRAME_BUDGET = 70;

const rgb = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);

/** Critically damped spring, stable at any frame rate. */
class Spring {
  velocity = 0;
  constructor(public value: number, public target = value, private stiffness = 9) {}
  step(dt: number) {
    const decay = Math.exp(-this.stiffness * dt);
    const offset = this.value - this.target;
    const push = (this.velocity + this.stiffness * offset) * dt;
    this.velocity = (this.velocity - this.stiffness * push) * decay;
    this.value = this.target + (offset + push) * decay;
    const settled = Math.abs(this.value - this.target) < 0.0004 && Math.abs(this.velocity) < 0.002;
    if (settled) { this.value = this.target; this.velocity = 0; }
    return settled;
  }
}

export interface CorteScene {
  /** Pointer position over the hero, from -1 to 1. */
  orbit(x: number, y: number): void;
  /** Scroll progress of the hero, from 0 to 1. */
  open(progress: number): void;
  /** Isolate one stratum, or none. */
  focus(index: number | null): void;
  resize(): void;
  pause(paused: boolean): void;
  dispose(): void;
}

function compile(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  return program;
}

/** Resolves to null when the device cannot draw it well; the CSS wordmark then stays in place. */
export async function createCorteScene(
  canvas: HTMLCanvasElement,
  name: HTMLElement,
  onLost: () => void,
): Promise<CorteScene | null> {
  const gl = canvas.getContext("webgl2", {
    alpha: true, antialias: false, depth: false, premultipliedAlpha: true,
    // Frames are drawn on demand, so the last one has to survive scrolling.
    preserveDrawingBuffer: true,
    failIfMajorPerformanceCaveat: true, powerPreference: "low-power",
  });
  if (!gl) return null;

  const response = await fetch(NAME_FIELD.src);
  if (!response.ok) return null;
  const bitmap = await createImageBitmap(await response.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });

  const program = compile(gl);
  if (!program) return null;
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  if (parallel) {
    while (!gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
      await new Promise((resolve) => setTimeout(resolve, 16));
    }
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, bitmap);
  for (const [key, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ]) gl.texParameteri(gl.TEXTURE_2D, key, value);
  bitmap.close();

  const at = (id: string) => gl.getUniformLocation(program, id);
  const uniforms = {
    center: at("center"), resolution: at("resolution"), view: at("view"), zoom: at("zoom"),
    base: at("base"), presence: at("presence"), samples: at("samples"),
  };
  gl.uniform2f(at("size"), NAME_FIELD.width, NAME_FIELD.height);
  gl.uniform1f(at("spread"), NAME_FIELD.spread);
  gl.uniform1f(at("thickness"), REST.thickness * NAME_FIELD.size);
  gl.uniform3fv(at("paint"), STRATA.flatMap((key) => rgb(COLORS[key])));

  const angle = new Spring(REST.angle, REST.angle, 5);
  const elevation = new Spring(REST.elevation, REST.elevation, 5);
  const heights = STRATA.map((_, i) => new Spring(topOf(i, REST.gap) - REST.thickness, undefined, 8));
  const presence = STRATA.map(() => new Spring(1, 1, 10));
  const springs = [angle, elevation, ...heights, ...presence];

  let frame = 0, last = 0, paused = false, slow = 0, quality = 1;
  let progress = 0, focused: number | null = null;
  let center: [number, number] = [0, 0], zoom = 1;

  const draw = (samples: number) => {
    gl.uniform2f(uniforms.view, angle.value, elevation.value);
    gl.uniform4fv(uniforms.base, heights.map((spring) => spring.value * NAME_FIELD.size));
    gl.uniform4fv(uniforms.presence, presence.map((spring) => spring.value));
    gl.uniform1i(uniforms.samples, samples);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  /** Draws one frame and waits for the GPU without blocking the page. */
  const drawnWithin = async (limit: number) => {
    const started = performance.now();
    draw(2);
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!fence) return false;
    let status: number = gl.TIMEOUT_EXPIRED;
    while (status === gl.TIMEOUT_EXPIRED && performance.now() - started < limit) {
      await new Promise((resolve) => setTimeout(resolve, 4));
      status = gl.clientWaitSync(fence, gl.SYNC_FLUSH_COMMANDS_BIT, 0);
    }
    gl.deleteSync(fence);
    return status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED;
  };

  // Browsers may hand out a software renderer despite the caveat flag, and its frames hold up
  // painting of the whole page.
  const keepsUp = async () => {
    // One pixel first, so that preparing the shader does not count.
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, 1, 1);
    const ready = await drawnWithin(2000);
    gl.disable(gl.SCISSOR_TEST);
    // The second try forgives a hiccup.
    return ready && (await drawnWithin(FRAME_BUDGET) || await drawnWithin(FRAME_BUDGET));
  };

  const tick = (now: number) => {
    frame = 0;
    if (paused) { last = 0; return; }
    const elapsed = last ? now - last : 16;
    last = now;
    const settled = springs.map((spring) => spring.step(Math.min(elapsed, 48) / 1000)).every(Boolean);
    // Drop resolution once if this GPU cannot keep up while moving.
    if (!settled && elapsed > 26) slow += 1;
    if (slow > 14 && quality === 1) { quality = 0.6; measure(); }
    draw(settled ? 6 : 2);
    if (settled) last = 0;
    else frame = requestAnimationFrame(tick);
  };
  const wake = () => { if (!frame && !paused) frame = requestAnimationFrame(tick); };

  function measure() {
    const box = canvas.getBoundingClientRect(), mark = name.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2) * quality;
    canvas.width = Math.max(1, Math.round(box.width * ratio));
    canvas.height = Math.max(1, Math.round(box.height * ratio));
    gl!.viewport(0, 0, canvas.width, canvas.height);
    center = [(mark.left + mark.width / 2 - box.left) * ratio, (mark.top + mark.height / 2 - box.top) * ratio];
    zoom = mark.width / NAME_FIELD.width * ratio;
    gl!.uniform2f(uniforms.resolution, canvas.width, canvas.height);
    gl!.uniform2f(uniforms.center, ...center);
    gl!.uniform1f(uniforms.zoom, zoom);
  }

  const settle = () => {
    const gap = REST.gap * (1 + progress * 2.4);
    heights.forEach((spring, i) => {
      const lift = focused === null ? 0 : i < focused ? 0.16 : i > focused ? -0.02 : 0.06;
      spring.target = Math.max(0, topOf(i, gap) - REST.thickness + lift);
    });
    presence.forEach((spring, i) => { spring.target = focused === null || focused === i ? 1 : 0; });
    wake();
  };

  const release = () => { gl.deleteTexture(texture); gl.deleteProgram(program); };
  measure();
  if (!await keepsUp()) { release(); return null; }

  const lost = (event: Event) => { event.preventDefault(); cancelAnimationFrame(frame); paused = true; onLost(); };
  canvas.addEventListener("webglcontextlost", lost);
  draw(4);

  return {
    orbit(x, y) {
      angle.target = REST.angle + x * 0.13;
      elevation.target = REST.elevation + y * 0.12;
      wake();
    },
    open(value) { progress = value; settle(); },
    focus(index) { focused = index; settle(); },
    resize() { measure(); draw(4); },
    pause(value) { paused = value; if (!value) wake(); },
    dispose() {
      cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextlost", lost);
      release();
    },
  };
}
