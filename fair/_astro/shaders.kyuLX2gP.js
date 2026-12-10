var e=`
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_dpr;
// live brand palette (set for every quad by theme.ts)
uniform vec3 PAPER;
uniform vec3 MIST;
uniform vec3 HUMAN;
uniform vec3 TECH;
uniform vec3 MEET;
uniform vec3 LAV;
uniform vec3 BLUSH;
uniform vec3 ACTION;
const vec3 GREEN = vec3(0.231, 0.667, 0.290);
const vec3 RED   = vec3(0.910, 0.271, 0.180);
const vec3 GREY  = vec3(0.788, 0.776, 0.812);
const vec3 INK   = vec3(0.102, 0.102, 0.110);

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; } return v; }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float sdBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

// Halftone coverage: turns a soft edge (cov 0..1) into a rotated dot screen, like a riso cut-out edge.
float dots(vec2 frag, float cov, float cell) {
  if (cov >= 0.999) return 1.0;
  if (cov <= 0.001) return 0.0;
  vec2 q = rot(0.785398) * frag;
  vec2 c = (floor(q / cell) + 0.5) * cell;
  float r = sqrt(cov) * cell * 0.72;
  return 1.0 - smoothstep(r - 0.75, r + 0.75, length(q - c));
}
`,t=`${e}
uniform vec3 u_a;      // human:  x, y, radius (device px, y up)
uniform vec3 u_b;      // tech
uniform vec3 u_c;      // yellow spark
uniform vec2 u_mouse;  // device px
uniform float u_energy;
uniform float u_intro; // 0..1

// ink coverage of one disc: full on its lit side, fading into a dot screen on the far side
float disc(vec2 frag, vec3 c, vec2 light, float shade, float cell, float ang) {
  float d = length(frag - c.xy) - c.z * u_intro;
  float edge = 3.0 * u_dpr;
  float e = clamp(0.5 - d / edge, 0.0, 1.0);
  vec2 n = (frag - c.xy) / max(c.z, 1.0);
  float g = 1.0 - shade * smoothstep(-0.35, 1.05, dot(n, light));
  float cov = e * g;
  if (cov >= 0.985) return 1.0;
  if (cov <= 0.001) return 0.0;
  vec2 q = rot(ang) * frag;
  vec2 cc = (floor(q / cell) + 0.5) * cell;
  float r = sqrt(cov) * cell * 0.74;
  return (1.0 - smoothstep(r - 0.8, r + 0.8, length(q - cc))) * e;
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / u_res;

  // ground: paper + a faint dot grid that swells near the pointer
  float g = 22.0 * u_dpr;
  vec2 cellC = (floor(frag / g) + 0.5) * g;
  float md = length(cellC - u_mouse);
  float near = exp(-md * md / pow(220.0 * u_dpr, 2.0));
  float gr = (0.9 + 2.2 * near * (0.6 + u_energy)) * u_dpr;
  float gd = 1.0 - smoothstep(gr - 0.7, gr + 0.7, length(frag - cellC));
  vec3 col = mix(PAPER, INK, gd * (0.07 + 0.25 * near));

  float cell = 5.5 * u_dpr;
  float a = disc(frag, u_a, normalize(vec2(-0.6, -0.8)), 0.62, cell, 0.26);
  float b = disc(frag, u_b, normalize(vec2(0.7, 0.7)), 0.62, cell, 1.31);
  float c = disc(frag, u_c, normalize(vec2(0.0, -1.0)), 0.45, cell * 0.8, 0.79);

  // exact overprint table
  float na = 1.0 - a, nb = 1.0 - b, nc = 1.0 - c;
  vec3 ink = col * na * nb * nc
    + HUMAN * a * nb * nc + TECH * na * b * nc + ACTION * na * nb * c
    + MEET * a * b * nc + GREEN * na * b * c + RED * a * nb * c
    + INK * a * b * c;

  // paper grain over everything
  ink += (hash(frag + fract(u_time * 3.0) * 100.0) - 0.5) * 0.045;
  gl_FragColor = vec4(ink, 1.0);
}
`,n=`${e}
uniform sampler2D u_tex;
uniform vec2 u_texSize;
uniform vec2 u_mouse;      // device px, y up
uniform float u_lens;      // lens radius (device px)
uniform float u_cell;      // dot cell (css px)
uniform float u_angle;     // radians
uniform float u_reveal;    // 0..1
uniform float u_contrast;
uniform vec3 u_ink;
uniform vec3 u_paper;
uniform float u_tint;      // 0 = mono, 1 = lens shows brand duotone
uniform vec2 u_focus;      // crop centre in image space (0..1, y down); 0 = centre

vec2 coverUV(vec2 uv) {
  float ra = u_res.x / u_res.y, ri = u_texSize.x / u_texSize.y;
  vec2 s = ra > ri ? vec2(1.0, ri / ra) : vec2(ra / ri, 1.0);
  vec2 f = u_focus.x + u_focus.y > 0.0 ? vec2(u_focus.x, 1.0 - u_focus.y) : vec2(0.5);
  f = clamp(f, s * 0.5, 1.0 - s * 0.5);
  return (uv - 0.5) * s + f;
}
vec3 img(vec2 frag) {
  vec2 uv = coverUV(frag / u_res);
  return texture2D(u_tex, vec2(uv.x, 1.0 - uv.y)).rgb;
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  float cell = max(2.0, u_cell * u_dpr * mix(5.0, 1.0, u_reveal));
  vec2 q = rot(u_angle) * frag;
  vec2 c = (floor(q / cell) + 0.5) * cell;
  vec2 cFrag = rot(-u_angle) * c;
  float l = luma(img(cFrag));
  l = clamp((l - 0.5) * u_contrast + 0.5, 0.0, 1.0);
  float dark = 1.0 - l;
  float r = sqrt(dark) * cell * 0.74 * smoothstep(0.0, 0.35, u_reveal);
  float d = length(q - c);
  float ink = 1.0 - smoothstep(r - 0.8, r + 0.8, d);
  vec3 ht = mix(PAPER, u_ink, ink);

  // lens
  float md = length(frag - u_mouse);
  float lens = 1.0 - smoothstep(u_lens - 1.5 * u_dpr, u_lens + 1.5 * u_dpr, md);
  vec3 photo = img(frag);
  float pl = luma(photo);
  vec3 duo = pl < 0.5 ? mix(INK, MEET, pl * 2.0) : mix(MEET, PAPER, (pl - 0.5) * 2.0);
  vec3 inside = mix(vec3(pl), duo, u_tint);
  vec3 col = mix(ht, inside, lens);
  float ring = smoothstep(1.6 * u_dpr, 0.0, abs(md - u_lens));
  col = mix(col, u_ink, ring * step(1.0, u_lens));

  col += (hash(frag + fract(u_time) * 50.0) - 0.5) * 0.04;
  gl_FragColor = vec4(col, 1.0);
}
`,r=`${e}
uniform vec2 u_mouse;   // 0..1
uniform vec3 u_ground;

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 c = u_res * 0.5;
  float R = min(u_res.x, u_res.y) * 0.44;
  vec2 p = (frag - c) / R;
  float r2 = dot(p, p);
  vec3 col = u_ground;
  float grain = (hash(frag + fract(u_time * 3.0) * 100.0) - 0.5) * 0.04;
  if (r2 > 1.02) { gl_FragColor = vec4(col + grain, 1.0); return; }

  float e = clamp((1.0 - sqrt(r2)) * R / (1.5 * u_dpr), 0.0, 1.0);
  vec3 n0 = vec3(p, sqrt(max(0.0, 1.0 - r2)));
  // light + shading in view space
  float light = dot(n0, normalize(vec3(-0.55, 0.6, 0.6)));
  vec3 fill = mix(HUMAN, ACTION, smoothstep(-0.15, 0.75, light));
  float cov = smoothstep(-0.75, 0.35, light);
  float cell = 6.0 * u_dpr;
  vec2 q = rot(0.785398) * frag;
  vec2 cc = (floor(q / cell) + 0.5) * cell;
  float rr = sqrt(cov) * cell * 0.74;
  float inkd = cov >= 0.985 ? 1.0 : 1.0 - smoothstep(rr - 0.8, rr + 0.8, length(q - cc));
  col = mix(col, fill, inkd * e);

  // graticule in globe space (tilt + spin)
  float tilt = -0.38 + (u_mouse.y - 0.5) * 0.35;
  vec3 n = vec3(n0.x, n0.y * cos(tilt) - n0.z * sin(tilt), n0.y * sin(tilt) + n0.z * cos(tilt));
  float lon = atan(n.x, n.z) + u_time * 0.12 + (u_mouse.x - 0.5) * 0.9;
  float lat = asin(clamp(n.y, -1.0, 1.0));
  float st = 3.14159265 / 9.0;
  float lw = 1.1 * u_dpr / R;
  float dLat = abs(fract(lat / st + 0.5) - 0.5) * st;
  float dLon = abs(fract(lon / st + 0.5) - 0.5) * st * cos(lat);
  float line = max(1.0 - smoothstep(lw * 0.6, lw * 1.6, dLat), 1.0 - smoothstep(lw * 0.6, lw * 1.6, dLon));
  line *= smoothstep(0.0, 0.25, n0.z);
  col = mix(col, PAPER, line * e * 0.9);
  gl_FragColor = vec4(col + grain, 1.0);
}
`;export{n,t as r,r as t};