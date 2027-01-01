// runs on the graphics card, once for every pixel of the canvas

export const vertexShader = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`

export const fragmentShader = `
precision highp float;
uniform vec2 u_canvas;  // canvas size in pixels
uniform vec2 u_size;    // div size in pixels
uniform float u_radius; // border radius in pixels
uniform float u_wave;   // how much the edges move, in pixels
uniform float u_rim;    // width of the dark edge, in pixels
uniform float u_time;

// distance to a box with round corners (less than 0 = inside)
float roundBox(vec2 p, vec2 halfSize, float r) {
  vec2 q = abs(p) - halfSize + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float hill(vec2 p, vec2 center, vec2 size) {
  vec2 d = (p - center) / size;
  return exp(-dot(d, d));
}

// how bright the metal is. the same pattern repeats for every 1.0 of phase:
// dark → slow gray → white → thin dark line → white → dark
float shine(float phase) {
  float x = fract(phase);
  float white = smoothstep(0.0, 0.42, x);
  float line = smoothstep(0.495, 0.53, x) * (1.0 - smoothstep(0.545, 0.64, x));
  float end = smoothstep(0.66, 0.80, x);
  return white * (1.0 - line * 0.85) * (1.0 - end);
}

void main() {
  float t = u_time;
  vec2 p = gl_FragCoord.xy - u_canvas * 0.5;
  p.y = -p.y;

  // small divs get a smaller wave and rim
  float side = min(u_size.x, u_size.y);
  float wave = min(u_wave, side * 0.02);
  float rim = min(u_rim, side * 0.03);

  // shape: the edges bend slowly
  vec2 k = 5.0 / u_size;
  vec2 bent = p + wave * vec2(
    sin(p.y * k.y + t * 0.7) + 0.4 * sin(p.y * k.y * 2.1 - t * 0.5),
    sin(p.x * k.x + 2.0 - t * 0.6) + 0.4 * sin(p.x * k.x * 1.9 + t * 0.8));
  float dist = roundBox(bent, u_size * 0.5, min(u_radius, side * 0.5));
  float alpha = 1.0 - smoothstep(-0.75, 0.75, dist);
  if (alpha <= 0.0) { gl_FragColor = vec4(0.0); return; }

  // liquid: the pattern is born at the bottom left and flows to the top right.
  // phase is high where it starts, low where it ends, and grows with time
  vec2 uv = bent / u_size + 0.5;
  vec2 w = uv + 0.04 * vec2(sin(uv.y * 4.0 + t * 0.5), sin(uv.x * 4.5 - t * 0.4));
  float phase = 0.55 + t * 0.25
    + 0.55 * hill(w, vec2(0.26, 0.95), vec2(0.52, 0.56))
    - 0.50 * hill(w, vec2(0.77, 0.22), vec2(0.50, 0.42));

  // liquid bends near the edge, like thick glass
  float edge = 1.0 - smoothstep(0.0, rim * 2.5, -dist);
  phase -= edge * edge * 0.16;

  // red, green and blue are a little apart → rainbow edges
  float spread = 0.022;
  vec3 light = vec3(shine(phase - spread), shine(phase), shine(phase + spread));

  vec3 dark = mix(vec3(0.125, 0.13, 0.14), vec3(0.12, 0.115, 0.20), smoothstep(0.2, 0.9, uv.x + uv.y * 0.4 - 0.2));
  vec3 color = mix(dark, vec3(0.975, 0.975, 1.0), light);

  // dark edge around the shape
  color *= mix(0.45, 1.0, smoothstep(0.0, rim, -dist));

  gl_FragColor = vec4(color * alpha, alpha);
}
`
