import{d as e}from"./gl.BfsSYnzN.js";var t=new WeakMap,n=e=>{let n=t.get(e);if(!n){let r=Number(e.dataset.r??0);n={r,target:r},t.set(e,n)}return n};function r(t,r,i={}){let a=n(t);a.target+=r,e.to(a,{r:a.target,duration:.9,ease:`expo.inOut`,overwrite:!0,...i,onUpdate:()=>t.setAttribute(`transform`,`rotate(${a.r.toFixed(2)} 0.5 0.5)`)})}var i=(e,t,i)=>r(e,t-n(e).target,i),a=()=>Math.random()<.5?90:-90,o=`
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
const vec3 GREY  = vec3(0.788, 0.776, 0.812);
const vec3 INK   = vec3(0.110, 0.106, 0.129);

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
`,s=`${o}
uniform vec3 u_a;      // human circle: x, y, radius (device px, y up)
uniform vec3 u_b;      // tech circle:  x, y, radius
uniform vec2 u_mouse;  // device px
uniform float u_energy;// mouse speed 0..1
uniform float u_intro; // 0..1 intro progress

vec3 stripes(vec2 frag, vec3 tint, vec3 ground, float pitch, float drift) {
  float y = frag.y + drift;
  float f = fract(y / pitch);
  float g = smoothstep(0.18, 1.0, f);   // colour fades down into the ground, like the posters
  return mix(ground, tint, g * 0.92);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / u_res;
  float pitch = 46.0 * u_dpr;

  // living stripes: slow drift + soft wave + a ripple that follows the pointer
  float md = length(frag - u_mouse);
  float rr = 260.0 * u_dpr;
  float ripple = exp(-md * md / (rr * rr)) * (10.0 + 26.0 * u_energy) * u_dpr * sin(md / (26.0 * u_dpr) - u_time * 4.0);
  float wave = (fbm(vec2(frag.x / (900.0 * u_dpr), u_time * 0.04)) - 0.5) * 9.0 * u_dpr;
  float drift = u_time * 7.0 * u_dpr + wave + ripple;

  // background ramp: grey/lavender at the top -> blush at the bottom (Poster 1)
  vec3 tintBg = mix(mix(BLUSH, LAV, 0.35), mix(GREY, MIST, 0.25), smoothstep(0.05, 0.95, uv.y));
  vec3 col = stripes(frag, tintBg, PAPER, pitch, drift);

  // forms
  float edge = 34.0 * u_dpr;
  float cell = 6.5 * u_dpr;
  float dA = length(frag - u_a.xy) - u_a.z * u_intro;
  float dB = length(frag - u_b.xy) - u_b.z * u_intro;

  float cA = clamp(0.5 - dA / edge, 0.0, 1.0);
  float cB = clamp(0.5 - dB / edge, 0.0, 1.0);
  float mA = dots(frag, cA, cell);
  float mB = dots(frag, cB, cell);
  float mAB = dots(frag + 0.5 * cell, min(cA, cB), cell);

  vec3 human = stripes(frag, HUMAN, mix(HUMAN, PAPER, 0.55), pitch, drift);
  vec3 tech  = stripes(frag, TECH,  mix(TECH,  PAPER, 0.55), pitch, drift);
  // the intersection: solid, calm, slightly luminous towards its centre
  vec2 mid = (u_a.xy + u_b.xy) * 0.5;
  float glow = exp(-pow(length(frag - mid) / (u_a.z + 1.0), 2.0) * 2.4) * 0.8;
  vec3 meet = mix(MEET * 0.94, mix(MEET, LAV, 0.55), glow);

  col = mix(col, human, mA);
  col = mix(col, tech, mB);
  col = mix(col, meet, mAB);

  // grain + gentle vignette
  col += (hash(frag + fract(u_time * 7.0) * 100.0) - 0.5) * 0.055;
  col *= 1.0 - 0.06 * pow(length(uv - 0.5) * 1.3, 2.0);
  gl_FragColor = vec4(col, 1.0);
}
`,c=`${o}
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
`,l=`${o}
uniform vec2 u_mouse;   // 0..1 uv
uniform float u_bands;  // number of horizontal bands (0 = smooth)
uniform vec3 u_ground;
uniform float u_lavGround; // 1 = use the palette's light tint as ground

vec3 field(vec2 uv, float t) {
  float a = u_res.x / u_res.y;
  vec2 p = vec2(uv.x * a, uv.y);
  vec2 w = vec2(fbm(p * 1.4 + t * 0.06), fbm(p * 1.4 - t * 0.05 + 7.1)) - 0.5;
  p += w * 0.35;
  vec2 c1 = vec2(a * (0.5 + 0.1 * sin(t * 0.21)), 0.42 + 0.12 * cos(t * 0.17));
  vec2 c2 = mix(vec2(a * (0.78 + 0.07 * cos(t * 0.19)), 0.58 + 0.1 * sin(t * 0.23)), vec2(u_mouse.x * a, u_mouse.y), 0.3);
  float r = 0.62 + 0.05 * sin(t * 0.3);
  float f1 = pow(smoothstep(r, 0.0, length(p - c1)), 0.8);
  float f2 = pow(smoothstep(r, 0.0, length(p - c2)), 0.8);
  vec3 ground = mix(u_ground, LAV, u_lavGround);
  vec3 col = ground;
  col = mix(col, HUMAN, f1);
  col = mix(col, TECH, f2 * (1.0 - f1 * 0.4));
  float both = smoothstep(0.1, 0.45, min(f1, f2) * 1.8);
  col = mix(col, MEET, both);
  return col;
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / u_res;
  float t = u_time;
  vec3 col;
  if (u_bands > 0.5) {
    float b = floor(uv.y * u_bands);
    float f = fract(uv.y * u_bands);
    vec3 cq = field(vec2(uv.x, (b + 0.5) / u_bands), t);
    vec3 cs = field(uv, t);
    col = mix(cq, cs, 0.35);
    col = mix(col, mix(u_ground, LAV, u_lavGround), (1.0 - smoothstep(0.0, 0.9, f)) * 0.22);
  } else {
    col = field(uv, t);
  }
  col += (hash(frag + fract(t * 9.0) * 100.0) - 0.5) * 0.09;
  gl_FragColor = vec4(col, 1.0);
}
`;export{r as a,a as i,c as n,i as o,s as r,l as t};