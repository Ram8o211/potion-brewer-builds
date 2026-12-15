// The Alchemist's Shop 3.0.0 — bundled build
// src/visual/pixels.js
const __m3 = (() => {
class Pixels {
constructor(w, h) {
this.w = w;
this.h = h;
this.data = new Uint8ClampedArray(w * h * 4);
this.px = new Uint32Array(this.data.buffer);
}
get(x, y) {
return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.px[y * this.w + x];
}
set(x, y, c) {
x |= 0; y |= 0;
if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = c;
}
blend(x, y, c, a) {
x |= 0; y |= 0;
if (x < 0 || y < 0 || x >= this.w || y >= this.h || a <= 0) return;
const k = y * this.w + x, o = this.px[k];
if (a >= 1 || !(o >>> 24)) { if (a >= 1) this.px[k] = c; else if (!(o >>> 24)) this.px[k] = (c & 0xffffff) | (Math.round(a * 255) << 24) >>> 0; return; }
const r = (o & 255) + ((c & 255) - (o & 255)) * a, g = ((o >>> 8) & 255) + (((c >>> 8) & 255) - ((o >>> 8) & 255)) * a, b = ((o >>> 16) & 255) + (((c >>> 16) & 255) - ((o >>> 16) & 255)) * a;
this.px[k] = ((o & 0xff000000) | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
}
rect(x, y, w, h, c) {
for (let j = Math.max(0, y | 0); j < Math.min(this.h, (y + h) | 0); j++) for (let i = Math.max(0, x | 0); i < Math.min(this.w, (x + w) | 0); i++) this.px[j * this.w + i] = c;
}
draw(src, x, y, flip = false) {
for (let j = 0; j < src.h; j++) {
const yy = y + j;
if (yy < 0 || yy >= this.h) continue;
for (let i = 0; i < src.w; i++) {
const c = src.px[j * src.w + (flip ? src.w - 1 - i : i)];
const a = c >>> 24;
if (!a) continue;
const xx = x + i;
if (xx < 0 || xx >= this.w) continue;
if (a === 255) this.px[yy * this.w + xx] = c; else this.blend(xx, yy, c | 0xff000000, a / 255);
}
}
}
mask() {
const m = new Uint8Array(this.w * this.h);
for (let k = 0; k < m.length; k++) m[k] = this.px[k] >>> 24 ? 1 : 0;
return m;
}
hash() {
let h = 2166136261 >>> 0;
for (let k = 0; k < this.px.length; k++) { h ^= this.px[k]; h = Math.imul(h, 16777619); }
return h >>> 0;
}
toCanvas() {
const cv = document.createElement('canvas');
cv.width = this.w; cv.height = this.h;
const ctx = /** @type {CanvasRenderingContext2D} */ (cv.getContext('2d'));
if (this.w && this.h) ctx.putImageData(new ImageData(new Uint8ClampedArray(this.data), this.w, this.h), 0, 0);
return cv;
}
}
return { Pixels };
})();
// src/visual/noise.js
const __m5 = (() => {
function hash3(x, y, z, seed) {
let h = (seed ^ Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(z | 0, 0x9e3779b1)) >>> 0;
h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
h ^= h >>> 15;
return (h >>> 0) / 4294967296;
}
const hash2 = (x, y, seed) => hash3(x, y, 0, seed);
const smooth = (t) => t * t * (3 - 2 * t);
function noise2(x, y, seed) {
const xi = Math.floor(x), yi = Math.floor(y), fx = smooth(x - xi), fy = smooth(y - yi);
const a = hash3(xi, yi, 0, seed), b = hash3(xi + 1, yi, 0, seed), c = hash3(xi, yi + 1, 0, seed), d = hash3(xi + 1, yi + 1, 0, seed);
return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
function noise1(x, seed) {
const xi = Math.floor(x), f = smooth(x - xi);
const a = hash3(xi, 0, 7, seed), b = hash3(xi + 1, 0, 7, seed);
return a + (b - a) * f;
}
function fbm2(x, y, seed, oct = 4) {
let v = 0, amp = 0.5, tot = 0;
for (let o = 0; o < oct; o++) {
v += noise2(x, y, seed + o * 101) * amp;
tot += amp;
x *= 2.03; y *= 2.03; amp *= 0.5;
}
return v / tot;
}
function fbm1(x, seed, oct = 4) {
let v = 0, amp = 0.5, tot = 0;
for (let o = 0; o < oct; o++) {
v += noise1(x, seed + o * 131) * amp;
tot += amp;
x *= 2.07; amp *= 0.5;
}
return v / tot;
}
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x, y) => (BAYER4[(x & 3) + (y & 3) * 4] + 0.5) / 16;
return { hash3, hash2, noise2, noise1, fbm2, fbm1, bayer };
})();
// src/core/color.js
const __m7 = (() => {
function srgbToLinear(c) {
return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
function linearToSrgb(c) {
if (c <= 0) return 0;
if (c >= 1) return 1;
return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}
function rgbToOklab(r, g, b) {
return rgbToOklabInto(r, g, b, [0, 0, 0]);
}
function rgbToOklabInto(r, g, b, out) {
const lr = srgbToLinear(r), lg = srgbToLinear(g), lb = srgbToLinear(b);
const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
out[0] = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
out[1] = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
out[2] = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
return out;
}
function oklabToRgb(L, a, b) {
const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
const s_ = L - 0.0894841775 * a - 1.291485548 * b;
const l = l_ * l_ * l_, m = m_ * m_ * m_, s = s_ * s_ * s_;
return [
linearToSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
linearToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
linearToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
];
}
function deltaE(lab1, lab2) {
const dL = lab1[0] - lab2[0], da = lab1[1] - lab2[1], db = lab1[2] - lab2[2];
return Math.sqrt(dL * dL + da * da + db * db) * 100;
}
function hslToRgb(h, s, l) {
h = ((h % 360) + 360) % 360;
const c = (1 - Math.abs(2 * l - 1)) * s;
const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
const m = l - c / 2;
let r = 0, g = 0, b = 0;
if (h < 60) [r, g, b] = [c, x, 0];
else if (h < 120) [r, g, b] = [x, c, 0];
else if (h < 180) [r, g, b] = [0, c, x];
else if (h < 240) [r, g, b] = [0, x, c];
else if (h < 300) [r, g, b] = [x, 0, c];
else [r, g, b] = [c, 0, x];
return [r + m, g + m, b + m];
}
function rgbToHex(rgb) {
const h = (v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0');
return '#' + h(rgb[0]) + h(rgb[1]) + h(rgb[2]);
}
function hexToRgb(hex) {
const v = parseInt(hex.replace('#', ''), 16);
return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}
function hueOf(rgb) {
const [, a, b] = rgbToOklab(rgb[0], rgb[1], rgb[2]);
return ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
}
const HUE_NAMES = [
[20, 'crimson'], [45, 'scarlet'], [70, 'amber'], [95, 'golden'], [120, 'olive'],
[150, 'verdant'], [185, 'emerald'], [215, 'teal'], [245, 'azure'], [275, 'cobalt'],
[305, 'violet'], [335, 'magenta'], [360, 'rose'],
];
function describeColor(rgb) {
const [L, a, b] = rgbToOklab(rgb[0], rgb[1], rgb[2]);
const C = Math.sqrt(a * a + b * b);
let base;
if (C < 0.035) {
base = L > 0.85 ? 'clear white' : L > 0.6 ? 'pale grey' : L > 0.35 ? 'slate grey' : 'inky black';
return base;
}
const hue = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
base = HUE_NAMES.find(([lim]) => hue < lim)[1];
const tone = L > 0.82 ? 'pale ' : L < 0.42 ? 'deep ' : C < 0.08 ? 'dusky ' : '';
return tone + base;
}
return { srgbToLinear, linearToSrgb, rgbToOklab, rgbToOklabInto, oklabToRgb, deltaE, hslToRgb, rgbToHex, hexToRgb, hueOf, describeColor };
})();
// src/visual/color.js
const __m6 = (() => {
const { rgbToOklab, oklabToRgb } = __m7;
function toLch(rgb) {
const [L, a, b] = rgbToOklab(rgb[0], rgb[1], rgb[2]);
return [L, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360];
}
function fromLch(L, C, h) {
const r = (h * Math.PI) / 180;
L = Math.max(0, Math.min(1, L));
for (let k = 0; k < 8; k++) {
const a = Math.cos(r) * C, b = Math.sin(r) * C;
const rgb = oklabToRgb(L, a, b);
const back = rgbToOklab(rgb[0], rgb[1], rgb[2]);
if (Math.abs(back[0] - L) < 0.02 && Math.hypot(back[1] - a, back[2] - b) < 0.02) return rgb;
C *= 0.8;
}
return oklabToRgb(L, Math.cos(r) * C, Math.sin(r) * C);
}
const hueDiff = (a, b) => ((((b - a) % 360) + 540) % 360) - 180;
const hueToward = (h, target, t) => (h + hueDiff(h, target) * t + 360) % 360;
function pack(rgb, a = 1) {
const r = Math.round(Math.max(0, Math.min(1, rgb[0])) * 255), g = Math.round(Math.max(0, Math.min(1, rgb[1])) * 255), b = Math.round(Math.max(0, Math.min(1, rgb[2])) * 255);
return ((Math.round(a * 255) << 24) | (b << 16) | (g << 8) | r) >>> 0;
}
const unpack = (c) => [(c & 255) / 255, ((c >>> 8) & 255) / 255, ((c >>> 16) & 255) / 255];
function mixPacked(a, b, t) {
const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t, bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
return ((255 << 24) | (Math.round(bl) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
}
function hex(hex) {
const v = parseInt(hex.slice(1), 16);
return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}
function ramp(rgb, o = {}) {
const n = o.n ?? 6, spread = o.spread ?? 0.5, cool = o.cool ?? 0.35, warm = o.warm ?? 0.25, sat = o.sat ?? 1, lift = o.lift ?? 0;
const [L0, C0, h0] = toLch(rgb);
const out = [];
for (let i = 0; i < n; i++) {
const t = n === 1 ? 0.5 : i / (n - 1);
const L = L0 + lift + (t - 0.55) * spread;
const h = t < 0.55 ? hueToward(h0, 285, cool * (0.55 - t) * 1.6) : hueToward(h0, 75, warm * (t - 0.55) * 1.8);
const C = C0 * sat * (t < 0.5 ? 0.75 + t * 0.5 : 1 - (t - 0.5) * 0.45) + (t < 0.3 ? 0.008 : 0);
out.push(pack(fromLch(L, C, h)));
}
return out;
}
function shift(rgb, d) {
const [L, C, h] = toLch(rgb);
const hh = d.h !== undefined ? hueToward(h, d.h, d.hT ?? 1) : h + (d.dh || 0);
return fromLch(L + (d.dL || 0), Math.max(0, C * (d.cK ?? 1) + (d.dC || 0)), (hh + 360) % 360);
}
return { toLch, fromLch, hueDiff, hueToward, pack, unpack, mixPacked, hex, ramp, shift };
})();
// src/visual/style.js
const __m8 = (() => {
const { Pixels } = __m3;
const INK = 0xff1a1016;
const BANDS = [0.3, 0.6, 0.9, Infinity];
const AT = [0.1, 0.45, 0.78, 1];
function toneOf(n, l) {
let b = 0;
while (l >= BANDS[b]) b++;
return Math.round(AT[b] * (n - 1));
}
function materialTone(n, l, blot, h, g) {
const top = n - 1;
let i = l < 0.36 ? Math.round(top * 0.15) : l < 0.84 ? Math.round(top * 0.45) : Math.round(top * 0.85);
if (l >= 0.36 && l < 0.84 && blot > 0.56 && g > 0) i++;
if (g > 0 && h > 1 - 0.035 * g) i += 2;
else if (g > 0 && h < 0.03 * g) i -= 2;
return Math.max(0, Math.min(top, i));
}
function inked(src) {
const w = src.w + 2, h = src.h + 2, p = new Pixels(w, h);
const op = (x, y) => x >= 0 && y >= 0 && x < src.w && y < src.h && src.px[y * src.w + x] >>> 24;
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
if (op(x - 1, y - 1)) continue;
if (op(x - 2, y - 1) || op(x, y - 1) || op(x - 1, y - 2) || op(x - 1, y)) p.px[y * w + x] = INK;
}
p.draw(src, 1, 1);
return p;
}
return { INK, toneOf, materialTone, inked };
})();
// src/visual/raster.js
const __m4 = (() => {
const { Pixels } = __m3;
const { noise2, hash2 } = __m5;
const { mixPacked } = __m6;
const { INK, materialTone, toneOf } = __m8;
const GRAIN = 2;
const L = (() => { const v = [-0.55, -0.72, 0.62], n = Math.hypot(...v); return v.map((x) => x / n); })();
function inside(x, y, pts) {
let c = false;
for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
}
return c;
}
let covBuf = new Int32Array(4096);
const xsBuf = [];
function covRoom(n) { if (n > covBuf.length) { const b = new Int32Array(Math.max(n, covBuf.length * 2)); b.set(covBuf); covBuf = b; } }
function spans(pts, w, h, y0, y1) {
const xs = xsBuf, n = pts.length;
let len = 0;
for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(h - 1, Math.ceil(y1)); y++) {
const cy = y + 0.5;
xs.length = 0;
for (let i = 0, j = n - 1; i < n; j = i++) {
const yi = pts[i][1], yj = pts[j][1];
if ((yi > cy) !== (yj > cy)) xs.push(pts[i][0] + ((pts[j][0] - pts[i][0]) * (cy - yi)) / (yj - yi));
}
xs.sort((a, b) => a - b);
for (let k = 0; k + 1 < xs.length; k += 2) {
const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(w - 1, Math.ceil(xs[k + 1] - 0.5) - 1);
covRoom(len + (xb - xa + 1) * 2 + 2);
for (let x = xa; x <= xb; x++) { covBuf[len++] = x; covBuf[len++] = y; }
}
}
return covBuf.subarray(0, len);
}
const S = { n: 0, mat: new Int16Array(0), lum: new Float32Array(0), tex: new Float32Array(0), idx: new Int8Array(0), sep: new Uint8Array(0) };
function grow(n) {
if (n <= S.n) return;
const m = Math.max(n, S.n * 2, 4096);
S.n = m; S.mat = new Int16Array(m); S.lum = new Float32Array(m); S.tex = new Float32Array(m); S.idx = new Int8Array(m); S.sep = new Uint8Array(m);
}
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lit = (nx, ny, nz) => clamp01(0.47 + 0.6 * (nx * L[0] + ny * L[1] + nz * L[2]));
function rasterize(model, w, h, pal, o = {}) {
if ((o.cell ?? 1) > 1) return coarse(model, w, h, pal, o);
const N = w * h, seed = o.seed ?? 1, texAmp = o.texture ?? 1, gr = Math.max(1, o.grain ?? GRAIN);
grow(N);
const mat = S.mat.subarray(0, N).fill(-1), lum = S.lum.subarray(0, N), tex = S.tex.subarray(0, N);
const part = new Int16Array(N).fill(-1);
const mats = [];
const matId = (/** @type {string} */ m) => { let k = mats.indexOf(m); if (k < 0) { k = mats.length; mats.push(m); } return k; };
const glow = [];
const parts = model.parts;
for (let pi = 0; pi < parts.length; pi++) {
const p = parts[pi], mi = matId(p.mat), tone = p.tone || 0, tx = p.tex ?? 1;
const put = (/** @type {number} */ k, /** @type {number} */ l) => { mat[k] = mi; part[k] = pi; lum[k] = clamp01(l + tone); tex[k] = tx; };
if (p.t === 'poly') {
const pts = /** @type {import('./geometry.js').Pt[]} */ (p.pts);
if (!pts || pts.length < 3) continue;
let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
for (const [x, y] of pts) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
let cov = spans(pts, w, h, y0, y1);
if (!cov.length) {
const cx = Math.floor((x0 + x1) / 2), cy = Math.floor((y0 + y1) / 2);
if (cx >= 0 && cy >= 0 && cx < w && cy < h) cov = Int32Array.of(cx, cy); else continue;
}
const n = cov.length / 2;
let mx = 0, my = 0;
for (let i = 0; i < cov.length; i += 2) { mx += cov[i] + 0.5; my += cov[i + 1] + 0.5; }
mx /= n; my /= n;
let sxx = 0, syy = 0, sxy = 0;
for (let i = 0; i < cov.length; i += 2) { const dx = cov[i] + 0.5 - mx, dy = cov[i + 1] + 0.5 - my; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; }
sxx = sxx / n + 0.08; syy = syy / n + 0.08; sxy /= n;
const th = 0.5 * Math.atan2(2 * sxy, sxx - syy), c = Math.cos(th), s = Math.sin(th);
const l1 = Math.max(0.1, sxx * c * c + 2 * sxy * c * s + syy * s * s), l2 = Math.max(0.1, sxx * s * s - 2 * sxy * c * s + syy * c * c);
const r1 = 2 * Math.sqrt(l1) + 0.3, r2 = 2 * Math.sqrt(l2) + 0.3;
const shade = p.shade || 'round';
const foldLit = Math.sign(-s * L[0] + c * L[1]) || 1;
for (let i = 0; i < cov.length; i += 2) {
const x = cov[i], y = cov[i + 1], k = y * w + x;
const dx = x + 0.5 - mx, dy = y + 0.5 - my, u = (dx * c + dy * s) / r1, v = (-dx * s + dy * c) / r2;
let l;
if (shade === 'flat') l = 0.55;
else if (shade === 'facet') l = p.lum ?? 0.55;
else if (shade === 'fold') l = (Math.sign(v) === foldLit ? 0.36 : 0.64) - u * 0.08 * (c * L[0] + s * L[1] < 0 ? -1 : 1) + (Math.abs(v) > 0.75 ? -0.05 : 0);
else {
const d2 = Math.min(0.98, u * u + v * v), nz = Math.sqrt(1 - d2);
const nx = u * c - v * s, ny = u * s + v * c;
l = lit(nx, ny, nz);
}
put(k, l);
if (p.glow) glow.push([x, y]);
}
} else if (p.t === 'stroke') {
const pts = /** @type {import('./geometry.js').Pt[]} */ (p.pts);
if (!pts || !pts.length) continue;
const ws = Array.isArray(p.w) ? p.w : pts.map(() => /** @type {number} */ (p.w || 1));
let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, wm = 0;
for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i]; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); wm = Math.max(wm, ws[i] ?? ws[ws.length - 1]); }
const bx0 = Math.max(0, Math.floor(x0 - wm / 2 - 1)), by0 = Math.max(0, Math.floor(y0 - wm / 2 - 1));
const bw = Math.min(w - 1, Math.ceil(x1 + wm / 2 + 1)) - bx0 + 1, bh = Math.min(h - 1, Math.ceil(y1 + wm / 2 + 1)) - by0 + 1;
if (bw <= 0 || bh <= 0) continue;
const best = new Float32Array(bw * bh).fill(Infinity), nxs = new Float32Array(bw * bh), nys = new Float32Array(bw * bh);
const segs = Math.max(1, pts.length - 1);
for (let i = 0; i < segs; i++) {
const a = pts[i], b = pts[Math.min(pts.length - 1, i + 1)];
const wa = ws[i] ?? ws[ws.length - 1], wb = ws[Math.min(ws.length - 1, i + 1)] ?? ws[ws.length - 1];
const r = Math.max(wa, wb) / 2 + 1;
const vx = b[0] - a[0], vy = b[1] - a[1], ll = vx * vx + vy * vy, ang = Math.atan2(vy, vx), sa = -Math.sin(ang), ca = Math.cos(ang);
const sx0 = Math.max(bx0, Math.floor(Math.min(a[0], b[0]) - r)), sx1 = Math.min(bx0 + bw - 1, Math.ceil(Math.max(a[0], b[0]) + r));
const sy0 = Math.max(by0, Math.floor(Math.min(a[1], b[1]) - r)), sy1 = Math.min(by0 + bh - 1, Math.ceil(Math.max(a[1], b[1]) + r));
for (let y = sy0; y <= sy1; y++) for (let x = sx0; x <= sx1; x++) {
const px = x + 0.5, py = y + 0.5;
const t = ll > 0 ? clamp01(((px - a[0]) * vx + (py - a[1]) * vy) / ll) : 0;
const qx = a[0] + vx * t - px, qy = a[1] + vy * t - py;
const hw = Math.max(0.5, (wa * (1 - t) + wb * t) / 2);
const d = Math.hypot(qx, qy) / hw, k = (y - by0) * bw + x - bx0;
if (d < best[k]) {
best[k] = d;
const side = (vx * -qy - vy * -qx) >= 0 ? 1 : -1, sN = Math.min(0.95, d) * side;
nxs[k] = sa * sN; nys[k] = ca * sN;
}
}
}
for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
const k = j * bw + i;
if (!(best[k] <= 1)) continue;
const nx = nxs[k], ny = nys[k], sN2 = nx * nx + ny * ny;
put((by0 + j) * w + bx0 + i, p.shade === 'flat' ? 0.55 : lit(nx, ny, Math.sqrt(Math.max(0, 1 - sN2))));
if (p.glow) glow.push([bx0 + i, by0 + j]);
}
} else if (p.t === 'line') {
const pts = /** @type {import('./geometry.js').Pt[]} */ (p.pts);
for (let i = 0; i < pts.length - 1 || (pts.length === 1 && i === 0); i++) {
const a = pts[i], b = pts[Math.min(pts.length - 1, i + 1)];
let x = Math.floor(a[0]), y = Math.floor(a[1]);
const xe = Math.floor(b[0]), ye = Math.floor(b[1]), dx = Math.abs(xe - x), dy = -Math.abs(ye - y), sx = x < xe ? 1 : -1, sy = y < ye ? 1 : -1;
let err = dx + dy;
for (let guard = 0; guard < 400; guard++) {
if (x >= 0 && y >= 0 && x < w && y < h) {
const k = y * w + x;
if (!p.clip || mat[k] >= 0) { mat[k] = mi; part[k] = pi; lum[k] = clamp01((p.lum ?? (mat[k] >= 0 ? lum[k] : 0.5)) + tone); tex[k] = 0; if (p.glow) glow.push([x, y]); }
}
if (x === xe && y === ye) break;
const e2 = 2 * err;
if (e2 >= dy) { err += dy; x += sx; }
if (e2 <= dx) { err += dx; y += sy; }
}
if (pts.length === 1) break;
}
} else if (p.t === 'dot') {
const x = Math.floor(/** @type {number} */ (p.x)), y = Math.floor(/** @type {number} */ (p.y));
if (x < 0 || y < 0 || x >= w || y >= h) continue;
const k = y * w + x;
if (p.clip && mat[k] < 0) continue;
mat[k] = mi; part[k] = pi; lum[k] = clamp01((p.lum ?? (lum[k] || 0.5)) + tone); tex[k] = 0;
if (p.glow) glow.push([x, y]);
}
}
const idx = S.idx.subarray(0, N).fill(-1);
const ramps = mats.map((m) => pal[m] || pal.default || [0xff808080]);
for (let y = 0; y < h; y++) {
for (let x = 0; x < w; x++) {
const k = y * w + x, mi = mat[k];
if (mi < 0) continue;
const g = tex[k] * texAmp, gx = Math.floor(x / gr), gy = Math.floor(y / gr);
const st = parts[part[k]].step;
idx[k] = st !== undefined ? Math.max(0, Math.min(ramps[mi].length - 1, Math.round(st * (ramps[mi].length - 1))))
: materialTone(ramps[mi].length, lum[k], g > 0 ? noise2(gx / (3.5 / gr), gy / (3.5 / gr), seed + mi * 977) : 0, g > 0 ? hash2(gx, gy, seed + mi * 31) : 0.5, g);
}
}
const flat = (/** @type {number} */ pi) => parts[pi].t === 'line' || parts[pi].t === 'dot';
const sep = S.sep.subarray(0, N).fill(0);
for (let y = 0; y < h; y++) {
for (let x = 0; x < w; x++) {
const k = y * w + x, a = part[k];
if (a < 0 || flat(a)) continue;
for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
const xx = x + dx, yy = y + dy;
if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
const b = part[yy * w + xx];
if (b > a && !flat(b) && !parts[b].noOutline && !parts[b].soft) { sep[k] = 1; break; }
}
}
}
const pix = new Pixels(w, h);
const outline = o.outline !== false;
for (let y = 0; y < h; y++) {
for (let x = 0; x < w; x++) {
const k = y * w + x, mi = mat[k];
if (mi < 0) continue;
const r = ramps[mi];
let i = idx[k];
if (sep[k]) i = toneOf(r.length, 0);
let c = r[i];
const pp = parts[part[k]];
if (!pp.noOutline && !flat(part[k])) {
const up = y === 0 || mat[k - w] < 0, left = x === 0 || mat[k - 1] < 0, down = y === h - 1 || mat[k + w] < 0, right = x === w - 1 || mat[k + 1] < 0;
if (up && !sep[k]) c = r[Math.min(r.length - 1, Math.max(i + 2, Math.round((r.length - 1) * 0.8)))];
else if (outline && (down || left || right)) c = mixPacked(r[0], INK, 0.55);
}
pix.px[k] = c;
}
}
const glints = model.glints.map(([x, y]) => [Math.floor(x), Math.floor(y)]).filter(([x, y]) => x >= 0 && y >= 0 && x < w && y < h && mat[y * w + x] >= 0);
return { pix, part, glints: glints.concat(glow.filter((_, i) => i % 3 === 0)) };
}
function coarse(model, w, h, pal, o) {
const c = Math.round(o.cell), cw = Math.ceil(w / c), ch = Math.ceil(h / c);
const m = model.clone().transform(1 / c, 0, 0, 1 / c, 0, 0, 1 / c);
const r = rasterize(m, cw, ch, pal, { ...o, cell: 1, grain: 1 });
const pix = new Pixels(w, h), part = new Int16Array(w * h);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
const s = Math.floor(y / c) * cw + Math.floor(x / c), k = y * w + x;
pix.px[k] = r.pix.px[s]; part[k] = r.part[s];
}
return { pix, part, glints: r.glints.map(([x, y]) => [x * c + (c >> 1), y * c + (c >> 1)]) };
}
return { GRAIN, rasterize };
})();
// src/visual/geometry.js
const __m9 = (() => {
class Model {
constructor() {
this.parts = [];
this.glints = [];
}
add(p) { this.parts.push(p); return this; }
poly(pts, mat, o = {}) { return this.add({ t: 'poly', pts, mat, shade: 'round', ...o }); }
stroke(pts, w, mat, o = {}) { return this.add({ t: 'stroke', pts, w, mat, shade: 'cyl', ...o }); }
line(pts, mat, o = {}) { return this.add({ t: 'line', pts, mat, clip: true, ...o }); }
dot(x, y, mat, o = {}) { return this.add({ t: 'dot', x, y, mat, clip: true, ...o }); }
ellipse(cx, cy, rx, ry, mat, o = {}, rot = 0) { return this.poly(ellipse(cx, cy, rx, ry, rot), mat, o); }
bounds() {
let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
const take = (x, y, r = 0) => { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); };
for (const p of this.parts) {
if (p.pts) {
p.pts.forEach((q, i) => take(q[0], q[1], p.t === 'stroke' ? (Array.isArray(p.w) ? p.w[i] ?? p.w[p.w.length - 1] : p.w || 1) / 2 : 0));
} else take(p.x, p.y);
}
return { x0, y0, x1, y1 };
}
transform(a, b, c, d, e, f, k = Math.sqrt(Math.abs(a * d - b * c))) {
const m = (/** @type {Pt} */ q) => /** @type {Pt} */ ([a * q[0] + c * q[1] + e, b * q[0] + d * q[1] + f]);
for (const p of this.parts) {
if (p.pts) p.pts = p.pts.map(m);
if (p.x !== undefined) { const [x, y] = m([p.x, p.y]); p.x = x; p.y = y; }
if (p.w !== undefined) p.w = Array.isArray(p.w) ? p.w.map((v) => v * k) : p.w * k;
}
this.glints = this.glints.map(m);
return this;
}
rotate(ang, cx = 0, cy = 0) {
const c = Math.cos(ang), s = Math.sin(ang);
return this.transform(c, s, -s, c, cx - c * cx + s * cy, cy - s * cx - c * cy, 1);
}
fit(w, h, o = {}) {
const mg = o.margin ?? 1, b = this.bounds();
const bw = Math.max(1e-6, b.x1 - b.x0), bh = Math.max(1e-6, b.y1 - b.y0);
const s = Math.min((w - mg * 2) / bw, (h - mg * 2) / bh, o.max ?? Infinity);
const ox = (w - bw * s) / 2 - b.x0 * s, oy = o.foot ? h - mg - b.y1 * s : (h - bh * s) / 2 - b.y0 * s;
this.transform(s, 0, 0, s, ox, oy, s);
return s;
}
clone() {
const m = new Model();
m.parts = this.parts.map((p) => ({ ...p, pts: p.pts ? p.pts.map((q) => /** @type {Pt} */ ([q[0], q[1]])) : undefined, w: Array.isArray(p.w) ? p.w.slice() : p.w }));
m.glints = this.glints.map((q) => /** @type {Pt} */ ([q[0], q[1]]));
return m;
}
merge(o) { this.parts.push(...o.parts); this.glints.push(...o.glints); return this; }
}
const SQUARE = 4;
function sq(a) {
const c = Math.cos(a), s = Math.sin(a), e = 2 / SQUARE;
return [Math.sign(c) * Math.pow(Math.abs(c), e), Math.sign(s) * Math.pow(Math.abs(s), e)];
}
function ellipse(cx, cy, rx, ry, rot = 0, n = 0) {
n = n || Math.max(12, Math.round((rx + ry) * 2.4));
const c = Math.cos(rot), s = Math.sin(rot), out = /** @type {Pt[]} */ ([]);
for (let i = 0; i < n; i++) {
const a = (i / n) * Math.PI * 2, [ux, uy] = sq(a), x = ux * rx, y = uy * ry;
out.push([cx + x * c - y * s, cy + x * s + y * c]);
}
return out;
}
function bezier(p0, p1, p2, p3, n = 12) {
const out = /** @type {Pt[]} */ ([]);
for (let i = 0; i <= n; i++) {
const t = i / n, u = 1 - t;
out.push([
u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
]);
}
return out;
}
function arc(a, b, bend, n = 10) {
const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
const c = /** @type {Pt} */ ([mx - dy * bend, my + dx * bend]);
const out = /** @type {Pt[]} */ ([]);
for (let i = 0; i <= n; i++) {
const t = i / n, u = 1 - t;
out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
}
return out;
}
function blade(base, ang, len, width, profile, o = {}) {
const n = o.n ?? Math.max(8, Math.round(len * 1.5)), teeth = o.teeth || 0, tooth = o.tooth ?? 0.25, asym = o.asym || 0, curl = o.curl || 0;
const left = /** @type {Pt[]} */ ([]), right = /** @type {Pt[]} */ ([]);
for (let i = 0; i <= n; i++) {
const t = i / n;
const a = ang + curl * t * t;
const cx = base[0] + Math.cos(ang) * len * t + Math.cos(a + Math.PI / 2) * curl * len * t * t * 0.15;
const cy = base[1] + Math.sin(ang) * len * t + Math.sin(a + Math.PI / 2) * curl * len * t * t * 0.15;
let hw = Math.max(0, profile(t)) * width;
if (teeth && t > 0.08 && t < 0.95) hw *= 1 - tooth + tooth * ((t * teeth) % 1);
const nx = Math.cos(a + Math.PI / 2), ny = Math.sin(a + Math.PI / 2);
left.push([cx + nx * hw * (1 + asym), cy + ny * hw * (1 + asym)]);
right.push([cx - nx * hw * (1 - asym), cy - ny * hw * (1 - asym)]);
}
return left.concat(right.reverse());
}
const PROFILES = {
ovate: (t) => Math.sin(Math.PI * Math.pow(t, 0.8)) * (1 - t * 0.15),
lance: (t) => Math.sin(Math.PI * Math.pow(t, 0.6)) * (1 - t * 0.35),
round: (t) => Math.sqrt(Math.max(0, 1 - Math.pow(t * 2 - 1, 2))),
spoon: (t) => Math.pow(Math.sin(Math.PI * Math.pow(t, 1.6)), 0.8),
heart: (t) => (t > 0.85 ? Math.max(0, (1 - t) / 0.15) * 0.75 : Math.sin(Math.PI * Math.pow(t, 0.55) * 0.92)),
linear: (t) => (t < 0.85 ? 1 - t * 0.35 : (1 - t) / 0.15 * 0.7),
needle: (t) => (1 - t) * 0.9 + 0.1 * Math.sin(Math.PI * t),
wedge: (t) => Math.min(1, t * 1.6) * (t > 0.9 ? (1 - t) * 8 : 1),
};
function roughen(pts, rnd, amt) {
return pts.map((q) => /** @type {Pt} */ ([q[0] + (rnd() - 0.5) * 2 * amt, q[1] + (rnd() - 0.5) * 2 * amt]));
}
function lumpy(cx, cy, rx, ry, rnd, lump = 0.15, k = 7, n = 0) {
n = n || Math.max(12, Math.round((rx + ry) * 2.5));
const amps = Array.from({ length: k }, () => 1 + (rnd() - 0.5) * 2 * lump);
rnd(); // (the old rotation's draw: keeps every later draw of the stream in place)
const out = /** @type {Pt[]} */ ([]);
for (let i = 0; i < n; i++) {
const a = (i / n) * Math.PI * 2, f = (i / n) * k, i0 = Math.floor(f) % k, i1 = (i0 + 1) % k, u = f - Math.floor(f);
const r = amps[i0] + (amps[i1] - amps[i0]) * (u * u * (3 - 2 * u)), [ux, uy] = sq(a);
out.push([cx + ux * rx * r, cy + uy * ry * r]);
}
return out;
}
function polygon(cx, cy, r, k, rot, rnd, jit = 0.15, sy = 1) {
const out = /** @type {Pt[]} */ ([]);
for (let i = 0; i < k; i++) {
const a = rot + (i / k) * Math.PI * 2 + (rnd() - 0.5) * jit;
const rr = r * (1 + (rnd() - 0.5) * jit);
out.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * sy]);
}
return out;
}
function along(pts, t) {
const L = [0];
for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
const want = L[L.length - 1] * Math.max(0, Math.min(1, t));
for (let i = 1; i < pts.length; i++) {
if (L[i] >= want) {
const u = (want - L[i - 1]) / Math.max(1e-9, L[i] - L[i - 1]);
const x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, y = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u;
return { x, y, ang: Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]) };
}
}
const n = pts.length - 1;
return { x: pts[n][0], y: pts[n][1], ang: n > 0 ? Math.atan2(pts[n][1] - pts[n - 1][1], pts[n][0] - pts[n - 1][0]) : -Math.PI / 2 };
}
function upTo(pts, t) {
if (t >= 1) return pts.slice();
const end = along(pts, t), out = /** @type {Pt[]} */ ([pts[0]]);
let L = 0;
const total = pts.reduce((a, q, i) => (i ? a + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0), 0);
for (let i = 1; i < pts.length; i++) {
L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
if (L >= total * t) break;
out.push(pts[i]);
}
out.push([end.x, end.y]);
return out;
}
return { Model, SQUARE, sq, ellipse, bezier, arc, blade, PROFILES, roughen, lumpy, polygon, along, upTo };
})();
// src/visual/env/paint.js
const __m2 = (() => {
const { Pixels } = __m3;
const { rasterize } = __m4;
const { Model } = __m9;
const { ramp, hex, mixPacked, pack, unpack } = __m6;
const SCENE_W = 288;
const SCENE_H = 216;
const CELL = 1;
class Canvas {
constructor(seed, w = SCENE_W, h = SCENE_H) {
this.W = w; this.H = h;
const N = w * h;
this.pix = new Pixels(w, h);
this.open = new Uint8Array(N);
this.depth = new Uint16Array(N);
this.solid = new Uint8Array(N);
this.liquid = new Uint8Array(N);
this.grass = new Uint8Array(N);
this.stratum = new Uint8Array(N);
this.cave = new Uint8Array(N);
this.rock = new Uint8Array(N);
this.trees = new Uint8Array(N);
this.props = new Uint16Array(N);
this.nprops = 0;
this.things = new Uint8Array(N);
this.ground = null;
this.seed = seed >>> 0;
this.meta = /** @type {Record<string, any>} */ ({});
this.pending = [];
this.sw = null;
}
set(x, y, c) {
this.pix.set(x, y, c);
const s = this.sw;
x |= 0; y |= 0;
if (s && x >= 0 && y >= 0 && x < this.W && y < this.H) { const k = y * this.W + x; s.bare[k] = c; s.under[k] = 0; s.layer[k] = ++s.seq; }
}
paint(k, c) {
this.pix.px[k] = c;
const s = this.sw;
if (s) { s.bare[k] = c; s.under[k] = 0; s.layer[k] = ++s.seq; }
}
swayStart() {
if (!this.sw) this.sw = { bare: this.pix.px.slice(), under: new Uint8Array(this.W * this.H), layer: new Uint32Array(this.W * this.H), mass: [], seq: 0, k: [], c: [], s: [], g: [], amp: [], hang: [], gx: [], gn: [], y0: [], y1: [], far: [] };
return this.sw;
}
swayGroup(amp, hang = 0, far = false) {
const s = this.swayStart();
s.far.push(far ? 1 : 0);
s.amp.push(amp); s.hang.push(hang); s.gx.push(0); s.gn.push(0); s.y0.push(this.H); s.y1.push(0);
return s.amp.length - 1;
}
swaySet(x, y, c, g, seq, mass = 0) {
x |= 0; y |= 0;
if (x < 0 || y < 0 || x >= this.W || y >= this.H) return;
const s = this.swayStart(), k = y * this.W + x;
this.pix.px[k] = c;
s.k.push(k); s.c.push(c); s.s.push(seq ?? ++s.seq); s.g.push(g); s.mass.push(mass);
s.gx[g] += x; s.gn[g]++;
if (y < s.y0[g]) s.y0[g] = y;
if (y > s.y1[g]) s.y1[g] = y;
}
block(x0, y0, x1, y1, v = 0) {
for (let y = Math.max(0, Math.floor(y0)); y < Math.min(this.H, Math.ceil(y1)); y++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(this.W, Math.ceil(x1)); x++) this.open[y * this.W + x] = v;
}
blockEllipse(cx, cy, rx, ry) {
for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
if (x < 0 || y < 0 || x >= this.W || y >= this.H) continue;
if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.open[y * this.W + x] = 0;
}
}
stamp(model, pal, x, y, o = {}) {
const r = this.raster(model, pal, o);
if (!r) return null;
const X = Math.round(x) + r.left, Y = Math.round(y) + r.top;
if (o.test && !o.test(r.raster.pix, X, Y)) return null;
return this.put(r, x, y, o);
}
raster(model, pal, o = {}) {
const b = model.bounds(), cell = o.cell ?? CELL, mod = (v) => ((v % cell) + cell) % cell;
let left = Math.floor(b.x0) - 1, top = Math.floor(b.y0) - 1;
left -= mod(left); top -= mod(top);
let w = Math.ceil(b.x1) + 2 - left, h = Math.ceil(b.y1) + 2 - top;
w += mod(-w); h += mod(-h);
if (w <= 0 || h <= 0 || w > 2000 || h > 2000) return null;
model.transform(1, 0, 0, 1, -left, -top, 1);
const ro = { seed: o.seed ?? this.seed, outline: o.outline, texture: o.texture, cell, grain: cell };
const r = rasterize(model, w, h, pal, ro);
tint(r.pix, o);
return { raster: r, left, top, w, h, model, pal, ro, tint: { haze: o.haze, dark: o.dark } };
}
put(r, x, y, o = {}) {
const p = r.raster.pix, w = r.w, h = r.h, X = Math.round(x) + r.left, Y = Math.round(y) + r.top;
const parts = r.model ? r.model.parts : [], sways = o.sway !== 0 && parts.some((q) => q.sa !== undefined);
if (sways || this.sw) this.putSway(r, X, Y, sways ? o.sway ?? 1 : 0, !!o.haze);
else this.pix.draw(p, X, Y);
if (o.roots) this.blockEllipse(Math.round(x), Math.round(y) - 1, o.roots[0], o.roots[1]);
if (o.foot) this.blockEllipse(Math.round(x), Math.round(y), o.foot[0], o.foot[1]);
const fy = Math.round(y), id = o.claim ?? 0;
for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
if (!(p.px[j * w + i] >>> 24)) continue;
const xx = X + i, yy = Y + j;
if (xx < 0 || yy < 0 || xx >= this.W || yy >= this.H) continue;
const k = yy * this.W + xx;
if (id) { this.props[k] = id; this.things[k] = 1; }
if (!o.foot) continue;
if (fy > this.depth[k]) this.depth[k] = fy;
this.open[k] = 0;
}
return { x: X, y: Y, w, h, raster: r.raster };
}
putSway(r, X, Y, mult, far = false) {
const p = r.raster.pix, part = r.raster.part, w = r.w, h = r.h, W = this.W, px = this.pix.px;
const s = this.swayStart(), seq = ++s.seq, parts = r.model ? r.model.parts : [];
let under = null;
if (mult) {
const bm = new Model();
bm.parts = parts.filter((q) => q.sa === undefined);
under = rasterize(bm, w, h, r.pal, r.ro).pix;
tint(under, r.tint);
}
const leafy = new Uint8Array(w * h);
if (mult) for (let k = 0; k < w * h; k++) { const q = part && part[k] >= 0 ? parts[part[k]] : null; if (p.px[k] >>> 24 && q && q.sa !== undefined) leafy[k] = 1; }
const inside = (/** @type {number} */ i, /** @type {number} */ j) => {
for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) {
const ii = i + a, jj = j + b;
if (ii < 0 || jj < 0 || ii >= w || jj >= h || !leafy[jj * w + ii]) return false;
}
return true;
};
const groups = new Map();
for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
let c = p.px[j * w + i];
const a = c >>> 24, xx = X + i, yy = Y + j;
if (!a || xx < 0 || yy < 0 || xx >= W || yy >= this.H) continue;
const k = yy * W + xx;
if (a < 255) c = mixPacked(px[k] | 0xff000000, c | 0xff000000, a / 255);
const q = part ? parts[part[j * w + i]] : null;
if (mult && q && q.sa !== undefined) {
const key = q.sg ?? 0;
let g = groups.get(key);
if (g === undefined) { g = this.swayGroup(q.sa * mult, (q.sh || 0) * mult, far); groups.set(key, g); }
const u = /** @type {any} */ (under).px[j * w + i];
if (u >>> 24) { s.bare[k] = u; s.under[k] = 2; s.layer[k] = seq; }
else if (inside(i, j)) { s.bare[k] = mixPacked(c, 0xff000000, 0.5); s.under[k] = 1; s.layer[k] = seq; }
else s.under[k] = 0;
this.swaySet(xx, yy, c, g, seq, q.leafMass ? 1 : 0);
} else { px[k] = c; s.bare[k] = c; s.under[k] = 0; s.layer[k] = seq; }
}
}
swayData() {
const s = this.sw;
if (!s || !s.k.length) return null;
const n = s.k.length, f = new Float32Array(n), home = new Uint8Array(this.W * this.H);
for (let i = 0; i < n; i++) home[s.k[i]] = 1;
for (let k = 0; k < home.length; k++) if (!home[k]) s.bare[k] = this.pix.px[k];
for (let i = 0; i < n; i++) { const g = s.g[i], y = Math.floor(s.k[i] / this.W); f[i] = s.hang[g] ? (y - s.y0[g]) / Math.max(1, s.y1[g] - s.y0[g]) : 0; }
return {
bare: s.bare, layer: s.layer, k: Int32Array.from(s.k), c: Uint32Array.from(s.c), s: Uint32Array.from(s.s), g: Int32Array.from(s.g), f,
amp: Float32Array.from(s.amp), hang: Float32Array.from(s.hang), far: Uint8Array.from(s.far), gx: Float32Array.from(s.gx, (v, g) => v / Math.max(1, s.gn[g])), gy: Float32Array.from(s.y0),
};
}
each(f, op, y0 = 0, y1 = this.H) {
const W = this.W, px = this.pix.px, s = this.sw, a = Math.max(0, y0), b = Math.min(this.H, y1);
for (let y = a; y < b; y++) for (let x = 0; x < W; x++) {
const t = f(x, y);
if (t <= 0.004) continue;
const k = y * W + x;
px[k] = op(px[k], t);
if (s) s.bare[k] = op(s.bare[k], t);
}
if (s) for (let i = 0; i < s.k.length; i++) {
const y = Math.floor(s.k[i] / W);
if (y < a || y >= b) continue;
const t = f(s.k[i] - y * W, y);
if (t > 0.004) s.c[i] = op(s.c[i], t);
}
}
place(model, pal, x, o = {}) {
const r = this.raster(model, pal, o);
if (!r) return null;
const W = this.W, H = this.H, p = r.raster.pix, sink = o.sink ?? 1, range = o.range ?? 40, step = o.step ?? 3;
const [xa, xb] = o.x || [2, W - 3], id = o.group ?? ++this.nprops;
const base = [];
for (let i = 0; i < r.w; i++) for (let j = r.h - 1; j >= 0; j--) if (p.px[j * r.w + i] >>> 24) { base.push([i, j]); break; }
const bottom = Math.max(...base.map(([, j]) => j)), low = base.filter(([, j]) => j >= bottom - 3);
const surfaceAt = (/** @type {number} */ cx) => {
if (cx < 0 || cx >= W) return -1;
if (o.y === undefined) return this.ground ? Math.round(this.ground[cx]) : -1;
for (let d = 0; d <= 6; d++) for (const yy of [o.y + d, o.y - d]) {
const k = yy * W + cx;
if (yy > 0 && yy < H && this.solid[k] && !this.solid[k - W]) return yy;
}
return -1;
};
const surface = (/** @type {number} */ cx) => {
let top = H;
for (const [i] of low) { const y = surfaceAt(cx + r.left + i); if (y >= 0) top = Math.min(top, y); }
return top < H ? top : -1;
};
const fits = (/** @type {number} */ cx, /** @type {number} */ fy) => {
const X = cx + r.left, Y = fy + r.top;
for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) {
if (!(p.px[j * r.w + i] >>> 24)) continue;
const xx = X + i, yy = Y + j;
if (xx < 0 || xx >= W || yy < 1) return false;
if (yy >= H) continue;
const k = yy * W + xx;
if (this.rock[k] || this.liquid[k] || this.trees[k] || (this.props[k] && this.props[k] !== id)) return false;
if (this.solid[k] && yy < fy - sink) return false;
}
for (const [i, j] of low) {
const xx = X + i, yy = Math.max(Y + j, fy - sink);
let under = false;
for (let d = 0; d <= 4 && !under; d++) { const k = (yy + d) * W + xx; under = yy + d < H && !!this.solid[k] && !this.liquid[k]; }
if (!under) return false;
}
return true;
};
for (let d = 0; d <= range; d += step) for (const s of d ? [1, -1] : [1]) {
const cx = Math.round(x) + s * d;
if (cx < xa || cx > xb) continue;
const fy0 = surface(cx);
if (fy0 < 0) continue;
const fy = fy0 + sink;
if (!o.free && !fits(cx, fy)) continue;
return { ...this.put(r, cx, fy, { ...o, claim: id }), fx: cx, fy };
}
return null;
}
clear(x0, y0, x1, y1) {
for (let y = Math.max(0, y0); y <= Math.min(this.H - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(this.W - 1, x1); x++) {
const k = y * this.W + x;
if (this.solid[k] || this.rock[k] || this.liquid[k] || this.trees[k] || this.props[k]) return false;
}
return x0 >= 0 && y0 >= 0 && x1 < this.W && y1 < this.H;
}
setThing(x, y, c) {
this.set(x, y, c);
x = Math.round(x); y = Math.round(y);
if (x >= 0 && y >= 0 && x < this.W && y < this.H) this.things[y * this.W + x] = 1;
}
claim(x0, y0, x1, y1) {
const id = ++this.nprops;
for (let y = Math.max(0, y0); y <= Math.min(this.H - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(this.W - 1, x1); x++) {
const k = y * this.W + x;
if (!this.solid[k]) this.props[k] = id;
}
}
glow(x, y, r, rgb, k) {
this.pending.push([x, y, r, rgb, k]);
(this.meta.lights ||= []).push([Math.round(x), Math.round(y), r, rgb]);
}
wash(c, f, y0 = 0, y1 = this.H) {
this.each(f, (q, t) => mixPacked(q, c, Math.min(1, t)), y0, y1);
}
light(rgb, f, y0 = 0, y1 = this.H) {
this.each(f, (c, t) => {
const r = Math.min(255, (c & 255) + rgb[0] * 255 * t), g = Math.min(255, ((c >>> 8) & 255) + rgb[1] * 255 * t), b = Math.min(255, ((c >>> 16) & 255) + rgb[2] * 255 * t);
return ((255 << 24) | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
}, y0, y1);
}
}
function tint(p, o) {
if (o.haze || o.dark) for (let k = 0; k < p.px.length; k++) {
const c = p.px[k];
if (!(c >>> 24)) continue;
let q = c;
if (o.haze) q = mixPacked(q, o.haze[0], o.haze[1]);
if (o.dark) q = mixPacked(q, 0xff000000, o.dark);
p.px[k] = q;
}
}
function sky(cv, y0, y1, stops, _bands) {
const cols = stops.map(hex);
const at = (t) => {
const f = Math.min(cols.length - 1.0001, Math.max(0, t) * (cols.length - 1)), i = Math.floor(f), u = f - i;
return cols[i].map((v, k) => v + (cols[i + 1][k] - v) * u);
};
const B = [0, 0.5, 0.125, 0.625, 0.75, 0.25, 0.875, 0.375];
for (let y = y0; y < y1; y++) {
const c = at(Math.pow((y - y0) / Math.max(1, y1 - y0 - 1), 0.9));
for (let x = 0; x < cv.W; x++) {
const d = (B[(x & 3) + ((y & 1) << 2)] - 0.5) / 255;
cv.set(x, y, pack([c[0] + d, c[1] + d, c[2] + d]));
}
}
}
return { SCENE_W, SCENE_H, CELL, Canvas, sky, ramp, hex, mixPacked, pack, unpack };
})();
// src/core/rng.js
const __m10 = (() => {
function hashString(str) {
let h = 2166136261 >>> 0;
for (let i = 0; i < str.length; i++) {
h ^= str.charCodeAt(i);
h = Math.imul(h, 16777619);
}
h ^= h >>> 16;
h = Math.imul(h, 0x85ebca6b);
h ^= h >>> 13;
h = Math.imul(h, 0xc2b2ae35);
h ^= h >>> 16;
return h >>> 0;
}
class Rng {
constructor(seed) {
const s = typeof seed === 'string' ? hashString(seed) : seed >>> 0;
this.a = s ^ 0x9e3779b9;
this.b = Math.imul(s, 0x85ebca6b) ^ 0x243f6a88;
this.c = Math.imul(s ^ 0x13198a2e, 0xc2b2ae35);
this.d = 1;
for (let i = 0; i < 16; i++) this.next();
}
next() {
let a = this.a, b = this.b, c = this.c, d = this.d;
const t = (((a + b) | 0) + d) | 0;
d = (d + 1) | 0;
a = b ^ (b >>> 9);
b = (c + (c << 3)) | 0;
c = (c << 21) | (c >>> 11);
c = (c + t) | 0;
this.a = a; this.b = b; this.c = c; this.d = d;
return (t >>> 0) / 4294967296;
}
range(lo, hi) { return lo + (hi - lo) * this.next(); }
int(lo, hi) { return lo + Math.floor(this.next() * (hi - lo + 1)); }
pick(arr) { return arr[Math.floor(this.next() * arr.length)]; }
chance(p) { return this.next() < p; }
gauss() {
let u = 0, v = 0;
while (u === 0) u = this.next();
v = this.next();
return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
shuffle(arr) {
const out = arr.slice();
for (let i = out.length - 1; i > 0; i--) {
const j = Math.floor(this.next() * (i + 1));
const t = out[i]; out[i] = out[j]; out[j] = t;
}
return out;
}
weighted(items, weights) {
let total = 0;
for (const w of weights) total += w;
let r = this.next() * total;
for (let i = 0; i < items.length; i++) {
r -= weights[i];
if (r <= 0) return items[i];
}
return items[items.length - 1];
}
fork(label) {
return new Rng((hashString(label) ^ Math.floor(this.next() * 4294967296)) >>> 0);
}
}
return { hashString, Rng };
})();
// src/rendering/soft-light.js
const __m12 = (() => {
const discs = new Map();
const falloff = (d) => {
if (d >= 1) return 0;
const q = 1 - d * d;
return q * q * q;
};
function rgbOf(c) {
if (c[0] === '#') {
const n = parseInt(c.length === 4 ? c.slice(1).split('').map((x) => x + x).join('') : c.slice(1, 7), 16);
return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const m = c.match(/[\d.]+/g);
return m ? [Number(m[0]), Number(m[1]), Number(m[2])] : [255, 255, 255];
}
function softDisc(c, r) {
r = Math.max(1, Math.round(r));
const key = c + '|' + r;
let cv = discs.get(key);
if (cv) return cv;
cv = document.createElement('canvas');
cv.width = cv.height = r * 2;
const g = /** @type {CanvasRenderingContext2D} */ (cv.getContext('2d'));
const [R, G, B] = rgbOf(c), img = g.createImageData(r * 2, r * 2);
for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) {
const al = 0.62 * falloff(Math.hypot(x + 0.5 - r, y + 0.5 - r) / r);
if (!al) continue;
const o = (y * r * 2 + x) * 4;
img.data[o] = R; img.data[o + 1] = G; img.data[o + 2] = B; img.data[o + 3] = Math.round(al * 255);
}
g.putImageData(img, 0, 0);
if (discs.size > 256) discs.clear();
discs.set(key, cv);
return cv;
}
function softLight(ctx, x, y, r, c, a, squash = 1) {
if (a <= 0.002 || r < 1) return;
const cv = softDisc(c, r), R = cv.width / 2;
const prevOp = ctx.globalCompositeOperation, prevA = ctx.globalAlpha, prevS = ctx.imageSmoothingEnabled;
ctx.globalCompositeOperation = 'lighter';
ctx.globalAlpha = Math.min(1, a);
ctx.imageSmoothingEnabled = true;
ctx.drawImage(cv, Math.round(x - R), Math.round(y - R * squash), R * 2, Math.round(R * 2 * squash));
ctx.imageSmoothingEnabled = prevS;
ctx.globalAlpha = prevA;
ctx.globalCompositeOperation = prevOp;
}
function hash(i, s) {
let h = Math.imul(i | 0, 374761393) ^ Math.imul(s | 0, 668265263);
h = Math.imul(h ^ (h >>> 13), 1274126177);
return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, s) {
const i = Math.floor(x), f = x - i, u = f * f * f * (f * (f * 6 - 15) + 10);
return hash(i, s) * (1 - u) + hash(i + 1, s) * u;
}
function flicker(t, seed = 0, depth = 0.1, speed = 2.2) {
const n = noise(t * speed, seed * 7 + 1) * 0.7 + noise(t * speed * 2.3, seed * 13 + 5) * 0.3;
return 1 + (n * 2 - 1) * depth;
}
function ease(cur, target, dt, tau = 0.25) {
if (!Number.isFinite(cur)) return target;
const k = 1 - Math.exp(-Math.max(0, Math.min(0.25, dt)) / tau);
return cur + (target - cur) * k;
}
return { falloff, softDisc, softLight, flicker, ease };
})();
// src/visual/env/stone.js
const __m14 = (() => {
const { hash2, noise2 } = __m5;
const { mixPacked } = __m6;
function cobble(x, y, o) {
if (o.round) return pebble(x, y, o);
const s = o.s, gx = Math.floor(x / s), gy = Math.floor(y / s), fl = o.flat ?? 1.3;
let d1 = 1e9, d2 = 1e9, bx = 0, by = 0, id = 0;
for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
const cx = gx + i, cy = gy + j;
const px = (cx + 0.15 + hash2(cx, cy, o.seed) * 0.7) * s, py = (cy + 0.15 + hash2(cx, cy, o.seed + 1) * 0.7) * s;
const dx = x + 0.5 - px, dy = (y + 0.5 - py) * fl, d = dx * dx + dy * dy;
if (d < d1) { d2 = d1; d1 = d; bx = dx; by = dy / fl; id = cx * 7919 + cy * 104729; }
else if (d < d2) d2 = d;
}
const edge = Math.sqrt(d2) - Math.sqrt(d1);
if (edge < 0.9) return o.mortar;
let c = o.stones[Math.floor(hash2(id, 3, o.seed) * o.stones.length)];
const r = s * 0.5, lit = -((bx / r) * 0.55 + (by / r) * 0.85);
if (edge < 1.7 && by > -r * 0.2) c = mixPacked(c, 0xff000000, 0.32);
else if (lit > 0.6) c = mixPacked(c, 0xffffffff, 0.24);
else if (lit > 0.22) c = mixPacked(c, 0xffffffff, 0.11);
else if (lit < -0.5) c = mixPacked(c, 0xff000000, 0.24);
else if (lit < -0.15) c = mixPacked(c, 0xff000000, 0.1);
const g = hash2(x, y, o.seed + 9);
if (g > 0.993) c = mixPacked(c, 0xffffffff, 0.12); else if (g < 0.007) c = mixPacked(c, 0xff000000, 0.22);
return c;
}
const TONES = new Map();
function tones(c) {
let t = TONES.get(c);
if (!t) {
t = [mixPacked(c, 0xffffffff, 0.42), mixPacked(c, 0xffffffff, 0.2), mixPacked(c, 0xffffffff, 0.04), mixPacked(c, 0xff000000, 0.24), mixPacked(c, 0xff000000, 0.48)];
TONES.set(c, t);
}
return t;
}
function pebble(x, y, o) {
const s = o.s, fl = o.flat ?? 1.3;
const big = o.s >= 6 ? stoneAt(x, y, s * 2.1, fl, o.seed + 77, 0.62, 0.12) : null;
const st = big || stoneAt(x, y, s, fl, o.seed, 0.5, 1);
if (!st) return o.mortar;
const { bx, by, r, id, e } = st;
const T = tones(o.stones[Math.floor(hash2(id, 3, o.seed) * o.stones.length)]);
const u = bx / r, v = by / r, lit = -(u * 0.55 + v * 0.85);
if (o.moss && v < -0.22 && e > 0.3 && hash2(id, 11, o.seed) < 0.12) {
const m = Math.abs(u - (hash2(id, 12, o.seed) - 0.5) * 0.8);
if (m < 0.6 - (e - 0.3) * 0.25) return v < -0.55 || m < 0.2 ? o.moss[1] : o.moss[0];
}
let t;
if (v > 0.38 && e > 0.74) t = 4;
else if (lit > 0.42 && e < 0.8) t = 0;
else if (lit > 0.02) t = 1;
else if (lit > -0.4) t = 2;
else t = lit > -0.72 ? 3 : 4;
if (t >= 1 && t <= 3) {
const n = noise2(x * 0.33, y * 0.4, o.seed + 31);
if (n > 0.74) t--; else if (n < 0.2) t++;
}
if (hash2(id, 13, o.seed) < 0.1 && e < 0.85) {
const ca = hash2(id, 14, o.seed) * Math.PI, d = Math.abs(u * Math.sin(ca) - v * Math.cos(ca) + (hash2(id, 15, o.seed) - 0.5) * 0.4);
if (d < 0.07 + 0.04 * Math.abs(Math.sin(u * 9))) return T[4];
}
return T[t];
}
function stoneAt(x, y, s, fl, seed, rk, p) {
const gx = Math.floor(x / s), gy = Math.floor((y * fl) / s);
let d1 = 1e9, d2 = 1e9, bx = 0, by = 0, id = 0, r = 0, has = false;
for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
const cx = gx + i, cy = gy + j;
if (p < 1 && hash2(cx, cy, seed + 9) > p) continue;
const ox = (cy & 1) * 0.5;
const px = (cx + ox + 0.25 + hash2(cx, cy, seed) * 0.5) * s, py = (cy + 0.25 + hash2(cx, cy, seed + 1) * 0.5) * s / fl;
const dx = x + 0.5 - px, dy = (y + 0.5 - py) * fl, d = dx * dx + dy * dy;
if (d < d1) { d2 = d1; d1 = d; bx = dx; by = dy; id = cx * 7919 + cy * 104729 + seed; r = s * rk * (0.82 + hash2(cx, cy, seed + 2) * 0.36); has = true; }
else if (d < d2) d2 = d;
}
if (!has) return null;
if (p >= 1 && Math.sqrt(d2) - Math.sqrt(d1) < 1.25) return null;
const e = Math.sqrt(d1) / r;
return e > 0.98 ? null : { bx, by, r, id, e };
}
return { cobble, pebble };
})();
// src/visual/env/side.js
const __m13 = (() => {
const { fbm1, fbm2, hash2, noise2 } = __m5;
const { mixPacked, pack, hex } = __m6;
const { CELL } = __m2;
const { cobble } = __m14;
const snap = (v) => v - (((v % CELL) + CELL) % CELL);
const col = (h) => pack(hex(h));
const COBBLE_FINE = 0.8;
function far(c, x, y, seed) {
const g = hash2(Math.floor(x / CELL), Math.floor(y / CELL), seed + 7);
if (g > 0.993) return mixPacked(c, 0xffffffff, 0.1);
if (g < 0.006) return mixPacked(c, 0xff000000, 0.14);
return fbm2(snap(x) * 0.05, snap(y) * 0.07, seed, 2) > 0.55 ? mixPacked(c, 0xffffffff, 0.06) : c;
}
function heights(W, seed, o) {
const top = new Float32Array(W), step = o.step ?? 2, f = o.freq ?? 0.012;
for (let x = 0; x < W; x++) top[x] = Math.round((o.base + (fbm1(x * f, seed, 3) - 0.5) * 2 * o.amp) / step) * step;
return top;
}
function dip(top, cx, hw, depth, flat = 0.4) {
for (let x = Math.max(0, Math.floor(cx - hw)); x <= Math.min(top.length - 1, Math.ceil(cx + hw)); x++) {
const u = Math.abs(x - cx) / hw, t = u < flat ? 1 : Math.cos(((u - flat) / (1 - flat)) * Math.PI / 2);
top[x] = Math.round(Math.max(top[x], top[x] + depth * t * t));
}
}
function raise(top, x0, x1, y, slope = 4) {
const W = top.length, base = Float32Array.from(top);
const ground = (/** @type {number} */ x) => base[Math.max(0, Math.min(W - 1, x))];
for (const [edge, dir] of /** @type {[number, number][]} */ ([[Math.floor(x0), -1], [Math.ceil(x1), 1]])) {
const reach = Math.max(slope * 3, Math.round(Math.max(0, ground(edge + dir * slope * 3) - y) * 1.5));
for (let i = 1; i <= reach; i++) {
const x = edge + dir * i;
if (x < 0 || x >= W) break;
const u = i / (reach + 1), t = 1 - u * u * (3 - 2 * u);
top[x] = Math.min(top[x], Math.round(base[x] + (y - base[x]) * t));
}
}
for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(W - 1, Math.ceil(x1)); x++) top[x] = Math.min(top[x], Math.round(y));
}
function soften(top, slope = 1.6) {
const W = top.length;
for (let pass = 0; pass < 2; pass++) {
for (let x = 1; x < W; x++) top[x] = Math.min(top[x], top[x - 1] + slope);
for (let x = W - 2; x >= 0; x--) top[x] = Math.min(top[x], top[x + 1] + slope);
}
const src = Float32Array.from(top);
for (let x = 0; x < W; x++) {
let s = 0, n = 0;
for (let d = -3; d <= 3; d++) { const xx = x + d; if (xx < 0 || xx >= W) continue; const w = 4 - Math.abs(d); s += src[xx] * w; n += w; }
top[x] = Math.round(s / n);
}
}
function fillSolid(cv, top, o = {}) {
soften(top, o.slope ?? 1.6);
for (let x = 0; x < cv.W; x++) top[x] = snap(Math.round(top[snap(x)]));
cv.ground = top;
for (let x = 0; x < cv.W; x++) for (let y = Math.max(0, Math.round(top[x])); y < cv.H; y++) cv.solid[y * cv.W + x] = 1;
}
function blob(cv, cx, cy, rx, ry, seed, v = 1, rough = 0.35) {
for (let Y = snap(Math.floor(cy - ry * 1.4)); Y <= Math.ceil(cy + ry * 1.4); Y += CELL) for (let X = snap(Math.floor(cx - rx * 1.4)); X <= Math.ceil(cx + rx * 1.4); X += CELL) {
const x = X + CELL / 2, y = Y + CELL / 2;
const e = (Math.abs(x - cx) / rx) ** 3 + (Math.abs(y - cy) / ry) ** 3 + (fbm2(x * 0.08, y * 0.12, seed, 2) - 0.5) * rough * 2;
if (e > 1) continue;
if (v && y < cy - ry * 0.55) continue;
for (let yy = Y; yy < Y + CELL; yy++) for (let xx = X; xx < X + CELL; xx++) {
if (xx < 0 || yy < 0 || xx >= cv.W || yy >= cv.H) continue;
const k = yy * cv.W + xx;
if (v) cv.solid[k] = 1; else if (cv.solid[k]) { cv.solid[k] = 0; cv.cave[k] = 1; }
}
}
}
function paintTerrain(cv, o) {
const W = cv.W, H = cv.H, S = cv.solid;
const A = col(o.a), B = col(o.b), G = col(o.grain), D = col(o.dark), deep = col(o.deep), cave = col(o.cave), crust = o.crust.map(col);
const ch = o.crustH ?? 3, blot = o.blot ?? 0.06;
const tex = o.cobble ? { stones: o.cobble.stones.map(col), mortar: col(o.cobble.mortar), s: Math.max(3, (o.cobble.s ?? 6) * COBBLE_FINE), seed: o.seed, flat: o.cobble.flat, round: true, moss: o.cobble.moss ? o.cobble.moss.map(col) : undefined } : null;
const layers = (o.layers || []).map((l, i) => ({ ...l, c: l.cols.map(col), paint: STRATA[l.kind] || STRATA.soil, seed: o.seed + 101 * (i + 1) }));
const floors = layers.length ? new Float32Array(W * layers.length) : null;
if (floors) for (let x = 0; x < W; x++) {
let acc = 0;
layers.forEach((l, i) => { acc += l.h[0] + (l.h[1] - l.h[0]) * fbm1(x * 0.035, l.seed, 2); floors[x * layers.length + i] = Math.round(acc); });
}
const strat = cv.stratum || (cv.stratum = new Uint8Array(W * H));
for (let x = 0; x < W; x++) {
let d = 0;
for (let y = 0; y < H; y++) {
const k = y * W + x;
if (!S[k]) {
d = 0;
if (cv.cave[k]) {
const m = fbm2(snap(x) * blot, snap(y) * blot * 1.3, o.seed + 5, 2) > 0.5;
cv.set(x, y, mixPacked(m ? B : A, cave, 0.78));
}
continue;
}
const airAbove = y === 0 || !S[k - W];
if (airAbove) d = 0; else d++;
let c;
const qx = snap(x), qy = snap(y);
let li = -1, into = 0, thick = 1, under = -1;
if (d >= ch && floors) {
const g = cv.ground ? Math.round(cv.ground[x]) : -1, e = g >= 0 && y >= g ? y - g - ch : d - ch;
under = e - floors[x * layers.length + layers.length - 1];
for (let i = 0, top = 0; i < layers.length; top = floors[x * layers.length + i], i++) if (e >= 0 && e < floors[x * layers.length + i]) { li = i; into = e - top; thick = floors[x * layers.length + i] - top; break; }
}
const drip = hash2(x >> 1, 5, o.seed) < 0.32 ? 1 + Math.floor(hash2(x >> 1, 6, o.seed) * 2) : 0;
if (d < ch) c = crust[Math.min(crust.length - 1, d)];
else if (d < ch + drip && floors) c = crust[Math.min(crust.length - 1, d - 1)];
else if (li >= 0) {
const l = layers[li];
c = l.paint(x, y, into, l.c, l.seed, thick);
if (into === 0 && li > 0) c = mixPacked(c, D, 0.4);
strat[k] = li + 1;
if (o.blend && tex && li === layers.length - 1 && under >= -Math.min(o.blend, thick - 2)) {
let whole = true;
for (let yy = y; yy <= y - under && whole; yy++) whole = cobble(x, yy, tex) !== tex.mortar;
if (whole) { c = mixPacked(cobble(x, y, tex), c, 0.18); strat[k] = 0; }
}
} else if (tex) {
c = cobble(x, y, tex);
if (o.blend && layers.length && under >= 0 && under < o.blend && c === tex.mortar && hash2(x >> 1, y >> 1, o.seed + 77) > under / o.blend) {
const l = layers[layers.length - 1];
c = mixPacked(l.paint(x, y, 2, l.c, l.seed, 4), D, 0.06 + (under / o.blend) * 0.28);
}
const dd = cv.ground ? Math.min(d, Math.max(0, y - cv.ground[x]) + 10) : d;
const t = Math.min(4, Math.floor((dd - ch) / 10));
if (t > 0) c = mixPacked(c, deep, t * 0.045);
} else {
const m = o.strata ? (Math.floor((qy + fbm1(qx * 0.02, o.seed, 2) * 14) / 8) % 2 ? 0.6 : 0.4) + (fbm2(qx * blot, qy * blot, o.seed, 2) - 0.5) * 0.3
: fbm2(qx * blot, qy * blot * 1.3, o.seed, 2) + (noise2(qx * 0.3, qy * 0.3, o.seed + 9) - 0.5) * 0.08;
c = m > 0.52 ? B : A;
const g = hash2(Math.floor(x / CELL), Math.floor(y / CELL), o.seed + 3);
if (g > 0.955) c = G; else if (g < 0.03) c = D;
const dd = cv.ground ? Math.min(d, Math.max(0, y - cv.ground[x])) : d;
const t = Math.min(4, Math.floor((dd - ch) / 14));
if (t > 0) c = mixPacked(c, deep, t * 0.16);
}
const air = (/** @type {number} */ dx, /** @type {number} */ dy) => { const xx = x + dx, yy = y + dy; return xx >= 0 && xx < W && yy < H && !S[yy * W + xx]; };
let below = false, side = false;
for (let j = 1; j <= CELL; j++) { below ||= air(0, j); side ||= air(-j, 0) || air(j, 0); }
if (below || (side && d >= ch)) c = mixPacked(c, D, 0.55);
cv.set(x, y, c);
}
}
if (o.rocks) inclusions(cv, o.rocks, ch, o.seed);
if (o.seams) seams(cv, o.seams, ch, o.seed);
if (o.grass) paintGrass(cv, o.grass, o.seed);
}
const STRATA = {
dirt(x, y, into, c, seed, thick) {
const band = 2 + Math.round(fbm1(x * 0.09, seed + 11, 2) * 3);
if (thick - into <= 1 + (hash2(x >> 1, 7, seed) < 0.4 ? 1 : 0)) return mixPacked(c[0], 0xff000000, 0.3);
const cx = Math.floor(x / 10), cy = Math.floor((y + (cx & 1) * 3) / 7);
if (hash2(cx, cy, seed + 3) < 0.42) {
const pw = 4 + (hash2(cx, cy, seed + 5) < 0.5 ? 1 : 0), ph = 3;
const px = cx * 10 + 1 + Math.floor(hash2(cx, cy, seed + 4) * (9 - pw)), py = cy * 7 - (cx & 1) * 3 + 1 + Math.floor(hash2(cx, cy, seed + 8) * 3);
const u = x - px, v = y - py;
if (u >= 0 && u < pw && v >= 0 && v < ph && !((u === 0 || u === pw - 1) && (v === 0 || v === ph - 1))) return v === 0 ? c[4] : v === ph - 1 ? c[5] : (u < 2 ? c[4] : mixPacked(c[4], c[5], 0.45));
}
if (into < band) return into === band - 1 && hash2(x, y, seed + 9) < 0.5 ? c[2] : c[3];
if (hash2(Math.floor((x + (y & 3) * 2) / 6), y, seed + 7) < 0.07) return c[2];
return fbm2(x * 0.07, y * 0.18, seed, 2) > 0.55 ? c[1] : c[0];
},
band(x, y, into, c, seed, thick) {
if (into === 0) return c[2];
if (into >= thick - 1) return c[3];
return hash2(Math.floor((x + into * 3) / 6), y, seed) < 0.28 ? c[1] : c[0];
},
sand(x, y, into, c, seed) {
if (into === 0) return c[0];
const g = hash2(x, y, seed + 1);
if (g < 0.035) return c[3];
if (g > 0.985) return c[0];
const v = y + fbm1(x * 0.05, seed, 2) * 5;
return Math.floor(v / 4) % 3 === 2 && hash2(x >> 3, Math.floor(v / 4), seed + 2) < 0.7 ? c[2] : c[1];
},
soil(x, y, into, c, seed) {
const cx = Math.floor(x / 5), cy = Math.floor((y + (cx & 1) * 2) / 4);
if (hash2(cx, cy, seed + 3) < 0.16) {
const px = cx * 5 + 1 + Math.floor(hash2(cx, cy, seed + 4) * 2), py = cy * 4 - (cx & 1) * 2 + 1;
if (x >= px && x <= px + 1 && y >= py && y <= py + 1) return y === py ? c[2] : c[3];
}
return fbm2(x * 0.09, y * 0.14, seed, 2) > 0.52 ? c[1] : c[0];
},
clay(x, y, into, c, seed) {
const v = y + fbm1(x * 0.03, seed, 2) * 5;
return c[Math.floor(v / 2) % c.length];
},
banded(x, y, into, c, seed) {
const n = c.length - 1, v = y + fbm1(x * 0.025, seed, 2) * 7 + fbm1(x * 0.11, seed + 3, 2) * 1.5, h = 4, b = Math.floor(v / h), f = v - b * h;
const t = c[((b % n) + n) % n];
if (f >= h - 1 && hash2(x >> 2, b, seed + 4) < 0.8) return c[n];
return f < 1 ? mixPacked(t, 0xffffffff, 0.14) : t;
},
gravel(x, y, into, c, seed) {
return cobble(x, y, { stones: [c[1], c[1], c[0], c[2]], mortar: c[3], s: 3.6, seed, flat: 1.15, round: true });
},
peat(x, y, into, c, seed) {
const s = hash2(Math.floor(x / 5), y, seed + 7);
if (s < 0.14) return c[2];
return fbm2(x * 0.08, y * 0.2, seed, 2) > 0.5 ? c[1] : c[0];
},
ash(x, y, into, c, seed) {
if (hash2(x, y, seed + 5) < 0.07) return c[2];
return Math.floor((y + fbm1(x * 0.05, seed, 2) * 3) / 3) % 2 ? c[1] : c[0];
},
};
function depthAt(cv, x, y) {
let d = 0;
while (y - d - 1 >= 0 && cv.solid[(y - d - 1) * cv.W + x]) d++;
return d;
}
function inclusions(cv, r, ch, seed) {
const [lit, mid, dark] = r.cols.map(col);
for (let i = 0; i < r.n; i++) {
const cx = Math.floor(hash2(i, 1, seed + 40) * cv.W), cy = Math.floor(hash2(i, 2, seed + 40) * cv.H);
if (!cv.solid[cy * cv.W + cx] || depthAt(cv, cx, cy) < ch + 3) continue;
const rx = 2 + hash2(i, 3, seed + 40) * (r.r ?? 5), ry = rx * (0.5 + hash2(i, 4, seed + 40) * 0.3);
for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
if (x < 0 || y < 0 || x >= cv.W || y >= cv.H || !cv.solid[y * cv.W + x]) continue;
const qx = snap(x) + CELL / 2, qy = snap(y) + CELL / 2;
const e = (Math.abs(qx - cx) / rx) ** 3 + (Math.abs(qy - cy) / ry) ** 3 + (hash2(Math.floor(x / CELL), Math.floor(y / CELL), seed + i) - 0.5) * 0.5;
if (e > 1) continue;
cv.set(x, y, qy < cy - ry * 0.45 ? lit : e > 0.6 && qy > cy ? dark : mid);
}
}
}
function seams(cv, sm, ch, seed) {
const cols = sm.cols.map(col);
for (let i = 0; i < sm.n; i++) {
const y0 = Math.floor(hash2(i, 5, seed + 50) * cv.H), x0 = Math.floor(hash2(i, 6, seed + 50) * cv.W), len = 20 + Math.floor(hash2(i, 7, seed + 50) * 60);
const c = cols[i % cols.length];
for (let x = x0; x < Math.min(cv.W, x0 + len); x++) {
const y = snap(Math.round(y0 + (fbm1(snap(x) * 0.05, seed + i, 2) - 0.5) * 8));
for (const yy of [y, y + 1, ...(hash2(Math.floor(x / CELL), i, seed) > 0.6 ? [y + 2, y + 3] : [])]) if (yy > 0 && yy < cv.H && cv.solid[yy * cv.W + x] && depthAt(cv, x, yy) >= ch + 2) cv.set(x, yy, c);
}
}
}
function hanging(cv, o) {
const fill = col(o.fill), rim = o.rim ? col(o.rim) : fill, line = new Float32Array(cv.W);
for (let x = 0; x < cv.W; x++) {
const qx = snap(x);
line[x] = snap(Math.round(o.base + (fbm1(qx * o.freq, o.seed, 4) - 0.5) * 2 * o.amp + (o.rough ? (hash2(qx >> 1, 1, o.seed) - 0.5) * o.rough : 0))) + CELL - 1;
for (let y = 0; y <= Math.min(cv.H - 1, line[x]); y++) cv.set(x, y, y > line[x] - CELL ? rim : far(fill, x, y, o.seed));
}
return line;
}
function paintGrass(cv, g, seed) {
const cols = g.cols.map(col), fl = (g.flowers || []).map(col), tall = g.tall ?? 3, rate = g.rate ?? 0.6;
for (let x = 0; x < cv.W; x++) for (let y = 1; y < cv.H; y++) {
const k = y * cv.W + x;
if (!cv.solid[k] || cv.solid[k - cv.W] || cv.liquid[k - cv.W]) continue;
const bx = Math.floor(x / CELL), r = hash2(bx, y, seed + 21);
if (r > rate) continue;
const h = 1 + Math.floor(hash2(bx, y, seed + 22) * tall);
if (cv.grass) cv.grass[k] = 1;
for (let j = 1; j <= h; j++) if (y - j >= 0 && !cv.solid[k - j * cv.W]) cv.set(x, y - j, cols[(j + (r > rate * 0.5 ? 1 : 0)) % cols.length]);
if (fl.length && hash2(bx, y, seed + 23) < 0.025) for (const yy of [y - h - 1, y - h - 2]) cv.set(x, yy, fl[Math.floor(hash2(bx, y, seed + 24) * fl.length)]);
}
}
function pool(cv, x0, x1, level, o) {
const surf = col(o.surface), body = o.body.map(col), see = o.see ?? 0.15, bed = (o.bed || []).map(col);
for (let x = Math.max(0, x0); x <= Math.min(cv.W - 1, x1); x++) {
for (let y = level; y < cv.H; y++) {
const k = y * cv.W + x;
if (cv.solid[k]) break;
cv.liquid[k] = 1;
const d = y - level, f = Math.min(body.length - 1, d / 5), i = Math.floor(f), c = d === 0 ? surf : i >= body.length - 1 ? body[i] : mixPacked(body[i], body[i + 1], f - i);
cv.paint(k, mixPacked(c, cv.pix.px[k], d === 0 ? 0 : see));
}
}
if (bed.length) for (let y = level; y < cv.H; y++) for (let x = Math.max(0, x0 - 3); x <= Math.min(cv.W - 1, x1 + 3); x++) {
const k = y * cv.W + x;
if (!cv.solid[k]) continue;
let near = 9;
for (let j = -3; j <= 0; j++) for (let i = -3; i <= 3; i++) {
const xx = x + i, yy = y + j;
if (xx >= 0 && yy >= 0 && xx < cv.W && cv.liquid[yy * cv.W + xx]) near = Math.min(near, Math.max(Math.abs(i), -j));
}
if (near < 3) cv.paint(k, bed[Math.min(bed.length - 1, near + (hash2(x, y, 77) > 0.8 ? 1 : 0))]);
}
return { x0, x1, level };
}
function markOpen(cv, minY = 30) {
const W = cv.W, S = cv.solid, L = cv.liquid;
for (let y = Math.max(1, minY); y < cv.H; y++) for (let x = 2; x < W - 2; x++) {
const k = y * W + x;
if (!S[k] || S[k - W] || L[k - W] || L[k]) continue;
cv.open[k] = 1; cv.open[k - W] = 1;
}
}
function ledges(cv, top, rng, n, o = {}) {
const keep = o.keep || [], r0 = o.rise || [32, 46];
const shapes = [];
const boxes = [];
const n0 = Math.max(3, Math.round(n * 0.6)), n1 = o.high || 0;
const dry = [];
let a = 0;
for (const [k0, k1] of [...keep].sort((p, q) => p[0] - q[0])) { if (k0 > a) dry.push([a, k0]); a = Math.max(a, k1); }
if (a < cv.W) dry.push([a, cv.W]);
const span = dry.reduce((t, [p, q]) => t + q - p, 0);
const along = (/** @type {number} */ u, /** @type {number} */ dx, /** @type {number} */ r) => {
let d = u * span;
for (const [p, q] of dry) {
if (d <= q - p) return Math.round(q - p > 2 * r ? Math.max(p + r, Math.min(q - r, p + d + dx)) : (p + q) / 2);
d -= q - p;
}
return cv.W / 2;
};
for (const [tier, count, rise] of /** @type {[number, number, number[]][]} */ ([[0, n0, r0], [1, n1, [r0[0] + 42, r0[1] + 42]]])) {
let x0 = cv.W, x1 = 0, y0 = cv.H;
for (let i = 0; i < count; i++) {
const rx = rng.int(22, 30), x = along(tier ? (i + 1) / (count + 1) : (i + 0.5) / count, rng.int(-14, 14), rx + (keep.length ? 4 : -rx));
if (!tier && keep.some(([a, b]) => x + rx > a && x - rx < b)) continue;
const ground = Math.min(top[Math.max(0, x - rx)], top[Math.min(cv.W - 1, x)], top[Math.min(cv.W - 1, x + rx)]);
const y = snap(Math.max(60, Math.round(ground) - rng.int(rise[0], rise[1])));
if (ground - y < 24) continue;
const ry = rng.int(7, 10), seed = rng.int(0, 1e9);
const box = /** @type {[number, number, number, number]} */ ([x - rx, y - ry * 0.55, x + rx, y + ry]);
if (boxes.some((b) => box[0] < b[2] + 12 && box[2] > b[0] - 12 && box[1] < b[3] + 26 && box[3] + 26 > b[1])) continue;
shapes.push(slab(x, y, rx, ry, seed));
const side = rng.next() < 0.5 ? -1 : 1, bx = x + side * Math.round(rx * rng.next() * 0.25);
const lean = side * rng.int(0, 4), fx = Math.max(2, Math.min(cv.W - 3, bx + lean));
if (keep.some(([a, b]) => fx + rx * 0.5 > a && fx - rx * 0.5 < b)) { shapes.pop(); continue; }
let land = Math.round(y + ry);
while (land < cv.H - 1 && !cv.solid[land * cv.W + fx]) land++;
const w0 = Math.round(rx * (tier ? 0.42 : 0.4)) + rng.int(0, 3), w1 = w0 + rng.int(4, 10);
shapes.push(buttress(bx, y + ry * 0.6, fx, land + 3, w0, w1, seed));
boxes.push(box);
x0 = Math.min(x0, x - rx - 12, fx - w1 - 12); x1 = Math.max(x1, x + rx + 12, fx + w1 + 12); y0 = Math.min(y0, y - ry * 2);
}
const ground = (/** @type {number} */ x, /** @type {number} */ y) => top[Math.max(0, Math.min(cv.W - 1, Math.round(x)))] - y;
for (let Y = snap(Math.max(0, Math.floor(y0))); Y < cv.H; Y += CELL) for (let X = snap(Math.max(0, x0)); X < Math.min(cv.W, x1); X += CELL) {
const x = X + CELL / 2, y = Y + CELL / 2;
let d = ground(x, y);
for (const f of shapes) d = smin(d, f(x, y), 8);
if (d >= 0) continue;
for (let yy = Y; yy < Math.min(cv.H, Y + CELL); yy++) for (let xx = X; xx < Math.min(cv.W, X + CELL); xx++) {
const k = yy * cv.W + xx;
if (!cv.cave[k]) cv.solid[k] = 1;
}
}
}
}
function smin(a, b, k) {
const h = Math.max(k - Math.abs(a - b), 0) / k;
return Math.min(a, b) - h * h * k * 0.25;
}
function slab(cx, cy, rx, ry, seed) {
const cut = cy - ry * 0.55;
return (/** @type {number} */ x, /** @type {number} */ y) => {
if (Math.abs(x - cx) > rx + 16 || Math.abs(y - cy) > ry + 16) return 1e3;
const e = Math.pow(Math.abs(x - cx) / rx, 4) + Math.pow(Math.abs(y - cy) / ry, 3);
const d = (Math.pow(e, 0.28) - 1) * ry + (fbm2(x * 0.08, y * 0.12, seed, 2) - 0.5) * 4;
return Math.max(d, cut - y);
};
}
function buttress(x0, y0, x1, y1, w0, w1, seed) {
const vx = x1 - x0, vy = y1 - y0, ll = vx * vx + vy * vy || 1;
const lx = Math.min(x0, x1) - w1 - 16, hx = Math.max(x0, x1) + w1 + 16, ly = Math.min(y0, y1) - w1 - 16, hy = Math.max(y0, y1) + w1 + 16;
return (/** @type {number} */ x, /** @type {number} */ y) => {
if (x < lx || x > hx || y < ly || y > hy) return 1e3;
const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / ll));
const r = (w0 + (w1 - w0) * t * t) / 2 + (hash2(Math.floor(y / 4), 0, seed) - 0.5) * 1.6;
return Math.hypot(x - x0 - vx * t, y - y0 - vy * t) - r;
};
}
function surfaceAt(cv, x) {
x = Math.max(0, Math.min(cv.W - 1, Math.round(x)));
if (cv.ground) return Math.round(cv.ground[x]);
for (let y = 0; y < cv.H; y++) if (cv.solid[y * cv.W + x]) return y;
return cv.H - 1;
}
function silhouette(cv, o) {
const fill = col(o.fill), rim = o.rim ? col(o.rim) : fill, line = new Float32Array(cv.W);
for (let x = 0; x < cv.W; x++) {
const qx = snap(x);
let v = fbm1(qx * o.freq, o.seed, 4);
if (o.peaks) v = Math.pow(v, 1 / (1 + o.peaks));
line[x] = snap(Math.round(o.base - (v - 0.5) * 2 * o.amp - (fbm1(qx * 0.11, o.seed + 5, 2) - 0.5) * Math.max(2, o.amp * 0.35) - (o.rough ? (hash2(qx >> 1, 0, o.seed) - 0.5) * o.rough : 0)));
}
const shade = mixPacked(fill, 0xff000000, 0.12);
for (let x = 0; x < cv.W; x++) {
const rise = line[Math.max(0, x - 2)] - line[Math.min(cv.W - 1, x + 2)], deep = 1 + (rise < 0 ? 2 : rise === 0 ? 1 : 0) + (hash2(x >> 1, 9, o.seed) < 0.3 ? -1 : 0);
const band = 3 + Math.round(fbm1(x * 0.08, o.seed + 6, 2) * 5);
for (let y = Math.max(0, line[x]); y < (o.bottom ?? cv.H); y++) {
const d = y - line[x];
cv.set(x, y, d < Math.max(1, deep) ? rim : d < deep + band && rise > 0 ? shade : far(fill, x, y, o.seed));
}
}
return line;
}
function mountains(cv, o) {
const W = cv.W, peaks = [];
for (let i = 0; i < o.n; i++) {
const px = ((i + 0.15 + hash2(i, 1, o.seed) * 0.7) / o.n) * (W + 80) - 40, h = o.amp * (0.45 + hash2(i, 2, o.seed) * 0.55);
peaks.push([px, h, h * (1.2 + hash2(i, 3, o.seed) * 1.1), h * (1.2 + hash2(i, 4, o.seed) * 1.1)]);
}
const line = new Float32Array(W), own = new Int16Array(W);
for (let x = 0; x < W; x++) {
let best = -1e9, bi = 0;
for (let i = 0; i < peaks.length; i++) {
const [px, h, wl, wr] = peaks[i], u = Math.min(1, Math.abs(x - px) / (x < px ? wl : wr));
const v = h * (1 - u) * (1 - u * 0.3);
if (v > best) { best = v; bi = i; }
}
const h = peaks[bi][1];
best += (fbm1(x * 0.045, o.seed + 11, 3) - 0.5) * h * 0.34 + (fbm1(x * 0.19, o.seed + 12, 2) - 0.5) * h * 0.1 + (hash2(x >> 1, 7, o.seed) - 0.5) * 1.4;
line[x] = Math.round(o.base - Math.max(0, best));
own[x] = bi;
}
rockFace(cv, line, own, peaks.map(([px, h]) => [px, o.base - h, h]), o);
return line;
}
function rockFace(cv, line, own, tops, o) {
const W = cv.W, fill = col(o.fill), L = o.lit ? col(o.lit) : mixPacked(fill, 0xffffffff, 0.18), D = o.dark ? col(o.dark) : mixPacked(fill, 0xff000000, 0.18);
const LL = mixPacked(L, 0xffffffff, 0.16), DD = mixPacked(D, 0xff000000, 0.2);
const snow = o.snow ? col(o.snow) : 0, snowS = o.snow ? mixPacked(snow, D, 0.32) : 0, snowL = o.snow ? mixPacked(snow, L, 0.18) : 0;
const snowAt = o.snowAt ?? (o.base !== undefined && o.amp !== undefined ? o.base - o.amp * 0.6 : -1e9);
for (let x = 0; x < W; x++) {
const i = own[x], [px, py, h] = tops[i];
for (let y = Math.max(0, line[x]); y < (o.bottom ?? cv.H); y++) {
const d = y - line[x], below = Math.max(1, y - py);
const rx = px + (fbm1(y * 0.05, o.seed + i * 13, 3) - 0.5) * Math.min(1, below / 24) * h * 0.7;
const lit = x < rx;
const ang = (x - px) / (below + 6), g = fbm2(ang * 9, y * 0.035, o.seed + i * 7, 2);
let c = lit ? L : D;
if (g > 0.6) c = lit ? fill : DD; else if (g < 0.32) c = lit ? LL : fill;
const deep = (o.deep ?? 0.95) * h + (fbm1(x * 0.04, o.seed + 9, 2) - 0.5) * h * 0.5;
if (d > deep) c = g > 0.66 ? D : fill;
if (d === 0) c = lit ? LL : c;
if (snow) {
const edge = snowAt + (g - 0.45) * 22 + (hash2(x >> 1, y >> 2, o.seed + 3) - 0.5) * 3;
if (y < edge) c = lit ? (g < 0.35 ? snowL : snow) : snowS;
}
cv.set(x, y, c);
}
}
}
function treeShape(cv, x, y, h, kind, c, seed) {
const fill = col(c), tw = Math.max(1, Math.round(h / 14));
const put = (px, py) => {
const X = snap(px), Y = snap(py);
for (let j = Y; j < Y + CELL; j++) for (let i = X; i < X + CELL; i++) if (i >= 0 && j >= 0 && i < cv.W && j < cv.H) cv.paint(j * cv.W + i, far(fill, i, j, seed));
};
for (let j = 0; j < h * (kind === 'pine' ? 0.9 : 0.6); j++) for (let i = -tw; i < tw; i++) put(Math.round(x + i), Math.round(y - j));
if (kind === 'pine') {
for (let j = 0; j < h * 0.85; j++) {
const t = j / (h * 0.85), w = Math.round((1 - t) * h * 0.28 * (0.8 + 0.4 * ((j >> 2) % 2)));
for (let i = -w; i <= w; i++) put(Math.round(x + i), Math.round(y - h * 0.15 - j));
}
} else if (kind === 'dead') {
for (let b = 0; b < 4; b++) {
const s = b % 2 ? 1 : -1, y0 = y - h * (0.35 + b * 0.12);
for (let i = 0; i < h * 0.2; i++) put(Math.round(x + s * i), Math.round(y0 - i * 0.7));
}
} else {
const r = h * 0.3, cy = y - h * 0.65, lit = mixPacked(fill, 0xffffffff, 0.14), shade = mixPacked(fill, 0xff000000, 0.22);
const n = 4 + Math.floor(hash2(x, 3, seed) * 3), clumps = [];
for (let i = 0; i < n; i++) {
const a = (i / n) * Math.PI * 2 + hash2(i, 1, seed) * 0.8, d = r * (0.35 + hash2(i, 2, seed) * 0.35);
clumps.push([x + Math.cos(a) * d * 1.2, cy + Math.sin(a) * d * 0.8, r * (0.45 + hash2(i, 4, seed) * 0.25)]);
}
clumps.sort((p, q) => p[1] - q[1]);
clumps.push([x, cy - r * 0.1, r * 0.62]);
for (const [ccx, ccy, cr] of clumps) for (let j = Math.floor(-cr); j <= cr; j++) for (let i = Math.floor(-cr); i <= cr; i++) {
const e = (i * i + j * j) / (cr * cr) + (hash2(Math.round(ccx + i), Math.round(ccy + j), seed) - 0.5) * 0.25;
if (e > 1) continue;
const px = Math.round(ccx + i), py = Math.round(ccy + j);
if (px < 0 || py < 0 || px >= cv.W || py >= cv.H) continue;
const l = -(i / cr) * 0.5 - (j / cr) * 0.85;
cv.paint(py * cv.W + px, l > 0.55 && e > 0.25 ? lit : l < -0.5 ? shade : far(fill, px, py, seed));
}
}
}
function glow(cv, x, y, r, rgb, k) {
cv.glow(x, y, r, rgb, k);
}
function drips(cv, seed, n) {
const out = [];
for (let y = 20; y < cv.H - 10; y++) for (let x = 4; x < cv.W - 4; x++) {
const k = y * cv.W + x;
if (!cv.solid[k] || cv.solid[k + cv.W] || cv.liquid[k + cv.W] || hash2(x, y, seed) > 0.05) continue;
let fall = 1;
while (y + fall < cv.H && !cv.solid[k + fall * cv.W] && !cv.liquid[k + fall * cv.W]) fall++;
if (fall > 6) out.push([x, y + 1, fall - 1]);
}
return out.filter((_, i) => i % Math.max(1, Math.floor(out.length / n)) === 0).slice(0, n);
}
return { col, COBBLE_FINE, far, heights, dip, raise, soften, fillSolid, blob, paintTerrain, STRATA, hanging, paintGrass, pool, markOpen, ledges, surfaceAt, silhouette, mountains, rockFace, treeShape, glow, drips };
})();
// src/visual/env/cave.js
const __m11 = (() => {
const { falloff } = __m12;
const { fbm1, fbm2, hash2 } = __m5;
const { mixPacked } = __m6;
const { col, far } = __m13;
const { cobble } = __m14;
function farPillars(cv, o) {
const fill = col(o.fill), rim = o.rim ? col(o.rim) : fill, W = cv.W;
for (let i = 0; i < o.n; i++) {
const cx = ((i + 0.2 + hash2(i, 1, o.seed) * 0.6) / o.n) * W, w = o.w[0] + hash2(i, 2, o.seed) * (o.w[1] - o.w[0]);
const kind = hash2(i, 3, o.seed), top = kind < 0.25 ? o.floor - 30 - hash2(i, 4, o.seed) * 50 : -2, bottom = kind > 0.85 ? 30 + hash2(i, 5, o.seed) * 50 : o.floor + 20;
for (let y = Math.max(0, Math.floor(top)); y < Math.min(cv.H, bottom); y++) {
const u = (y - top) / Math.max(1, bottom - top);
let hw = w / 2 * (0.75 + 1.1 * (u - 0.5) ** 2 * 2) + (fbm1(y * 0.08, o.seed + i, 2) - 0.5) * w * 0.4;
if (kind < 0.25) hw *= Math.min(1, u * 2.4);
if (kind > 0.85) hw *= Math.min(1, (1 - u) * 2.4);
const sx = cx + (fbm1(y * 0.015, o.seed + i * 3, 2) - 0.5) * w * 0.8;
for (let x = Math.max(0, Math.floor(sx - hw)); x <= Math.min(W - 1, Math.ceil(sx + hw)); x++) cv.set(x, y, x < sx - hw + 2 ? rim : far(fill, x, y, o.seed + i));
}
if (o.caps && kind >= 0.25 && kind <= 0.85) {
const cy = o.floor - 40 - hash2(i, 6, o.seed) * 60, cw = w * (1.6 + hash2(i, 7, o.seed));
for (let y = Math.floor(cy - 4); y < cy + 5; y++) for (let x = Math.floor(cx - cw); x <= cx + cw; x++) {
if (x < 0 || x >= W || y < 0) continue;
const e = ((x - cx) / cw) ** 4 + ((y - cy) / (y < cy ? 4 : 5)) ** 2;
if (e <= 1) cv.set(x, y, y < cy - 3 ? rim : far(fill, x, y, o.seed + i));
}
}
}
}
function fog(cv, c, y0, y1, k, seed) {
const fc = col(c);
cv.wash(fc, (x, y) => {
const t = (y - y0) / Math.max(1, y1 - y0);
return t < 0 || t > 1 ? 0 : Math.sin(t * Math.PI) * k * (0.7 + fbm2(x * 0.02, y * 0.06, seed, 2) * 0.6);
}, Math.max(0, Math.floor(y0)), Math.ceil(y1));
}
function caveFrame(cv, o) {
const W = cv.W, H = cv.H, seed = o.seed;
const tex = { stones: o.stones.map(col), mortar: col(o.mortar), s: o.s ?? 8, seed, round: true };
const roof = new Float32Array(W);
for (let x = 0; x < W; x++) {
let y = o.roof[0] + fbm1(x * 0.03, seed, 3) * (o.roof[1] - o.roof[0]) + (hash2(x >> 1, 0, seed) - 0.5) * 2;
if (o.open) {
const [a, b] = o.open, u = (x - a) / (b - a);
if (u > 0 && u < 1) y = y * Math.pow(1 - Math.sin(u * Math.PI), 1.6) - Math.sin(u * Math.PI) * 6;
}
roof[x] = Math.round(y);
}
const [wl, wr] = o.walls || [0, 0];
const wallL = (y) => wl ? wl * (0.6 + 0.8 * (1 - y / H) ** 2) + (fbm1(y * 0.05, seed + 3, 3) - 0.5) * 10 : -1;
const wallR = (y) => wr ? W - 1 - (wr * (0.6 + 0.8 * (1 - y / H) ** 2) + (fbm1(y * 0.05, seed + 4, 3) - 0.5) * 10) : W;
const inRock = (x, y) => y <= roof[Math.max(0, Math.min(W - 1, x))] || x < wallL(y) || x > wallR(y);
const dark = o.dark ?? 0.45, lip = (o.lip || []).map(col);
for (let y = 0; y < H; y++) {
const l = wallL(y), r = wallR(y);
for (let x = 0; x < W; x++) {
if (!(y <= roof[x] || x < l || x > r)) continue;
cv.rock[y * W + x] = 1;
const under = !inRock(x, y + 1) || !inRock(x, y + 2), inner = (x < l && !inRock(x + 2, y)) || (x > r && !inRock(x - 2, y));
let c = mixPacked(cobble(x, y, tex), 0xff000000, dark);
if (under && lip.length && y <= roof[x]) c = lip[!inRock(x, y + 1) ? 0 : 1];
else if (under || inner) c = mixPacked(c, 0xff000000, 0.35);
cv.set(x, y, c);
}
}
const tips = [];
if (o.stal) {
const st = o.stal, tip = st.tip ? col(st.tip) : 0;
for (let i = 0; i < st.n; i++) {
const x0 = Math.round(((i + hash2(i, 1, seed + 7)) / st.n) * W), y0 = roof[Math.max(0, Math.min(W - 1, x0))];
if (y0 < 0) continue;
const L = st.len[0] + hash2(i, 2, seed + 7) * (st.len[1] - st.len[0]), w = (st.w || [3, 7])[0] + hash2(i, 3, seed + 7) * ((st.w || [3, 7])[1] - (st.w || [3, 7])[0]);
const bend = (hash2(i, 4, seed + 7) - 0.5) * 4;
for (let j = -2; j < L; j++) {
const u = Math.max(0, j) / L, hw = w * Math.pow(1 - u, 1.2) + (j < 2 ? 1.5 : 0), cx = x0 + bend * u * u;
for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
if (x < 0 || x >= W || y0 + j < 0 || y0 + j >= H || Math.abs(x - cx) > hw) continue;
const y = y0 + j;
let c = mixPacked(cobble(x, y, { ...tex, s: 3 }), 0xff000000, dark);
if (x < cx - hw + 1.5) c = mixPacked(c, 0xffffffff, 0.12); else if (x > cx + hw - 1.5) c = mixPacked(c, 0xff000000, 0.35);
if (tip && u > 0.8) c = mixPacked(c, tip, (u - 0.8) * 4);
cv.set(x, y, c);
cv.rock[y * W + x] = 1;
}
}
tips.push([Math.round(x0 + bend), Math.round(y0 + L)]);
}
}
cv.meta.tips = tips;
return { roof, wallL, wallR };
}
function vines(cv, line, o) {
const W = cv.W, cols = o.cols.map(col), leaf = col(o.leaf || o.cols[0]), fl = o.flower ? col(o.flower) : 0, rate = o.rate ?? 0.3;
for (let x = 1; x < W - 1; x++) {
const y0 = line[x];
if (y0 < 0) continue;
const cluster = fbm1(x * 0.06, o.seed, 2);
if (hash2(x, 1, o.seed) > rate * cluster * 2) continue;
const L = Math.round(o.len[0] + (o.len[1] - o.len[0]) * hash2(x, 2, o.seed) * cluster * 1.6);
let vx = x;
const g = cv.swayGroup(0, 1 + L * 0.05);
for (let j = 1; j <= L; j++) {
const y = y0 + j;
if (y >= cv.H || cv.solid[y * W + vx] || cv.liquid[y * W + vx]) break;
if (hash2(x, j >> 3, o.seed + 5) > 0.85 && j % 8 === 0) vx += hash2(x, j, o.seed) < 0.5 ? -1 : 1;
if (vx < 0 || vx >= W) break;
const c = cols[Math.min(cols.length - 1, Math.floor((j / Math.max(1, L)) * cols.length))];
cv.swaySet(vx, y, c, g);
if (j % 3 === 0) { const s = (j / 3) % 2 ? 1 : -1; if (vx + s >= 0 && vx + s < W) cv.swaySet(vx + s, y, leaf, g); }
if (fl && j === L && hash2(x, 3, o.seed) < 0.15) cv.swaySet(vx, y + 1, fl, g);
}
}
}
function moss(cv, o) {
const W = cv.W, H = cv.H, S = cv.solid, cols = o.cols.map(col), drape = o.drape ?? 10, rate = o.rate ?? 0.25, len = o.len ?? 12;
for (let x = 1; x < W - 1; x++) {
let d = 0, top = 0;
for (let y = 0; y < H; y++) {
const k = y * W + x;
if (!S[k]) { d = 0; continue; }
if (y === 0 || !S[k - W]) { d = 0; top = y; } else d++;
const side = !S[k - 1] || !S[k + 1];
if (side && d > 0 && d < drape * (0.4 + hash2(x >> 1, top, o.seed))) cv.set(x, y, cols[Math.min(cols.length - 1, 1 + (d > drape * 0.6 ? 1 : 0))]);
if (y + 1 < H && !S[k + W] && !cv.liquid[k + W] && y - top < 24 && hash2(x, y, o.seed + 1) < rate) {
const L = 1 + Math.floor(hash2(x, y, o.seed + 2) ** 2 * len);
const g = L >= 4 ? cv.swayGroup(0, 0.5 + L * 0.06) : -1;
for (let j = 1; j <= L && y + j < H && !S[k + j * W] && !cv.liquid[k + j * W]; j++) {
const c = cols[Math.min(cols.length - 1, Math.floor((j / L) * cols.length))];
if (g >= 0) cv.swaySet(x, y + j, c, g); else cv.set(x, y + j, c);
}
}
}
}
}
function glowShrooms(cv, o) {
const W = cv.W, cap = col(o.cap), lit = col(o.lit), stem = col(o.stem), spots = [];
for (let k = 0; k < cv.open.length; k++) if (cv.open[k] && cv.solid[k] && Math.floor(k / W) >= (o.minY ?? 0)) spots.push(k);
const out = [];
for (let i = 0; i < o.n * 4 && out.length < o.n && spots.length; i++) {
const k = spots[Math.floor(hash2(i, 1, o.seed) * spots.length)], x = k % W, y = Math.floor(k / W);
if (out.some(([a, b]) => Math.abs(a - x) < 10 && Math.abs(b - y) < 6)) continue;
if (!cv.clear(x - 4, y - 8, x + 4, y - 1) || !cv.solid[k - 4] || !cv.solid[k + 4]) continue;
const n = 1 + Math.floor(hash2(i, 2, o.seed) * 3);
for (let m = 0; m < n; m++) {
const mx = x + (m - (n - 1) / 2) * 3, h = 2 + Math.floor(hash2(i, m + 3, o.seed) * 4), r = 1 + (m === 0 ? 1 : 0);
for (let j = 1; j <= h; j++) cv.setThing(mx, y - j, stem);
for (let dx = -r; dx <= r; dx++) cv.setThing(mx + dx, y - h - 1, cap);
for (let dx = -r + 1; dx <= r - 1; dx++) cv.setThing(mx + dx, y - h - 2, lit);
cv.setThing(mx - r, y - h - 2, cap);
}
cv.block(x - 4, y - 8, x + 5, y + 1);
cv.claim(x - 4, y - 8, x + 4, y - 1);
cv.glow(x, y - 4, 22, o.rgb, 0.6);
out.push([x, y - 4]);
}
return out;
}
function torch(cv, x, y, h = 10) {
const wood = col('#4a3020'), woodL = col('#6a4830'), iron = col('#2a2624'), fl = [col('#fff4b0'), col('#ffc040'), col('#ff7a20'), col('#c03a10')];
for (let j = 0; j < h; j++) { cv.setThing(x, y - j, wood); cv.setThing(x + 1, y - j, j % 3 ? woodL : wood); }
for (let dx = -1; dx <= 2; dx++) cv.setThing(x + dx, y - h, iron);
const flame = [[0, 1, 0], [-1, 1, 1], [0, 0, 0], [1, 0, 1], [0, 2, 1], [1, 1, 0], [-1, 2, 2], [2, 1, 2], [0, 3, 2], [1, 2, 1], [1, 3, 3], [0, 4, 3]];
for (const [dx, dy, t] of flame) cv.set(x + dx, y - h - dy, fl[t]);
cv.claim(x - 1, y - h - 4, x + 2, y);
cv.glow(x + 0.5, y - h - 2, 34, [1, 0.6, 0.25], 0.6);
(cv.meta.torches ||= []).push([x, y - h - 2]);
}
function fall(cv, x, y0, o) {
const W = cv.W, w = o.w ?? 3, cols = o.cols.map(col);
let y = y0;
while (y < cv.H - 1 && !cv.solid[y * W + x] && !cv.liquid[y * W + x]) y++;
for (let yy = y0; yy < y; yy++) {
const wob = Math.round((hash2(yy >> 2, 0, o.seed) - 0.5) * 1.2);
for (let dx = -w; dx <= w; dx++) {
const xx = x + dx + wob;
if (xx < 0 || xx >= W) continue;
const k = yy * W + xx, a = Math.abs(dx) / (w + 0.5);
cv.paint(k, cols[Math.min(cols.length - 1, Math.floor(a * cols.length + (hash2(xx, yy >> 1, o.seed) > 0.8 ? 1 : 0)))]);
cv.liquid[k] = 1; cv.open[k] = 0;
}
}
for (let dx = -w - 3; dx <= w + 3; dx++) for (let j = 0; j < 3; j++) {
const xx = x + dx, yy = y - j;
if (xx < 0 || xx >= W || yy < 0 || hash2(xx, j, o.seed + 1) < 0.3 + j * 0.25) continue;
cv.set(xx, yy, cols[Math.min(cols.length - 1, j)]);
}
cv.block(x - w - 6, y - 10, x + w + 7, y + 2);
if (o.rgb) {
cv.glow(x, y - 4, 28, o.rgb, 0.55);
for (let yy = y0 + 10; yy < y - 10; yy += 18) cv.glow(x, yy, 18, o.rgb, 0.3);
}
(cv.meta.falls ||= []).push([x, y0, y, w]);
return y;
}
function ruins(cv, o) {
const fill = col(o.fill), line = col(o.line), rim = col(o.rim || o.fill), W = cv.W;
const cols = [];
for (let i = 0; i < o.n; i++) {
const cx = Math.round(((i + 0.2 + hash2(i, 1, o.seed) * 0.6) / o.n) * W), w = 10 + Math.floor(hash2(i, 2, o.seed) * 8), h = 50 + hash2(i, 3, o.seed) * 70;
cols.push([cx, w, h]);
const top = o.floor - h;
for (let y = Math.max(0, Math.floor(top - 8)); y < o.floor + 10; y++) for (let x = cx - w / 2; x < cx + w / 2; x++) {
if (x < 0 || x >= W) continue;
const bt = top - Math.floor(hash2(Math.floor((x - cx + w) / 4), i, o.seed) * 3) * 4;
if (y < bt) continue;
const row = Math.floor((y - top) / 5), off = row % 2 ? 3 : 0, mortar = (y - top) % 5 === 4 || ((x - cx + off + 40) % 7) === 0;
cv.set(Math.floor(x), y, y < bt + 1 ? rim : mortar ? line : far(fill, Math.floor(x), y, o.seed + i));
}
}
for (let i = 0; i + 1 < cols.length; i += 2) {
const [ax, aw, ah] = cols[i], [bx, bw, bh] = cols[i + 1];
if (bx - ax > 120 || hash2(i, 9, o.seed) < 0.3) continue;
const cx = (ax + bx) / 2, r = (bx - ax) / 2, y0 = o.floor - Math.min(ah, bh) + 8, t = 6;
for (let y = Math.floor(y0 - r - t); y <= y0; y++) for (let x = Math.floor(cx - r - t); x <= cx + r + t; x++) {
const d = Math.hypot(x - cx, (y - y0) * 1.1);
if (x < 0 || x >= W || y < 0 || d < r - aw / 2 || d > r - aw / 2 + t) continue;
cv.set(x, y, (Math.floor(Math.atan2(y - y0, x - cx) * 9) % 2 === 0 && Math.abs(d - (r - aw / 2 + t / 2)) > 2) ? far(fill, x, y, o.seed) : line);
}
}
}
function finish(cv, k = 0.55) {
const W = cv.W, H = cv.H;
if (k > 0) cv.wash(0xff000000, (x, y) => {
const u = (x - W / 2) / (W * 0.62), v = (y - H * 0.55) / (H * 0.75), t = Math.max(0, u * u + v * v - 0.3) * k;
return t > 0.01 ? Math.min(0.8, t) : 0;
});
for (const [x, y, r, rgb, s] of cv.pending) cv.light(rgb, (px, py) => { const d = Math.hypot(px - x, py - y) / r; return falloff(d) * s * 0.8; }, Math.floor(y - r), Math.ceil(y + r));
cv.pending = [];
}
function ledgeTops(cv, n, seed, rise = 12) {
const W = cv.W, /** @type {[number, number][]} */ all = [];
for (let k = W; k < cv.open.length; k++) {
const x = k % W, y = Math.floor(k / W);
if (cv.open[k] && cv.solid[k] && !cv.solid[k - W] && cv.ground && y < cv.ground[x] - rise) all.push([x, y]);
}
const out = [];
for (let i = 0; i < n * 4 && out.length < n && all.length; i++) {
const p = all[Math.floor(hash2(i, 0, seed) * all.length)];
if (!out.some(([x, y]) => Math.abs(x - p[0]) < 14 && Math.abs(y - p[1]) < 10)) out.push(p);
}
return out;
}
function veins(cv, p, o) {
const W = cv.W, H = cv.H, S = cv.solid, L = cv.liquid, seed = o.seed, reach = o.reach ?? 60, soak = o.soak ?? 10, k = o.k ?? 0.7;
const from = o.from.map(col), to = col(o.to), w0 = o.w ?? 3;
const x0 = Math.max(0, p.x0 - reach), x1 = Math.min(W - 1, p.x1 + reach), y0 = Math.max(0, p.level - 4);
const px = cv.pix.px;
const dist = new Float32Array(W * H).fill(1e3);
for (let y = y0; y < H; y++) for (let x = x0; x <= x1; x++) if (L[y * W + x]) dist[y * W + x] = 0;
for (let pass = 0; pass < 2; pass++) {
const fwd = pass === 0, d1 = fwd ? -1 : 1;
for (let yy = 0; yy < H - y0; yy++) {
const y = fwd ? y0 + yy : H - 1 - yy;
for (let xx = 0; xx <= x1 - x0; xx++) {
const x = fwd ? x0 + xx : x1 - xx, i = y * W + x;
if (!S[i]) continue;
let d = dist[i];
const sx = x + d1 >= x0 && x + d1 <= x1, sy = y + d1 >= y0 && y + d1 < H;
if (sx) d = Math.min(d, dist[i + d1] + 1);
if (sy) d = Math.min(d, dist[i + d1 * W] + 1);
if (sx && sy) d = Math.min(d, dist[i + d1 * W + d1] + 1.41);
if (sx && y - d1 >= y0 && y - d1 < H) d = Math.min(d, dist[i - d1 * W + d1] + 1.41);
dist[i] = d;
}
}
}
const wet = new Float32Array(W * H), vt = new Float32Array(W * H).fill(1);
const n = o.n ?? 6, walkers = [];
for (let v = 0; v < n; v++) {
const sx = Math.round(p.x0 + (v + 0.2 + hash2(v, 1, seed) * 0.6) / n * (p.x1 - p.x0));
let sy = p.level;
while (sy < H - 1 && !S[sy * W + sx]) sy++;
const out = (sx - (p.x0 + p.x1) / 2) / Math.max(1, (p.x1 - p.x0) / 2);
walkers.push([sx, sy - 1, Math.PI / 2 - out * 1.1 + (hash2(v, 2, seed) - 0.5) * 0.6, reach * (0.55 + hash2(v, 3, seed) * 0.45), 0, w0, v]);
}
for (let wi = 0; wi < walkers.length && wi < n * 3; wi++) {
let [x, y, a, len, t0, wd, id] = walkers[wi];
for (let t = 0; t < len; t++) {
const xi = Math.round(x), yi = Math.round(y);
if (xi < 1 || xi >= W - 1 || yi >= H - 1 || yi < 0) break;
if (!S[yi * W + xi] && !L[yi * W + xi]) break;
const u = t0 + (1 - t0) * (t / len), r = 0.9 + wd * 1.1 * (1 - u) ** 1.5, R = Math.ceil(r);
for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
const q = (yi + j) * W + xi + i;
if (q < 0 || q >= W * H || !S[q]) continue;
const e = 1 - Math.sqrt(i * i + j * j) / (r + 0.5);
if (e <= 0) continue;
const v = e * (1 - u * 0.75);
if (v > wet[q]) { wet[q] = v; vt[q] = u; }
}
a += (hash2(id, t, seed + 5) - 0.5) * 0.75 + (Math.PI / 2 - a) * 0.025;
x += Math.cos(a); y += Math.max(-0.2, Math.sin(a));
if (hash2(id, t, seed + 6) < (o.branch ?? 0.015) && t > 4 && walkers.length < n * 3) walkers.push([x, y, a + (hash2(id, t, seed + 7) < 0.5 ? -0.7 : 0.7), (len - t) * 0.6, u, wd * (1 - u) * 0.8, id * 31 + t]);
}
}
const lum = (/** @type {number} */ c) => (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11;
const crev = new Float32Array(W * H);
for (let y = y0; y < H; y++) for (let x = x0; x <= x1; x++) {
const i = y * W + x;
if (!S[i] || (dist[i] >= soak && wet[i] <= 0)) continue;
let sum = 0, m = 0;
for (let j = -2; j <= 2; j++) for (let ii = -2; ii <= 2; ii++) {
const xx = x + ii, yy = y + j;
if (xx < 0 || xx >= W || yy < 0 || yy >= H || !S[yy * W + xx]) continue;
sum += lum(px[yy * W + xx]); m++;
}
const avg = sum / m;
crev[i] = Math.max(0, Math.min(1, (avg - lum(px[i])) / (avg * 0.18 + 4)));
}
const grad = (/** @type {number} */ u) => { const f = Math.min(from.length - 1.001, u * (from.length - 1)), i = Math.floor(f); return mixPacked(from[i], from[i + 1], f - i); };
const light = new Float32Array(W * H);
for (let y = y0; y < H; y++) for (let x = x0; x <= x1; x++) {
const i = y * W + x;
if (!S[i]) continue;
const d = dist[i];
let bed = 0;
if (d < soak) bed = (1 - d / soak) ** 1.6 * (0.75 + fbm2(x * 0.15, y * 0.15, seed + 9, 2) * 0.5);
const gap = Math.min(1, Math.max(0, (fbm2(x * 0.3, y * 0.3, seed + 11, 2) - vt[i] * 0.95 + 0.1) / 0.1));
const s = wet[i] * gap * (0.7 + (1 - vt[i]) * 0.3);
if (bed <= 0 && s <= 0) continue;
const c = crev[i], u = Math.min(1, vt[i] + (1 - Math.min(1, s)) * 0.3);
const stain = Math.min(0.85, (bed * 0.7 + s * 0.45) * k);
cv.paint(i, mixPacked(px[i], to, stain));
const fill = Math.min(0.95, bed * c * 1.7 + Math.max(0, s * (c * 1.7 + 0.08) - 0.12) + bed * bed * 0.2);
if (fill > 0) cv.paint(i, mixPacked(px[i], s > bed ? grad(u) : from[Math.min(from.length - 1, 1)], fill));
light[i] = Math.max(bed * 0.5, fill * (1 - u * 0.6));
}
if (o.rgb) {
const g = o.glow ?? 0.4, rgb = o.rgb, R = 4;
const spread = new Float32Array(W * H);
for (let y = y0; y < H; y++) for (let x = x0; x <= x1; x++) {
const v = light[y * W + x];
if (v < 0.05) continue;
for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
const xx = x + i, yy = y + j;
if (xx >= 0 && xx < W && yy >= 0 && yy < H) spread[yy * W + xx] += v * 0.05 * Math.exp(-(i * i + j * j) / 5);
}
}
cv.light(rgb, (x, y) => Math.min(0.6, spread[y * W + x] * g), y0, H);
}
}
const WATER_VEINS = (seed, from = ['#6aaac8', '#4a8aa8', '#36708c', '#2a5a70']) => ({ from, to: '#14262e', seed, n: 6, reach: 54, soak: 11, k: 0.6, w: 1.8, branch: 0.025, rgb: [0.35, 0.65, 0.8], glow: 0.35 });
const LAVA_VEINS = (seed) => ({ from: ['#ffd060', '#ffb040', '#ff8a2a', '#e05a18', '#a8320e', '#5a1a0c'], to: '#8a2a10', seed, n: 4, reach: 60, soak: 5, k: 0.6, w: 1, branch: 0.012, rgb: [1, 0.45, 0.14], glow: 0.35 });
return { farPillars, fog, caveFrame, vines, moss, glowShrooms, torch, fall, ruins, finish, ledgeTops, veins, WATER_VEINS, LAVA_VEINS };
})();
// src/visual/env/legible.js
const __m15 = (() => {
const { hash2, fbm2, noise2 } = __m5;
const { mixPacked } = __m6;
const { Rng } = __m10;
const luma = (c) => 0.3 * (c & 255) + 0.59 * ((c >>> 8) & 255) + 0.11 * ((c >>> 16) & 255);
const clampI = (v, a, b) => (v < a ? a : v > b ? b : v);
function saturate(c, k) {
const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255, l = luma(c);
const f = (v) => clampI(Math.round(l + (v - l) * k), 0, 255);
return ((c & 0xff000000) | (f(b) << 16) | (f(g) << 8) | f(r)) >>> 0;
}
const INK = 0xff100810, WHITE = 0xffffffff, BLACK = 0xff000000, BOULDER = 0xff8c949c;
const ROOTED = new Set(['forest', 'meadow', 'river', 'netherwood', 'moonfen']);
function legible(cv, region) {
const W = cv.W, H = cv.H, N = W * H, S = cv.solid, seed = cv.seed;
const thing = (k) => cv.things[k] === 1 || cv.trees[k] === 1;
const ground = (k) => S[k] === 1 || cv.rock[k] === 1;
const depth = new Uint16Array(N);
for (let x = 0; x < W; x++) { let d = 0; for (let y = 0; y < H; y++) { const k = y * W + x; d = ground(k) ? (y && ground(k - W) ? d + 1 : 0) : 0; depth[k] = d; } }
const layers = cv.sw ? [cv.pix.px, cv.sw.bare] : [cv.pix.px], orig = cv.pix.px.slice();
let r = 0, g = 0, b = 0, n = 0;
for (let k = 0; k < N; k++) {
if (ground(k) || thing(k) || cv.liquid[k] || cv.cave[k]) continue;
const c = cv.pix.px[k];
if (!(c >>> 24)) continue;
r += c & 255; g += (c >>> 8) & 255; b += (c >>> 16) & 255; n++;
}
const amb = n ? (255 << 24 | Math.round(b / n) << 16 | Math.round(g / n) << 8 | Math.round(r / n)) >>> 0 : BLACK;
const haze = mixPacked(saturate(amb, 0.64), 0xffb69b83, 0.2);
for (const px of layers) {
for (let k = 0; k < N; k++) {
const c = px[k];
if (!(c >>> 24)) continue;
const x = k % W, y = (k - x) / W;
if (ground(k)) {
const d = depth[k];
if (d < 3 || (cv.stratum && cv.stratum[k])) continue; // the crust and grass on top, and the strata, stay as painted
const lay = Math.floor((y + noise2(x * 0.025, 0, seed + 3) * 10) / 12), which = hash2(lay, 7, seed);
px[k] = which > 0.7 ? mixPacked(c, WHITE, 0.06) : which < 0.3 ? mixPacked(c, BLACK, 0.09) : c;
continue;
}
if (cv.things[k]) { px[k] = saturate(c, 1.16); continue; }
if (cv.trees[k] || cv.liquid[k] || cv.cave[k]) continue;
px[k] = mixPacked(saturate(c, 0.73), haze, 0.28);
}
}
const rng = new Rng(seed ^ 0x51ab);
const put = (x, y, c) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const k = y * W + x; if (!ground(k) || depth[k] < 3) return; for (const px of layers) px[k] = c; };
const shade = (x, y, t, toward = BLACK) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const k = y * W + x; if (!ground(k) || depth[k] < 3) return; for (const px of layers) px[k] = mixPacked(px[k], toward, t); };
const bedded = [];
for (let i = 0; i < N / 520; i++) {
const cx = rng.int(4, W - 5), cy = rng.int(4, H - 3), k0 = cy * W + cx;
const rx = rng.range(3, 8.5), ry = rx * rng.range(0.5, 0.7);
if (!ground(k0) || depth[k0] < ry + 5) continue;
if (cv.stratum && (cv.stratum[k0] || cv.stratum[Math.max(0, k0 - Math.ceil(ry + 1) * W)])) continue;
if (bedded.some(([x, y, r]) => Math.abs(x - cx) < r + rx + 2 && Math.abs(y - cy) < (r + rx) * 0.6 + 2)) continue;
bedded.push([cx, cy, rx]);
let ar = 0, ag = 0, ab = 0, an = 0;
for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
if (x < 0 || y < 0 || x >= W || y >= H) continue;
const c = cv.pix.px[y * W + x]; ar += c & 255; ag += (c >>> 8) & 255; ab += (c >>> 16) & 255; an++;
}
const base = mixPacked((255 << 24 | Math.round(ab / an) << 16 | Math.round(ag / an) << 8 | Math.round(ar / an)) >>> 0, BOULDER, 0.42);
const tones = [mixPacked(base, WHITE, 0.42), mixPacked(base, WHITE, 0.2), base, mixPacked(base, BLACK, 0.22), mixPacked(base, BLACK, 0.42)];
for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, e = u * u + v * v;
if (e > 1.3) continue;
if (e > 1) { shade(x, y, v > 0 ? 0.6 : 0.4, INK); continue; }
const lit = -(u * 0.5 + v * 0.9) + (1 - e) * 0.25;
let t = lit > 0.75 && e < 0.45 ? 0 : lit > 0.4 ? 1 : lit > -0.1 ? 2 : lit > -0.55 ? 3 : 4;
if (e > 0.75 && v > 0.3) t = 4;
if (e < 0.8 && hash2(x, y, seed + 31) < 0.03) t = 4;
put(x, y, tones[t]);
}
}
if (ROOTED.has(region)) {
const root = [0xff1a2a3a, 0xff2a4458, 0xff3a5a74];
for (let x = 0; x < W; x++) {
if (hash2(x, 3, seed) > 0.05) continue;
let y = 0;
while (y < H - 1 && !(ground(y * W + x) && depth[y * W + x] === 3)) y++;
if (y >= H - 2) continue;
let px_ = x;
const len = 5 + Math.floor(hash2(x, 4, seed) * 12);
for (let j = 0; j < len; j++) {
put(px_, y + j, root[j < len - 3 ? 2 : 1]); put(px_ + 1, y + j, root[0]);
if (hash2(x, j, seed + 5) < 0.3) px_ += hash2(x, j, seed + 6) < 0.5 ? -1 : 1;
}
}
}
const isG = new Uint8Array(N), isT = new Uint8Array(N);
for (let k = 0; k < N; k++) { isG[k] = ground(k) ? 1 : 0; isT[k] = cv.things[k] ? 1 : 0; }
for (const px of layers) {
const src = px.slice();
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
const k = y * W + x;
if (isG[k]) {
if (x > 0 && !isG[k - 1] && !isT[k - 1] && !cv.trees[k - 1] && !cv.liquid[k - 1] && depth[k] >= 2) px[k] = mixPacked(src[k], 0xffcfe7ff, 0.18);
continue;
}
if (cv.liquid[k] || !(src[k] >>> 24)) continue;
if (isT[k] || cv.trees[k]) continue;
const gR = x < W - 1 && isG[k + 1], gL = x > 0 && isG[k - 1], gU = y > 0 && isG[k - W];
const tN = (x > 0 && isT[k - 1]) || (x < W - 1 && isT[k + 1]) || (y > 0 && isT[k - W]) || (y < H - 1 && isT[k + W]);
if (tN) { const deep = (x > 0 && isT[k - 1]) || (y > 0 && isT[k - W]); px[k] = mixPacked(src[k], INK, deep ? 0.45 : 0.28); }
else if (gU) px[k] = mixPacked(src[k], INK, 0.32);
else if (gL) px[k] = mixPacked(src[k], INK, 0.26);
else if (gR) px[k] = mixPacked(src[k], INK, 0.18);
}
}
crowns(cv, layers);
if (cv.sw) {
const sw = cv.sw, px = cv.pix.px;
for (let i = 0; i < sw.k.length; i++) if (sw.c[i] === orig[sw.k[i]]) sw.c[i] = px[sw.k[i]];
}
}
function crowns(cv, layers) {
const W = cv.W, H = cv.H, N = W * H, T = cv.trees, px = cv.pix.px, CONTRAST = 54, R = 9;
const back = (/** @type {number} */ k) => !T[k] && !cv.solid[k] && !cv.rock[k] && !cv.liquid[k] && !cv.things[k] && !cv.props[k];
const sum = (/** @type {(k:number) => number} */ val, /** @type {(k:number) => boolean} */ use) => {
const I = new Float64Array((W + 1) * (H + 1)), C = new Float64Array((W + 1) * (H + 1));
for (let y = 0; y < H; y++) {
let rs = 0, rc = 0;
for (let x = 0; x < W; x++) {
const k = y * W + x;
if (use(k)) { rs += val(k); rc++; }
const q = (y + 1) * (W + 1) + x + 1;
I[q] = I[q - W - 1] + rs; C[q] = C[q - W - 1] + rc;
}
}
return (/** @type {number} */ x, /** @type {number} */ y) => {
const x0 = Math.max(0, x - R), y0 = Math.max(0, y - R), x1 = Math.min(W, x + R + 1), y1 = Math.min(H, y + R + 1);
const a = y0 * (W + 1) + x0, b = y0 * (W + 1) + x1, c = y1 * (W + 1) + x0, d = y1 * (W + 1) + x1;
const n = C[d] - C[b] - C[c] + C[a];
return n > 0 ? [(I[d] - I[b] - I[c] + I[a]) / n, n] : [-1, 0];
};
};
let any = false;
for (let k = 0; k < N; k++) if (T[k]) { any = true; break; }
if (!any) return;
const bg = sum((k) => luma(px[k]), back), tr = sum((k) => luma(px[k]), (k) => T[k] === 1);
const home = new Uint8Array(N);
if (cv.sw) { const sw = cv.sw; for (let i = 0; i < sw.k.length; i++) if (sw.c[i] === px[sw.k[i]]) home[sw.k[i]] = 1; }
const scale = (/** @type {number} */ c, /** @type {number} */ f, /** @type {number} */ add) => {
const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
const m = (/** @type {number} */ v) => clampI(Math.round(v * f + add), 0, 255);
return ((c & 0xff000000) | (m(b) << 16) | (m(g) << 8) | m(r)) >>> 0;
};
const lit = (/** @type {number} */ x, /** @type {number} */ y) => (x > 0 && back(y * W + x - 1)) || (y > 0 && back((y - 1) * W + x));
{
const L = layers[0];
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
const k = y * W + x;
if (!T[k] || !home[k]) continue;
const [b, nb] = bg(x, y);
if (nb < 6) continue;
const [t] = tr(x, y), c = L[k];
let f = 1, add = 0;
if (b < 110) {
if (t < b + CONTRAST) { f = Math.min(2.3, (b + CONTRAST) / Math.max(12, t)); add = Math.max(0, (b + CONTRAST - t * f)) * 0.6; }
} else if (t > b - CONTRAST) f = Math.max(0.88, (b - CONTRAST) / Math.max(1, t));
if (lit(x, y) && b < 110) { f *= 1.15; add += 7; }
if (f !== 1 || add) L[k] = saturate(scale(c, f, add), f > 1 ? 1.05 : 1);
}
}
}
return { legible };
})();
// src/visual/env/flourish.js
const __m16 = (() => {
const { hash2 } = __m5;
const { col } = __m13;
const FLORA = {
steppe: {
kinds: [['tuft', 5], ['spike', 1.2], ['daisy', 1.2], ['bloom', 0.8]], rate: 0.26,
cols: { blade: ['#3e7258', '#5a9a72', '#7ab48a', '#b8e0c8'], petal: ['#ffffff', '#d8f0ff'], eye: ['#8ac8f0'], spike: ['#3a5aa0', '#5a82d0', '#9ab8f0'], bloom: ['#8ac8f0', '#c8ecff', '#b8b0f0'] },
},
springs: {
kinds: [['tuft', 3], ['bloom', 1.4], ['cattail', 0.8], ['daisy', 0.6]], rate: 0.16,
cols: { blade: ['#5a6a22', '#8a9a3a', '#a8b04a', '#d0d070'], petal: ['#ffffff', '#f8f4d0'], eye: ['#e0c020'], bloom: ['#f0e040', '#e8f080', '#d8c84a'], cat: ['#4a4020', '#6a5a2a', '#8a7a3a'] },
creep: { cols: ['#5a6a22', '#7a8a2a', '#a0a040'], leaf: '#a8b04a', berry: '#e8f060', rate: 0.25 },
},
barrows: {
kinds: [['tuft', 3], ['puff', 1.2], ['spike', 1], ['glowcap', 0.8], ['fern', 0.6]], rate: 0.2,
cols: { blade: ['#323c30', '#465442', '#5a6a56', '#7a8a70'], puff: ['#c8c0d0', '#ece4f4'], spike: ['#4a2a6a', '#7a5aa0', '#b098d8'], cap: ['#5a3a8a', '#a888e0', '#ecdcff'] },
creep: { cols: ['#2e2a36', '#463e50', '#5e5468'], leaf: '#5a6a56', berry: '#a888e0', rate: 0.4 },
glow: [0.7, 0.55, 1],
},
meadow: {
kinds: [['tuft', 4], ['daisy', 3], ['spike', 1.6], ['bloom', 2], ['fern', 0.8]], rate: 0.3,
cols: { blade: ['#2e6a22', '#4e9a34', '#7ac046', '#a8dc5a'], petal: ['#ffffff', '#fff4c0', '#ffd8e8'], eye: ['#ffd040', '#f0a020'], spike: ['#5a3a9a', '#8a62d0', '#b898f0'], bloom: ['#ff7a8a', '#ffb0c8', '#ffe066', '#c9b0ff'] },
creep: { cols: ['#6a1e1a', '#9a2e22', '#c04a30'], leaf: '#4e9a34', berry: '#e8403a', rate: 0.5 },
},
forest: {
kinds: [['tuft', 3], ['fern', 3], ['bloom', 1.4], ['cap', 1.2], ['daisy', 1]], rate: 0.2,
cols: { blade: ['#1e4a1e', '#2e6a2a', '#4e8a34', '#78ac48'], petal: ['#f4ecd8', '#f0c8d8'], eye: ['#e8b040'], bloom: ['#f08ab0', '#e85a8a', '#f0e0a0'], cap: ['#8a4a2a', '#b8683a', '#e0c8a0'] },
creep: { cols: ['#2a4a1e', '#3e6a2a', '#5a8a34'], leaf: '#6aa83a', berry: '#c03a3a', rate: 0.45 },
},
netherwood: {
kinds: [['tuft', 3], ['glowcap', 1.6], ['spike', 1.6], ['daisy', 1.2], ['fern', 1.2]], rate: 0.2,
cols: { blade: ['#14302a', '#1e4a3e', '#3e7a6a', '#5aa08a'], petal: ['#e8e0ff', '#c8f0ff'], eye: ['#a080ff'], spike: ['#4a2a7a', '#7a4ac0', '#b088ff'], cap: ['#5a2a8a', '#a060f0', '#e0c0ff'] },
creep: { cols: ['#4a1414', '#7a1e1a', '#a83020'], leaf: '#3e7a6a', berry: '#ff5a6a', rate: 0.55 },
glow: [0.7, 0.4, 1],
},
river: {
kinds: [['tuft', 4], ['daisy', 2.4], ['cattail', 1.6], ['fern', 1.4], ['bloom', 1]], rate: 0.24,
cols: { blade: ['#2a5a26', '#4a8a30', '#6ab040', '#98d05a'], petal: ['#ffffff', '#fff4c0'], eye: ['#ffd040'], bloom: ['#ffe58a', '#c9b0ff', '#ffffff'], cat: ['#3a2414', '#6a4024', '#8a5a34'] },
creep: { cols: ['#2a4a1e', '#3e6a2a', '#5a8a34'], leaf: '#7ac04a', rate: 0.3 },
},
quarry: {
kinds: [['tuft', 4], ['daisy', 1]], rate: 0.07,
cols: { blade: ['#5a5a2a', '#7a7a34', '#a09a48', '#c8bc6a'], petal: ['#ffffff', '#f4ecd8'], eye: ['#e8b040'] },
},
moonfen: {
kinds: [['tuft', 3], ['puff', 1.8], ['shard', 1.2], ['glowcap', 1.2], ['cattail', 1]], rate: 0.2,
cols: { blade: ['#14322a', '#1e4a3c', '#2e6a52', '#4a9a78'], puff: ['#c8d8f0', '#ffffff'], shard: ['#3a6ab0', '#6ab0f0', '#c8f0ff'], cap: ['#1e5a8a', '#4ab0f0', '#c0f0ff'], cat: ['#1a1e2a', '#2e3446', '#464e66'] },
creep: { cols: ['#14322a', '#1e4a3c', '#2e6a52'], leaf: '#4a9a78', berry: '#8ff0ff', rate: 0.4 },
glow: [0.45, 0.8, 1],
},
crags: {
kinds: [['tuft', 4], ['bloom', 1.4], ['cap', 0.6]], rate: 0.12,
cols: { blade: ['#3a3418', '#5a5a26', '#7a7a34', '#a09a48'], bloom: ['#ff5a2a', '#ff8a3a', '#ffd060'], cap: ['#6a2a14', '#c04a1e', '#ffb060'] },
},
};
function flourish(cv, region) {
const f = FLORA[region];
if (!f) return;
const W = cv.W, H = cv.H, seed = cv.seed ^ 0x6f1a;
const swaying = new Uint8Array(W * H);
if (cv.sw) for (const k of cv.sw.k) swaying[k] = 1;
const cols = Object.fromEntries(Object.entries(f.cols).map(([k, v]) => [k, v.map(col)]));
const air = (x, y) => {
if (x < 0 || y < 0 || x >= W || y >= H) return false;
const k = y * W + x;
return !cv.solid[k] && !cv.liquid[k] && !cv.rock[k] && !cv.trees[k] && !cv.things[k] && !cv.props[k] && !swaying[k];
};
const put = (x, y, c) => { if (air(x, y)) cv.set(x, y, c); };
const total = f.kinds.reduce((t, [, w]) => t + w, 0);
const pick = (r) => { let a = r * total; for (const [k, w] of f.kinds) { if ((a -= w) < 0) return k; } return f.kinds[0][0]; };
const glows = [];
const last = new Int16Array(H).fill(-99);
for (let x = 3; x < W - 3; x++) {
for (let y = 2; y < H - 2; y++) {
const k = y * W + x;
if (!cv.solid[k] || cv.liquid[k] || cv.solid[k - W] || cv.liquid[k - W] || !cv.open[k] || !air(x, y - 1)) continue;
if (hash2(x, y, seed) > f.rate) continue;
let near = false;
for (let j = Math.max(0, y - 3); j <= Math.min(H - 1, y + 3); j++) if (x - last[j] < 3) near = true;
if (near) continue;
const kind = pick(hash2(x, y, seed + 1)), r = (/** @type {number} */ i) => hash2(x * 31 + i, y, seed + 2 + i);
const fx = r(9) < 0.5 ? -1 : 1;
const drawn = PLANTS[kind]?.(put, x, y - 1, r, cols, fx);
if (drawn && f.glow && (kind === 'glowcap' || kind === 'shard')) glows.push([x, y - 3]);
if (drawn && (kind === 'tuft' || kind === 'fern')) cv.grass[k] = 1;
last[y] = x;
}
}
for (const [x, y] of glows) cv.glow(x, y, 9, f.glow, 0.35);
if (f.creep) creepers(cv, f.creep, seed + 7, swaying);
EXTRAS[region]?.(cv, seed + 11, swaying);
}
const EXTRAS = {
quarry: (cv, seed) => ore(cv, seed),
netherwood: (cv, seed, sw) => bells(cv, seed, sw, { cols: [['#c03a6a', '#ff7aa8', '#ffd0e0'], ['#c8862a', '#ffc860', '#fff0c0']], stem: ['#2e5a3a', '#4a2e22'], rgb: [[1, 0.45, 0.65], [1, 0.75, 0.35]], n: 6 }),
moonfen: (cv, seed, sw) => bells(cv, seed, sw, { cols: [['#6a3ac0', '#a878ff', '#e8d0ff'], ['#2a7ab0', '#6ad0ff', '#d8f8ff']], stem: ['#1e4a3c', '#2e6a52'], rgb: [[0.7, 0.45, 1], [0.4, 0.85, 1]], n: 5 }),
};
function depthOf(cv, x, y) {
let d = 0;
while (y - d - 1 >= 0 && cv.solid[(y - d - 1) * cv.W + x] && d < 40) d++;
return d;
}
function ore(cv, seed) {
const W = cv.W, H = cv.H, ink = col('#3a2410'), gold = [col('#b8781e'), col('#e8b030'), col('#fff0a0')], quartz = [col('#9aa0a8'), col('#e4e8ec'), col('#ffffff')];
const ok = (x, y) => x >= 0 && y >= 0 && x < W && y < H && cv.solid[y * W + x] && !cv.liquid[y * W + x] && !cv.things[y * W + x] && depthOf(cv, x, y) > 4;
for (let i = 0; i < 60; i++) {
const cx = Math.floor(hash2(i, 1, seed) * W), cy = Math.floor(hash2(i, 2, seed) * H);
if (!ok(cx, cy)) continue;
const g = hash2(i, 3, seed) < 0.75 ? gold : quartz, n = 3 + Math.floor(hash2(i, 4, seed) * 6);
for (let j = 0; j < n; j++) {
const x = cx + Math.round((hash2(i, j * 3 + 5, seed) - 0.5) * 12), y = cy + Math.round((hash2(i, j * 3 + 6, seed) - 0.5) * 7), w = 1 + Math.floor(hash2(i, j * 3 + 7, seed) * 2);
if (!ok(x, y) || !ok(x + w, y + 1)) continue;
for (let yy = -1; yy <= 2; yy++) for (let xx = -1; xx <= w + 1; xx++) if (ok(x + xx, y + yy) && (yy < 0 || yy > 1 || xx < 0 || xx > w)) cv.set(x + xx, y + yy, ink);
for (let yy = 0; yy <= 1; yy++) for (let xx = 0; xx <= w; xx++) cv.set(x + xx, y + yy, g[yy ? 0 : 1]);
cv.set(x, y, g[2]);
}
}
}
function bells(cv, seed, swaying, o) {
const W = cv.W, H = cv.H, stem = o.stem.map(col), cols = o.cols.map((c) => c.map(col));
const free = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !cv.solid[y * W + x] && !cv.rock[y * W + x] && !cv.trees[y * W + x] && !cv.things[y * W + x] && !swaying[y * W + x] && !cv.liquid[y * W + x];
const spots = [];
for (let x = 6; x < W - 6; x++) for (let y = 4; y < 90; y++) if (cv.rock[y * W + x] && free(x, y + 1)) { spots.push([x, y + 1]); break; }
const out = [];
for (let i = 0; i < spots.length && out.length < o.n; i++) {
const [x, y] = spots[Math.floor(hash2(i, 1, seed) * spots.length)];
if (out.some((p) => Math.abs(p[0] - x) < 34)) continue;
const len = 10 + Math.floor(hash2(i, 2, seed) * 26), kind = Math.floor(hash2(i, 3, seed) * cols.length), C = cols[kind];
let ok = true;
for (let j = 0; j < len + 6; j++) if (!free(x, y + j)) { ok = false; break; }
if (!ok) continue;
let sx = x;
for (let j = 0; j < len; j++) {
if (j && hash2(i, j, seed + 3) < 0.15) sx += hash2(i, j, seed + 4) < 0.5 ? -1 : 1;
if (free(sx, y + j)) cv.set(sx, y + j, stem[j % 4 ? 0 : 1]);
if (hash2(i, j, seed + 5) < 0.12 && free(sx + 1, y + j)) cv.set(sx + 1, y + j, stem[0]);
}
const by = y + len;
for (const [dx, dy] of [[0, 0], [-3, -2], [3, -1], [-1, 3]].slice(0, 2 + Math.floor(hash2(i, 6, seed) * 3))) {
const bx = sx + dx, yy = by + dy;
if (dx) for (let j = Math.min(0, dy); j < 0; j++) cv.set(sx + Math.sign(dx), yy + j + 1, stem[0]);
for (const [px, py, t] of [[0, 0, 1], [-1, 1, 0], [0, 1, 2], [1, 1, 1], [-1, 2, 1], [0, 2, 2], [1, 2, 1], [-1, 3, 0], [1, 3, 0]]) if (free(bx + px, yy + py)) cv.set(bx + px, yy + py, C[t]);
}
cv.glow(sx, by + 2, 18, o.rgb[kind], 0.5);
out.push([sx, by + 2]);
}
(cv.meta.bells ||= []).push(...out);
}
const PLANTS = {
tuft(put, x, y, r, c, fx) {
const B = c.blade, h = 3 + Math.floor(r(1) * 4);
for (const [dx, k] of [[0, 1], [-1, 0.75], [1, 0.8], [-2, 0.45], [2, 0.5]]) {
if (Math.abs(dx) === 2 && r(2 + dx) < 0.4) continue;
const hh = Math.max(1, Math.round(h * k * (0.8 + r(5 + dx) * 0.4)));
for (let j = 0; j < hh; j++) {
const lean = Math.abs(dx) && j > hh * 0.5 ? Math.sign(dx) : j > hh * 0.7 && !dx ? fx : 0;
put(x + dx + lean, y - j, B[Math.min(B.length - 1, Math.floor((j / hh) * B.length + (dx ? 0 : 0.6)))]);
}
}
return true;
},
daisy(put, x, y, r, c) {
const n = 1 + Math.floor(r(1) * 3);
put(x - 1, y, c.blade[1]); put(x + 1, y, c.blade[1]);
for (let i = 0; i < n; i++) {
const dx = (i - (n - 1) / 2) * 3 + Math.round((r(2 + i) - 0.5) * 2), h = 2 + Math.floor(r(5 + i) * 4), p = c.petal[Math.floor(r(8 + i) * c.petal.length)];
for (let j = 0; j < h; j++) put(x + dx, y - j, c.blade[j ? 2 : 1]);
const hy = y - h - 1;
put(x + dx - 1, hy, p); put(x + dx + 1, hy, p); put(x + dx, hy - 1, p); put(x + dx, hy + 1, p);
put(x + dx, hy, c.eye[Math.floor(r(11 + i) * c.eye.length)]);
}
return true;
},
spike(put, x, y, r, c) {
const S = c.spike, n = 1 + Math.floor(r(1) * 3);
put(x - 1, y, c.blade[1]); put(x + 1, y, c.blade[1]); put(x, y, c.blade[0]);
for (let i = 0; i < n; i++) {
const dx = (i - (n - 1) / 2) * 2, h = 5 + Math.floor(r(2 + i) * 5), head = 3 + Math.floor(r(5 + i) * 2);
for (let j = 1; j < h - head; j++) put(x + dx, y - j, c.blade[2]);
for (let j = h - head; j < h; j++) {
put(x + dx, y - j, S[(j + i) % 2 ? 1 : 2]);
if ((j - (h - head)) % 2 === 0 && j < h - 1) { put(x + dx - 1, y - j, S[0]); put(x + dx + 1, y - j, S[1]); }
}
put(x + dx, y - h, S[2]);
}
return true;
},
bloom(put, x, y, r, c) {
const B = c.bloom, p = B[Math.floor(r(1) * B.length)], h = 3 + Math.floor(r(2) * 4);
for (let j = 0; j < h; j++) put(x, y - j, c.blade[1 + (j > 1 ? 1 : 0)]);
put(x - 1, y - 1, c.blade[2]); put(x + 1, y - 2, c.blade[3] ?? c.blade[2]);
const hy = y - h;
for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 0], [-1, -1], [1, -1], [0, -2]]) put(x + dx, hy + dy, p);
put(x, hy - 1, 0xffffffff);
return true;
},
fern(put, x, y, r, c, fx) {
const B = c.blade, n = 3 + Math.floor(r(1) * 2);
for (let i = 0; i < n; i++) {
const s = i % 2 ? 1 : -1, len = 4 + Math.floor(r(2 + i) * 4), ang = 0.35 + (i / n) * 0.9;
for (let j = 0; j < len; j++) {
const t = j / len, px = x + Math.round(s * Math.sin(ang) * j * (1 + t * 0.6)), py = y - Math.round(Math.cos(ang) * j - t * t * len * 0.35);
put(px, py, B[Math.min(B.length - 1, 1 + Math.floor(t * (B.length - 1)))]);
if (j % 2 && j < len - 1) put(px, py - 1, B[B.length - 1]);
}
}
put(x, y, B[0]);
put(x + fx, y - 1, B[1]);
return true;
},
cap(put, x, y, r, c) {
const C = c.cap, n = 1 + Math.floor(r(1) * 2);
for (let i = 0; i < n; i++) {
const dx = i ? (r(2) < 0.5 ? -3 : 3) : 0, h = 1 + Math.floor(r(3 + i) * 3) - i;
for (let j = 0; j < Math.max(1, h); j++) put(x + dx, y - j, C[2]);
const cy = y - Math.max(1, h);
for (let d = -1; d <= 1; d++) put(x + dx + d, cy, C[0]);
put(x + dx, cy - 1, C[1]); put(x + dx - 1, cy - 1, C[1]);
if (r(6 + i) < 0.5) put(x + dx + 1, cy - 1, C[0]);
}
return true;
},
glowcap(put, x, y, r, c) {
const C = c.cap, n = 1 + Math.floor(r(1) * 3);
for (let i = 0; i < n; i++) {
const dx = (i - (n - 1) / 2) * 3, h = 2 + Math.floor(r(2 + i) * 3), w = i === Math.floor(n / 2) ? 2 : 1;
for (let j = 0; j < h; j++) put(x + dx, y - j, 0xffe0e8f0);
const cy = y - h;
for (let d = -w; d <= w; d++) put(x + dx + d, cy, C[1]);
for (let d = -w + 1; d <= w - 1; d++) put(x + dx + d, cy - 1, C[2]);
if (w > 1) { put(x + dx - w + 1, cy - 1, C[1]); put(x + dx + w - 1, cy - 1, C[1]); }
}
return true;
},
cattail(put, x, y, r, c) {
const C = c.cat, n = 1 + Math.floor(r(1) * 2);
for (let i = 0; i < n; i++) {
const dx = i * 2 - (n - 1), h = 9 + Math.floor(r(2 + i) * 6);
for (let j = 0; j < h; j++) put(x + dx, y - j, c.blade[j < 2 ? 1 : 2]);
for (let j = h - 6; j < h - 1; j++) { put(x + dx, y - j, C[1]); put(x + dx + 1, y - j, j === h - 6 ? C[0] : C[j < h - 3 ? 0 : 2]); }
put(x + dx, y - h - 1, c.blade[3] ?? c.blade[2]);
}
for (let j = 0; j < 6; j++) put(x - n - (j > 3 ? 1 : 0), y - j, c.blade[Math.min(3, 1 + (j >> 1))]);
return true;
},
puff(put, x, y, r, c) {
const P = c.puff, n = 1 + Math.floor(r(1) * 2);
for (let i = 0; i < n; i++) {
const dx = i ? 3 : 0, h = 4 + Math.floor(r(2 + i) * 4);
for (let j = 0; j < h; j++) put(x + dx, y - j, c.blade[2]);
const hy = y - h - 1;
for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 0]]) put(x + dx + a, hy + b, P[a || b ? 0 : 1]);
put(x + dx - 1, hy - 1, P[1]);
}
return true;
},
shard(put, x, y, r, c) {
const S = c.shard, n = 2 + Math.floor(r(1) * 2);
for (let i = 0; i < n; i++) {
const dx = i - Math.floor(n / 2), h = (i === Math.floor(n / 2) ? 5 : 3) + Math.floor(r(2 + i) * 2);
for (let j = 0; j < h; j++) put(x + dx, y - j, j === h - 1 ? S[2] : S[dx < 0 ? 0 : 1]);
}
return true;
},
};
function creepers(cv, o, seed, swaying) {
const W = cv.W, H = cv.H, S = cv.solid, C = o.cols.map(col), leaf = col(o.leaf), berry = o.berry ? col(o.berry) : 0;
const ground = (x, y) => x >= 0 && y >= 0 && x < W && y < H && S[y * W + x] === 1 && !cv.liquid[y * W + x];
const free = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !S[y * W + x] && !cv.liquid[y * W + x] && !cv.things[y * W + x] && !cv.trees[y * W + x] && !swaying[y * W + x] && !cv.props[y * W + x];
const done = new Uint8Array(W);
for (let y = 4; y < H - 8; y++) for (let x = 2; x < W - 2; x++) {
if (!ground(x, y) || ground(x, y - 1) || done[x]) continue;
const side = !ground(x - 1, y + 2) && free(x - 1, y + 2) ? -1 : !ground(x + 1, y + 2) && free(x + 1, y + 2) ? 1 : 0;
if (!side || hash2(x, y, seed) > o.rate * 0.25) continue;
done[x] = 1;
const len = 10 + Math.floor(hash2(x, y, seed + 1) * 34);
let cx = x, inward = 0;
for (let j = 2; j < len; j++) {
const yy = y + j;
let fx = cx;
if (!ground(fx, yy)) { if (ground(fx - side, yy)) fx -= side; else if (ground(fx - 2 * side, yy)) fx -= 2 * side; else break; }
while (ground(fx + side, yy) && Math.abs(fx + side - cx) <= 1) fx += side;
if (free(fx + side, yy) === false && ground(fx + side, yy)) break;
cx = fx;
if (hash2(x, j, seed + 2) < 0.3) inward = inward ? 0 : 1;
const px = cx - side * inward;
cv.set(px, yy, C[(j >> 1) % 3 === 0 ? 2 : (j % 3 ? 1 : 0)]);
const h = hash2(x, j, seed + 3);
if (h < 0.16 && free(cx + side, yy)) cv.set(cx + side, yy, leaf);
else if (berry && h > 0.95 && free(cx + side, yy)) cv.set(cx + side, yy, berry);
}
}
}
return { flourish };
})();
// src/visual/env/grade.js
const __m17 = (() => {
const GRADE_FULL = {
meadow: [0.42, 1.32, 0.5], forest: [0.4, 1.28, 0.5], netherwood: [0.34, 1.3, 0.46], river: [0.42, 1.3, 0.5],
quarry: [0.38, 1.26, 0.48], moonfen: [0.34, 1.3, 0.44], crags: [0.36, 1.25, 0.48],
skyshard: [0.4, 1.3, 0.5], morphgrove: [0.36, 1.3, 0.46], veilhollow: [0.32, 1.18, 0.42], ghostglass: [0.34, 1.28, 0.44], chronoglass: [0.38, 1.24, 0.48],
steppe: [0.38, 1.2, 0.46], springs: [0.36, 1.2, 0.46], barrows: [0.34, 1.16, 0.44],
pen: [0.4, 1.28, 0],
};
const SOFTEN = { contrast: 0.3, saturation: 0.3, ink: 0.5 };
const DESATURATE = 0.14;
const GRADE = Object.fromEntries(Object.entries(GRADE_FULL).map(([k, [c, s, i]]) => [k, k === 'pen'
? [c * 0.45, 1 + (s - 1) * 0.4, i * 0.75]
: [c * SOFTEN.contrast, 1 + (s - 1) * SOFTEN.saturation - DESATURATE, i * SOFTEN.ink]]));
const TEXTURE_SOFT = 0.3;
function curve(k) {
const t = new Uint8Array(256);
for (let i = 0; i < 256; i++) {
const v = i / 255, s = v * v * (3 - 2 * v);
t[i] = Math.max(0, Math.min(255, Math.round((v + (s - v) * k * 1.6) * 255)));
}
return t;
}
function gradePx(c, T, sat) {
let r = T[c & 255], g = T[(c >>> 8) & 255], b = T[(c >>> 16) & 255];
const l = 0.3 * r + 0.59 * g + 0.11 * b, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
const chroma = (mx - mn) / 255, k = 1 + (sat - 1) * (1 - chroma * 0.7);
r = l + (r - l) * k; g = l + (g - l) * k; b = l + (b - l) * k;
const cl = (/** @type {number} */ v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
return ((c & 0xff000000) | (cl(b) << 16) | (cl(g) << 8) | cl(r)) >>> 0;
}
function grade(cv, region) {
const [con, sat, ink] = GRADE[region] || [0.38 * SOFTEN.contrast, 1 + 0.28 * SOFTEN.saturation - DESATURATE, 0.4 * SOFTEN.ink];
const T = curve(con), W = cv.W, H = cv.H, S = cv.solid, px = cv.pix.px, s = cv.sw;
const air = (/** @type {number} */ k) => !S[k] && !cv.liquid[k] && !cv.rock[k];
for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
const k = y * W + x;
if (!S[k] || cv.liquid[k]) continue;
if (!(air(k - 1) || air(k + 1) || air(k + W)) || air(k - W)) continue;
px[k] = mul(px[k], 1 - ink);
if (s) s.bare[k] = mul(s.bare[k], 1 - ink);
}
for (let k = 0; k < px.length; k++) px[k] = gradePx(px[k], T, sat);
if (s) {
for (let k = 0; k < s.bare.length; k++) s.bare[k] = gradePx(s.bare[k], T, sat);
for (let i = 0; i < s.c.length; i++) s.c[i] = gradePx(s.c[i], T, sat);
}
if (region !== 'pen') {
const keep = s ? Uint32Array.from(s.k, (k) => px[k]) : null, keepBare = s ? Uint32Array.from(s.k, (k) => s.bare[k]) : null;
soften(px, W, H, TEXTURE_SOFT);
if (s && keep && keepBare) {
soften(s.bare, W, H, TEXTURE_SOFT);
for (let i = 0; i < s.k.length; i++) { px[s.k[i]] = keep[i]; s.bare[s.k[i]] = keepBare[i]; }
}
}
}
function soften(px, W, H, k) {
const src = Uint32Array.from(px), K = Math.round(k * 256), J = 256 - K;
for (let y = 0; y < H; y++) {
const up = y > 0 ? -W : 0, dn = y < H - 1 ? W : 0;
for (let x = 0; x < W; x++) {
const i = y * W + x, c = src[i], l = src[i - (x > 0 ? 1 : 0)], r = src[i + (x < W - 1 ? 1 : 0)], u = src[i + up], d = src[i + dn];
let o = c & 0xff000000;
for (let sh = 0; sh < 24; sh += 8) {
const m = (((l >>> sh) & 255) + ((r >>> sh) & 255) + ((u >>> sh) & 255) + ((d >>> sh) & 255)) >> 2;
o |= (((((c >>> sh) & 255) * J + m * K) >> 8) & 255) << sh;
}
px[i] = o >>> 0;
}
}
}
function mul(c, f) {
return ((c & 0xff000000) | (Math.round(((c >>> 16) & 255) * f) << 16) | (Math.round(((c >>> 8) & 255) * f) << 8) | Math.round((c & 255) * f)) >>> 0;
}
return { grade, soften };
})();
// src/visual/env/kit.js
const __m19 = (() => {
const { ramp, hex } = __m2;
const { Rng, hashString } = __m10;
const { shift } = __m6;
function palette(spec) {
const out = {};
for (const [k, v] of Object.entries(spec)) out[k] = Array.isArray(v) ? ramp(hex(v[0]), v[1]) : ramp(hex(v));
return out;
}
function vary(pal, rng, amt = 1) {
const dh = (rng.next() - 0.5) * 16 * amt, cK = 1 + (rng.next() - 0.5) * 0.2 * amt, dL = (rng.next() - 0.5) * 0.04 * amt;
const out = {};
for (const [k, r] of Object.entries(pal)) out[k] = r.map((c) => {
const rgb = [(c & 255) / 255, ((c >>> 8) & 255) / 255, ((c >>> 16) & 255) / 255];
const s = shift(rgb, { dh, cK, dL });
return ((255 << 24) | (Math.round(s[2] * 255) << 16) | (Math.round(s[1] * 255) << 8) | Math.round(s[0] * 255)) >>> 0;
});
return out;
}
const streamOf = (seed, region, part) => new Rng(hashString(`env:${seed}:${region}:${part}`));
const LAYOUT_W = 384;
const lx = (cv, v) => Math.round((v * cv.W) / LAYOUT_W);
return { palette, vary, streamOf, LAYOUT_W, lx };
})();
// src/visual/env/foliage.js
const __m21 = (() => {
const { Model, bezier } = __m9;
let groups = 0;
const swayGroup = () => ++groups;
const SHAPES = [
(a) => 1 + 0.08 * Math.sin(a * 5),
(a) => 0.8 + 0.28 * Math.abs(Math.cos(a * 1.5)),
(a) => 0.85 + 0.2 * Math.cos(a * 2),
(a) => 0.78 + 0.26 * Math.abs(Math.cos(a * 2)),
(a) => 1 - 0.28 * Math.cos(a + Math.PI / 2),
];
function leaf(rnd, x, y, r) {
const f = SHAPES[Math.floor(rnd() * SHAPES.length)], rot = rnd() * Math.PI * 2, sy = 0.7 + rnd() * 0.45, n = 10;
const crop = rnd() < 0.2 ? 0.35 + rnd() * 0.4 : 2, ca = rnd() * Math.PI * 2, cx = Math.cos(ca), cy = Math.sin(ca);
const pts = [];
for (let i = 0; i < n; i++) {
const a = (i / n) * Math.PI * 2, rr = r * f(a) * (1 + (rnd() - 0.5) * 0.25);
let u = Math.cos(a) * rr, v = Math.sin(a) * rr * sy;
const d = u * cx + v * cy - crop * r;
if (d > 0) { u -= d * cx; v -= d * cy; }
pts.push([x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot)]);
}
return pts;
}
function oval(x, y, rx, ry, rnd) {
const n = Math.max(10, Math.round((rx + ry) * 1.5)), ph = rnd() * 6;
const pts = [];
for (let i = 0; i < n; i++) {
const a = (i / n) * Math.PI * 2, r = 1 + 0.12 * Math.sin(a * 3 + ph) + (rnd() - 0.5) * 0.16;
pts.push([x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]);
}
return pts;
}
const pick = (rnd, mats) => (mats.length < 2 || rnd() < 0.6 ? mats[0] : mats[1 + Math.floor(rnd() * (mats.length - 1))]);
function cluster(m, rng, x, y, rx, ry, o = {}) {
const rnd = () => rng.next(), mats = o.mats || ['leaf'], tone = o.tone ?? 0, sw = { sa: o.amp ?? 1, sg: swayGroup() };
const st = (/** @type {number} */ v) => Math.max(0, Math.min(1, v + tone * 1.5));
const leafy = { shade: /** @type {'flat'} */ ('flat'), noOutline: true, ...sw };
m.poly(oval(x + rx * 0.04, y + ry * 0.12, rx * 0.9, ry * (o.flat ? 0.68 : 0.84), rnd), mats[0], { ...leafy, leafMass: true, step: st(0.2) });
m.poly(oval(x - rx * 0.1, y - ry * (o.flat ? 0.12 : 0.16), rx * 0.74, ry * (o.flat ? 0.52 : 0.66), rnd), mats[0], { ...leafy, leafMass: true, step: st(0.34) });
const n = Math.max(6, Math.round(rx * ry * 1.45 * (o.dense ?? 1)));
const MARKS = [[[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [1, 1]], [[0, 0]], [[0, 0], [1, 0], [0, 1]], [[1, 0], [0, 1]]];
const at = [];
for (let i = 0; i < n; i++) {
const a = rnd() * Math.PI * 2, q = Math.sqrt(rnd()) * 0.96;
let py = y + Math.sin(a) * ry * q - ry * 0.04;
if (o.flat) py = Math.min(py, y + ry * 0.3);
at.push([x + Math.cos(a) * rx * q, py]);
}
at.sort((p, q) => q[1] - p[1]);
for (const [px, py] of at) {
const up = (y - py) / ry, left = (x - px) / rx, mat = pick(rnd, mats);
const lvl = Math.max(0, Math.min(4, Math.round((0.42 + up * 0.3 + left * 0.16 + (rnd() - 0.5) * 0.28) * 4)));
const step = st(0.12 + lvl * 0.13), mk = MARKS[Math.floor(rnd() * MARKS.length)], bx = Math.round(px), by = Math.round(py);
for (const [dx, dy] of mk) m.dot(bx + dx, by + dy, mat, { clip: false, step, ...sw });
if (lvl >= 3 && rnd() < 0.35) m.dot(bx - 1, by - 1, mat, { clip: false, step: st(0.12 + Math.min(4, lvl + 1) * 0.13 + 0.06), ...sw });
}
const tufts = Math.round((rx + ry) * 0.6);
for (let i = 0; i < tufts; i++) {
const a = rnd() * Math.PI * 2, q = 0.9 + rnd() * 0.14, lx = x + Math.cos(a) * rx * q, ly = y + Math.sin(a) * ry * q * (o.flat && Math.sin(a) > 0 ? 0.64 : 1);
const lit = -Math.sin(a) * 0.7 - Math.cos(a) * 0.3;
m.poly(leaf(rnd, lx, ly, 0.8 + rnd() * 0.6), pick(rnd, mats), { ...leafy, step: st(0.42 + lit * 0.3) });
}
for (let i = 0; i < tufts * 0.25; i++) {
const a = rnd() * Math.PI * 2, q = 1.03 + rnd() * 0.12;
m.dot(x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q * (o.flat && Math.sin(a) > 0 ? 0.6 : 1), pick(rnd, mats), { clip: false, step: st(Math.sin(a) < 0 ? 0.62 : 0.3), ...sw });
}
if (o.bloom) for (let i = 0; i < n * 3 * o.bloom.rate; i++) {
const a = rnd() * Math.PI * 2, q = Math.sqrt(rnd()) * 0.85, bx = x + Math.cos(a) * rx * q, by = y + Math.sin(a) * ry * q * 0.85 - ry * 0.1;
m.dot(bx, by, o.bloom.mat, { clip: false, lum: 0.62 + rnd() * 0.33, ...sw });
if (rnd() < 0.35) m.dot(bx + 1, by, o.bloom.mat, { clip: false, lum: 0.5, ...sw });
}
return sw.sg;
}
function strand(m, rng, x, y, len, o = {}) {
const rnd = () => rng.next(), mat = o.mat || 'leaf', sw = { sa: o.amp ?? 1, sh: 1.2 + len * 0.07, sg: swayGroup() };
const ph = rnd() * 6, wv = 0.4 + rnd() * 0.6, tone = o.tone ?? 0;
const pts = [];
for (let k = 0; k <= Math.ceil(len / 3); k++) { const t = Math.min(1, (k * 3) / len); pts.push([x + Math.sin(ph + t * 4) * wv * t, y + t * len]); }
m.stroke(pts, [1.3, 1], mat, { tone: tone - 0.12, noOutline: true, tex: 0.5, ...sw });
const step = o.leaves ?? 2.2;
for (let d = 1.5, s = rnd() < 0.5 ? -1 : 1; d < len - (o.bloom ? len * 0.35 : 0); d += step + rnd(), s = -s) {
const t = d / len, lx = x + Math.sin(ph + t * 4) * wv * t + s * 0.9, ly = y + d;
m.poly(leaf(rnd, lx, ly, 0.9 + rnd() * 0.6 * (1 - t * 0.5)), mat, { shade: 'round', soft: true, noOutline: true, tex: 0.6, tone: tone + 0.02 - t * 0.14 + (rnd() - 0.5) * 0.1, ...sw });
}
if (o.bloom) {
const b0 = len * 0.6;
for (let d = b0; d <= len + 1; d += 1) {
const t = (d - b0) / Math.max(1, len + 1 - b0), w = 1.6 * (1 - t) + 0.4, cx = x + Math.sin(ph + (d / len) * 4) * wv * (d / len);
for (let i = -Math.round(w); i <= Math.round(w); i++) if (rnd() < 0.8) m.dot(cx + i, y + d, o.bloom, { clip: false, lum: 0.5 + rnd() * 0.4 - t * 0.12, ...sw });
}
}
return sw.sg;
}
function grove(rng, h, tw, o = {}) {
const m = new Model(), rnd = () => rng.next(), bark = o.bark || 'bark', style = o.style || 'dome';
const dir = o.dir ?? (rnd() < 0.5 ? -1 : 1), mats = o.mats || ['leaf'];
const th = h * (style === 'weep' ? 0.62 : style === 'tiers' ? 0.66 : style === 'sparse' ? 0.7 : 0.6);
const sw1 = (0.1 + rnd() * 0.1) * h, sw2 = (0.06 + rnd() * 0.1) * h;
const spine = bezier([0, 0], [dir * sw1, -th * 0.35], [-dir * sw2, -th * 0.7], [dir * (rnd() - 0.3) * h * 0.12, -th], 14);
const ws = spine.map((_, i) => Math.max(1.2, tw * (1 - (i / (spine.length - 1)) * 0.55) * (i === 0 ? 1.25 : 1)));
for (const s of [-1, 1]) m.stroke([[s * tw * 0.2, -tw * 0.7], [s * tw * 0.9, -1], [s * tw * 1.7, 1]], [tw * 0.45, tw * 0.25, 1.2], bark, { tone: s > 0 ? -0.08 : 0 });
m.stroke(spine, ws, bark, { tex: 0.35 });
m.line(/** @type {any} */ (spine.slice(1, -2).map((q, i) => [q[0] - ws[i + 1] * 0.28, q[1]])), bark, { lum: 0.8 });
m.line(/** @type {any} */ (spine.slice(1, -2).map((q, i) => [q[0] - ws[i + 1] * 0.12, q[1]])), bark, { lum: 0.66 });
m.line(/** @type {any} */ (spine.slice(2, -3).map((q, i) => [q[0] + ws[i + 2] * 0.3, q[1]])), bark, { lum: 0.14 });
for (let i = 1; i < spine.length - 2; i++) {
if (ws[i] < 3) continue;
const [ax, ay] = spine[i], [bx, by] = spine[i + 1], off = (i % 2 ? 0.05 : 0.18) * ws[i], mid = 0.4 + rnd() * 0.3;
m.line([[ax + off, ay], [ax + (bx - ax) * mid + off, ay + (by - ay) * mid]], bark, { lum: 0.24 });
}
const tops = [];
const nb = style === 'sparse' ? 2 + Math.round(rnd()) : style === 'tiers' ? 3 + Math.round(rnd()) : 3 + Math.round(rnd() * 2);
for (let b = 0; b < nb; b++) {
const t = 0.5 + (b / Math.max(1, nb - 1)) * 0.42, i = Math.min(spine.length - 2, Math.round(t * (spine.length - 1))), [sx, sy] = spine[i];
const side = (b % 2 ? 1 : -1) * dir, L = h * (style === 'tiers' ? 0.26 + rnd() * 0.14 : style === 'sparse' ? 0.2 + rnd() * 0.1 : 0.2 + rnd() * 0.14);
const a = style === 'tiers' ? 0.12 + rnd() * 0.25 : 0.35 + rnd() * 0.5, ex = sx + side * L * Math.cos(a), ey = sy - L * Math.sin(a);
m.stroke([[sx, sy], [sx + side * L * 0.4, sy - L * 0.08 + (rnd() - 0.3) * L * 0.2], [ex, ey]], [ws[i] * 0.6, Math.max(1, ws[i] * 0.3)], bark, { tex: 0.6 });
const r = h * (style === 'sparse' ? 0.1 + rnd() * 0.04 : style === 'tiers' ? 0.13 + rnd() * 0.04 : 0.12 + rnd() * 0.05);
tops.push([ex, ey - r * 0.2, r * (style === 'tiers' ? 1.3 : 1), r * (style === 'tiers' ? 0.5 : 0.72)]);
if (L > h * 0.24 && style !== 'sparse') {
const fx = sx + side * L * 0.55, fy = sy - L * 0.25, gx = fx + side * L * 0.18, gy = fy - L * 0.45;
m.stroke([[fx, fy], [gx, gy]], [Math.max(1, ws[i] * 0.32), 1], bark, {});
tops.push([gx, gy - r * 0.2, r * 0.75, r * 0.55]);
}
}
const top = spine[spine.length - 1], tr = h * (style === 'sparse' ? 0.12 : style === 'tiers' ? 0.15 : 0.17 + rnd() * 0.04);
tops.push([top[0], top[1] - tr * 0.3, tr * (style === 'tiers' ? 1.3 : 1.1), tr * (style === 'tiers' ? 0.55 : 0.75)]);
if (style === 'dome' || style === 'weep' || style === 'wisteria') {
const xs = tops.map((q) => q[0]), ys = tops.map((q) => q[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
const cw = (Math.max(...xs) - Math.min(...xs)) / 2 + 1, ch = (Math.max(...ys) - Math.min(...ys)) / 2 + 1;
for (let i = 0; i < 2 + Math.round(rnd() * 2); i++) {
const a = rnd() * Math.PI * 2, q = Math.sqrt(rnd()) * 0.8;
tops.push([cx + Math.cos(a) * cw * q, cy + Math.sin(a) * ch * q, h * (0.1 + rnd() * 0.05), h * (0.08 + rnd() * 0.03)]);
}
}
const amp = (/** @type {number} */ y) => 0.7 + Math.min(1, -y / h) * 0.5;
const hang = o.hang || (style === 'weep' ? { rate: 1, len: /** @type {[number, number]} */ ([h * 0.12, h * 0.4]) } : style === 'wisteria' ? { rate: 0.8, len: /** @type {[number, number]} */ ([6, 18]) } : null);
if (hang) for (const [x, y, rx, ry] of tops) {
const n = Math.round(rx * 0.7 * hang.rate);
for (let i = 0; i < n; i++) {
const u = style === 'weep' ? (Math.floor(rnd() * 4) / 3 - 0.5) * 1.5 + (rnd() - 0.5) * 0.3 : (rnd() - 0.5) * 1.7;
const sx = x + u * rx, sy = y + ry * (0.3 + rnd() * 0.4), L = hang.len[0] + rnd() * (hang.len[1] - hang.len[0]);
const bloom = style === 'wisteria' && o.bloom && rnd() < 0.7 ? o.bloom.mat : hang.bloom;
strand(m, rng, sx, sy, L, { mat: hang.mat || mats[0], amp: amp(y), bloom, tone: style === 'weep' ? 0.04 : -0.04 });
}
}
tops.sort((p, q) => q[1] - p[1]);
const bloom = style === 'wisteria' ? undefined : o.bloom;
for (const [x, y, rx, ry] of tops) cluster(m, rng, x, y, rx, ry, { mats, bloom, amp: amp(y), flat: style === 'tiers', dense: style === 'sparse' ? 0.7 : 1 });
return m;
}
return { swayGroup, leaf, cluster, strand, grove };
})();
// src/visual/env/objects.js
const __m20 = (() => {
const { Model, blade, PROFILES, bezier, lumpy, ellipse, polygon } = __m9;
const { cluster, strand, grove, swayGroup } = __m21;
const R = (rng) => () => rng.next();
function leafBlock(x, y, hw, hh, rnd) {
const c = Math.max(1, Math.round(Math.min(hw, hh) * 0.4)), j = () => Math.round((rnd() - 0.5) * 2);
const x0 = Math.round(x - hw) + j(), x1 = Math.round(x + hw) + j(), y0 = Math.round(y - hh) + j(), y1 = Math.round(y + hh) + j();
return /** @type {import('../geometry.js').Pt[]} */ ([
[x0 + c, y0], [x1 - c, y0], [x1 - c, y0 + c], [x1, y0 + c], [x1, y1 - c], [x1 - c, y1 - c], [x1 - c, y1],
[x0 + c, y1], [x0 + c, y1 - c], [x0, y1 - c], [x0, y0 + c], [x0 + c, y0 + c],
]);
}
function crown(m, rng, cx, cy, rx, ry, mat = 'leaf', o = {}) {
const rnd = R(rng), r = o.r ?? Math.max(2.5, Math.min(rx * 0.5, ry * 0.62, 9)), mats = [mat, ...(o.mats || []).filter((q) => q !== mat)];
m.poly(lumpy(cx, cy + r * 0.2, rx * 0.92, ry * 0.88, rnd, 0.06, 7), mat, { shade: 'flat', tex: 0.3, tone: -0.24, sa: (o.amp ?? 1) * 0.85, sg: swayGroup(), leafMass: true });
const sx = r * 1.5, sy = r * 1.15, clumps = [];
for (let row = -Math.ceil(ry / sy); row <= Math.ceil(ry / sy); row++) for (let col = -Math.ceil(rx / sx) - 1; col <= Math.ceil(rx / sx) + 1; col++) {
const x = cx + col * sx + ((row & 1) ? sx / 2 : 0) + (rng.next() - 0.5) * r * 0.25, y = cy + row * sy + (rng.next() - 0.5) * r * 0.2;
if (((x - cx) / (rx - r * 0.4)) ** 2 + ((y - cy) / (ry - r * 0.3)) ** 2 > 1) continue;
clumps.push([x, y]);
}
clumps.sort((a, b) => b[1] - a[1] || a[0] - b[0]);
for (const [x, y] of clumps) cluster(m, rng, x, y, r * 1.05, r * 0.9, { mats, bloom: o.bloom, amp: (o.amp ?? 1) * (0.9 + Math.max(0, (cy - y) / ry) * 0.2), tone: ((cx - x) / rx) * 0.04 });
return m;
}
function pad(m, rng, x, y, rx, ry, mat = 'leaf', o = {}) {
const mats = [mat, ...(o.mats || []).filter((q) => q !== mat)], amp = o.amp ?? 1;
cluster(m, rng, x, y + ry * 0.12, rx, ry * 0.8, { mats, amp: amp * 0.9, flat: true, dense: 0.8 });
const n = Math.max(2, Math.round(rx / (ry * 0.9)));
for (let i = 0; i < n; i++) {
const u = n === 1 ? 0 : i / (n - 1) - 0.5, bx = x + u * rx * 1.25, by = y - ry * (0.15 + (0.5 - Math.abs(u)) * 0.4), r = ry * (0.75 + rng.next() * 0.25);
cluster(m, rng, bx, by, r * 1.15, r * 0.85, { mats, amp, bloom: o.bloom, tone: -u * 0.06 });
}
const drips = o.drips ?? Math.round(rx / 4);
for (let i = 0; i < drips; i++) {
const dx = x + (rng.next() - 0.5) * rx * 1.4, L = 2 + rng.next() * ry * 1.6;
strand(m, rng, dx, y + ry * 0.55, L, { mat: o.drip || mat, amp, tone: o.drip ? 0 : 0.1, leaves: o.drip ? 3 : 2.2 });
}
return m;
}
function branchTree(rng, h, tw, o = {}) {
const m = new Model(), bark = o.bark || 'bark', leaf = o.leaf || 'leaf';
const shape = o.shape || ['tall', 'spread', 'lean'][Math.floor(rng.next() * 3)], dir = o.dir ?? (rng.next() < 0.5 ? -1 : 1);
const th = shape === 'spread' ? h * 0.62 : shape === 'tall' ? h * 0.86 : h * 0.8;
const w1 = shape === 'lean' ? h * 0.14 : h * 0.05, w2 = shape === 'lean' ? -h * 0.04 : -h * 0.05;
const lean = shape === 'lean' ? h * 0.16 : (rng.next() - 0.5) * h * 0.1;
const spine = bezier([0, 0], [dir * w1, -th * 0.35], [dir * w2, -th * 0.7], [dir * lean, -th], 14);
const ws = spine.map((_, i) => Math.max(1.2, tw * (1 - (i / (spine.length - 1)) * 0.55) * (i === 0 ? 1.2 : 1)));
for (const s of [-1, 1]) m.stroke([[s * tw * 0.2, -tw * 0.7], [s * tw * 0.9, -1], [s * tw * 1.6, 1]], [tw * 0.45, tw * 0.25, 1.2], bark, { tone: s > 0 ? -0.08 : 0 });
m.stroke(spine, ws, bark, { tex: 0.7 });
m.line(/** @type {any} */ (spine.slice(1, -2).map((q, i) => [q[0] - ws[i + 1] * 0.25, q[1]])), bark, { lum: 0.78 });
const pads = [];
const nb = shape === 'tall' ? 3 + Math.round(rng.next()) : shape === 'spread' ? 2 + Math.round(rng.next()) : 2 + Math.round(rng.next() * 2);
for (let b = 0; b < nb; b++) {
const t = shape === 'tall' ? 0.3 + (b / Math.max(1, nb - 1)) * 0.55 : shape === 'spread' ? 0.55 + (b / Math.max(1, nb - 1)) * 0.35 : 0.45 + (b / Math.max(1, nb - 1)) * 0.4;
const i = Math.min(spine.length - 2, Math.round(t * (spine.length - 1))), [sx, sy] = spine[i], side = (b % 2 ? 1 : -1) * dir;
const L = h * (shape === 'spread' ? 0.28 + rng.next() * 0.12 : shape === 'tall' ? 0.16 + rng.next() * 0.08 : 0.2 + rng.next() * 0.12);
const a = (0.25 + rng.next() * 0.45), ex = sx + side * L * Math.cos(a), ey = sy - L * Math.sin(a);
const pts = /** @type {[number, number][]} */ ([[sx, sy], [sx + side * L * 0.45, sy - L * 0.05 - (rng.next() - 0.3) * L * 0.25], [ex, ey]]);
m.stroke(pts, [ws[i] * 0.6, Math.max(1, ws[i] * 0.28)], bark, { tex: 0.5 });
const pr = h * (shape === 'tall' ? 0.14 + rng.next() * 0.04 : 0.16 + rng.next() * 0.05);
pads.push([ex, ey - pr * 0.25, pr, pr * 0.62]);
if (L > h * 0.24) {
const fx = sx + side * L * 0.55, fy = sy - L * 0.3, gx = fx + side * L * 0.25, gy = fy - L * 0.45;
m.stroke([[fx, fy], [gx, gy]], [Math.max(1, ws[i] * 0.35), 1], bark, {});
pads.push([gx, gy - pr * 0.25, pr * 0.8, pr * 0.52]);
}
}
const top = spine[spine.length - 1], tr = h * (shape === 'tall' ? 0.17 : 0.2 + rng.next() * 0.05);
pads.push([top[0], top[1] - tr * 0.3, tr, tr * 0.62]);
pads.sort((p, q) => q[1] - p[1]);
for (const [x, y, rx, ry] of pads) pad(m, rng, x, y, rx, ry, leaf, { drip: o.drip, mats: o.mats, bloom: o.bloom, amp: 0.7 + Math.min(1, -y / h) * 0.5 });
return m;
}
const GROVES = { gnarl: 'dome', tiers: 'tiers', willow: 'weep', wisteria: 'wisteria', sparse: 'sparse' };
function tree(rng, kind, h, tw, o = {}) {
const look = o.look || {};
if (kind === 'oak' || kind === 'birch') return branchTree(rng, h, tw, { ...o, ...look, drip: look.hang?.mat, shape: o.shape || (kind === 'birch' ? 'tall' : undefined) });
if (GROVES[kind]) return grove(rng, h, tw, { ...o, ...look, hang: kind === 'willow' || kind === 'wisteria' ? undefined : look.hang, style: GROVES[kind] });
const m = new Model(), lean = (o.lean ?? (rng.next() - 0.5) * 0.15) * h;
const trunkTop = kind === 'pine' ? h * 0.95 : kind === 'dead' ? h * 0.75 : h * 0.55;
const spine = bezier([0, 0], [0, -trunkTop * 0.4], [lean * 0.6, -trunkTop * 0.75], [lean, -trunkTop], 12);
const ws = spine.map((_, i) => tw * (1 - (i / spine.length) * (kind === 'pine' ? 0.8 : 0.45)) * (i === 0 ? 1.25 : 1));
for (const s of [-1, 1]) m.stroke([[s * tw * 0.2, -tw * 0.6], [s * tw * 0.9, -1], [s * tw * 1.5, 1]], [tw * 0.45, tw * 0.25, 1.2], o.bark || 'bark', { tone: s > 0 ? -0.08 : 0 });
m.stroke(spine, ws, o.bark || 'bark', { tex: 0.5 });
for (let k = 0; k < Math.max(1, Math.round(tw / 3)); k++) {
const f = (k + 0.5) / Math.max(1, Math.round(tw / 3)) - 0.5, pts = [];
for (let i = 1; i < spine.length - 1; i += 1) pts.push([spine[i][0] + f * ws[i] * 0.7 + (rng.next() - 0.5) * 0.8, spine[i][1]]);
m.line(/** @type {any} */ (pts), o.bark || 'bark', { lum: 0.12 });
}
const top = spine[spine.length - 1];
if (kind === 'dead') {
branch(m, rng, top[0], top[1], -Math.PI / 2, h * 0.3, tw * 0.6, 3, o.bark || 'bark');
branch(m, rng, spine[6][0], spine[6][1], -Math.PI / 2 - 0.9, h * 0.25, tw * 0.45, 2, o.bark || 'bark');
branch(m, rng, spine[8][0], spine[8][1], -Math.PI / 2 + 0.8, h * 0.22, tw * 0.4, 2, o.bark || 'bark');
return m;
}
if (kind === 'pine') {
const tiers = Math.max(4, Math.round(h / 9));
for (let i = 0; i < tiers; i++) {
const t = i / (tiers - 1), y = -h * 0.28 - t * h * 0.7, w = h * 0.3 * (1 - t * 0.85) + 2;
const pts = [[lean * (0.3 + t * 0.7) - w, y + h * 0.06], [lean * (0.3 + t * 0.7), y - h * 0.12], [lean * (0.3 + t * 0.7) + w, y + h * 0.06]];
for (let k = 5; k >= 1; k--) pts.push([lean * (0.3 + t * 0.7) - w + (k / 6) * w * 2, y + h * 0.06 - (k % 2) * h * 0.025]);
m.poly(/** @type {any} */ (pts), o.leaf || 'leaf', { shade: 'fold', tex: 1.4, tone: -0.04 + t * 0.06, sa: 0.3 + t * 0.6, sg: swayGroup() });
}
return m;
}
const cw = kind === 'birch' ? h * 0.24 : h * 0.36;
for (const s of [-1, 1]) m.stroke([[top[0], top[1] + 3], [top[0] + s * cw * 0.35, top[1] - h * 0.08], [top[0] + s * cw * 0.6, top[1] - h * 0.18]], [tw * 0.5, tw * 0.25], o.bark || 'bark', {});
const cy = top[1] - h * 0.2;
crown(m, rng, top[0], cy, cw, h * (kind === 'birch' ? 0.3 : 0.28), o.leaf || 'leaf', look);
if (kind === 'birch') for (let i = 2; i < spine.length - 1; i += 2) m.line([[spine[i][0] - ws[i] * 0.4, spine[i][1]], [spine[i][0] + ws[i] * 0.1, spine[i][1]]], o.bark || 'bark', { lum: 0.08 });
return m;
}
function branch(m, rng, x, y, ang, len, w, depth, mat) {
const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
m.stroke([[x, y], [(x + ex) / 2 + (rng.next() - 0.5) * len * 0.2, (y + ey) / 2], [ex, ey]], [w, w * 0.6], mat, { noOutline: w < 2.5 });
if (depth > 0) for (const s of [-1, 1]) branch(m, rng, ex, ey, ang + s * (0.35 + rng.next() * 0.35), len * (0.55 + rng.next() * 0.2), Math.max(1, w * 0.6), depth - 1, mat);
return m;
}
function bush(rng, rx, ry, o = {}) {
const m = new Model();
crown(m, rng, 0, -ry * 0.7, rx, ry, o.leaf || 'leaf', { amp: 0.4, mats: o.mats });
if (o.dots) for (let i = 0; i < rx * 0.8; i++) {
const a = Math.PI + rng.next() * Math.PI, q = Math.sqrt(rng.next()) * 0.8;
m.dot(Math.cos(a) * rx * q, -ry * 0.7 + Math.sin(a) * ry * q * 0.8, o.dots, { lum: rng.next() < 0.5 ? 0.85 : 0.55 });
}
return m;
}
function boulder(rng, rx, ry, o = {}) {
const m = new Model();
m.poly(lumpy(0, -ry * 0.8, rx, ry, R(rng), 0.2, 6), o.rock || 'rock', { shade: 'round', tex: 1.4 });
for (let i = 0; i < Math.max(1, rx / 5); i++) {
const x = (rng.next() - 0.5) * rx * 1.2, y = -ry * (0.4 + rng.next() * 0.6);
m.line([[x, y], [x + (rng.next() - 0.5) * 3, y + ry * 0.3], [x + (rng.next() - 0.5) * 3, y + ry * 0.55]], o.rock || 'rock', { lum: 0.1 });
}
if (o.moss) for (let i = 0; i < rx * 1.5; i++) {
const x = (rng.next() - 0.5) * rx * 1.4, y = -ry * 1.6 + rng.next() * ry * 0.7;
m.dot(x, y, o.moss, { lum: 0.4 + rng.next() * 0.5 });
}
return m;
}
function reeds(rng, h, n, o = {}) {
const m = new Model();
for (let i = 0; i < n; i++) {
const x = (i / Math.max(1, n - 1) - 0.5) * n * 1.3 + (rng.next() - 0.5);
const L = h * (0.55 + rng.next() * 0.45), a = -Math.PI / 2 + (x / (n * 1.3)) * 0.8 + (rng.next() - 0.5) * 0.2;
m.poly(blade([x, 0], a, L, Math.max(0.8, L * 0.05), PROFILES.linear, { curl: (rng.next() - 0.5) * 0.5 }), o.leaf || 'reed', { shade: 'fold', tone: i % 2 ? -0.06 : 0.04 });
if (o.heads && rng.next() < o.heads) {
const tx = x + Math.cos(a) * L * 0.92, ty = Math.sin(a) * L * 0.92;
m.ellipse(tx, ty + 2, 1.3, 3, o.head || 'cattail', { shade: 'round' });
}
}
return m;
}
function fern(rng, size, o = {}) {
const m = new Model(), n = 5 + Math.round(rng.next() * 2);
for (let f = 0; f < n; f++) {
const a = -Math.PI / 2 + (f / (n - 1) - 0.5) * 2.6;
const pts = [];
for (let i = 0; i <= 8; i++) { const t = i / 8, bend = t * t * 0.9 * Math.sign(a + Math.PI / 2 || 1); pts.push([Math.cos(a + bend) * size * t, Math.sin(a + bend) * size * t * 0.85]); }
m.stroke(/** @type {any} */ (pts), [1.4, 0.8], o.leaf || 'leaf', { noOutline: true, tone: -0.1 });
for (let i = 2; i < 8; i++) {
const q = /** @type {[number, number]} */ (pts[i]), s = 1.8 * (1 - i / 10);
m.poly(blade(q, a - 1.2, size * 0.18 * (1 - i / 10) + 1, s, PROFILES.lance), o.leaf || 'leaf', { shade: 'fold', tone: 0.04 });
m.poly(blade(q, a + 1.2, size * 0.18 * (1 - i / 10) + 1, s, PROFILES.lance), o.leaf || 'leaf', { shade: 'fold', tone: -0.04 });
}
}
return m;
}
function tuft(rng, h, o = {}) {
const m = new Model();
for (let i = 0; i < 4; i++) {
const a = -Math.PI / 2 + (i - 1.5) * 0.35 + (rng.next() - 0.5) * 0.2;
m.line([[i - 1.5, 0], [i - 1.5 + Math.cos(a) * h, Math.sin(a) * h * (0.7 + rng.next() * 0.3)]], o.leaf || 'leaf', { clip: false, lum: i % 2 ? 0.88 : 0.18 });
}
return m;
}
function log(rng, len, r, o = {}) {
const m = new Model(), bark = o.bark || 'bark', wood = o.wood || 'wood', rnd = R(rng);
const x0 = -len / 2 + r * 0.6, x1 = len / 2 - r * 0.6, sag = (rng.next() - 0.5) * 1.2;
const hw = (/** @type {number} */ t) => r * (1.05 - 0.18 * t);
const pts = [];
const ws = [];
for (let i = 0; i <= 8; i++) {
const t = i / 8;
pts.push([x0 + t * (x1 - x0), -hw(t) + Math.sin(t * Math.PI) * sag]);
ws.push(hw(t) * 2);
}
const at = (/** @type {number} */ t) => { const f = t * 8, i = Math.min(7, Math.floor(f)), u = f - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]; };
for (const [dy, a, l] of [[0.55, 2.7, 1.1], [0.1, 3.0, 1.3], [-0.45, 3.4, 0.9]]) {
const bx = x0 + r * 0.2, by = pts[0][1] + dy * r, ex = bx + Math.cos(a) * r * l, ey = Math.min(-0.5, by - Math.sin(a) * r * l * 0.4);
m.stroke([[bx, by], [ex, ey]], [r * 0.75, r * 0.3], bark, { tex: 1, tone: -0.06 });
}
m.stroke(pts, ws, bark, { tex: 1.2 });
const bt = 0.45 + rng.next() * 0.2, [bxp, byp] = at(bt), bl = r * (0.9 + rng.next() * 0.4);
const tip = /** @type {import('../geometry.js').Pt} */ ([bxp + bl * 0.6, byp - hw(bt) - bl * 0.75]);
m.stroke([[bxp - r * 0.1, byp - hw(bt) * 0.4], tip], [r * 0.8, r * 0.5], bark, { tex: 1 });
m.ellipse(tip[0], tip[1], r * 0.28, r * 0.2, wood, { shade: 'flat', tone: 0.05 });
for (const [v, lum] of [[-0.35, 0.42], [0.15, 0.34], [0.55, 0.28]]) {
let t = rng.next() * 0.08;
while (t < 0.94) {
const l = (0.06 + rng.next() * 0.1), t2 = Math.min(0.96, t + l);
const [ax, ay] = at(t), [bx2, by2] = at(t2);
m.line([[ax, ay + v * hw(t)], [bx2, by2 + v * hw(t2) + (rnd() < 0.3 ? 1 : 0)]], bark, { lum });
t = t2 + 0.03 + rng.next() * 0.08;
}
}
for (let t = 0.05; t < 0.9; t += 0.1 + rng.next() * 0.1) {
const [ax, ay] = at(t), [bx2, by2] = at(Math.min(0.95, t + 0.05 + rng.next() * 0.06));
m.line([[ax, ay - hw(t) * 0.72], [bx2, by2 - hw(t) * 0.72]], bark, { lum: 0.86 });
}
const ex = x1 + hw(1) * 0.35, ey = pts[8][1], fr = hw(1);
m.ellipse(ex, ey, fr * 0.62, fr * 1.0, bark, { shade: 'flat', tone: -0.12, soft: true });
m.ellipse(ex + 0.3, ey, fr * 0.5, fr * 0.84, wood, { shade: 'flat', tone: 0.08, noOutline: true });
m.ellipse(ex + 0.3, ey, fr * 0.3, fr * 0.5, wood, { shade: 'flat', tone: -0.1, noOutline: true });
m.ellipse(ex + 0.3, ey, fr * 0.14, fr * 0.22, wood, { shade: 'flat', tone: 0.04, noOutline: true });
m.line([[ex + 0.3, ey], [ex + fr * 0.3, ey - fr * 0.6]], wood, { lum: 0.15 });
if (o.moss) {
for (let k = 0, n = 1 + Math.round(rng.next()); k < n; k++) {
const t = 0.12 + (k / n) * 0.6 + rng.next() * 0.15, [mx, my] = at(t), mw = len * (0.1 + rng.next() * 0.08), top = my - hw(t);
m.poly(lumpy(mx, top + 0.8, mw, 1.6, rnd, 0.25, 6), o.moss, { shade: 'round', tex: 0.6, tone: 0.08 });
for (let i = 0; i < mw * 0.8; i++) {
const dx = (rnd() - 0.5) * mw * 1.6, dl = 1 + Math.floor(rnd() * hw(t) * 0.7);
m.line([[mx + dx, top + 1], [mx + dx, top + 1 + dl]], o.moss, { lum: 0.3 + rnd() * 0.3 });
}
}
}
return m;
}
function stump(rng, w, h, o = {}) {
const m = new Model();
m.poly([[-w / 2 - 2, 0], [-w / 2, -h], [w / 2, -h], [w / 2 + 2, 0]], o.bark || 'bark', { shade: 'round', tex: 1.5 });
m.ellipse(0, -h, w / 2, Math.max(1.5, w * 0.18), o.wood || 'wood', { shade: 'flat' });
m.ellipse(0, -h, w / 4, Math.max(0.8, w * 0.09), o.wood || 'wood', { shade: 'flat', tone: -0.2 });
return m;
}
function mushroom(rng, h, r, o = {}) {
const m = new Model(), stem = o.stem || 'stem', cap = o.cap || 'cap', lean = (rng.next() - 0.5) * h * 0.3;
const spine = bezier([0, 0], [0, -h * 0.4], [lean * 0.5, -h * 0.8], [lean, -h], 10);
for (const s of [-1, 1]) m.stroke([[s * r * 0.08, -3], [s * r * 0.3, 0]], [r * 0.2, 1.2], stem, { tone: s > 0 ? -0.1 : 0 });
m.stroke(spine, spine.map((_, i) => Math.max(1.5, r * 0.3 * (1 - (i / spine.length) * 0.3))), stem, { tex: 0.6 });
m.poly(lumpy(lean, -h + r * 0.1, r * 0.92, r * 0.16, R(rng), 0.05, 6), cap, { shade: 'flat', tone: -0.35 });
const dome = [];
for (let i = 0; i <= 14; i++) { const a = Math.PI + (i / 14) * Math.PI; dome.push([lean + Math.cos(a) * r, -h + Math.sin(a) * r * 0.6 * (1 + (rng.next() - 0.5) * 0.06)]); }
m.poly(dome, cap, { shade: 'round', tex: 0.5 });
for (let i = 0; i < Math.round(r / 3); i++) {
const u = (rng.next() - 0.5) * 1.4, v = 0.25 + rng.next() * 0.5;
m.ellipse(lean + u * r * 0.7, -h - v * r * 0.5, 1.3, 1, o.spot || stem, { shade: 'flat', tone: 0.2, noOutline: true });
}
return m;
}
function cloud(rng, w, h, mat = 'cloud') {
const m = new Model(), n = Math.max(3, Math.round(w / 9));
for (let i = 0; i < n; i++) {
const x = (i / (n - 1) - 0.5) * w * 0.8, r = h * (0.45 + Math.sin((i / (n - 1)) * Math.PI) * 0.45) * (0.8 + rng.next() * 0.3);
m.poly(lumpy(x, -r * 0.8, r * 1.2, r, R(rng), 0.12, 6), mat, { shade: 'round', tex: 0.5, noOutline: true });
}
m.poly(ellipse(0, -h * 0.25, w * 0.5, h * 0.25), mat, { shade: 'round', tone: -0.1, noOutline: true });
return m;
}
function beam(m, a, b, w, mat = 'timber') {
m.stroke([a, b], w, mat, { shade: 'cyl', tex: 1.2 });
return m;
}
function crane(rng, h) {
const m = new Model();
beam(m, [0, 0], [0, -h], 3);
beam(m, [-4, 0], [0, -h * 0.4], 2);
beam(m, [-h * 0.15, -h + 1], [h * 0.55, -h - 3], 2.5);
beam(m, [0, -h * 0.75], [h * 0.3, -h - 1], 1.6);
m.line([[h * 0.5, -h - 2], [h * 0.5, -h * 0.45]], 'rope', { clip: false, lum: 0.4 });
m.poly(polygon(h * 0.5, -h * 0.4, 3.2, 5, 0.3, R(rng), 0.3, 0.8), 'rock', { shade: 'round' });
return m;
}
function ladder(h, lean = 0.12) {
const m = new Model(), dx = h * lean;
beam(m, [-3, 0], [-3 + dx, -h], 1.4);
beam(m, [3, 0], [3 + dx, -h], 1.4);
for (let y = 3; y < h; y += 4) m.stroke([[-3 + dx * (y / h), -y], [3 + dx * (y / h), -y]], 1, 'timber', { noOutline: true });
return m;
}
function cart(rng, w) {
const m = new Model();
m.poly([[-w / 2, -w * 0.55], [w / 2, -w * 0.55], [w / 2 - 2, -w * 0.18], [-w / 2 + 2, -w * 0.18]], 'timber', { shade: 'round' });
for (let i = 1; i < 4; i++) m.line([[-w / 2 + (i * w) / 4, -w * 0.53], [-w / 2 + (i * w) / 4, -w * 0.2]], 'timber', { lum: 0.1 });
m.poly(lumpy(0, -w * 0.58, w * 0.45, w * 0.16, R(rng), 0.4, 6), 'ore', { shade: 'round', tex: 2 });
for (const s of [-1, 1]) { m.ellipse(s * w * 0.3, -w * 0.14, w * 0.13, w * 0.13, 'metal', {}); m.dot(s * w * 0.3, -w * 0.14, 'metal', { lum: 0.95 }); }
return m;
}
function crate(s) {
const m = new Model();
m.poly([[-s / 2, 0], [-s / 2, -s], [s / 2, -s], [s / 2, 0]], 'timber', { shade: 'round' });
m.line([[-s / 2 + 1, -1], [s / 2 - 1, -s + 1]], 'timber', { lum: 0.15 });
m.line([[-s / 2 + 1, -s / 2], [s / 2 - 1, -s / 2]], 'timber', { lum: 0.85 });
return m;
}
function fence(len, h, gap = 14) {
const m = new Model();
for (const y of [-h * 0.75, -h * 0.4]) beam(m, [-len / 2, y], [len / 2, y + 1], 1.8);
for (let x = -len / 2; x <= len / 2; x += gap) beam(m, [x, 1], [x, -h], 2.4);
return m;
}
function skep(s) {
const m = new Model();
beam(m, [-s * 0.6, 0], [s * 0.6, 0], 2);
m.poly(lumpy(0, -s * 0.6, s * 0.5, s * 0.62, () => 0.5, 0, 3), 'straw', { shade: 'round' });
for (let i = 1; i < 4; i++) m.line([[-s * 0.48, -s * 0.2 * i - 1], [s * 0.48, -s * 0.2 * i - 1]], 'straw', { lum: 0.2 });
m.ellipse(0, -s * 0.2, 1.2, 1, 'straw', { shade: 'flat', tone: -0.5 });
return m;
}
function basalt(rng, w, h) {
const m = new Model();
const x0 = -w / 2, x1 = w / 2;
m.poly([[x0, 0], [x0, -h], [x0 + w * 0.3, -h - w * 0.2], [x1, -h], [x1, 0]], 'rock', { shade: 'facet', lum: 0.42 });
m.poly([[x0, 0], [x0, -h], [x0 + w * 0.3, -h + w * 0.05], [x0 + w * 0.3, 0]], 'rock', { shade: 'facet', lum: 0.62 });
m.poly([[x0, -h], [x0 + w * 0.3, -h - w * 0.2], [x1, -h], [x0 + w * 0.3, -h + w * 0.05]], 'rock', { shade: 'facet', lum: 0.78 });
for (let i = 0; i < 2; i++) { const y = -h * (0.3 + rng.next() * 0.5); m.line([[x0 + 1, y], [x1 - 1, y + 1]], 'rock', { lum: 0.1 }); }
return m;
}
function spire(rng, h, mat = 'gem') {
const m = new Model(), n = 2 + Math.round(rng.next() * 2);
for (let i = 0; i < n; i++) {
const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.35, L = h * (i === Math.floor(n / 2) ? 1 : 0.6), w = L * 0.28;
const c = Math.cos(a), s = Math.sin(a), px = -s, py = c, x = (i - (n - 1) / 2) * 2;
const at = (u, v) => /** @type {[number, number]} */ ([x + c * u + px * v, s * u + py * v]);
m.poly([at(0, -w / 2), at(L * 0.75, -w / 2), at(L, 0), at(L * 0.75, 0), at(0, 0)], mat, { shade: 'facet', lum: 0.8 });
m.poly([at(0, 0), at(L * 0.75, 0), at(L, 0), at(L * 0.75, w / 2), at(0, w / 2)], mat, { shade: 'facet', lum: 0.42 });
}
return m;
}
function cairn(rng, s) {
const m = new Model();
for (let i = 0; i < 3; i++) m.poly(lumpy(0, -s * 0.3 - i * s * 0.55, s * (0.7 - i * 0.15), s * 0.32, R(rng), 0.2, 5), 'rock', { shade: 'round', tone: i * 0.04 });
return m;
}
function scaffold(rng, w, h) {
const m = new Model();
for (const x of [-w / 2, w / 2]) beam(m, [x, 1], [x, -h - 6], 2.4);
beam(m, [-w / 2 - 3, -h], [w / 2 + 3, -h], 2.6);
beam(m, [-w / 2, -h - 6], [w / 2, -h - 6], 1.4);
beam(m, [-w / 2, -2], [w / 2, -h + 2], 1.6);
if (rng.next() < 0.6) beam(m, [w / 2, -2], [-w / 2, -h + 2], 1.6);
if (h > 20) beam(m, [-w / 2, -h / 2], [w / 2, -h / 2], 1.6);
return m;
}
function wheel(rng, r, h) {
const m = new Model();
beam(m, [-r * 0.7, 0], [0, -h], 2.4); beam(m, [r * 0.7, 0], [0, -h], 2.4);
const n = 16, pts = [];
for (let i = 0; i <= n; i++) pts.push([Math.cos((i / n) * Math.PI * 2) * r, -h + Math.sin((i / n) * Math.PI * 2) * r]);
for (let i = 0; i < n; i++) beam(m, pts[i], pts[i + 1], 1.8);
for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI + rng.next() * 0.1; beam(m, [Math.cos(a) * r, -h + Math.sin(a) * r], [-Math.cos(a) * r, -h - Math.sin(a) * r], 1.2); }
m.ellipse(0, -h, 1.8, 1.8, 'metal', {});
return m;
}
return { leafBlock, crown, pad, branchTree, tree, branch, bush, boulder, reeds, fern, tuft, log, stump, mushroom, cloud, beam, crane, ladder, cart, crate, fence, skep, basalt, spire, cairn, scaffold, wheel };
})();
// src/visual/env/trees.js
const __m22 = (() => {
const { branchTree, tree } = __m20;
const { Rng } = __m10;
const { pack, hex } = __m6;
function treeRow(cv, rng, pal, o) {
const haze = pack(hex(o.haze));
for (let x = rng.int(-6, 6); x < cv.W + 10; x += rng.int(o.gap[0], o.gap[1])) {
const h = rng.int(o.h[0], o.h[1]), xi = Math.max(0, Math.min(cv.W - 1, x));
const m = o.kind ? tree(rng, o.kind, h, Math.max(2, h / 16), { look: o.look }) : branchTree(rng, h, Math.max(2, h / 12), { shape: o.shape || 'tall', mats: o.look?.mats });
cv.stamp(m, pal, x, Math.round(o.line[xi]) + (o.dy ?? 0), { haze: [haze, o.fade], outline: false, sway: o.still ? 0 : 1 - o.fade * 0.8, claim: o.still ? 1 : 0 });
}
}
function terrainTrees(cv, rng, pal, o) {
const W = cv.W, H = cv.H, S = cv.solid, gap = o.gap ?? 22, [xa, xb] = o.x || [4, W - 5];
const spots = [];
for (let y = 20; y < H - 2; y++) for (let x = xa; x <= xb; x++) {
const k = y * W + x;
if (!S[k] || S[k - W] || cv.liquid[k - W] || cv.rock[k - W]) continue;
if (!o.ledges && cv.ground && y < cv.ground[x] - 4) continue;
let wet = false;
for (let i = -5; i <= 5 && !wet; i++) wet = x + i >= 0 && x + i < W && (cv.liquid[k - W + i] || cv.liquid[k + i]);
if (!wet) spots.push([x, y]);
}
const out = [];
for (let tries = 0; tries < Math.min(60, Math.max(30, o.n * 8)) && out.length < o.n && spots.length; tries++) {
const [x, y] = spots[Math.floor(rng.next() * spots.length)];
if (out.some(([a, b]) => Math.abs(a - x) < gap && Math.abs(b - y) < 30)) continue;
const kind = o.kinds[Math.floor(rng.next() * o.kinds.length)], shape = o.shapes ? o.shapes[Math.floor(rng.next() * o.shapes.length)] : undefined;
const h0 = rng.int(o.h[0], o.h[1]), seed = rng.int(0, 1e9);
for (let f = 1; f >= 0.45; f *= 0.8) {
const h = Math.round(h0 * f), tw = Math.max(2, Math.round(h / 11)), fy = y + 2;
const m = tree(new Rng(seed), kind, h, tw, { shape, look: o.look });
const ok = cv.stamp(m, pal, x, fy, {
roots: [Math.max(4, tw * 1.5), 2], dark: o.dark,
test: (p, X, Y) => {
for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) {
if (!(p.px[j * p.w + i] >>> 24)) continue;
const xx = X + i, yy = Y + j;
if (yy < 1 || xx < 0 || xx >= W) return false;
if (yy >= H) continue;
const k = yy * W + xx;
if ((S[k] && yy < fy - 3 - tw) || cv.rock[k] || cv.liquid[k] || cv.trees[k] || cv.props[k]) return false;
}
return true;
},
});
if (!ok) continue;
const p = ok.raster.pix;
for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) {
const xx = ok.x + i, yy = ok.y + j;
if (xx >= 0 && yy >= 0 && xx < W && yy < H && p.px[j * p.w + i] >>> 24) cv.trees[yy * W + xx] = 1;
}
out.push([x, fy, h]);
break;
}
}
return out;
}
return { treeRow, terrainTrees };
})();
// src/visual/env/meadow-vista.js
const __m23 = (() => {
const { sky } = __m2;
const { palette, vary, lx } = __m19;
const { silhouette, mountains, treeShape, glow } = __m13;
const { fog } = __m11;
const { cloud } = __m20;
const { pack } = __m6;
function meadowPalette(s) {
return vary(palette({
leaf: ['#5aa62a', { spread: 0.85, warm: 0.6 }], leaf2: ['#7ab42c', { spread: 0.8, warm: 0.6 }], bloom: ['#f0d040', { spread: 0.4 }], bark: '#4e3420', rock: '#7a7a72', cloud: ['#c8d4e4', { spread: 0.3, cool: 0.5 }],
timber: '#6a4a2e', straw: ['#c8a050', { spread: 0.45 }], moss: '#5a8a34',
}), s('pal'), 1);
}
function paintMeadowVista(cv, s, pal) {
const W = cv.W;
sky(cv, 0, 160, ['#2a5aa0', '#4a82c4', '#86b4dc', '#cfe2e8'], 10);
const sx = lx(cv, 230) + s('sun').int(-50, 50), sy = 34;
for (let y = sy - 10; y <= sy + 10; y++) for (let x = sx - 10; x <= sx + 10; x++) if (Math.hypot(x - sx, y - sy) <= 9.5) cv.set(x, y, Math.hypot(x - sx, y - sy) < 7.5 ? pack([1, 0.98, 0.86]) : pack([1, 0.92, 0.66]));
glow(cv, sx, sy, 70, [1, 0.92, 0.7], 0.35);
const cr = s('clouds');
for (let i = 0; i < 4 + cr.int(0, 2); i++) cv.stamp(cloud(cr, cr.int(30, 70), cr.int(8, 14)), pal, cr.int(40, W - 40), cr.int(26, 70), { outline: false, texture: 0 });
mountains(cv, { base: 118, amp: 44, n: 7, seed: s('h1').int(0, 1e9), fill: '#4e6c98', lit: '#6a88b4', dark: '#3e5882' });
fog(cv, '#9ab8d0', 96, 140, 0.25, s('haze').int(0, 1e9));
const wood = silhouette(cv, { base: 124, amp: 8, freq: 0.014, seed: s('h2').int(0, 1e9), fill: '#1e3e30', rim: '#2a5038' });
const tr = s('far');
for (let x = 4; x < W; x += tr.int(5, 12)) treeShape(cv, x, wood[x] + 2, tr.int(12, 24), tr.next() < 0.4 ? 'pine' : 'oak', tr.next() < 0.5 ? '#1e3e30' : '#24482f', tr.int(0, 1e9));
fog(cv, '#9ab8b0', 118, 150, 0.18, s('haze2').int(0, 1e9));
const hills = silhouette(cv, { base: 140, amp: 6, freq: 0.02, seed: s('h3').int(0, 1e9), fill: '#2e5a32', rim: '#3e7238' });
const nr = s('near');
for (let x = nr.int(0, 10); x < W; x += nr.int(14, 30)) treeShape(cv, x, hills[x] + 3, nr.int(20, 34), nr.next() < 0.25 ? 'pine' : 'oak', nr.next() < 0.5 ? '#2e5e30' : '#346a36', nr.int(0, 1e9));
return [sx, sy];
}
return { meadowPalette, paintMeadowVista };
})();
// src/visual/env/meadow.js
const __m18 = (() => {
const { streamOf, lx } = __m19;
const { heights, dip, raise, fillSolid, blob, paintTerrain, pool, markOpen, drips, ledges } = __m13;
const { caveFrame, vines, moss, veins, WATER_VEINS } = __m11;
const { fence, skep, boulder } = __m20;
const { terrainTrees } = __m22;
const { Model, lumpy } = __m9;
const { meadowPalette, paintMeadowVista } = __m23;
function compose(cv, seed) {
const W = cv.W, H = cv.H, s = (p) => streamOf(seed, 'meadow', p);
const pal = meadowPalette(s);
const [sx, sy] = paintMeadowVista(cv, s, pal);
const fs = s('frame'), cave = fs.next() < 0.25;
if (cave) {
const o0 = fs.int(40, 80), o1 = W - fs.int(30, 70);
const frame = caveFrame(cv, {
seed: fs.int(0, 1e9), stones: ['#4a3e30', '#3e3428', '#4a4a34'], mortar: '#140e0a', dark: 0.35, roof: [40, 70], walls: [26, 22], open: [o0, o1],
stal: { n: 10, len: [4, 18], w: [2, 5] }, lip: ['#5a9a34', '#3a6e26'],
});
vines(cv, frame.roof, { cols: ['#5a9a30', '#3e7226', '#2a5020'], leaf: '#6ab83a', flower: '#ff9fc7', seed: fs.int(0, 1e9), rate: 0.3, len: [4, 50] });
}
const ts = s('terrain'), top = heights(W, ts.int(0, 1e9), { base: 166, amp: 10, freq: 0.01 });
const kx = ts.int(40, W - 120);
raise(top, kx, kx + ts.int(40, 70), Math.min(...top) - ts.int(10, 18), 3);
const fr = s('feature'), feature = fr.weighted(['hives', 'stones', 'pond'], [1.2, 0.8, 0.8]);
let pond = null;
if (feature === 'pond') {
const px = kx < W / 2 ? fr.int(lx(cv, 220), lx(cv, 320)) : fr.int(lx(cv, 70), lx(cv, 150)), hw = fr.int(lx(cv, 26), lx(cv, 40));
pond = { x: px, hw, level: Math.round(top[px]) + 2 };
dip(top, px, hw, 16);
}
fillSolid(cv, top);
if (ts.next() < 0.6) blob(cv, kx + 20, top[kx + 20] + 18, 12, 6, ts.int(0, 1e9), 0);
ledges(cv, top, ts, 6, { keep: pond ? [[pond.x - pond.hw, pond.x + pond.hw]] : [] });
const ss = ts.int(0, 1e9);
paintTerrain(cv, {
a: '#6a4a30', b: '#7e5a3a', grain: '#a08060', dark: '#2a1c12', deep: '#140c08', cave: '#100a06',
crust: ['#8ccf4a', '#5ea83a', '#3f7e2c', '#2e5a22'], crustH: 4, seed: ss,
cobble: { stones: ['#5f564d', '#574d46', '#4d433e', '#6c5e59', '#5a5048', '#635a52'], mortar: '#0a0909', s: 10, moss: ['#3e7a26', '#6ab83a'] },
grass: { cols: ['#6ab83e', '#8ccf4a', '#4e9a34'], tall: 4, rate: 0.7, flowers: ['#fff4c0', '#ffe066', '#ff9fc7', '#c9b0ff', '#ffffff', '#ff7a6a'] },
layers: [
{ kind: 'dirt', cols: ['#6a3a1e', '#76421f', '#9a5428', '#c06e32', '#c4a684', '#6a4e38'], h: [12, 18] },
],
});
moss(cv, { cols: ['#8ccf4a', '#5ea83a', '#3f7e2c', '#2e5a22'], seed: ss + 1, drape: 12, rate: 0.32, len: 14 });
if (pond) {
cv.meta.pond = pool(cv, pond.x - pond.hw, pond.x + pond.hw, pond.level, { surface: '#cfe8ff', body: ['#3a6a98', '#2e5a86', '#244a72', '#1a3a5e'], see: 0.2, bed: ['#3a2e20', '#4a3a28', '#2a2018'] });
veins(cv, cv.meta.pond, WATER_VEINS(ss + 4, ['#7aa8d8', '#3a6a98', '#2e5a86', '#244a72']));
}
markOpen(cv);
if (feature === 'hives') {
const fx = fr.int(lx(cv, 70), lx(cv, 300)), len = fr.int(36, 60);
cv.place(fence(len, 14), pal, fx, { foot: [len * 0.6, 2], range: 240, x: [6, W - len - 6] });
let bx = fr.int(20, W - 60), hives = null;
for (let i = 0; i < 2 + fr.int(0, 1); i++) {
const at = cv.place(skep(9), pal, bx, { foot: [6, 2], range: 30, step: 2 });
if (!at) continue;
hives ||= [at.fx + 6, at.fy - 9];
bx = at.fx + 13;
}
if (hives) cv.meta.hives = hives;
} else if (feature === 'stones') {
let x = fr.int(lx(cv, 80), lx(cv, 300));
const ring = ++cv.nprops;
for (let i = 0; i < 4; i++) {
const m = new Model(), hh = fr.int(10, 18);
m.poly(lumpy(0, -hh / 2, 3 + fr.next() * 1.5, hh / 2, () => fr.next(), 0.12, 5), 'rock', { shade: 'round' });
const at = cv.place(m, pal, x, { sink: 2, foot: [4, 2], range: 20, step: 2, group: ring });
x = (at ? at.fx : x) + fr.int(12, 18);
}
}
terrainTrees(cv, s('oaks'), pal, {
n: 3, kinds: ['gnarl', 'gnarl', 'gnarl', 'oak'], shapes: ['spread', 'lean'], h: [60, 130], gap: 60, ledges: true,
look: { mats: ['leaf', 'leaf2'], bloom: { mat: 'bloom', rate: 0.05 } },
});
const rr = s('rocks');
for (let i = 0; i < 2; i++) cv.place(boulder(rr, rr.int(5, 9), rr.int(3, 5), { moss: 'moss' }), pal, rr.int(10, W - 10), { sink: 2, foot: [8, 2] });
cv.meta.sun = [sx, sy];
cv.meta.trickles = drips(cv, ss, 3);
cv.meta.vignette = cave ? 0.45 : 0.3;
cv.meta.wind = cave ? 0.8 : 1;
cv.meta.horizon = 120;
}
return { compose };
})();
// src/visual/env/forest.js
const __m24 = (() => {
const { sky } = __m2;
const { palette, vary, streamOf, lx } = __m19;
const { heights, raise, fillSolid, blob, paintTerrain, markOpen, surfaceAt, col, drips, ledges, hanging } = __m13;
const { fog, moss, glowShrooms } = __m11;
const { fern, log, stump } = __m20;
const { treeRow, terrainTrees } = __m22;
const { hash2 } = __m5;
function paintForestDistance(cv, seed, still = false) {
const s = (p) => streamOf(seed, 'forest', p);
const autumn = s('season').next() < 0.3;
const pal = vary(palette({
leaf: [autumn ? '#9a6424' : '#3a7c30', { spread: 0.6 }], leaf2: [autumn ? '#a85422' : '#2a6c40', { spread: 0.55 }], bark: ['#4a3422', { spread: 0.5 }], logbark: ['#6e4c2e', { spread: 0.5 }], wood: '#a87a48', rock: '#5e625c',
moss: ['#4e7a30', { spread: 0.5 }], fern: [autumn ? '#8a6a26' : '#4e8a34', { spread: 0.55 }],
}), s('pal'), 1);
const ts = s('terrain');
const top = heights(cv.W, ts.int(0, 1e9), { base: 172, amp: 8, freq: 0.012 });
const back = '#9ab8a0';
sky(cv, 0, cv.H, ['#c8dcc0', '#b0ccb0', '#90b49c', '#78a088']);
const rows = s('rows'), far = top.map((v) => v - 14), mid = top.map((v) => v - 6);
const look = { mats: ['leaf', 'leaf2'], hang: { mat: 'moss', rate: 0.6, len: /** @type {[number, number]} */ ([4, 16]) } };
treeRow(cv, rows, pal, { line: far, gap: [20, 26], h: [50, 58], haze: back, fade: 0.68, shape: 'tall', look, still });
fog(cv, '#b8d0b8', 60, 190, 0.3, rows.int(0, 1e9));
treeRow(cv, rows, pal, { line: mid, gap: [26, 34], h: [64, 74], haze: back, fade: 0.45, shape: 'tall', look, still });
fog(cv, '#b8d0b8', 80, 200, 0.2, rows.int(0, 1e9));
return { s, autumn, pal, ts, top, look };
}
function compose(cv, seed) {
const { W, H } = cv;
const { s, autumn, pal, ts, top, look } = paintForestDistance(cv, seed);
hanging(cv, { base: 14, amp: 10, freq: 0.03, seed: s('canopy').int(0, 1e9), fill: autumn ? '#5a3e1a' : '#1e3e22', rim: autumn ? '#7a5422' : '#2a5230', rough: 4 });
const kx = ts.int(60, W - 140);
raise(top, kx, kx + ts.int(30, 60), Math.min(...top) - ts.int(8, 14), 3);
fillSolid(cv, top);
ledges(cv, top, ts, 6);
const hx = ts.int(60, W - 60);
blob(cv, hx, top[hx] + 20, ts.int(14, 22), 8, ts.int(0, 1e9), 0);
const ss = ts.int(0, 1e9);
paintTerrain(cv, {
a: '#3e2a1c', b: '#4c3422', grain: '#6e5034', dark: '#1a120c', deep: '#0a0806', cave: '#070605',
crust: [autumn ? '#c88a2a' : '#6aa83a', autumn ? '#9a6a22' : '#4a8a2c', '#2e5a22', '#22401a'], crustH: 4, seed: ss,
cobble: { stones: ['#57524a', '#4c4840', '#625c52', '#46443c', '#5a5850', '#504a42'], mortar: '#0a0908', s: 10, moss: ['#2e6024', '#5a9a34'] },
grass: { cols: autumn ? ['#b07a24', '#8a5a1e'] : ['#4e9a34', '#6ab83e', '#3a7a2a'], tall: 3, rate: 0.5, flowers: ['#f08ab0', '#e85a8a', '#f0e0a0'] },
layers: [
{ kind: 'dirt', cols: ['#3a2618', '#442c1c', '#5e4028', '#6e4a2a', '#a49480', '#4e4034'], h: [4, 7] },
],
});
moss(cv, { cols: autumn ? ['#c88a2a', '#9a6a22', '#6a4a1a', '#3e2e14'] : ['#6aa83a', '#4a8a2c', '#30601e', '#1e3e16'], seed: ss + 1, drape: 12, rate: 0.32, len: 16 });
roots(cv, s('roots'), '#4a3020', '#6a4630');
markOpen(cv);
litter(cv, s, pal);
terrainTrees(cv, s('oaks'), pal, { n: 8, kinds: ['oak', 'gnarl', 'gnarl', 'tiers'], shapes: ['tall', 'spread', 'lean'], h: [44, 116], gap: 22, ledges: true, look });
ferns(cv, s, pal);
const shafts = s('shafts'), sx0 = shafts.int(lx(cv, 110), lx(cv, 230));
cv.light([1, 0.95, 0.7], (x, y) => {
const u = x - sx0 - y * 0.35, c = 14 + (y / H) * 10;
let t = 0;
for (let k = 0; k < 3; k++) { const d = Math.abs(u - k * 34) / c; if (d < 1) t = Math.max(t, (1 - d * d) * (1 - k * 0.25)); }
return t * 0.16 * (1 - y / H);
}, 0, H);
cv.meta.shaft = sx0;
cv.meta.glows = glowShrooms(cv, { n: 5, cap: '#e8642a', lit: '#ffc070', stem: '#e0d0b0', rgb: [1, 0.5, 0.18], seed: s('shrooms').int(0, 1e9) });
cv.meta.trickles = drips(cv, ss, 4);
cv.meta.vignette = 0.35;
cv.meta.wind = 0.9;
cv.meta.horizon = 120;
}
function roots(cv, rt, dark, lit) {
const W = cv.W, H = cv.H, root = col(dark), rootLit = col(lit);
for (let i = 0; i < 14; i++) {
let x = rt.int(0, W - 1), y = surfaceAt(cv, x) + rt.int(3, 8);
const dx = rt.next() < 0.5 ? -1 : 1;
for (let k = 0; k < rt.int(12, 30); k++) {
if (x < 0 || x >= W || y >= H) break;
if (cv.solid[y * W + x] || cv.cave[y * W + x]) { cv.set(x, y, k % 5 ? root : rootLit); if (y + 1 < H) cv.set(x, y + 1, root); }
x += dx; if (hash2(x, y, i) < 0.45) y++;
}
}
}
function litter(cv, s, pal) {
const lr = s('logs');
cv.place(log(lr, lr.int(36, 48), lr.int(5, 7), { moss: 'moss', bark: pal.logbark ? 'logbark' : 'bark' }), pal, lr.int(lx(cv, 90), lx(cv, 290)), { sink: 2, foot: [22, 3], range: lx(cv, 200) });
cv.place(stump(lr, lr.int(9, 12), lr.int(6, 9)), pal, lr.int(lx(cv, 60), lx(cv, 320)), { foot: [7, 2], range: lx(cv, 120) });
}
function ferns(cv, s, pal) {
const W = cv.W, fr = s('ferns');
for (let i = 0, n = 0; i < 14 && n < 6; i++) if (cv.place(fern(fr, fr.int(8, 13), { leaf: 'fern' }), pal, fr.int(10, W - 10), { roots: [5, 1], range: 24 })) n++;
}
return { paintForestDistance, compose, roots, litter, ferns };
})();
// src/visual/env/river.js
const __m25 = (() => {
const { sky } = __m2;
const { palette, vary, streamOf, lx } = __m19;
const { heights, dip, raise, fillSolid, ledges, paintTerrain, pool, markOpen, surfaceAt, silhouette, mountains, treeShape } = __m13;
const { caveFrame, farPillars, fog, vines, moss, glowShrooms, ledgeTops, veins, WATER_VEINS } = __m11;
const { reeds, beam, cloud } = __m20;
const { terrainTrees } = __m22;
const { Model } = __m9;
function compose(cv, seed) {
const W = cv.W, H = cv.H, s = (p) => streamOf(seed, 'river', p);
const pal = vary(palette({
leaf: ['#4a7a2a', { spread: 0.55 }], leaf2: ['#5e7a46', { spread: 0.5 }], bark: ['#4a3a2a', { spread: 0.5 }], reed: ['#4e7a2e', { spread: 0.5 }],
cattail: '#7a3a22', timber: '#6a4a2e', cloud: ['#eef2f4', { spread: 0.3 }],
}), s('pal'), 1);
const fs = s('frame'), cave = fs.next() < 0.35;
if (cave) {
sky(cv, 0, H, ['#05090c', '#08121a', '#0c1c20', '#102624']);
farPillars(cv, { n: 8, fill: '#0f1e1e', rim: '#162a28', seed: s('far1').int(0, 1e9), w: [10, 20], floor: 180, caps: true });
fog(cv, '#1e4040', 90, 200, 0.35, s('fog1').int(0, 1e9));
farPillars(cv, { n: 5, fill: '#142824', rim: '#1e3a32', seed: s('far2').int(0, 1e9), w: [16, 28], floor: 185, caps: true });
fog(cv, '#24504a', 120, 210, 0.25, s('fog2').int(0, 1e9));
const frame = caveFrame(cv, {
seed: fs.int(0, 1e9), stones: ['#3e443c', '#4a4c40', '#343a34'], mortar: '#101412', dark: 0.42, roof: [10, 30], walls: [8, 12],
stal: { n: 18, len: [8, 36], w: [3, 7] }, lip: ['#4e8a2e', '#2e5a22'],
});
vines(cv, frame.roof, { cols: ['#4e8a2a', '#34621e', '#22401a'], leaf: '#5e9a32', seed: fs.int(0, 1e9), rate: 0.22, len: [4, 50] });
} else {
sky(cv, 0, 170, ['#3a6eb4', '#6a9ad0', '#a8c8e0', '#d8e6e4']);
const cr = s('clouds');
for (let i = 0; i < 3 + cr.int(0, 2); i++) cv.stamp(cloud(cr, cr.int(30, 60), cr.int(7, 12)), pal, cr.int(0, W), cr.int(14, 50), { outline: false, texture: 0 });
mountains(cv, { base: 118, amp: 70, n: 6, seed: s('m').int(0, 1e9), fill: '#7a8eb4', lit: '#98aacc', dark: '#64769c', snow: '#eef2f8' });
fog(cv, '#c8d8e4', 80, 130, 0.3, s('haze').int(0, 1e9));
const pines = silhouette(cv, { base: 122, amp: 8, freq: 0.02, seed: s('p').int(0, 1e9), fill: '#4e7a6a' });
const pr = s('pines');
for (let x = 2; x < W; x += pr.int(5, 11)) treeShape(cv, x, pines[x] + 2, pr.int(12, 22), 'pine', '#3e6a5a', pr.int(0, 1e9));
}
const ts = s('terrain'), top = heights(W, ts.int(0, 1e9), { base: 168, amp: 8, freq: 0.012 });
const rx = ts.int(lx(cv, 150), lx(cv, 240)), hw = ts.int(lx(cv, 30), lx(cv, 38));
dip(top, rx, hw, 28, 0.45);
const bank = ts.next() < 0.5 ? ts.int(lx(cv, 20), lx(cv, 90)) : ts.int(lx(cv, 300), lx(cv, 360));
raise(top, bank, bank + ts.int(20, 40), Math.min(...top) - ts.int(6, 12), 3);
fillSolid(cv, top);
ledges(cv, top, ts, 8, { keep: [[rx - hw - 6, rx + hw + 6]], high: 1 });
const ss = ts.int(0, 1e9);
paintTerrain(cv, {
a: '#8a7a62', b: '#c8c0a8', grain: '#e8e4d4', dark: '#2a2a22', deep: '#141612', cave: '#0a0c0a',
crust: ['#fefbc7', '#fce199', '#fbd88d', '#f6d187'], crustH: 4, seed: ss, blend: 7,
cobble: { stones: ['#57524a', '#4a463e', '#625e54', '#3e3a34', '#56544a', '#4c4a42'], mortar: '#080807', s: 10, moss: ['#3e7226', '#6aa83a'] },
grass: { cols: ['#5a9a3a', '#7ac04a', '#4a8a30'], tall: 4, rate: 0.32, flowers: ['#ffe58a', '#ffffff'] },
layers: [
{ kind: 'sand', cols: ['#fefbc7', '#fcdb91', '#dfba77', '#927d58'], h: [4, 7] },
],
});
moss(cv, { cols: ['#7ac04a', '#4e8a34', '#3a6e2a', '#2a5020'], seed: ss + 1, drape: 12, rate: 0.3, len: 15 });
const level = Math.round(Math.max(top[rx - hw], top[rx + hw])) + 5;
cv.meta.river = pool(cv, rx - hw, rx + hw, level, { surface: '#8ae0d8', body: ['#2a6a68', '#1e5654', '#164442', '#0e3232', '#0a2424'], see: 0.3, bed: ['#2a3a2e', '#34463a', '#1e2a22'] });
veins(cv, cv.meta.river, WATER_VEINS(ss + 4, ['#5a9a98', '#2a6a68', '#1e5654', '#164442']));
markOpen(cv);
if (s('bridge').next() < 0.5) {
const y = level - 4, m = new Model(), x0 = rx - hw - 4, x1 = rx + hw + 4;
beam(m, [x0, y], [x1, y], 3);
for (let x = x0 + 8; x < x1; x += 16) beam(m, [x, y - 8], [x, y + 1], 1.6);
beam(m, [x0, y - 8], [x1, y - 8], 1.4);
cv.stamp(m, pal, 0, 0, { dark: 0.2, claim: ++cv.nprops });
cv.meta.bridge = [x0, x1, y];
}
const rr = s('reeds');
for (const [x, y] of ledgeTops(cv, 5, rr.int(0, 1e9))) cv.place(reeds(rr, rr.int(10, 16), rr.int(3, 5), { heads: 0.7 }), pal, x, { y, range: 9 });
for (const side of [-1, 1]) {
let x = rx + side * (hw - rr.int(2, 10));
while (cv.liquid[(surfaceAt(cv, x) - 1) * W + x] && x > 0 && x < W - 1) x += side;
cv.place(reeds(rr, rr.int(12, 20), rr.int(4, 7), { heads: 0.6 }), pal, x + side * 4, { range: 30, step: 2, x: side < 0 ? [2, x + 4] : [x - 4, W - 3] });
}
const wr = s('willow');
const look = { mats: ['leaf', 'leaf2'] };
terrainTrees(cv, wr, pal, { n: 1, kinds: ['willow'], h: [70, 126], dark: 0.15, ledges: true, x: rx < W / 2 ? [rx + hw + 20, W - 10] : [10, rx - hw - 20], look });
terrainTrees(cv, wr, pal, { n: 3, kinds: ['oak', 'gnarl'], shapes: ['spread', 'lean', 'tall'], h: [36, 80], gap: 40, ledges: true, look });
cv.meta.glows = glowShrooms(cv, { n: cave ? 9 : 4, cap: '#2ab8d8', lit: '#b0f4ff', stem: '#c8dcd4', rgb: [0.25, 0.75, 0.95], seed: s('shrooms').int(0, 1e9) });
cv.meta.vignette = cave ? 0.6 : 0.3;
cv.meta.wind = cave ? 0.35 : 1;
cv.meta.horizon = 116;
}
return { compose };
})();
// src/visual/env/quarry.js
const __m26 = (() => {
const { sky } = __m2;
const { palette, vary, streamOf, lx } = __m19;
const { fillSolid, blob, ledges, paintTerrain, markOpen, glow, drips, silhouette, mountains } = __m13;
const { fog, moss, torch, ledgeTops } = __m11;
const { crane, ladder, cart, crate, beam, boulder, scaffold, wheel, cloud } = __m20;
const { terrainTrees } = __m22;
const { Model } = __m9;
const { Rng } = __m10;
function compose(cv, seed) {
const W = cv.W, H = cv.H, s = (p) => streamOf(seed, 'quarry', p);
const pal = vary(palette({
rock: ['#5a5048', { spread: 0.55 }], timber: ['#6a4428', { spread: 0.5 }], rope: '#4a3a2a', ore: ['#5a4a46', { spread: 0.5 }], metal: '#5a5a62',
seamC: ['#e8c040', { spread: 0.4, n: 4 }], leaf: ['#56603e', { spread: 0.5 }], leaf2: ['#6e6a4c', { spread: 0.45 }], bark: ['#4a3e34', { spread: 0.45 }], cloud: ['#eef0f0', { spread: 0.3 }],
}), s('pal'), 0.8);
const fs = s('frame');
fs.next();
sky(cv, 0, 150, ['#5a8ac0', '#8ab0d4', '#c8d8e0', '#e8e0d0']);
const cr = s('clouds');
for (let i = 0; i < 3; i++) cv.stamp(cloud(cr, cr.int(26, 50), cr.int(6, 10)), pal, cr.int(0, W), cr.int(10, 34), { outline: false, texture: 0 });
mountains(cv, { base: 104, amp: 44, n: 8, seed: s('far').int(0, 1e9), fill: '#b0a498', lit: '#c8beb0', dark: '#9a8e82' });
fog(cv, '#e0d8cc', 70, 120, 0.25, s('haze').int(0, 1e9));
silhouette(cv, { base: 100, amp: 8, freq: 0.02, seed: s('far2').int(0, 1e9), fill: '#8a7e72', rim: '#a09486', rough: 3 });
const ts = s('terrain'), top = new Float32Array(W), right = ts.next() < 0.5;
const steps = [ts.int(108, 118), ts.int(128, 138), ts.int(148, 156), ts.int(166, 176)];
let x = 0;
const edges = [];
for (let k = 0; k < steps.length; k++) {
const w = k === steps.length - 1 ? W - x : ts.int(64, 96);
for (let i = x; i < Math.min(W, x + w); i++) top[right ? W - 1 - i : i] = steps[k] + (i - x < 2 ? -1 : 0);
x += w;
edges.push(right ? W - x : x);
}
fillSolid(cv, top);
ledges(cv, top, ts, 8, { rise: [26, 34] });
const ak = ts.int(0, 2), ax = right ? edges[ak] - 14 : edges[ak] + 14, ay = steps[ak + 1] - 8;
blob(cv, ax, ay, 9, 7, ts.int(0, 1e9), 0, 0.1);
for (let yy = ay; yy < steps[ak + 1]; yy++) for (let xx = ax - 9; xx <= ax + 9; xx++) if (cv.solid[yy * W + xx]) { cv.solid[yy * W + xx] = 0; cv.cave[yy * W + xx] = 1; }
const ss = ts.int(0, 1e9);
paintTerrain(cv, {
a: '#5a5048', b: '#4e463e', grain: '#8a7e70', dark: '#1e1812', deep: '#0e0a08', cave: '#060404',
crust: ['#fddf88', '#f7c069', '#e8b160'], crustH: 4, seed: ss, blend: 7,
cobble: { stones: ['#4a3e34', '#3e342c', '#55483c', '#463a30', '#5a4c40', '#40362e'], mortar: '#080605', s: 10 },
layers: [
{ kind: 'banded', cols: ['#fdcc76', '#f7c069', '#fddf88', '#e8b160', '#a86e38'], h: [4, 7] },
],
});
moss(cv, { cols: ['#8a7a5e', '#6a5c48', '#4a4034'], seed: ss + 1, drape: 5, rate: 0.08, len: 6 });
const fl = s('flecks'), ores = [[0xff2a5aa8, 0xff3a7ac8], [0xff3ab0e8, 0xff2a7ad0], [0xffd8e0e4, 0xffa8b0b4]];
for (let i = 0; i < 18; i++) {
const cx = fl.int(0, W - 1), cy = fl.int(100, H - 4), ore = ores[i % ores.length], r = fl.int(3, 6);
for (let k = 0; k < r * r * 1.6; k++) {
const a = fl.next() * Math.PI * 2, d = Math.sqrt(fl.next()) * r, xx = Math.round(cx + Math.cos(a) * d * 1.4), yy = Math.round(cy + Math.sin(a) * d);
if (xx < 0 || xx >= W || yy < 0 || yy >= H || !cv.solid[yy * W + xx] || !cv.solid[(yy - 3) * W + xx]) continue;
cv.set(xx, yy, ore[fl.next() < 0.7 ? 0 : 1]);
}
}
for (let i = 0; i < 90; i++) {
const xx = fl.int(0, W - 1), yy = fl.int(0, H - 1);
if (!cv.solid[yy * W + xx]) continue;
cv.set(xx, yy, fl.next() < 0.6 ? 0xff3ab0e8 : 0xff2a7ad0);
}
markOpen(cv);
const fm = new Model();
beam(fm, [-9, 0], [-9, -15], 2.4); beam(fm, [9, 0], [9, -15], 2.4); beam(fm, [-11, -15], [11, -15], 2.6);
cv.stamp(fm, pal, ax, steps[ak + 1], { claim: ++cv.nprops });
cv.meta.adit = [ax, ay];
const tm = s('timber');
const lk = ak === 1 ? 2 : ak === 2 ? 1 : tm.int(1, 2), lxx = right ? edges[lk] - 6 : edges[lk] + 6;
cv.stamp(ladder(steps[lk + 1] - steps[lk] + 6, 0.05), pal, lxx, steps[lk + 1] + 1, { claim: ++cv.nprops });
const r0 = right ? 0 : edges[2], r1 = right ? edges[2] : W, ry = steps[3] - 1;
for (let i = r0; i < r1; i++) { cv.set(i, ry, pal.metal[4]); if (i % 6 === 0) { cv.set(i, ry, pal.timber[1]); cv.set(i + 1, ry, pal.timber[1]); } }
const tcx = Math.round((r0 + r1) / 2) + tm.int(-30, 30);
cv.place(cart(tm, 24), pal, tcx, { y: steps[3], sink: 0, foot: [13, 2], range: 60, x: [r0 + 16, r1 - 16] });
const cx = right ? tm.int(W - 50, W - 24) : tm.int(24, 50), ch = tm.int(60, 72), cseed = tm.int(0, 1e9);
for (let h = ch; h >= 36; h -= 8) {
const cm = crane(new Rng(cseed), h);
if (right) cm.transform(-1, 0, 0, 1, 0, 0, 1);
if (cv.place(cm, pal, cx, { roots: [6, 2], range: 50, x: right ? [edges[0] + 4, W - 3] : [2, edges[0] - 4] })) break;
}
const wx = right ? tm.int(lx(cv, 40), lx(cv, 120)) : tm.int(W - lx(cv, 120), W - lx(cv, 40));
cv.place(wheel(tm, tm.int(10, 14), tm.int(30, 40)), pal, wx, { roots: [8, 2], range: 80 });
for (let i = 0; i < 2; i++) cv.place(scaffold(tm, tm.int(16, 26), tm.int(16, 30)), pal, tm.int(60, W - 60), { foot: [12, 2], range: 100 });
for (let i = 0; i < 2; i++) cv.place(crate(tm.int(8, 11)), pal, tm.int(30, W - 30), { foot: [6, 2] });
terrainTrees(cv, s('trees'), pal, { n: 3, kinds: ['sparse', 'sparse', 'gnarl'], h: [30, 64], gap: 50, ledges: true, dark: 0, look: { mats: ['leaf', 'leaf2'] } });
const br = s('rubble');
for (let i = 0; i < 4; i++) cv.place(boulder(br, br.int(3, 6), br.int(2, 4)), pal, br.int(10, W - 10), { foot: [5, 1], range: 30 });
const lp = new Model();
beam(lp, [0, 0], [0, -26], 2.4); beam(lp, [0, -26], [6, -26], 1.6);
lp.poly([[4, -24], [8, -24], [8, -18], [4, -18]], 'seamC', { shade: 'flat', tone: 0.3 });
const lat = cv.place(lp, pal, tm.int(40, W - 40), { foot: [3, 2], range: 80 });
if (lat) {
glow(cv, lat.fx + 6, lat.fy - 22, 40, [1, 0.7, 0.3], 0.55);
cv.meta.lantern = [lat.fx + 6, lat.fy - 22];
}
glow(cv, ax, ay, 20, [1, 0.6, 0.25], 0.35);
const tr = s('torches');
for (const [x0, y0] of ledgeTops(cv, 3, tr.int(0, 1e9), 8)) {
const h = tr.int(8, 12);
if (!cv.clear(x0 - 1, y0 - h - 4, x0 + 2, y0 - 1)) continue;
torch(cv, x0, y0, h); cv.block(x0 - 3, y0 - 14, x0 + 4, y0 + 1);
}
cv.meta.trickles = drips(cv, ss, 5);
cv.meta.vignette = 0.3;
cv.meta.wind = 0.8;
cv.meta.horizon = 100;
}
return { compose };
})();
// src/visual/env/moonfen.js
const __m27 = (() => {
const { sky } = __m2;
const { palette, vary, streamOf, lx } = __m19;
const { heights, dip, raise, fillSolid, ledges, paintTerrain, pool, markOpen, surfaceAt, glow, silhouette, treeShape } = __m13;
const { caveFrame, farPillars, fog, vines, moss, ruins, glowShrooms, veins, WATER_VEINS } = __m11;
const { reeds, spire, cairn } = __m20;
const { terrainTrees } = __m22;
const { fbm2 } = __m5;
const { pack } = __m6;
function compose(cv, seed) {
const W = cv.W, H = cv.H, s = (p) => streamOf(seed, 'moonfen', p);
const pal = vary(palette({
leaf: ['#24483c', { spread: 0.5 }], leaf2: ['#224658', { spread: 0.5 }], bloom: ['#c860a8', { spread: 0.5 }], moss: ['#2e5a46', { spread: 0.5 }], bark: ['#2a2420', { spread: 0.4 }], wood: '#5a4a3a', rock: ['#3e4250', { spread: 0.45 }],
reed: ['#2e4a34', { spread: 0.45 }], cattail: '#3a2a1e', gem: ['#6ac8f0', { spread: 0.6 }],
}), s('pal'), 0.8);
sky(cv, 0, H, ['#04050e', '#0a0f2a', '#121a40', '#1a2250']);
const st = s('stars');
for (let i = 0; i < 140; i++) { const x = st.int(0, W - 1), y = st.int(0, 110), b = st.next(); cv.set(x, y, pack(b > 0.8 ? [0.95, 0.95, 1] : b > 0.4 ? [0.7, 0.72, 0.95] : [0.45, 0.48, 0.75])); }
for (let i = 0; i < 5; i++) { const x = st.int(4, W - 4), y = st.int(4, 70), c = pack([0.85, 0.9, 1]); for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 0]]) cv.set(x + dx, y + dy, c); }
const fs = s('frame'), cave = fs.next() < 0.4, o0 = fs.int(lx(cv, 70), lx(cv, 150)), o1 = o0 + fs.int(lx(cv, 140), lx(cv, 200));
const mx = Math.round((o0 + o1) / 2) + s('moon').int(-30, 30), my = s('moon2').int(30, 44), mr = 12;
glow(cv, mx, my, 80, [0.45, 0.5, 0.8], 0.4);
const ms = s('craters').int(0, 1e9), crescent = s('phase').next() < 0.5;
for (let y = my - mr; y <= my + mr; y++) for (let x = mx - mr; x <= mx + mr; x++) {
if (Math.hypot(x - mx, y - my) > mr + 0.3) continue;
if (crescent && Math.hypot(x - mx - mr * 0.55, y - my + mr * 0.3) < mr * 0.95) continue;
const l = fbm2(x * 0.25, y * 0.25, ms, 2) > 0.58 ? 0.8 : 0.95;
cv.set(x, y, pack([0.86 * l + 0.1, 0.9 * l + 0.08, l]));
}
if (cave) farPillars(cv, { n: 8, fill: '#0e1430', rim: '#141c3e', seed: s('far1').int(0, 1e9), w: [10, 20], floor: 180 });
else {
const tl = s('tl'), line = silhouette(cv, { base: 132, amp: 6, freq: 0.03, seed: tl.int(0, 1e9), fill: '#0e1430', rough: 3 });
for (let x = 2; x < W; x += tl.int(7, 15)) treeShape(cv, x, line[x] + 2, tl.int(12, 26), tl.next() < 0.3 ? 'dead' : 'oak', '#0e1430', tl.int(0, 1e9));
}
fog(cv, '#2a3466', 90, 200, 0.3, s('fog1').int(0, 1e9));
ruins(cv, { n: 5, fill: '#1a2246', line: '#0e1430', rim: '#2a3460', seed: s('ruins').int(0, 1e9), floor: 178 });
fog(cv, '#30407a', 120, 210, 0.22, s('fog2').int(0, 1e9));
if (cave) {
const frame = caveFrame(cv, {
seed: fs.int(0, 1e9), stones: ['#2a2e40', '#22263a', '#30344a'], mortar: '#08080e', dark: 0.4, roof: [26, 50], walls: [12, 14], open: [o0, o1],
stal: { n: 14, len: [6, 28], w: [2, 6] }, lip: ['#2e6a56', '#1e4a3c'],
});
vines(cv, frame.roof, { cols: ['#2e6a56', '#1e4a3c', '#14322a'], leaf: '#3e8a6a', flower: '#8ff0ff', seed: fs.int(0, 1e9), rate: 0.3, len: [4, 50] });
}
const ts = s('terrain'), top = heights(W, ts.int(0, 1e9), { base: 166, amp: 8, freq: 0.02 });
const bx = ts.int(40, W - 100);
raise(top, bx, bx + ts.int(30, 50), Math.min(...top) - ts.int(10, 16), 4);
const pools = [];
for (let i = 0; i < 6 && pools.length < 1; i++) {
const px = ts.int(30, W - 30), hw = ts.int(18, 30);
if (px + hw > bx - 8 && px - hw < bx + 60) continue;
if (pools.some((q) => Math.abs(q.x - px) < q.hw + hw + 16)) continue;
pools.push({ x: px, hw, level: Math.round(top[px]) + 2 });
dip(top, px, hw, ts.int(10, 16));
}
fillSolid(cv, top);
ledges(cv, top, ts, 8, { keep: pools.map((p) => [p.x - p.hw - 4, p.x + p.hw + 4]), high: 1 });
const ss = ts.int(0, 1e9);
paintTerrain(cv, {
a: '#1e1a18', b: '#2a2420', grain: '#4a4038', dark: '#0a0a10', deep: '#050508', cave: '#030305',
crust: ['#3e8a6a', '#2e6a52', '#1e4a3c', '#16382e'], crustH: 4, seed: ss,
cobble: { stones: ['#283247', '#323850', '#3b425b', '#454f68', '#2e3a4c', '#3a4658'], mortar: '#020308', s: 10, moss: ['#1e4a3c', '#3e8a6a'] },
grass: { cols: ['#2e6a52', '#3e8a6a', '#1e4a3c'], tall: 4, rate: 0.55, flowers: ['#8ff0ff', '#d8ff8a'] },
layers: [
{ kind: 'dirt', cols: ['#1d1c1c', '#24222a', '#33333b', '#404c54', '#516b6e', '#141416'], h: [6, 10] },
{ kind: 'band', cols: ['#33333b', '#404c54', '#516b6e', '#141416'], h: [3, 5] },
],
});
moss(cv, { cols: ['#3e8a6a', '#2e6a52', '#1e4a3c', '#14322a'], seed: ss + 1, drape: 10, rate: 0.25, len: 14 });
cv.meta.pools = pools.map((p) => pool(cv, p.x - p.hw, p.x + p.hw, p.level, { surface: '#b0c4f0', body: ['#22346a', '#1a2a58', '#142046', '#0e1834'], see: 0.15, bed: ['#0e1a14', '#16261e', '#0a0e0c'] }));
cv.meta.pools.forEach((p, i) => veins(cv, p, { ...WATER_VEINS(ss + 4 + i, ['#5a74b0', '#2a3e78', '#22346a', '#1a2a58']), to: '#0c1428', n: 3, reach: 40, rgb: [0.35, 0.45, 0.85] }));
markOpen(cv);
const wr = s('willows');
const look = { mats: ['leaf', 'leaf2'], bloom: { mat: 'bloom', rate: 0.05 }, hang: { mat: 'moss', rate: 0.4, len: /** @type {[number, number]} */ ([4, 12]) } };
terrainTrees(cv, wr, pal, { n: 2, kinds: ['wisteria', 'willow'], h: [64, 116], dark: 0.25, gap: 120, look });
terrainTrees(cv, wr, pal, { n: 2, kinds: ['dead', 'wisteria', 'gnarl'], shapes: ['lean', 'tall'], h: [36, 70], dark: 0.2, gap: 40, ledges: true, look });
const rr = s('reeds');
for (const p of pools) for (const side of [-1, 1]) {
let x = p.x + side * p.hw;
while (x > 0 && x < W - 1 && cv.liquid[(surfaceAt(cv, x) - 1) * W + x]) x += side;
cv.place(reeds(rr, rr.int(10, 18), rr.int(3, 5), { heads: 0.4 }), pal, x + side * 4, { range: 24, step: 2, x: side < 0 ? [2, x + 4] : [x - 4, W - 3] });
}
const sr = s('stones');
cv.place(cairn(sr, 6), pal, bx + sr.int(5, 25), { foot: [6, 2], range: 30 });
const glows = [];
for (let i = 0; i < 3; i++) {
const at = cv.place(spire(sr, sr.int(8, 14)), pal, sr.int(16, W - 16), { foot: [4, 2], range: 30 });
if (!at) continue;
glow(cv, at.fx, at.fy - 7, 30, [0.3, 0.6, 0.95], 0.4);
glows.push([at.fx, at.fy - 7]);
}
glows.push(...glowShrooms(cv, { n: 7, cap: '#7ae0f0', lit: '#e8ffff', stem: '#5a8a8a', rgb: [0.4, 0.85, 1], seed: s('flowers').int(0, 1e9) }));
const fm = s('mist').int(0, 1e9), mist = pack([0.4, 0.48, 0.72]);
cv.wash(mist, (x, y) => {
const band = Math.exp(-(((y - 160) / 8) ** 2)) * 0.35 + Math.exp(-(((y - 130) / 6) ** 2)) * 0.2;
return band * (fbm2(x * 0.02, y * 0.05, fm, 3) > 0.5 ? 1 : 0.5);
}, 100, H);
cv.meta.glows = glows;
cv.meta.moon = [mx, my];
cv.meta.vignette = 0.6;
cv.meta.wind = cave ? 0.4 : 0.7;
cv.meta.horizon = 124;
}
return { compose };
})();
// src/visual/env/crags.js
const __m28 = (() => {
const { sky } = __m2;
const { palette, vary, streamOf, lx } = __m19;
const { heights, dip, raise, fillSolid, blob, ledges, paintTerrain, pool, markOpen, glow, drips, silhouette, col, rockFace } = __m13;
const { caveFrame, farPillars, fog, moss, fall, veins, LAVA_VEINS } = __m11;
const { basalt, spire, cloud } = __m20;
const { terrainTrees } = __m22;
const { fbm1, hash2 } = __m5;
const { mixPacked } = __m6;
const { Model, lumpy } = __m9;
const LAVA = ['#fff0a0', '#ffc040', '#ff8a2a', '#e05a18', '#a8320e'];
function compose(cv, seed) {
const W = cv.W, H = cv.H, s = (p) => streamOf(seed, 'crags', p);
const pal = vary(palette({
rock: ['#3a2e34', { spread: 0.5 }], lava: ['#e05a18', { spread: 0.7, n: 7, warm: 0.6 }], bark: ['#2a1e1a', { spread: 0.35 }],
gem: ['#ff8a3a', { spread: 0.55 }], leaf: ['#4e4c1c', { spread: 0.5 }], leaf2: ['#6e6420', { spread: 0.5 }], bloom: ['#f08a2a', { spread: 0.4 }], wood: '#3a2a20', cloud: ['#4a3a3e', { spread: 0.4 }],
}), s('pal'), 0.6);
const fs = s('frame'), cave = fs.next() < 0.5;
let frame = null;
if (cave) {
sky(cv, 0, H, ['#080303', '#120505', '#1c0807', '#260c08']);
farPillars(cv, { n: 8, fill: '#1a0a08', rim: '#2a0e0a', seed: s('far1').int(0, 1e9), w: [10, 22], floor: 180 });
fog(cv, '#5a180c', 80, 210, 0.35, s('fog1').int(0, 1e9));
farPillars(cv, { n: 5, fill: '#24100c', rim: '#381610', seed: s('far2').int(0, 1e9), w: [18, 30], floor: 185, caps: true });
fog(cv, '#6a2210', 130, 216, 0.25, s('fog2').int(0, 1e9));
frame = caveFrame(cv, {
seed: fs.int(0, 1e9), stones: ['#2e2220', '#3a2a26', '#24191a'], mortar: '#080404', dark: 0.35, roof: [10, 32], walls: [10, 12],
stal: { n: 18, len: [6, 34], w: [3, 7], tip: '#ff6a20' }, lip: ['#5a2a1a', '#3a1a12'],
});
for (const [x, y] of cv.meta.tips) glow(cv, x, y, 10, [1, 0.4, 0.12], 0.4);
} else {
sky(cv, 0, H, ['#1a080a', '#3a1010', '#7a2a18', '#c8582a', '#e88a40']);
const cr = s('clouds');
for (let i = 0; i < 4; i++) cv.stamp(cloud(cr, cr.int(40, 90), cr.int(8, 16)), pal, cr.int(0, W), cr.int(10, 50), { outline: false, texture: 0 });
const cs = s('cone'), vx = cs.int(lx(cv, 110), lx(cv, 270)), cseed = cs.int(0, 1e9);
const cone = volcano(cv, vx, cseed);
const top = cone[vx];
glow(cv, vx, top - 2, 60, [1, 0.45, 0.15], 0.5);
plume(cv, vx, top - 1, cseed + 5);
cv.meta.crater = [vx, top - 4];
silhouette(cv, { base: 124, amp: 10, freq: 0.02, seed: s('r1').int(0, 1e9), fill: '#24161a', rim: '#3a2024', rough: 4, peaks: 0.4 });
fog(cv, '#8a3a1a', 100, 170, 0.25, s('haze').int(0, 1e9));
}
const ts = s('terrain'), top = heights(W, ts.int(0, 1e9), { base: 168, amp: 10, freq: 0.014 });
const px = ts.int(lx(cv, 90), W - lx(cv, 90)), hw = ts.int(lx(cv, 30), lx(cv, 46));
dip(top, px, hw, 22, 0.3);
const kx = px < W / 2 ? ts.int(lx(cv, 230), lx(cv, 300)) : ts.int(lx(cv, 30), lx(cv, 90));
raise(top, kx, kx + ts.int(lx(cv, 30), lx(cv, 50)), Math.min(...top) - ts.int(10, 16), 2);
fillSolid(cv, top);
ledges(cv, top, ts, 6, { keep: [[px - hw - 6, px + hw + 6]] });
blob(cv, kx + 20, Math.round(top[kx + 20]) + 22, ts.int(16, 24), 7, ts.int(0, 1e9), 0);
const ss = ts.int(0, 1e9);
paintTerrain(cv, {
a: '#2a2228', b: '#352a30', grain: '#5a3a36', dark: '#100a0a', deep: '#060304', cave: '#040203',
crust: ['#6a6a2e', '#4e4e24', '#3a3a1e', '#2a2418'], crustH: 4, seed: ss,
cobble: { stones: ['#45312d', '#3a231e', '#5e3a30', '#4a2a22', '#6c4436', '#3e2a26'], mortar: '#050202', s: 10 },
grass: { cols: ['#5a5a26', '#6a6a2e', '#4a4420'], tall: 3, rate: 0.45, flowers: ['#ff5a2a', '#ff8a3a', '#e0302a'] },
layers: [
{ kind: 'ash', cols: ['#625658', '#6c5e60', '#d8c0b0'], h: [6, 9] },
{ kind: 'gravel', cols: ['#c0603a', '#8a3a22', '#5a2416', '#1a0c08'], h: [3, 5] },
],
});
moss(cv, { cols: ['#6a6a2e', '#4e4e24', '#3a3a1e', '#2a2418'], seed: ss + 1, drape: 8, rate: 0.18, len: 10 });
const level = Math.round(Math.max(top[px - hw], top[px + hw])) + 4;
cv.meta.lava = pool(cv, px - hw, px + hw, level, { surface: '#ffe680', body: ['#ffb040', '#ff8a2a', '#e05a18', '#b03a10'], see: 0, bed: ['#ffd060', '#e05a18', '#5a2a1a'] });
veins(cv, cv.meta.lava, LAVA_VEINS(ss + 4));
glow(cv, px, level, hw + 50, [1, 0.42, 0.12], 0.6);
markOpen(cv);
const lf = s('falls');
const fx = px + lf.int(-hw + 8, hw - 8);
if (frame) fall(cv, fx, Math.max(0, frame.roof[fx]) + 1, { w: 2, cols: LAVA, rgb: [1, 0.45, 0.12], seed: lf.int(0, 1e9) });
const br = s('basalt');
for (let g = 0; g < 2; g++) {
let x = br.int(20, W - 40);
const group = ++cv.nprops;
for (let i = 0; i < br.int(3, 5); i++) {
const at = cv.place(basalt(br, 6, br.int(10, 24)), pal, x, { sink: 2, foot: [3, 2], range: i ? 2 : 40, step: 1, group });
if (!at) break;
x = at.fx + 6;
}
}
const gr = s('glass');
for (let i = 0; i < 2; i++) cv.place(spire(gr, gr.int(8, 13)), pal, gr.int(10, W - 10), { foot: [4, 2], range: 30 });
const dr = s('brush');
terrainTrees(cv, dr, pal, { n: 2, kinds: ['gnarl', 'sparse'], h: [34, 64], gap: 60, ledges: true, look: { mats: ['leaf', 'leaf2'], bloom: { mat: 'bloom', rate: 0.08 } } });
terrainTrees(cv, dr, pal, { n: 3, kinds: ['dead'], h: [18, 34], gap: 30, ledges: true });
const vr = s('vents'), vents = [];
for (let i = 0; i < 2; i++) {
const m = new Model();
m.poly(lumpy(0, -4, 9, 5, () => vr.next(), 0.2, 6), 'rock', { shade: 'round' });
m.ellipse(0, -9, 2.5, 1, 'lava', { shade: 'flat', tone: 0.3 });
const at = cv.place(m, pal, vr.int(30, W - 30), { foot: [9, 2], range: 40 });
if (!at) continue;
glow(cv, at.fx, at.fy - 9, 16, [1, 0.5, 0.2], 0.4);
vents.push({ x: at.fx, y: at.fy - 10, r: 4 });
}
cv.meta.vents = vents;
cv.meta.trickles = drips(cv, ss, 4);
cv.meta.vignette = cave ? 0.55 : 0.35;
cv.meta.wind = cave ? 0.3 : 0.6;
cv.meta.horizon = 120;
}
function volcano(cv, vx, seed) {
const W = cv.W, top = 46, cr = 13 + Math.round(hash2(1, 1, seed) * 5), line = new Float32Array(W), own = new Int16Array(W);
for (let x = 0; x < W; x++) {
const d = Math.abs(x - vx), side = x < vx ? 0 : 1;
let y = d < cr ? top + (cr - d < 4 ? 0 : 2) : top + 96 * (1 - Math.exp(-(d - cr) / (side ? 78 : 66)));
if (d < cr - 3) y = top + 3 + Math.round((1 - d / cr) * 2) - (x < vx ? 1 : 0);
y += (fbm1(x * 0.06, seed + 2, 3) - 0.5) * 9 * Math.min(1, d / 30 + 0.3) + (fbm1(x * 0.25, seed + 3, 2) - 0.5) * 3;
line[x] = Math.round(y);
}
rockFace(cv, line, own, [[vx, top, 96]], { seed, fill: '#3e2628', lit: '#5a3634', dark: '#2c1a1e', bottom: 140, deep: 1.2 });
const glowC = [col('#ffe680'), col('#ffb040'), col('#e0601e')];
for (let x = vx - cr + 4; x <= vx + cr - 4; x++) {
const y = line[x];
cv.set(x, y, glowC[Math.abs(x - vx) < cr * 0.4 ? 0 : 1]);
cv.set(x, y + 1, glowC[2]);
if (hash2(x, 3, seed) < 0.5) cv.set(x, y - 1, glowC[2]);
}
const runs = [[vx + (hash2(2, 1, seed) < 0.5 ? -1 : 1) * (cr - 4), 1, 0]];
for (let r = 0; r < runs.length && r < 7; r++) {
let [x, alive, gen, y0] = runs[r];
const dir = x < vx ? -1 : 1, len = gen ? 30 + hash2(r, 6, seed) * 40 : 90;
let y = y0 ?? line[Math.round(x)] + 1, px = Math.round(x);
for (let k = 0; k < len && alive; k++, y++) {
x += dir * (0.25 + fbm1(k * 0.07, seed + r * 9, 2) * 0.6) + (hash2(k, r, seed + 4) - 0.5) * 0.5;
let xi = Math.round(x);
xi = Math.max(px - 1, Math.min(px + 1, xi)); x = Math.max(x - 1, Math.min(x + 1, x));
if (xi < 1 || xi >= W - 1 || y >= 138) break;
if (y < line[xi]) y = line[xi];
const t = k / 90, core = t < 0.4 ? glowC[0] : t < 0.7 ? glowC[1] : glowC[2], edge = mixPacked(glowC[2], col('#3e2628'), 0.25 + t * 0.55);
cv.set(xi, y, core);
if (xi !== px) cv.set(px, y, core);
cv.set(xi + dir, y, edge);
if (gen === 0 && t < 0.4) cv.set(xi - dir, y, edge);
px = xi;
if (k > 10 && hash2(k, r, seed + 5) < 0.03 && runs.length < 7) runs.push([x, 1, gen + 1, y]);
if (k % 18 === 9) cv.glow(xi, y, 10, [1, 0.45, 0.15], 0.22);
}
}
return line;
}
function plume(cv, x0, y0, seed) {
const W = cv.W, cols = ['#2a1e22', '#3e3036', '#56464c', '#706068'].map(col), fire = [col('#7a3a24'), col('#b8582a')];
const puffs = [];
for (let i = 0; i < 9; i++) {
const t = i / 8, r = 4 + t * 9 + hash2(i, 1, seed) * 3;
puffs.push([x0 + t * t * 34 + (hash2(i, 2, seed) - 0.5) * 6, y0 - 3 - t * 40, r, t]);
}
for (let i = puffs.length - 1; i >= 0; i--) {
const [cx, cy, r, t] = puffs[i];
for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r * 1.2); x <= cx + r * 1.2; x++) {
if (x < 0 || y < 0 || x >= W) continue;
const u = (x - cx) / (r * 1.2), v = (y - cy) / r, a = Math.atan2(v, u), e = u * u + v * v - 0.12 * Math.abs(Math.sin(a * 4 + i));
if (e > 1) continue;
const lit = -(u * 0.6 + v * 0.8) + (1 - e) * 0.3;
let c = lit > 0.55 ? cols[3] : lit > 0.1 ? cols[2] : lit > -0.4 ? cols[1] : cols[0];
if (t < 0.3 && v > 0.1) c = v > 0.5 ? fire[1] : fire[0];
if (e > 0.82 && v > 0.2) c = cols[0];
cv.set(x, y, c);
}
}
}
return { compose };
})();
// src/visual/env/netherwood.js
const __m29 = (() => {
const { sky } = __m2;
const { palette, vary, streamOf, lx } = __m19;
const { heights, dip, raise, fillSolid, blob, paintTerrain, pool, markOpen, drips, ledges, glow } = __m13;
const { caveFrame, farPillars, fog, vines, moss, glowShrooms, veins, WATER_VEINS } = __m11;
const { mushroom } = __m20;
const { treeRow, terrainTrees } = __m22;
const { roots, litter, ferns } = __m24;
function compose(cv, seed) {
const W = cv.W, H = cv.H, s = (p) => streamOf(seed, 'netherwood', p);
const pal = vary(palette({
leaf: ['#1e4a46', { spread: 0.55 }], leaf2: ['#24405a', { spread: 0.5 }], bloom: ['#b080f0', { spread: 0.4 }], bark: ['#2e2630', { spread: 0.45 }], logbark: ['#4e4048', { spread: 0.45 }], wood: '#7a6a5a', rock: '#4a4a56',
moss: ['#2e6a5a', { spread: 0.5 }], fern: ['#2a6a5e', { spread: 0.5 }],
stem: ['#d8d0ec', { spread: 0.4 }], cap: ['#9a5ae0', { spread: 0.6 }], spot: '#f4e8ff',
}), s('pal'), 1);
const back = '#0e1820';
sky(cv, 0, H, ['#030408', '#060a10', '#0a1018', '#0e1620']);
farPillars(cv, { n: 8, fill: '#0c141c', rim: '#121c26', seed: s('far1').int(0, 1e9), w: [10, 22], floor: 180, caps: true });
fog(cv, '#1c2c40', 80, 200, 0.3, s('fog1').int(0, 1e9));
const ts = s('terrain'), top = heights(W, ts.int(0, 1e9), { base: 172, amp: 8, freq: 0.012 });
const rows = s('rows'), far = top.map((v) => v - 14), mid = top.map((v) => v - 6);
const look = { mats: ['leaf', 'leaf2'], bloom: { mat: 'bloom', rate: 0.04 }, hang: { mat: 'moss', rate: 0.5, len: /** @type {[number, number]} */ ([4, 14]) } };
treeRow(cv, rows, pal, { line: far, gap: [22, 30], h: [48, 58], haze: back, fade: 0.72, shape: 'tall', look });
fog(cv, '#1c2c40', 60, 190, 0.22, rows.int(0, 1e9));
treeRow(cv, rows, pal, { line: mid, gap: [28, 38], h: [60, 72], haze: back, fade: 0.55, shape: 'lean', look });
fog(cv, '#24344a', 80, 200, 0.15, rows.int(0, 1e9));
const fs = s('frame');
const frame = caveFrame(cv, {
seed: fs.int(0, 1e9), stones: ['#2e2a30', '#26222a', '#34343a'], mortar: '#08080a', dark: 0.42, roof: [12, 34], walls: [10, 12],
stal: { n: 12, len: [8, 28], w: [3, 6] }, lip: ['#3e7a6a', '#24504a'],
});
vines(cv, frame.roof, { cols: ['#5a4232', '#46321f', '#2e2016'], leaf: '#6a4e3a', flower: '#c8a0ff', seed: fs.int(0, 1e9), rate: 0.22, len: [6, 48] });
const kx = ts.int(60, W - 140);
raise(top, kx, kx + ts.int(30, 60), Math.min(...top) - ts.int(8, 14), 3);
let still = null;
if (ts.next() < 0.5) {
const px = kx < W / 2 ? ts.int(lx(cv, 230), lx(cv, 320)) : ts.int(lx(cv, 60), lx(cv, 140)), hw = ts.int(lx(cv, 22), lx(cv, 32));
still = { x: px, hw, level: Math.round(top[px]) + 2 };
dip(top, px, hw, 14);
}
fillSolid(cv, top);
ledges(cv, top, ts, 6, { keep: still ? [[still.x - still.hw - 6, still.x + still.hw + 6]] : [] });
const hx = ts.int(60, W - 60);
if (!still || Math.abs(hx - still.x) > still.hw + 30) blob(cv, hx, top[hx] + 20, ts.int(14, 22), 8, ts.int(0, 1e9), 0);
const ss = ts.int(0, 1e9);
paintTerrain(cv, {
a: '#2a2228', b: '#342a30', grain: '#54465a', dark: '#100c10', deep: '#060408', cave: '#040305',
crust: ['#5aa08a', '#3e7a6a', '#2a5a4e', '#1e4038'], crustH: 4, seed: ss,
cobble: { stones: ['#3a3444', '#443c4e', '#4e4658', '#36303e', '#48405a', '#3e3848'], mortar: '#050408', s: 10, moss: ['#2a5a4e', '#4e8a7a'] },
grass: { cols: ['#3e7a6a', '#5aa08a', '#2a5a4e'], tall: 3, rate: 0.45, flowers: ['#c8a0ff', '#8ff0ff', '#f0c8ff'] },
layers: [
{ kind: 'dirt', cols: ['#241e2a', '#2c2432', '#3e3248', '#4a3a58', '#6e5a86', '#16121a'], h: [6, 10] },
],
});
moss(cv, { cols: ['#5aa08a', '#3e7a6a', '#2a5a4e', '#1e4038'], seed: ss + 1, drape: 10, rate: 0.25, len: 14 });
roots(cv, s('roots'), '#3a2a24', '#5a4232');
if (still) {
cv.meta.pool = pool(cv, still.x - still.hw, still.x + still.hw, still.level, { surface: '#a8a0e0', body: ['#1e1e3a', '#16162e', '#101024', '#0a0a1a'], see: 0.15, bed: ['#1a1620', '#241e2a', '#120e16'] });
veins(cv, cv.meta.pool, { ...WATER_VEINS(ss + 4, ['#6a5ab0', '#2e2a5a', '#1e1e3a', '#16162e']), to: '#100c1e', n: 4, reach: 44, rgb: [0.5, 0.4, 0.95] });
}
markOpen(cv);
litter(cv, s, pal);
terrainTrees(cv, s('trees'), pal, { n: 5, kinds: ['oak', 'gnarl', 'willow'], shapes: ['tall', 'lean'], h: [44, 100], gap: 30, ledges: true, dark: 0.15, look });
const mr = s('mushrooms'), glows = [];
for (let i = 0, n = 0; i < 10 && n < 3; i++) {
const h = mr.int(18, 34), r = Math.round(h * mr.range(0.4, 0.55));
const at = cv.place(mushroom(mr, h, r, { spot: 'spot' }), pal, mr.int(30, W - 30), { sink: 2, roots: [r * 0.4, 2], range: 120 });
if (!at) continue;
glow(cv, at.fx, at.fy - h + r * 0.2, r * 3.4, [0.6, 0.35, 1], 0.55);
glow(cv, at.fx, at.fy - h * 0.45, h * 0.6, [0.75, 0.55, 1], 0.4);
glow(cv, at.fx, at.fy - 1, r * 1.6, [0.6, 0.35, 1], 0.3);
glows.push([at.fx, Math.round(at.fy - h + r * 0.3)]);
n++;
}
ferns(cv, s, pal);
glows.push(...glowShrooms(cv, { n: 9, cap: '#9a5ae8', lit: '#f0c8ff', stem: '#c8c0d0', rgb: [0.62, 0.38, 1], seed: s('shrooms').int(0, 1e9) }));
cv.meta.glows = glows;
cv.meta.trickles = drips(cv, ss, 4);
cv.meta.vignette = 0.6;
cv.meta.wind = 0.3;
cv.meta.horizon = 120;
}
return { compose };
})();
// src/visual/env/exotic.js
const __m30 = (() => {
const { sky } = __m2;
const { palette, vary, streamOf, lx } = __m19;
const { heights, raise, dip, fillSolid, blob, paintTerrain, pool, markOpen, silhouette, mountains, glow, ledges, treeShape } = __m13;
const { fog, vines, glowShrooms, ruins, fall, moss } = __m11;
const { cloud, spire, boulder } = __m20;
const { terrainTrees } = __m22;
const { fbm1, fbm2 } = __m5;
const { pack, Canvas } = __m2;
function sprite(w, h) { return { w, h, px: new Uint32Array(w * h), x: 0, y: 0 }; }
function isleSprite(rng, w, h, ground) {
const M = 6, H = h + M, icv = new Canvas(rng.int(0, 1e9), w, H), seed = rng.int(0, 1e9);
const cx = w / 2 + (rng.next() - 0.5) * w * 0.3;
const lobes = [];
for (let i = 0, n = 1 + rng.int(1, 3); i < n; i++) lobes.push([cx + (rng.next() - 0.5) * w * 0.6, (0.18 + rng.next() * 0.3) * (i ? 0.7 : 1), 5 + w * (0.12 + rng.next() * 0.12)]);
const cols = [];
for (let x0 = 0; x0 < w; x0 += 2) {
const xm = x0 + 1, u = Math.min(1, Math.abs(xm - cx) / Math.max(cx, w - cx));
const shoulder = Math.round(Math.pow(u, 3) * 4 + fbm1(xm * 0.18, seed, 2) * 3);
let depth = 0.55 * Math.pow(1 - u * u, 1.3);
for (const [lx, ld, lw] of lobes) depth += ld * Math.max(0, 1 - (Math.abs(xm - lx) / lw) ** 2);
cols.push([x0, shoulder, depth * (0.8 + fbm1(xm * 0.3, seed + 3, 2) * 0.4)]);
}
const deepest = Math.max(...cols.map(([, sh, d]) => d / Math.max(1, h - sh - 1)));
const surf = [];
for (const [x0, shoulder, d] of cols) {
const y0 = M + shoulder, depth = Math.max(5, Math.round(d / deepest));
for (let x = x0; x < Math.min(w, x0 + 2); x++) {
for (let y = y0; y < Math.min(H, y0 + depth); y++) icv.solid[y * w + x] = 1;
surf.push([x, y0]);
}
}
paintTerrain(icv, { ...ground, seed: ground.seed + seed });
const sp = /** @type {any} */ (sprite(w, H));
sp.px.set(icv.pix.px);
sp.surf = surf;
return sp;
}
function crystalSprite(rng, h, cols) {
const w = Math.max(5, Math.round(h * 0.38)), s = sprite(w + 2, h + 1), cx = Math.floor((w + 2) / 2);
for (let y = 0; y <= h; y++) {
const half = y < h * 0.25 ? (y / (h * 0.25)) * (w / 2) : w / 2;
for (let x = 0; x < w + 2; x++) {
const dx = x - cx;
if (Math.abs(dx) > half) continue;
let c = dx < 0 ? cols[2] : cols[1];
if (dx === 0) c = cols[3];
if (y < 2) c = 0xffffffff;
if (Math.abs(dx) > half - 1) c = cols[0];
s.px[y * (w + 2) + x] = c;
}
}
void rng;
return s;
}
function keep(cv, list, s, x, y, extra = {}) {
s.x = Math.round(x - s.w / 2); s.y = Math.round(y - s.h);
(cv.meta[list] ||= []).push({ ...s, ...extra });
}
const skyshard = {
compose(cv, seed) {
const W = cv.W, H = cv.H, s = (p) => streamOf(seed, 'skyshard', p);
const pal = vary(palette({
leaf: ['#5ac84a', { spread: 0.6 }], leaf2: ['#7ad85a', { spread: 0.6 }], bloom: ['#ffffff', { spread: 0.2 }], bark: '#5a4a3a', rock: '#7a8494',
cloud: ['#f4f8ff', { spread: 0.2 }], gem: ['#b48cff', { spread: 0.5 }],
}), s('pal'), 0.8);
sky(cv, 0, H, ['#3a8ae0', '#5ab0f0', '#8ccaf4', '#c8e6fa', '#e8f4fc']);
const cr = s('clouds');
for (let i = 0; i < 6; i++) cv.stamp(cloud(cr, cr.int(30, 80), cr.int(8, 16)), pal, cr.int(20, W - 20), cr.int(18, 90), { outline: false, texture: 0 });
const fr = s('far');
for (let i = 0; i < 6; i++) {
const x = fr.int(10, W - 10), y = fr.int(70, 120), rx = fr.int(10, 24);
for (let yy = 0; yy < rx; yy++) for (let xx = -rx; xx <= rx; xx++) {
const half = rx * (1 - Math.pow(yy / rx, 1.4));
if (Math.abs(xx) > half) continue;
cv.set(x + xx, y + yy, pack(yy < 2 ? [0.62, 0.8, 0.62] : [0.62, 0.7, 0.82]));
}
}
fog(cv, '#d8ecfa', 80, 170, 0.35, s('haze').int(0, 1e9));
const ts = s('terrain'), top = heights(W, ts.int(0, 1e9), { base: 184, amp: 5, freq: 0.018 });
fillSolid(cv, top);
const ss = ts.int(0, 1e9), ground = {
a: '#5a6474', b: '#6a7486', grain: '#9aa4b4', dark: '#2a3040', deep: '#1a2030', cave: '#141a26',
crust: ['#8ce05a', '#5ac84a', '#3a9a3a', '#2a6a30'], crustH: 4, seed: ss,
cobble: { stones: ['#6a7486', '#7a8496', '#5a6476', '#8a94a6', '#6e788a', '#76808f'], mortar: '#1a2030', s: 9, moss: ['#3a9a3a', '#8ce05a'] },
grass: { cols: ['#6ad04a', '#8ce05a', '#4ab03a'], tall: 3, rate: 0.6, flowers: ['#ffffff', '#c8e8ff', '#ffe8a0'] },
layers: [{ kind: 'band', cols: ['#7a8496', '#8a94a6', '#9aa4b4', '#4a5464'], h: /** @type {[number, number]} */ ([3, 5]) }],
};
paintTerrain(cv, ground);
markOpen(cv);
const sr = s('crystals'), glows = [];
for (let i = 0; i < 4; i++) {
const at = cv.place(spire(sr, sr.int(8, 14)), pal, sr.int(16, W - 16), { foot: [4, 2], range: 40 });
if (at) { glow(cv, at.fx, at.fy - 7, 26, [0.7, 0.55, 1], 0.4); glows.push([at.fx, at.fy - 7]); }
}
terrainTrees(cv, s('trees'), pal, { n: 2, kinds: ['gnarl', 'sparse'], shapes: ['spread', 'lean'], h: [32, 50], gap: 80, look: { mats: ['leaf', 'leaf2'], bloom: { mat: 'bloom', rate: 0.04 } } });
const ir = s('isles');
const sizes = [16, 22, 30, 40, 52, 66];
for (let i = sizes.length - 1; i > 0; i--) { const j = ir.int(0, i); [sizes[i], sizes[j]] = [sizes[j], sizes[i]]; }
const floor = Math.min(...top) - 28, /** @type {number[][]} */ boxes = [];
for (const w0 of sizes) {
const w = w0 + ir.int(-2, 2), h = Math.round(w * (0.42 + ir.next() * 0.2)) + 6;
for (let k = 0; k < 40; k++) {
const x = ir.int(Math.ceil(w / 2) + 4, W - Math.ceil(w / 2) - 4), y = ir.int(h + 22, floor);
const box = [x - w / 2 - 8, y - h - 8, x + w / 2 + 8, y + 8];
if (boxes.some((b) => box[0] < b[2] && b[0] < box[2] && box[1] < b[3] && b[1] < box[3])) continue;
boxes.push(box);
keep(cv, 'isles', isleSprite(ir, w, h, ground), x, y);
break;
}
}
const late = [];
for (const is of cv.meta.isles || []) for (const [x, y] of is.surf) {
const X = is.x + x, Y = is.y + y;
if (x < 2 || x > is.w - 3 || X < 2 || X > W - 3 || Y < 2) continue;
late.push(Y * W + X, (Y - 1) * W + X);
}
cv.meta.openLate = late;
cv.meta.glows = glows;
cv.meta.vignette = 0.2;
cv.meta.wind = 1.2;
cv.meta.horizon = 120;
},
};
const morphgrove = {
compose(cv, seed) {
const W = cv.W, H = cv.H, s = (p) => streamOf(seed, 'morphgrove', p);
const pal = vary(palette({
leaf: ['#e87ac8', { spread: 0.5 }], leaf2: ['#3aa86a', { spread: 0.6 }], bloom: ['#ffd0f0', { spread: 0.3 }], bark: '#5a3a2a', moss: '#4ab06a', rock: '#5a5470',
cap: ['#ff8ad8', { spread: 0.4 }], gem: ['#7af0a8', { spread: 0.4 }],
}), s('pal'), 0.9);
sky(cv, 0, H, ['#3a2a5a', '#6a3a7a', '#a85a8a', '#e88aa0', '#f8c0b0']);
mountains(cv, { base: 120, amp: 30, n: 5, seed: s('m').int(0, 1e9), fill: '#5a3a6a', lit: '#7a4a7a', dark: '#4a2a5a' });
fog(cv, '#c88aa8', 90, 150, 0.3, s('haze').int(0, 1e9));
const line = silhouette(cv, { base: 132, amp: 7, freq: 0.03, seed: s('tl').int(0, 1e9), fill: '#3a2a4a', rough: 3 });
const tl = s('tl2');
for (let x = 4; x < W; x += tl.int(9, 16)) treeShape(cv, x, line[x] + 2, tl.int(14, 26), 'oak', '#3a2a4a', tl.int(0, 1e9));
const ts = s('terrain'), top = heights(W, ts.int(0, 1e9), { base: 164, amp: 8, freq: 0.016 });
const rx = ts.int(lx(cv, 140), lx(cv, 240));
raise(top, rx - 30, rx + 30, Math.min(...top) - 10, 4);
fillSolid(cv, top);
ledges(cv, top, ts, 6, { keep: [[rx - 34, rx + 34]] });
const ss = ts.int(0, 1e9);
paintTerrain(cv, {
a: '#3a2a3a', b: '#4a3446', grain: '#7a5a6a', dark: '#1a1018', deep: '#100810', cave: '#0a0608',
crust: ['#7ae08a', '#4ab06a', '#2a8a5a', '#1e5a40'], crustH: 4, seed: ss,
cobble: { stones: ['#4a4058', '#5a4e68', '#3e3448', '#6a5a78', '#544862', '#463c52'], mortar: '#0a0610', s: 10, moss: ['#2a8a5a', '#7ae08a'] },
grass: { cols: ['#5ac87a', '#7ae08a', '#3aa86a'], tall: 4, rate: 0.6, flowers: ['#ff8ad8', '#ffd0f0', '#c8a4ff', '#ffffff'] },
layers: [{ kind: 'dirt', cols: ['#4a2a3a', '#5a3446', '#7a4a5a', '#a86a7a', '#c8a4b4', '#3a2430'], h: [8, 12] }],
});
moss(cv, { cols: ['#7ae08a', '#4ab06a', '#2a8a5a', '#1e5a40'], seed: ss + 1, drape: 10, rate: 0.3, len: 12 });
markOpen(cv);
terrainTrees(cv, s('trees'), pal, { n: 3, kinds: ['wisteria', 'gnarl', 'wisteria'], shapes: ['spread', 'lean'], h: [70, 120], gap: 70, ledges: true, look: { mats: ['leaf', 'leaf2'], bloom: { mat: 'bloom', rate: 0.12 }, hang: { mat: 'leaf', rate: 0.35, len: [4, 14] } } });
const glows = glowShrooms(cv, { n: 6, cap: '#ff8ad8', lit: '#ffe0f4', stem: '#d8c8d8', rgb: [1, 0.5, 0.85], seed: s('caps').int(0, 1e9) });
const mr = s('morphs'), morphs = [];
for (let i = 0; i < 7; i++) {
const x = mr.int(10, W - 10);
let y = 0;
while (y < H - 1 && !(cv.open[y * W + x] && cv.solid[(y + 1) * W + x])) y++;
if (y < H - 2) morphs.push({ x, y, hue: mr.int(0, 2) });
}
cv.meta.morphs = morphs;
cv.meta.glows = glows;
cv.meta.vignette = 0.4;
cv.meta.wind = 0.6;
cv.meta.horizon = 122;
},
};
const veilhollow = {
compose(cv, seed) {
const W = cv.W, H = cv.H, s = (p) => streamOf(seed, 'veilhollow', p);
const pal = vary(palette({
leaf: ['#4a6a5a', { spread: 0.4 }], leaf2: ['#3a5a5a', { spread: 0.4 }], bloom: ['#c8a4ff', { spread: 0.3 }], bark: '#2a2420', moss: '#3a6a4a', rock: '#4a4a58', timber: '#3a2420',
}), s('pal'), 0.8);
sky(cv, 0, H, ['#2a2a3a', '#3a3a4e', '#5a5a6e', '#7a7a8a', '#9a9aa8']);
for (let L = 0; L < 3; L++) {
const line = silhouette(cv, { base: 110 + L * 12, amp: 8, freq: 0.03, seed: s('w' + L).int(0, 1e9), fill: ['#4a4a5e', '#3e3e52', '#323246'][L], rough: 3 });
const tr = s('t' + L);
for (let x = 2; x < W; x += tr.int(8, 16)) treeShape(cv, x, line[x] + 2, tr.int(18, 34), tr.next() < 0.5 ? 'pine' : 'oak', ['#4a4a5e', '#3e3e52', '#323246'][L], tr.int(0, 1e9));
fog(cv, '#9a9ab0', -60, 170, 0.28, s('fog' + L).int(0, 1e9));
}
const ts = s('terrain'), top = heights(W, ts.int(0, 1e9), { base: 166, amp: 10, freq: 0.018 });
const px = ts.int(lx(cv, 120), lx(cv, 260)), hw = ts.int(lx(cv, 20), lx(cv, 30));
dip(top, px, hw, 14);
fillSolid(cv, top);
ledges(cv, top, ts, 7, { keep: [[px - hw - 4, px + hw + 4]], high: 1 });
const ss = ts.int(0, 1e9);
paintTerrain(cv, {
a: '#2a2a32', b: '#34343e', grain: '#5a5a6a', dark: '#121218', deep: '#0a0a10', cave: '#060608',
crust: ['#5a8a6a', '#3a6a4a', '#2a4a3a', '#1a3428'], crustH: 4, seed: ss,
cobble: { stones: ['#3a3a48', '#44445a', '#323240', '#4e4e64', '#3e3e50', '#48485c'], mortar: '#08080c', s: 10, moss: ['#2a4a3a', '#5a8a6a'] },
grass: { cols: ['#4a7a5a', '#5a8a6a', '#3a6a4a'], tall: 4, rate: 0.5, flowers: ['#c8a4ff', '#e8dcff'] },
layers: [{ kind: 'band', cols: ['#3a3a48', '#4a4a5a', '#5a5a6e', '#22222a'], h: [3, 5] }],
});
const pd = pool(cv, px - hw, px + hw, Math.round(top[px]) - 2, { surface: '#c8c8e8', body: ['#3a3a6a', '#2e2e5a', '#24244a', '#1a1a3a'], see: 0.15, bed: ['#1a1a24', '#24242e'] });
cv.meta.pools = [pd];
markOpen(cv);
fall(cv, px - 6, 0, { cols: ['#e8e8ff', '#b8b8e8', '#8a8ac8'], w: 2, seed: ss + 3, rgb: [0.75, 0.75, 1] });
const gx = ts.int(lx(cv, 40), lx(cv, 100)), gy = Math.round(top[gx]);
const post = pack([0.16, 0.1, 0.12]), lint = pack([0.3, 0.14, 0.16]), lit = pack([0.5, 0.24, 0.26]);
for (const ox of [-14, 14]) for (let y = gy - 40; y < gy; y++) for (let x = gx + ox - 2; x <= gx + ox + 1; x++) cv.set(x, y, x === gx + ox - 2 ? lit : post);
for (let x = gx - 22; x <= gx + 22; x++) { const bend = Math.round(((x - gx) / 22) ** 2 * 3); for (let t = 0; t < 4; t++) cv.set(x, gy - 44 - bend + t, t === 0 ? lit : lint); }
for (let x = gx - 17; x <= gx + 17; x++) cv.set(x, gy - 34, lint);
cv.block(gx - 24, gy - 50, gx + 24, gy);
const glows = [];
const lr = s('lanterns');
for (let i = 0; i < 2; i++) {
const lx = lr.int(20, W - 20), ly = Math.round(top[lx]);
if (cv.liquid[(ly - 1) * W + lx]) continue;
for (let y = ly - 12; y < ly; y++) for (let x = lx - 2; x <= lx + 2; x++) cv.set(x, y, pack(y < ly - 8 ? [0.42, 0.42, 0.48] : y < ly - 5 ? [1, 0.8, 0.45] : [0.34, 0.34, 0.4]));
glow(cv, lx, ly - 7, 26, [1, 0.75, 0.4], 0.5);
glows.push([lx, ly - 7]);
}
const br = s('stones');
for (let i = 0; i < 3; i++) cv.place(boulder(br, br.int(5, 9), br.int(3, 5), { moss: 'moss' }), pal, br.int(10, W - 10), { sink: 2, foot: [8, 2] });
vines(cv, new Float32Array(W).fill(0), { cols: ['#8a6ab8', '#6a4a98', '#4a3a78'], leaf: '#a88ad8', flower: '#e8dcff', seed: s('wis').int(0, 1e9), rate: 0.12, len: [10, 40] });
terrainTrees(cv, s('trees'), pal, { n: 2, kinds: ['gnarl', 'wisteria'], shapes: ['lean', 'tall'], h: [70, 110], dark: 0.25, gap: 90, look: { mats: ['leaf', 'leaf2'], bloom: { mat: 'bloom', rate: 0.08 }, hang: { mat: 'bloom', rate: 0.3, len: [6, 18] } } });
cv.meta.mist = { y0: 0, y1: H, seed: s('mist').int(0, 1e9) };
cv.meta.glows = glows;
cv.meta.vignette = 0.5;
cv.meta.wind = 0.4;
cv.meta.horizon = 120;
},
};
const ghostglass = {
compose(cv, seed) {
const W = cv.W, H = cv.H, s = (p) => streamOf(seed, 'ghostglass', p);
const pal = vary(palette({
leaf: ['#3ad8c8', { spread: 0.5 }], leaf2: ['#c84ad8', { spread: 0.5 }], bloom: ['#ffffff', { spread: 0.2 }], bark: '#2a3a4a', rock: '#2a4a6a', gem: ['#8ae8ff', { spread: 0.5 }],
}), s('pal'), 0.8);
sky(cv, 0, H, ['#0a1a3a', '#0e2a52', '#123a6a', '#164a7e', '#1a5a8a']);
const lr = s('shafts');
for (let i = 0; i < 5; i++) {
const x0 = lr.int(0, W), wdt = lr.int(10, 22);
cv.wash(pack([0.6, 0.85, 1]), (x, y) => { const c = x0 + y * 0.35; return Math.abs(x - c) < wdt ? 0.1 * (1 - y / H) : 0; }, 0, H);
}
silhouette(cv, { base: 120, amp: 14, freq: 0.03, seed: s('far').int(0, 1e9), fill: '#14305a', rough: 4 });
ruins(cv, { n: 3, fill: '#1e3e6a', line: '#0e2240', rim: '#2e5a8a', seed: s('ruins').int(0, 1e9), floor: 170 });
fog(cv, '#2a5a8a', 90, 170, 0.25, s('haze').int(0, 1e9));
const ts = s('terrain'), top = heights(W, ts.int(0, 1e9), { base: 168, amp: 9, freq: 0.02 });
fillSolid(cv, top);
ledges(cv, top, ts, 6, { high: 1 });
const ss = ts.int(0, 1e9);
paintTerrain(cv, {
a: '#1e3046', b: '#26384e', grain: '#4a6a8a', dark: '#0a1420', deep: '#060c14', cave: '#04080e',
crust: ['#6af0e0', '#3ad8c8', '#2aa0a0', '#1e6a78'], crustH: 4, seed: ss,
cobble: { stones: ['#2a4060', '#34506e', '#24384e', '#3e5a7a', '#2e4664', '#385470'], mortar: '#04080e', s: 9, moss: ['#2aa0a0', '#6af0e0'] },
grass: { cols: ['#3ad8c8', '#6af0e0', '#c84ad8'], tall: 4, rate: 0.55, flowers: ['#ff8ad8', '#ffffff', '#8ae8ff'] },
layers: [{ kind: 'band', cols: ['#2a4060', '#3a5474', '#4a6a8a', '#14202e'], h: [3, 5] }],
});
markOpen(cv);
const cr = s('crystals'), palettes = [[pack([0.2, 0.3, 0.6]), pack([0.55, 0.85, 1]), pack([0.35, 0.6, 0.9]), pack([0.9, 1, 1])], [pack([0.35, 0.15, 0.5]), pack([0.95, 0.6, 1]), pack([0.7, 0.4, 0.9]), pack([1, 0.92, 1])]];
const glows = [];
for (let i = 0; i < 5; i++) {
const x = cr.int(14, W - 14);
let y = 0;
while (y < H - 1 && !(cv.open[y * W + x] && cv.solid[(y + 1) * W + x])) y++;
if (y >= H - 2) continue;
keep(cv, 'crystals', crystalSprite(cr, cr.int(16, 30), palettes[i & 1]), x, y + 1, { phase: 0, rgb: i & 1 ? [0.95, 0.6, 1] : [0.55, 0.85, 1] });
glow(cv, x, y - 8, 24, i & 1 ? [0.95, 0.6, 1] : [0.55, 0.85, 1], 0.35);
glows.push([x, y - 8]);
}
glows.push(...glowShrooms(cv, { n: 5, cap: '#8ae8ff', lit: '#e8ffff', stem: '#5a8a9a', rgb: [0.55, 0.9, 1], seed: s('caps').int(0, 1e9) }));
const br = s('boulders');
for (let i = 0; i < 2; i++) cv.place(boulder(br, br.int(6, 10), br.int(4, 6)), pal, br.int(10, W - 10), { sink: 2, foot: [8, 2] });
terrainTrees(cv, s('kelp'), pal, { n: 3, kinds: ['willow', 'sparse', 'willow'], shapes: ['tall', 'lean'], h: [40, 80], dark: 0.2, gap: 70, ledges: true, look: { mats: ['leaf', 'leaf2'], bloom: { mat: 'bloom', rate: 0.03 }, hang: { mat: 'leaf', rate: 0.3, len: [4, 12] } } });
cv.meta.glows = glows;
cv.meta.underwater = true;
cv.meta.vignette = 0.55;
cv.meta.wind = 0.3;
cv.meta.horizon = 120;
},
};
function standingStones(cv, rng, n, floor, cols) {
const W = cv.W, [lit, mid, shade, line] = cols.map((c) => pack(c));
for (let i = 0; i < n; i++) {
const cx = Math.round(((i + 0.25 + rng.next() * 0.5) / n) * W), w = rng.int(8, 14), h = rng.int(24, 62), slope = (rng.next() - 0.5) * 1.2;
const top = floor - h;
for (let x = -Math.floor(w / 2); x < Math.ceil(w / 2); x++) {
const t = Math.round(top + slope * x + (((x + i) & 3) === 0 ? 2 : 0));
for (let y = Math.max(0, t); y < floor + 12; y++) {
const u = x + Math.floor(w / 2);
let c = u < 2 ? lit : u >= w - 2 ? shade : mid;
if (y === t) c = lit;
if (u === 0 || u === w - 1) c = line;
if (u === Math.floor(w / 2) + ((y >> 3) & 1) - 1 && (y + i * 7) % 23 < 9) c = line;
if ((y - top) % 13 === 12) c = line;
cv.set(cx + x, y, c);
}
}
}
}
const chronoglass = {
compose(cv, seed) {
const W = cv.W, H = cv.H, s = (p) => streamOf(seed, 'chronoglass', p);
const pal = vary(palette({
leaf: ['#e8a030', { spread: 0.35 }], leaf2: ['#f4c048', { spread: 0.35 }], bloom: ['#ffe080', { spread: 0.2 }], bark: '#4a3020', rock: '#8a6a4a', gem: ['#b48cff', { spread: 0.5 }],
}), s('pal'), 0.8);
sky(cv, 0, H, ['#3e2766', '#56307e', '#7e4290', '#b0609c', '#d88498']);
const cx = s('clock').int(lx(cv, 110), W - lx(cv, 70)), cy = 54, R = 30, ring = pack([0.86, 0.58, 0.72]);
for (let a = 0; a < 720; a++) { const r = (a * Math.PI) / 360; cv.set(Math.round(cx + Math.cos(r) * R), Math.round(cy + Math.sin(r) * R), ring); }
for (let hr = 0; hr < 12; hr++) { const r = (hr * Math.PI) / 6, n = hr % 3 ? 2 : 3; for (let t = 0; t < n; t++) cv.set(Math.round(cx + Math.cos(r) * (R - 3 - t)), Math.round(cy + Math.sin(r) * (R - 3 - t)), ring); }
for (let t = 0; t < 18; t++) cv.set(cx + Math.round(t * 0.55), cy - Math.round(t * 0.85), ring);
for (let t = 0; t < 12; t++) cv.set(cx - Math.round(t * 0.95), cy + Math.round(t * 0.25), ring);
mountains(cv, { base: 128, amp: 22, n: 6, seed: s('m').int(0, 1e9), fill: '#8a4a7e', lit: '#a05a86', dark: '#743e70' });
const tw = s('tower'), tx = tw.int(Math.round(W * 0.35), Math.round(W * 0.65)), tcol = pack([0.72, 0.45, 0.55]);
for (const [ox, ww, hh] of [[0, 16, 96], [16, 10, 62]]) for (let x = 0; x < ww; x++) {
const notch = (x >> 2) % 2 && ox === 0 ? 4 : 0;
for (let y = 168 - hh + notch; y < 168; y++) cv.set(tx + ox + x, y, tcol);
}
fog(cv, '#e09aa0', 90, 175, 0.4, s('haze').int(0, 1e9));
standingStones(cv, s('stones'), 3, 168, [[0.84, 0.66, 0.42], [0.72, 0.55, 0.36], [0.56, 0.42, 0.28], [0.36, 0.26, 0.18]]);
const ts = s('terrain'), top = heights(W, ts.int(0, 1e9), { base: 168, amp: 10, freq: 0.014 });
fillSolid(cv, top);
ledges(cv, top, ts, 6, { high: 1 });
const ss = ts.int(0, 1e9);
paintTerrain(cv, {
a: '#5e4230', b: '#6a4c36', grain: '#8a6a4a', dark: '#2a1a10', deep: '#1a0f08', cave: '#140c06',
crust: ['#fbe08c', '#f2cc6e', '#e6b858', '#d8a448'], crustH: 4, seed: ss,
cobble: { stones: ['#6e5038', '#7c5c40', '#5e4430', '#8a6a4a', '#664a34', '#74563c'], mortar: '#24160c', s: 11 },
grass: { cols: ['#e8b040', '#f4cc58', '#c89030'], tall: 4, rate: 0.22 },
layers: [{ kind: 'band', cols: ['#e0ac50', '#d29a44', '#f0c868', '#a87430'], h: [4, 6] }],
});
markOpen(cv);
cv.wash(0xff0a0604, (x, y) => (y > H - 26 ? ((y - (H - 26)) / 26) * 0.55 : 0), H - 26, H);
const sr = s('crystals'), glows = [];
for (let i = 0; i < 3; i++) {
const at = cv.place(spire(sr, sr.int(8, 14)), pal, sr.int(16, W - 16), { foot: [4, 2], range: 40 });
if (at) { glow(cv, at.fx, at.fy - 7, 24, [0.75, 0.55, 1], 0.4); glows.push([at.fx, at.fy - 7]); }
}
terrainTrees(cv, s('trees'), pal, { n: 2, kinds: ['gnarl', 'gnarl'], shapes: ['spread', 'lean'], h: [44, 70], gap: 90, ledges: true, look: { mats: ['leaf', 'leaf2'], bloom: { mat: 'bloom', rate: 0.03 } } });
const falls = [];
const fr = s('falls');
for (let i = 0; i < 2; i++) {
const x = fr.int(30, W - 30);
let y = 40;
while (y < H - 1 && !cv.solid[y * W + x]) y++;
falls.push({ x, y0: Math.max(20, y - fr.int(40, 70)), y1: y });
}
cv.meta.sandfalls = falls;
cv.meta.glows = glows;
cv.meta.vignette = 0.35;
cv.meta.wind = 0.9;
cv.meta.horizon = 122;
},
};
return { skyshard, morphgrove, veilhollow, ghostglass, chronoglass };
})();
// src/visual/env/naturals.js
const __m31 = (() => {
const { sky } = __m2;
const { palette, vary, streamOf, lx } = __m19;
const { heights, dip, raise, fillSolid, blob, paintTerrain, pool, markOpen, silhouette, mountains, treeShape, glow, drips, ledges } = __m13;
const { fog, moss, glowShrooms, veins, WATER_VEINS } = __m11;
const { cloud, boulder, cairn, spire, reeds, tuft } = __m20;
const { terrainTrees } = __m22;
const { Model, lumpy } = __m9;
const { pack } = __m6;
function stones(cv, pal, rng, x, n, h, mat = 'rock') {
const ring = ++cv.nprops;
for (let i = 0; i < n; i++) {
const m = new Model(), hh = rng.int(h[0], h[1]);
m.poly(lumpy(0, -hh / 2, 3 + rng.next() * 2, hh / 2, () => rng.next(), 0.1, 5), mat, { shade: 'round' });
const at = cv.place(m, pal, x, { sink: 2, foot: [4, 2], range: 24, step: 2, group: ring });
x = (at ? at.fx : x) + rng.int(10, 18);
}
}
function disc(cv, x, y, r, inner, outer) {
for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
const d = Math.hypot(i, j);
if (d <= r + 0.5) cv.set(x + i, y + j, d < r - 1.5 ? pack(inner) : pack(outer));
}
}
const steppe = {
compose(cv, seed) {
const W = cv.W, s = (p) => streamOf(seed, 'steppe', p);
const pal = vary(palette({
leaf: ['#4e8a6a', { spread: 0.7, cool: 0.4 }], leaf2: ['#6a9a5a', { spread: 0.7 }], bark: '#4a3a30', rock: '#8a8e92', cloud: ['#e4eef4', { spread: 0.3, cool: 0.5 }],
gem: ['#8ad8f0', { spread: 0.6, cool: 0.6 }], reed: ['#7ab8a0', { spread: 0.6 }], moss: '#6a9a6a',
}), s('pal'), 1);
sky(cv, 0, 160, ['#3e78b0', '#6a9ccc', '#9cc0dc', '#d4e4ea'], 10);
const cr = s('clouds');
for (let i = 0; i < 6 + cr.int(0, 3); i++) cv.stamp(cloud(cr, cr.int(50, 110), cr.int(4, 7)), pal, cr.int(20, W - 20), cr.int(14, 80), { outline: false, texture: 0 });
mountains(cv, { base: 126, amp: 30, n: 5, seed: s('h1').int(0, 1e9), fill: '#6a8aa8', lit: '#86a4c0', dark: '#58789a' });
fog(cv, '#b8d0dc', 100, 140, 0.3, s('haze').int(0, 1e9));
const downs = silhouette(cv, { base: 140, amp: 9, freq: 0.012, seed: s('h2').int(0, 1e9), fill: '#5a8a7a', rim: '#6e9e86' });
const tr = s('far');
for (let x = tr.int(0, 30); x < W; x += tr.int(30, 70)) treeShape(cv, x, downs[x] + 2, tr.int(12, 20), 'pine', '#4a7a6a', tr.int(0, 1e9));
fog(cv, '#c8dce0', 126, 156, 0.18, s('haze2').int(0, 1e9));
const ts = s('terrain'), top = heights(W, ts.int(0, 1e9), { base: 168, amp: 12, freq: 0.008 });
const kx = ts.int(30, W - 140);
raise(top, kx, kx + ts.int(50, 90), Math.min(...top) - ts.int(12, 22), 4);
fillSolid(cv, top);
ledges(cv, top, ts, 4);
const ss = ts.int(0, 1e9);
paintTerrain(cv, {
a: '#6a5a44', b: '#7e6a50', grain: '#a89474', dark: '#2a2218', deep: '#141008', cave: '#0e0a06',
crust: ['#a8d4a0', '#7ab48a', '#5a9a72', '#3e7258'], crustH: 4, seed: ss,
cobble: { stones: ['#6a6a6a', '#5e5e60', '#747476', '#56585a', '#686a6e', '#606266'], mortar: '#0a0a0a', s: 10, moss: ['#4e8a6a', '#7ab48a'] },
grass: { cols: ['#7ab89a', '#a0d4b0', '#5a9a7a', '#b8e0c8'], tall: 6, rate: 0.85, flowers: ['#c8ecff', '#8ac8f0', '#ffffff', '#b8b0f0'] },
layers: [{ kind: 'dirt', cols: ['#6a5238', '#76603e', '#8a7050', '#a08a64', '#c4b496', '#5a4630'], h: [10, 16] }],
});
moss(cv, { cols: ['#a0d4b0', '#7ab48a', '#5a9a72', '#3e7258'], seed: ss + 1, drape: 8, rate: 0.2, len: 10 });
markOpen(cv);
const fr = s('feature'), feature = fr.weighted(['cairns', 'stones', 'spire'], [1, 1, 0.8]);
if (feature === 'cairns') for (let i = 0; i < 2; i++) cv.place(cairn(fr, fr.int(5, 8)), pal, fr.int(lx(cv, 40), lx(cv, 340)), { sink: 1, foot: [5, 2], range: 60 });
else if (feature === 'stones') stones(cv, pal, fr, fr.int(lx(cv, 60), lx(cv, 280)), 3, [12, 20]);
else {
const at = cv.place(spire(fr, fr.int(16, 26)), pal, fr.int(lx(cv, 60), lx(cv, 320)), { sink: 2, foot: [5, 2], range: 80 });
if (at) { glow(cv, at.fx, at.fy - 10, 22, [0.55, 0.85, 1], 0.4); cv.meta.glows = [[at.fx, at.fy - 10]]; }
}
terrainTrees(cv, s('pines'), pal, { n: 3, kinds: ['pine', 'sparse', 'pine'], shapes: ['lean'], h: [40, 90], gap: 70, ledges: true, look: { mats: ['leaf', 'leaf2'] } });
const rr = s('reeds');
for (let i = 0; i < 6; i++) cv.place(reeds(rr, rr.int(8, 14), rr.int(4, 7)), pal, rr.int(8, W - 8), { range: 30, step: 2 });
const br = s('rocks');
for (let i = 0; i < 2; i++) cv.place(boulder(br, br.int(5, 9), br.int(3, 5), { moss: 'moss' }), pal, br.int(10, W - 10), { sink: 2, foot: [8, 2] });
cv.meta.vignette = 0.25;
cv.meta.wind = 1.6;
cv.meta.horizon = 126;
},
};
const springs = {
compose(cv, seed) {
const W = cv.W, s = (p) => streamOf(seed, 'springs', p);
const pal = vary(palette({
leaf: ['#7a8a3a', { spread: 0.6, warm: 0.4 }], leaf2: ['#9a9a4a', { spread: 0.6 }], bark: '#5a4a3a', rock: '#c8c4b0', chalk: ['#e8e4d4', { spread: 0.25 }],
sulphur: ['#d8c84a', { spread: 0.5 }], reed: ['#a0a04a', { spread: 0.5 }], cloud: ['#f0eee0', { spread: 0.25 }], moss: '#a0a050',
}), s('pal'), 0.8);
sky(cv, 0, 160, ['#7a9ab8', '#a8bcc8', '#d0d4c4', '#ece4c4'], 10);
const sx = lx(cv, 90) + s('sun').int(-40, 60), sy = 36;
disc(cv, sx, sy, 9, [1, 0.98, 0.86], [1, 0.9, 0.62]);
glow(cv, sx, sy, 70, [1, 0.94, 0.7], 0.3);
const cr = s('clouds');
for (let i = 0; i < 3 + cr.int(0, 2); i++) cv.stamp(cloud(cr, cr.int(30, 60), cr.int(7, 12)), pal, cr.int(30, W - 30), cr.int(20, 60), { outline: false, texture: 0 });
mountains(cv, { base: 122, amp: 40, n: 6, seed: s('h1').int(0, 1e9), fill: '#b8b4a4', lit: '#d8d4c4', dark: '#9c9888' });
fog(cv, '#e8e8d8', 90, 150, 0.35, s('haze').int(0, 1e9));
const hills = silhouette(cv, { base: 140, amp: 6, freq: 0.02, seed: s('h2').int(0, 1e9), fill: '#8a8a5a', rim: '#a0a06a' });
const tr = s('far');
for (let x = tr.int(0, 20); x < W; x += tr.int(24, 50)) treeShape(cv, x, hills[x] + 2, tr.int(10, 18), tr.next() < 0.5 ? 'dead' : 'oak', '#6a6a48', tr.int(0, 1e9));
const ts = s('terrain'), top = heights(W, ts.int(0, 1e9), { base: 170, amp: 8, freq: 0.012 });
const left = ts.next() < 0.5;
const ax = left ? ts.int(lx(cv, 50), lx(cv, 110)) : ts.int(lx(cv, 270), lx(cv, 330)), ahw = ts.int(lx(cv, 22), lx(cv, 30));
const bx = left ? ts.int(lx(cv, 250), lx(cv, 320)) : ts.int(lx(cv, 60), lx(cv, 120)), bhw = ts.int(lx(cv, 24), lx(cv, 34));
const acid = { x: ax, hw: ahw, level: Math.round(top[ax]) + 2 }, lime = { x: bx, hw: bhw, level: Math.round(top[bx]) + 2 };
dip(top, ax, ahw, 14);
dip(top, bx, bhw, 12);
const tx = left ? bx - bhw - 46 : bx + bhw + 6;
for (let i = 0; i < 3; i++) raise(top, Math.max(0, tx + (left ? i * 12 : 0)), Math.min(W - 1, tx + 40 - (left ? 0 : i * 12)), Math.min(...top.slice(Math.max(0, tx), Math.min(W, tx + 40))) - 5, 1);
fillSolid(cv, top);
ledges(cv, top, ts, 4, { keep: [[ax - ahw - 6, ax + ahw + 6], [bx - bhw - 6, bx + bhw + 6]] });
const ss = ts.int(0, 1e9);
paintTerrain(cv, {
a: '#a09a80', b: '#b8b298', grain: '#ddd8c4', dark: '#3a382c', deep: '#1a1a14', cave: '#0e0e0a',
crust: ['#f2eed8', '#e2dcb4', '#d0c47a', '#a8a050'], crustH: 4, seed: ss, blend: 6,
cobble: { stones: ['#9a968a', '#8a867a', '#a8a496', '#7e7a6e', '#94907e', '#86826e'], mortar: '#141410', s: 10, moss: ['#8a9a3a', '#c8c860'] },
grass: { cols: ['#a8b04a', '#c8c860', '#8a9a3a'], tall: 3, rate: 0.4, flowers: ['#f0e040', '#ffffff', '#e8f080'] },
layers: [{ kind: 'sand', cols: ['#f0ecd8', '#e0d8b8', '#cac08a', '#9a9068'], h: [6, 10] }],
});
moss(cv, { cols: ['#c8c860', '#a8b04a', '#8a9a3a', '#6a7a2a'], seed: ss + 1, drape: 8, rate: 0.2, len: 10 });
cv.meta.pool = pool(cv, ax - ahw, ax + ahw, acid.level, { surface: '#f4f0a0', body: ['#c8c43a', '#a8a830', '#808a2a', '#5a6a22'], see: 0.2, bed: ['#e8d040', '#c0a830', '#8a7a20'] });
veins(cv, cv.meta.pool, { ...WATER_VEINS(ss + 4, ['#e0d850', '#c8c43a', '#a8a830', '#808a2a']), to: '#5a5a1a', n: 4, reach: 36, rgb: [0.9, 0.9, 0.3] });
cv.meta.lime = pool(cv, bx - bhw, bx + bhw, lime.level, { surface: '#e8fcf8', body: ['#8ad4d0', '#6ac0c0', '#4aa4aa', '#2e8490'], see: 0.25, bed: ['#ffffff', '#e8e4d4', '#c8c4b0'] });
veins(cv, cv.meta.lime, WATER_VEINS(ss + 5, ['#b8ecea', '#8ad4d0', '#6ac0c0', '#4aa4aa']));
markOpen(cv);
cv.meta.vents = [
{ x: ax + (left ? ahw + 8 : -ahw - 8), y: acid.level - 4, r: 3 },
{ x: bx + (left ? -bhw + 6 : bhw - 6), y: lime.level - 3, r: 2 },
].filter((v) => v.x > 4 && v.x < W - 4);
glow(cv, ax, acid.level, ahw + 8, [0.9, 0.95, 0.4], 0.25);
terrainTrees(cv, s('trees'), pal, { n: 3, kinds: ['dead', 'sparse', 'gnarl'], shapes: ['lean', 'spread'], h: [40, 90], gap: 60, ledges: true, look: { mats: ['leaf', 'leaf2'] } });
const rr = s('reeds');
for (const p of [acid, lime]) for (const side of [-1, 1]) cv.place(reeds(rr, rr.int(9, 15), rr.int(3, 6), { heads: 0.3 }), pal, p.x + side * (p.hw + 6), { range: 20, step: 2 });
const br = s('rocks');
for (let i = 0; i < 3; i++) cv.place(boulder(br, br.int(4, 8), br.int(3, 5), { rock: br.next() < 0.5 ? 'chalk' : 'rock', moss: 'sulphur' }), pal, br.int(10, W - 10), { sink: 2, foot: [8, 2] });
cv.meta.trickles = drips(cv, ss, 2);
cv.meta.vignette = 0.3;
cv.meta.wind = 0.8;
cv.meta.horizon = 122;
},
};
const barrows = {
compose(cv, seed) {
const W = cv.W, s = (p) => streamOf(seed, 'barrows', p);
const pal = vary(palette({
leaf: ['#4a5a4a', { spread: 0.5, cool: 0.4 }], leaf2: ['#5a5068', { spread: 0.5 }], bark: '#3a3036', rock: '#6a6672', moss: '#5a6a52',
cloud: ['#6a5a80', { spread: 0.3, cool: 0.5 }], reed: ['#6a6a5a', { spread: 0.4 }], gem: ['#a888e0', { spread: 0.5 }],
}), s('pal'), 0.8);
sky(cv, 0, 170, ['#1a1430', '#2e2448', '#4e3a62', '#7a5a78'], 10);
const mx = lx(cv, 270) + s('moon').int(-60, 40), my = 34;
disc(cv, mx, my, 8, [0.94, 0.92, 1], [0.8, 0.76, 0.94]);
glow(cv, mx, my, 60, [0.75, 0.7, 1], 0.3);
const cr = s('clouds');
for (let i = 0; i < 3 + cr.int(0, 2); i++) cv.stamp(cloud(cr, cr.int(40, 80), cr.int(5, 9)), pal, cr.int(20, W - 20), cr.int(20, 70), { outline: false, texture: 0 });
mountains(cv, { base: 130, amp: 22, n: 7, seed: s('h1').int(0, 1e9), fill: '#3a2e4a', lit: '#4a3c5c', dark: '#2e243c' });
fog(cv, '#6a5080', 100, 150, 0.3, s('haze').int(0, 1e9));
const ridge = silhouette(cv, { base: 144, amp: 7, freq: 0.018, seed: s('h2').int(0, 1e9), fill: '#2a2236', rim: '#3a2e48' });
const tr = s('far');
for (let x = tr.int(0, 16); x < W; x += tr.int(16, 34)) treeShape(cv, x, ridge[x] + 2, tr.int(14, 26), tr.next() < 0.6 ? 'dead' : 'pine', '#221c2c', tr.int(0, 1e9));
const ts = s('terrain'), top = heights(W, ts.int(0, 1e9), { base: 174, amp: 6, freq: 0.01 });
const m1 = ts.int(lx(cv, 20), lx(cv, 120)), m2 = ts.int(lx(cv, 200), lx(cv, 300));
raise(top, m1, m1 + ts.int(50, 80), Math.min(...top) - ts.int(16, 24), 3);
raise(top, m2, m2 + ts.int(40, 70), Math.min(...top) - ts.int(10, 18), 3);
fillSolid(cv, top);
const dx = m1 + 18, dy = Math.round(top[dx]) + 14;
blob(cv, dx, dy, 7, 9, ts.int(0, 1e9), 0, 0.1);
ledges(cv, top, ts, 4);
const ss = ts.int(0, 1e9);
paintTerrain(cv, {
a: '#3a3038', b: '#463a42', grain: '#6a5a64', dark: '#141016', deep: '#08060a', cave: '#060408',
crust: ['#7a8a70', '#5a6a56', '#465442', '#323c30'], crustH: 4, seed: ss,
cobble: { stones: ['#4a4652', '#56525e', '#3e3a46', '#605a68', '#4e4a58', '#46424e'], mortar: '#060508', s: 10, moss: ['#3e4a3a', '#5a6a52'] },
grass: { cols: ['#5a6a56', '#7a8a70', '#465442'], tall: 4, rate: 0.55, flowers: ['#c8b0e8', '#e8e0f4', '#9a80c0'] },
layers: [{ kind: 'dirt', cols: ['#2e242a', '#382c34', '#4a3a44', '#5a4a56', '#8a7a8a', '#1e181c'], h: [10, 14] }],
});
moss(cv, { cols: ['#7a8a70', '#5a6a56', '#465442', '#323c30'], seed: ss + 1, drape: 12, rate: 0.3, len: 14 });
markOpen(cv);
{
const m = new Model();
m.poly([[-9, -1], [9, -1], [8, 3], [-8, 3]], 'rock', { shade: 'facet', lum: 0.6 });
m.poly([[-9, 3], [-6, 3], [-6, 17], [-9, 17]], 'rock', { shade: 'facet', lum: 0.4 });
m.poly([[6, 3], [9, 3], [9, 17], [6, 17]], 'rock', { shade: 'facet', lum: 0.5 });
cv.stamp(m, pal, dx, dy - 10, { claim: ++cv.nprops, dark: 0.1 });
cv.meta.tomb = [dx, dy];
}
const fr = s('stones');
stones(cv, pal, fr, m2 + fr.int(4, 20), 3, [12, 22]);
if (fr.next() < 0.6) stones(cv, pal, fr, fr.int(lx(cv, 140), lx(cv, 190)), 1, [16, 24]);
terrainTrees(cv, s('trees'), pal, { n: 3, kinds: ['dead', 'gnarl', 'dead'], shapes: ['lean', 'spread'], h: [44, 100], gap: 60, ledges: true, dark: 0.2, look: { mats: ['leaf', 'leaf2'], hang: { mat: 'moss', rate: 0.4, len: /** @type {[number, number]} */ ([4, 12]) } } });
const tf = s('tufts');
for (let i = 0; i < 8; i++) cv.place(tuft(tf, tf.int(4, 7)), pal, tf.int(6, W - 6), { range: 20 });
fog(cv, '#8a78a8', 150, 200, 0.22, s('mist').int(0, 1e9));
const glows = glowShrooms(cv, { n: 6, cap: '#a888e0', lit: '#ecdcff', stem: '#c8c0d0', rgb: [0.7, 0.55, 1], seed: s('shrooms').int(0, 1e9) });
glow(cv, dx, dy, 12, [0.6, 0.45, 0.95], 0.35);
glows.push([dx, dy]);
cv.meta.glows = glows;
cv.meta.moon = [mx, my];
cv.meta.trickles = drips(cv, ss, 2);
cv.meta.vignette = 0.5;
cv.meta.wind = 0.6;
cv.meta.horizon = 130;
},
};
return { steppe, springs, barrows };
})();
// src/visual/env/scene.js
const __m1 = (() => {
const { Canvas, SCENE_W, SCENE_H } = __m2;
const { Pixels } = __m3;
const { hashString } = __m10;
const { finish } = __m11;
const { legible } = __m15;
const { flourish } = __m16;
const { grade } = __m17;
const meadow = __m18;
const forest = __m24;
const river = __m25;
const quarry = __m26;
const moonfen = __m27;
const crags = __m28;
const netherwood = __m29;
const { skyshard, morphgrove, veilhollow, ghostglass, chronoglass } = __m30;
const { steppe, springs, barrows } = __m31;
const ENV_VERSION = 19;
const COMPOSERS = { meadow, forest, netherwood, river, quarry, moonfen, crags, skyshard, morphgrove, veilhollow, ghostglass, chronoglass, steppe, springs, barrows };
const cache = new Map();
function composeScene(region, seed) {
const id = COMPOSERS[region] ? region : 'forest';
const cv = new Canvas(hashString(`scene:${seed}:${id}`));
COMPOSERS[id].compose(cv, String(seed));
legible(cv, id);
flourish(cv, id);
finish(cv, cv.meta.vignette ?? 0.55);
grade(cv, id);
for (const px of cv.sw ? [cv.pix.px, cv.sw.bare] : [cv.pix.px]) {
for (let y = 1; y < SCENE_H; y++) for (let x = 0; x < SCENE_W; x++) if (!(px[y * SCENE_W + x] >>> 24)) px[y * SCENE_W + x] = px[(y - 1) * SCENE_W + x] | 0xff000000;
}
if (cv.meta.openLate) for (const k of cv.meta.openLate) cv.open[k] = 1;
for (let x = 0; x < SCENE_W; x++) { cv.open[x] = 0; cv.open[(SCENE_H - 1) * SCENE_W + x] = 0; cv.open[(SCENE_H - 2) * SCENE_W + x] = 0; }
let top = SCENE_H;
for (let k = 0; k < cv.open.length; k++) if (cv.open[k]) { top = Math.floor(k / SCENE_W); break; }
return { pix: cv.pix, open: cv.open, depth: cv.depth, solid: cv.solid, liquid: cv.liquid, grass: cv.grass, rock: cv.rock, trees: cv.trees, props: cv.props, things: cv.things, canopyUnder: cv.sw?.under, canopyMass: cv.sw ? Uint8Array.from(cv.sw.mass) : undefined, top, meta: cv.meta, sway: cv.swayData() };
}
function sceneOf(region, seed) {
const key = keyOf(region, seed);
let s = cache.get(key);
if (s) return s;
s = composeScene(COMPOSERS[region] ? region : 'forest', seed);
remember(key, s);
return s;
}
const keyOf = (region, seed) => `${ENV_VERSION}:${COMPOSERS[region] ? region : 'forest'}:${seed}`;
function remember(key, s) {
if (cache.size >= 18) cache.delete(/** @type {string} */ (cache.keys().next().value));
cache.set(key, s);
}
function hasScene(region, seed) {
return cache.has(keyOf(region, seed));
}
function adoptScene(region, seed, data) {
const key = keyOf(region, seed);
if (cache.has(key)) return /** @type {Scene} */ (cache.get(key));
const pix = new Pixels(data.pix.w, data.pix.h);
pix.data = new Uint8ClampedArray(data.pix.buffer);
pix.px = new Uint32Array(data.pix.buffer);
const s = /** @type {Scene} */ ({ ...data, pix });
remember(key, s);
return s;
}
return { ENV_VERSION, composeScene, sceneOf, hasScene, adoptScene, SCENE_W, SCENE_H };
})();
// src/rendering/pixel-style.js
const __m33 = (() => {
const PIXEL_PALETTE = [
'#0a0808','#14101c','#21211f','#404047','#4f575b','#6b747a','#8d8ca7','#b2aaa2',
'#20160e','#292119','#3b2e20','#463732','#5c483e','#7a5242','#9f7c50','#b88342',
'#b08b5c','#e4b668','#f8d2bc','#514142','#6d5947','#7f7159','#8e7a62','#c2b397',
'#736653','#8d7e4a','#af9a56','#b5ae64','#d8c39a','#e8d8b4','#f3e8cf','#edf2e8',
'#483c28','#644e2c','#955621','#8e6e37','#be9e42','#e0b964','#fcc360','#fdf17e',
'#0e1310','#1c2117','#2c3a24','#3f5230','#677049','#84b053','#89af7f','#b6bd78',
'#a7cf6b','#d5dd89','#36281b','#5e5232','#87997e','#a8a16c','#c9bb60','#cfc764',
'#1f214c','#1f295f','#333b6f','#576e87','#8999a7','#9aaac7','#cee9f1','#e2f8fb',
'#1a222e','#252a4a','#4f575c','#6b747b','#8d8ca8','#b2c2d3','#cadbe4','#edf2e9',
'#2e1745','#3a2651','#4b2856','#603c66','#764260','#945d74','#9a9abd','#d8a7a4',
'#4c5251','#928e88','#7c9d9a','#bccaa9','#9f708e','#bac0c8','#f37ed7','#fee1ed',
'#211113','#3c161d','#632c50','#8d4456','#b64b6b','#d8a7a5','#fcbdad','#f8d2bd',
'#4a3129','#674d47','#9f7c51','#b08b5d','#d8a7a6','#fcbdae','#f8d2be','#fee1ee',
'#4d2017','#80350d','#a85005','#c16e03','#ee8104','#f39b0a','#fcc361','#fdf17f',
'#212120','#404048','#4c5252','#6b747c','#928e89','#b2aaa3','#d0d6cc','#edf2ea',
'#0e1311','#304446','#529591','#7c9d9b','#bfd2cf','#cee9f2','#e4f9e8','#e2f8fc',
];
const ARCANE_PIXEL_GLOW = '#f37ed7';
const RGB = PIXEL_PALETTE.map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
const exact = new Map(RGB.map((c) => [c[0] * 65536 + c[1] * 256 + c[2], c]));
const cache = new Int16Array(32768).fill(-1);
function pixelRgb(r, g, b) {
const authored = exact.get(r * 65536 + g * 256 + b);
if (authored) return authored;
const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
let best = cache[key];
if (best < 0) {
let distance = Infinity;
const R = (r & 248) + 4, G = (g & 248) + 4, B = (b & 248) + 4;
for (let i = 0; i < RGB.length; i++) {
if (PIXEL_PALETTE[i] === ARCANE_PIXEL_GLOW) continue;
const [a, c, d] = RGB[i], score = .3 * (R - a) ** 2 + .5 * (G - c) ** 2 + .2 * (B - d) ** 2;
if (score < distance) { distance = score; best = i; }
}
cache[key] = best;
}
return RGB[best];
}
function pixelColor(c) {
if (!(c >>> 24)) return c;
const [r, g, b] = pixelRgb(c & 255, (c >>> 8) & 255, (c >>> 16) & 255);
return ((c & 0xff000000) | (b << 16) | (g << 8) | r) >>> 0;
}
function pixelTexture(src, w, h, step, preserveAlpha = false) {
const out = new Uint8ClampedArray(src.length);
for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
const right = Math.min(w, x + step), bottom = Math.min(h, y + step);
let R = 0, G = 0, B = 0, A = 0;
for (let yy = y; yy < bottom; yy++) for (let xx = x; xx < right; xx++) {
const k = (yy * w + xx) * 4, a = src[k + 3];
R += src[k] * a; G += src[k + 1] * a; B += src[k + 2] * a; A += a;
}
if (!A) continue;
const rgb = pixelRgb(Math.round(R / A), Math.round(G / A), Math.round(B / A));
const alpha = Math.round(A / ((right - x) * (bottom - y)) / 85) * 85;
for (let yy = y; yy < bottom; yy++) for (let xx = x; xx < right; xx++) {
const k = (yy * w + xx) * 4;
out[k] = rgb[0]; out[k + 1] = rgb[1]; out[k + 2] = rgb[2];
out[k + 3] = preserveAlpha ? src[k + 3] : alpha;
}
}
return out;
}
function cleanSprite(src, w, h) {
const seen = new Uint8Array(w * h), queue = new Int32Array(w * h), parts = [];
for (let k = 0; k < seen.length; k++) {
if (seen[k] || src[k * 4 + 3] < 128) continue;
let start = 0, end = 1; queue[0] = k; seen[k] = 1;
let l = w, t = h, r = 0, b = 0;
while (start < end) {
const at = queue[start++], x = at % w, y = Math.floor(at / w);
l = Math.min(l, x); t = Math.min(t, y); r = Math.max(r, x + 1); b = Math.max(b, y + 1);
for (let yy = Math.max(0, y - 1); yy <= Math.min(h - 1, y + 1); yy++) for (let xx = Math.max(0, x - 1); xx <= Math.min(w - 1, x + 1); xx++) {
const p = yy * w + xx;
if (!seen[p] && src[p * 4 + 3] >= 128) { seen[p] = 1; queue[end++] = p; }
}
}
parts.push({ pixels: queue.slice(0, end), bounds: [l, t, r, b] });
}
parts.sort((a, b) => b.pixels.length - a.pixels.length);
const out = new Uint8ClampedArray(src.length), main = parts[0];
const regions = parts.map((part) => ({ bounds: part.bounds, size: part.pixels.length }));
if (!main) return { data: out, bounds: [0, 0, 0, 0], removed: 0, regions };
const min = Math.max(4, main.pixels.length * .001);
const [L, T, R, B] = main.bounds, margin = Math.max(w, h) * .08;
let l = w, t = h, r = 0, b = 0, removed = 0;
for (const part of parts) {
const [x0, y0, x1, y1] = part.bounds;
const close = x1 >= L - margin && x0 <= R + margin && y1 >= T - margin && y0 <= B + margin;
if (part !== main && (part.pixels.length < min || !close)) { removed += part.pixels.length; continue; }
l = Math.min(l, x0); t = Math.min(t, y0); r = Math.max(r, x1); b = Math.max(b, y1);
for (const at of part.pixels) { const p = at * 4; out[p] = src[p]; out[p + 1] = src[p + 1]; out[p + 2] = src[p + 2]; out[p + 3] = 255; }
}
return { data: out, bounds: [l, t, r, b], removed, regions };
}
return { PIXEL_PALETTE, ARCANE_PIXEL_GLOW, pixelRgb, pixelColor, pixelTexture, cleanSprite };
})();
// src/art/px.js
const __m34 = (() => {
const { Pixels } = __m3;
const { PIXEL_PALETTE } = __m33;
const hex = (h) => {
const n = parseInt(h.slice(1), 16);
return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
};
const css = (c) => '#' + [c & 255, (c >>> 8) & 255, (c >>> 16) & 255].map((v) => v.toString(16).padStart(2, '0')).join('');
const ramp = (a, n) => PIXEL_PALETTE.slice(a, a + n).map(hex);
const P = {
ink: ramp(0, 8), oak: ramp(8, 11), hide: ramp(19, 5), parch: ramp(24, 8), brass: ramp(32, 8),
leaf: ramp(40, 10), moss: ramp(50, 6), sky: ramp(56, 8), slate: ramp(64, 8), violet: ramp(72, 8),
haze: ramp(80, 4), arcane: ramp(84, 4), rose: ramp(88, 8), skin: ramp(96, 8), fire: ramp(104, 8),
iron: ramp(112, 8), teal: ramp(120, 8),
};
const PC = /** @type {Record<keyof typeof P, string[]>} */ (Object.fromEntries(Object.entries(P).map(([k, v]) => [k, v.map(css)])));
const INK = P.ink[0];
function rnd(x, y, s = 0) {
let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 2147483647);
h = Math.imul(h ^ (h >>> 13), 1274126177);
return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function mix(a, b, t) {
const ch = (s) => Math.round(((a >>> s) & 255) + (((b >>> s) & 255) - ((a >>> s) & 255)) * t);
return (0xff000000 | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
}
class Art extends Pixels {
p(x, y, c) { this.set(x, y, c); return this; }
box(x, y, w, h, c) { this.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h), c); return this; }
frame(x, y, w, h, c) { return this.box(x, y, w, 1, c).box(x, y + h - 1, w, 1, c).box(x, y, 1, h, c).box(x + w - 1, y, 1, h, c); }
oval(cx, cy, rx, ry, c) {
for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
if (dx * dx + dy * dy <= 1) this.set(x, y, c);
}
return this;
}
line(x0, y0, x1, y1, c, t = 1) {
x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
let e = dx + dy;
for (;;) {
if (t === 1) this.set(x0, y0, c); else this.rect(x0 - (t >> 1), y0 - (t >> 1), t, t, c);
if (x0 === x1 && y0 === y1) break;
const e2 = 2 * e;
if (e2 >= dy) { e += dy; x0 += sx; }
if (e2 <= dx) { e += dx; y0 += sy; }
}
return this;
}
poly(pts, c) {
let y0 = Infinity, y1 = -Infinity;
for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
const yc = y + 0.5, xs = [];
for (let i = 0; i < pts.length; i++) {
const a = pts[i], b = pts[(i + 1) % pts.length];
if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + ((yc - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
}
xs.sort((p, q) => p - q);
for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) this.set(x, y, c);
}
return this;
}
grid(x, y, rows, map) {
for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
const c = map[rows[j][i]];
if (c !== undefined) this.set(x + i, y + j, c);
}
return this;
}
each(fn) {
for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
const k = y * this.w + x, c = this.px[k];
if (c >>> 24) this.px[k] = fn(x, y, c);
}
return this;
}
outline(c = INK, corners = false) {
const m = this.mask(), W = this.w, H = this.h;
const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && m[y * W + x];
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
if (m[y * W + x]) continue;
if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1) || (corners && (on(x - 1, y - 1) || on(x + 1, y - 1) || on(x - 1, y + 1) || on(x + 1, y + 1)))) this.px[y * W + x] = c;
}
return this;
}
round(from, ramp, cx, cy, rx, ry) {
const n = ramp.length;
return this.each((x, y, c) => {
if (c !== from) return c;
const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
const l = 0.5 - dx * 0.38 - dy * 0.55 - (dx * dx + dy * dy) * 0.12;
return ramp[Math.max(0, Math.min(n - 1, Math.floor(l * n)))];
});
}
blit(src, x, y, flip = false) { this.draw(src, x, y, flip); return this; }
times(k) {
const o = new Art(this.w * k, this.h * k);
for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) o.px[y * o.w + x] = this.px[Math.floor(y / k) * this.w + Math.floor(x / k)];
return o;
}
url(k = 1) { return (k > 1 ? this.times(k) : this).toCanvas().toDataURL(); }
}
const art = (w, h) => new Art(w, h);
const fromGrid = (rows, map) => art(Math.max(...rows.map((r) => r.length)), rows.length).grid(0, 0, rows, map);
return { hex, css, P, PC, INK, rnd, mix, Art, art, fromGrid };
})();
// src/art/palettes/biomes.js
const __m35 = (() => {
const BIOME_PALETTES = {
forest: {
ref: 'R10',
sky: ['#7c9d9a', '#bccaa9'], sunset: [],
far: ['#89af7f', '#677049', '#5c483e'],
stone: ['#463732', '#5c483e', '#7a5242', '#9f7c50'],
soil: ['#463732', '#7a5242', '#9f7c50', '#af9a56'],
turf: ['#463732', '#677049', '#89af7f', '#b5ae64'],
glow: ['#c4ba55', '#a7cf6b'], star: '#d0d6cc', disc: '#d0d6cc', cloud: ['#d0d6cc', '#bccaa9'], tint: ['#7c9d9a', 0.12],
},
meadow: {
ref: 'R9',
sky: ['#5e767a', '#87997e', '#cac88b'], sunset: [],
far: ['#87997e', '#5e767a', '#625a5e'],
stone: ['#1a222e', '#625a5e', '#8e7a62', '#a8a16c'],
soil: ['#1a222e', '#625a5e', '#8e7a62', '#a8a16c'],
turf: ['#625a5e', '#87997e', '#a8a16c', '#b6bd78'],
glow: ['#cfc764', '#d5dd89'], star: '#cac88b', disc: '#cac88b', cloud: ['#cac88b', '#b6bd78'], tint: ['#5e767a', 0.12],
},
river: {
ref: 'R5',
sky: ['#9aaac7', '#b9c2d1', '#dae0e9'], sunset: [],
far: ['#ccd2dc', '#aab5c6', '#928e88'],
stone: ['#1b1610', '#322a1d', '#736653', '#928e88'],
soil: ['#1b1610', '#322a1d', '#736653', '#b2aaa2'],
turf: ['#1b1610', '#322a1d', '#736653', '#b2aaa2'],
glow: ['#c2b397', '#e2f8fb'], star: '#dae0e9', disc: '#dae0e9', cloud: ['#dae0e9', '#ccd2dc'], tint: ['#9aaac7', 0.14],
},
quarry: {
ref: 'R12',
sky: ['#502a18', '#80350d', '#a85005'], sunset: ['#c16e03', '#d17907'],
far: ['#86480d', '#642e14', '#4d2017'],
stone: ['#3c161d', '#4d2017', '#642e14', '#86480d'],
soil: ['#3c161d', '#502a18', '#80350d', '#a85005'],
turf: ['#4d2017', '#642e14', '#86480d', '#c16e03'],
glow: ['#f39b0a', '#ee8104'], star: '#d17907', disc: '#d17907', cloud: ['#d17907', '#a85005'], tint: ['#80350d', 0.16],
},
netherwood: {
ref: 'R2',
sky: [], sunset: [], far: [], cave: ['#060304', '#130e0f', '#211113'],
stone: ['#130e0f', '#211113', '#30201c', '#4a3129'],
soil: ['#211113', '#30201c', '#4a3129', '#674d47'],
turf: ['#13080b', '#30201c', '#4a3129', '#674d47'],
glow: ['#529591', '#b64b6b'], star: '#674d47', disc: null, cloud: null, tint: ['#211113', 0.2],
},
crags: {
ref: 'R3',
sky: ['#020101', '#111212', '#20160e', '#292119'], sunset: ['#3b2e20', '#644e2c'],
far: ['#292119', '#171412', '#080808'],
stone: ['#111212', '#20160e', '#292119', '#3b2e20'],
soil: ['#171412', '#292119', '#3b2e20', '#644e2c'],
turf: ['#171412', '#292119', '#3b2e20', '#644e2c'],
glow: ['#955621', '#be9e42'], star: '#644e2c', disc: '#644e2c', cloud: null, tint: ['#20160e', 0.18],
},
moonfen: {
ref: 'R8',
sky: ['#0a0c23', '#1f214c', '#242c5f', '#333b6f'], sunset: [],
far: ['#53476d', '#2f2d53', '#1f214c'],
stone: ['#0a0c23', '#1f214c', '#2f2d53', '#53476d'],
soil: ['#1f214c', '#2f2d53', '#53476d', '#5f65a4'],
turf: ['#1f295f', '#333b6f', '#4f59a9', '#8d8ca7'],
glow: ['#acbad1', '#ddf3f6'], star: '#8d8ca7', disc: '#9a9abd', cloud: null, tint: ['#242c5f', 0.2],
},
skyshard: {
ref: 'R6',
sky: ['#576e87', '#8999a7', '#b2c2d3', '#cadbe4'], sunset: [],
far: ['#b2c2d3', '#8999a7', '#6b747a'],
stone: ['#1c2117', '#292c23', '#4f575b', '#6b747a'],
soil: ['#1c2117', '#292c23', '#304445', '#4f575b'],
turf: ['#1c2117', '#304445', '#4f575b', '#8999a7'],
glow: ['#cee9f1', '#edf2e8'], star: '#cadbe4', disc: '#cadbe4', cloud: ['#cadbe4', '#b2c2d3'], tint: ['#576e87', 0.14],
},
morphgrove: {
ref: 'R7',
sky: ['#2e1745', '#4b2856', '#603c66', '#945d74'], sunset: ['#d8a7a4'],
far: ['#764260', '#632c50', '#3a2651'],
stone: ['#2e1745', '#361f53', '#4b2856', '#603c66'],
soil: ['#361f53', '#632c50', '#764260', '#8d4456'],
turf: ['#3a2651', '#632c50', '#8d4456', '#945d74'],
glow: ['#fcbdad', '#f8d2bc'], star: '#e4f9e8', disc: null, cloud: null, tint: ['#4b2856', 0.16],
},
veilhollow: {
ref: 'R4',
sky: ['#070505', '#1b0b12', '#361524', '#4e3037'], sunset: [],
far: ['#3a2029', '#1b0b12', '#0d0b08'],
stone: ['#0a0a08', '#15130c', '#3a2029', '#4e3037'],
soil: ['#15130c', '#1b0b12', '#361524', '#4e3037'],
turf: ['#1b0b12', '#361524', '#4e3037', '#9f708e'],
glow: ['#f37ed7', '#fee1ed'], star: '#bac0c8', disc: null, cloud: null, tint: ['#361524', 0.2],
},
ghostglass: {
ref: 'R8',
sky: ['#0a0c23', '#1f295f', '#333b6f', '#5f65a4'], sunset: [],
far: ['#4f59a9', '#242c5f', '#1f214c'],
stone: ['#0a0c23', '#1f214c', '#2f2d53', '#333b6f'],
soil: ['#1f214c', '#242c5f', '#333b6f', '#53476d'],
turf: ['#1f295f', '#4f59a9', '#5f65a4', '#8d8ca7'],
glow: ['#ddf3f6', '#acbad1'], star: '#8d8ca7', disc: '#9a9abd', cloud: null, tint: ['#1f295f', 0.2],
},
chronoglass: {
ref: 'R11',
sky: ['#1b173c', '#252a4a', '#3e2d42', '#514142'], sunset: ['#6d5947', '#b08b5c'],
far: ['#4c5251', '#404047', '#252a4a'],
stone: ['#252a4a', '#3e2d42', '#514142', '#6d5947'],
soil: ['#3e2d42', '#6d5947', '#7f7159', '#b08b5c'],
turf: ['#404047', '#6d5947', '#7f7159', '#e4b668'],
glow: ['#fcc360', '#fdf17e'], star: '#e4b668', disc: '#e4b668', cloud: null, tint: ['#252a4a', 0.16],
},
steppe: {
ref: 'R9',
sky: ['#1a222e', '#5e767a', '#8e7a62'], sunset: ['#c9bb60'],
far: ['#87997e', '#625a5e', '#1a222e'],
stone: ['#1a222e', '#625a5e', '#8e7a62', '#a8a16c'],
soil: ['#625a5e', '#8e7a62', '#a8a16c', '#cac88b'],
turf: ['#625a5e', '#a8a16c', '#c9bb60', '#b6bd78'],
glow: ['#cdbf5e', '#d5dd89'], star: '#cac88b', disc: '#cac88b', cloud: ['#cac88b', '#87997e'], tint: ['#625a5e', 0.14],
},
springs: {
ref: 'R1',
sky: ['#0f0f0f', '#1b1918', '#21211f', '#36281b'], sunset: ['#483c28'],
far: ['#483c28', '#36281b', '#241811'],
stone: ['#161312', '#241811', '#36281b', '#483c28'],
soil: ['#1b1918', '#36281b', '#483c28', '#5e5232'],
turf: ['#241811', '#483c28', '#5e5232', '#8d7e4a'],
glow: ['#84b053', '#e0b964'], star: '#8d7e4a', disc: null, cloud: null, tint: ['#21211f', 0.18],
},
barrows: {
ref: 'R2',
sky: ['#060304', '#130e0f', '#211113', '#30201c'], sunset: ['#4a3129'],
far: ['#30201c', '#211113', '#13080b'],
stone: ['#0b0708', '#130e0f', '#211113', '#30201c'],
soil: ['#211113', '#30201c', '#4a3129', '#674d47'],
turf: ['#13080b', '#30201c', '#4a3129', '#674d47'],
glow: ['#b64b6b', '#529591'], star: '#674d47', disc: '#674d47', cloud: null, tint: ['#211113', 0.2],
},
};
const biomePalette = (id) => BIOME_PALETTES[id] || BIOME_PALETTES.forest;
return { BIOME_PALETTES, biomePalette };
})();
// src/art/palettes/references.js
const __m38 = (() => {
const REFERENCES = {
R1: { name: 'cave, ochre-olive', tones: ['#0f0f0f', '#21211f', '#161312', '#1b1918', '#241811', '#36281b', '#483c28', '#5e5232', '#8d7e4a'], glow: ['#b88342', '#e0b964', '#84b053'] },
R2: { name: 'crimson cave', tones: ['#060304', '#0b0708', '#130e0f', '#211113', '#13080b', '#30201c', '#4a3129', '#674d47'], glow: ['#b64b6b', '#529591'] },
R3: { name: 'ember cave', tones: ['#020101', '#080808', '#111212', '#171412', '#20160e', '#292119', '#3b2e20', '#644e2c'], glow: ['#8e6e37', '#955621', '#be9e42'] },
R4: { name: 'magic burst', tones: ['#070505', '#090904', '#0a0a08', '#0d0b08', '#15130c', '#1b0b12', '#361524', '#3a2029', '#4e3037', '#9f708e'], glow: ['#f37ed7', '#fee1ed', '#bac0c8'] },
R5: { name: 'misty lake, day', tones: ['#1b1610', '#322a1d', '#736653', '#928e88', '#9aaac7', '#aab5c6', '#b2aaa2', '#b9c2d1', '#ccd2dc', '#dae0e9'], glow: ['#dee8f0', '#e2f8fb', '#c2b397'] },
R6: { name: 'snow harbor, day', tones: ['#0e1310', '#1c2117', '#292c23', '#304445', '#4f575b', '#576e87', '#6b747a', '#8999a7', '#b2c2d3', '#cadbe4'], glow: ['#cee9f1', '#bfd2cf', '#edf2e8'] },
R7: { name: 'plum dusk', tones: ['#2e1745', '#361f53', '#3a2651', '#4b2856', '#603c66', '#632c50', '#764260', '#8d4456', '#945d74', '#d8a7a4'], glow: ['#fcbdad', '#f8d2bc', '#e4f9e8'] },
R8: { name: 'blue night', tones: ['#0a0c23', '#1f214c', '#1f295f', '#242c5f', '#2f2d53', '#333b6f', '#4f59a9', '#53476d', '#5f65a4', '#8d8ca7'], glow: ['#9a9abd', '#acbad1', '#ddf3f6'] },
R9: { name: 'market, warm', tones: ['#010007', '#1a222e', '#5e767a', '#625a5e', '#87997e', '#8e7a62', '#a8a16c', '#b6bd78', '#c9bb60', '#cac88b'], glow: ['#cdbf5e', '#cfc764', '#d5dd89'] },
R10: { name: 'village, daylight', tones: ['#463732', '#5c483e', '#7a5242', '#677049', '#7c9d9a', '#89af7f', '#9f7c50', '#af9a56', '#b5ae64', '#bccaa9'], glow: ['#c4ba55', '#d0d6cc', '#a7cf6b'] },
R11: { name: 'camp, night', tones: ['#1b173c', '#252a4a', '#3e2d42', '#404047', '#4c5251', '#514142', '#6d5947', '#7f7159', '#b08b5c', '#e4b668'], glow: ['#fcc360', '#fdf17e', '#fdff90'] },
R12: { name: 'courtyard, amber', tones: ['#3c161d', '#4d2017', '#502a18', '#642e14', '#80350d', '#86480d', '#a85005', '#c16e03', '#d17907'], glow: ['#ee8104', '#ec7a04', '#f39b0a'] },
};
const CONCEPTS = {
C1: { name: 'night village', tones: ['#0b0819', '#101121', '#212033', '#192438', '#1b3443', '#46282f', '#1d3d4d', '#264d62', '#47687a', '#5b8b8d'], glow: ['#3c9cb4', '#3c849c', '#9c543c', '#9c6c3c'] },
C2: { name: 'autumn town', tones: ['#17182b', '#1d3052', '#342c47', '#343b61', '#2b4365', '#424862', '#7e3343', '#9b4c4f', '#ac6e57', '#c59361', '#b8a97c', '#d9c183'], glow: ['#e69d4b', '#df8d4c', '#d37149', '#cc4c3d', '#b42e29', '#d9a960'] },
C3: { name: 'cobbled square', tones: ['#2a0c1e', '#2e212f', '#4c1f2a', '#363345', '#4d343c', '#354863', '#474755', '#5b494e', '#375d83', '#4b749b', '#64758e', '#6484a4', '#728fac', '#abb0b3'], glow: ['#84b4cc'] },
C4: { name: 'lantern shop', tones: ['#23272a', '#3f3d3d', '#4c433e', '#57453c', '#664d3e', '#724f3b', '#855138', '#9d6c45', '#c27441', '#b09455', '#dc9e58', '#e2b663', '#f0d671'], glow: ['#fccc6c', '#fcb46c', '#6c843c', '#84b43c', '#9ccc3c', '#6c9c3c'] },
};
const SQUARE_REFS = {
sky: { day: ['#2a66c1', '#3b7fda', '#4b8dd7', '#65a5e6', '#84b3e1', '#bcd3ee'], cloud: ['#f5f2e1', '#b6cdf3'], night: ['#0a1137', '#0e1847', '#161e56', '#25286d', '#393888', '#554a96'] },
home: { far: ['#446b58', '#92a355', '#afc59f'], wall: ['#7b6c54', '#b1ae83', '#f3d48a'], roof: ['#3d312e', '#773d32'], ground: ['#1e2524', '#474147', '#6a524d', '#867665', '#a8a489', '#e0c6a4'], water: ['#3467ab', '#65a5e6', '#bcd3ee'] },
saltmere: { far: ['#314b7c', '#4a7cc3', '#87ace0', '#b3cef1', '#e5eff8'], wall: ['#2e304a', '#627295', '#9eadbf', '#e2e7db'], roof: ['#673b43'], ground: ['#121e3b', '#3b3e5d', '#4a6291', '#717595', '#99a4c3', '#dee3ec'] },
ironhold: { far: ['#131925', '#25394c', '#28303e', '#373c47', '#575156'], wall: ['#452c2a', '#a45b33', '#c98d46', '#f3d65d'], ground: ['#13121d', '#2d2a37', '#43353a', '#635659', '#957e70', '#d6b67d'] },
fenwick: { far: ['#231f53', '#5b2e71', '#795393', '#a0367f', '#bb7697', '#d2c6d2'], wall: ['#442552', '#464d87', '#885469', '#ac857f', '#eaca88'], ground: ['#181138', '#49225f', '#443b75', '#7c3f81', '#885897', '#ca92b5'] },
aurelion: { far: ['#3d2023', '#834433', '#aa5d36', '#d3914d', '#e2eccf'], wall: ['#70352a', '#ce733c', '#ccab58', '#f0e291'], ground: ['#2f2923', '#693a2a', '#7a5840', '#a48258', '#d2b070', '#f0d88c'] },
};
const INK = { warm: '#0a0808', navy: '#14101c' };
const REFERENCE_COLOURS = new Set([INK.warm, INK.navy, ...[...Object.values(REFERENCES), ...Object.values(CONCEPTS)].flatMap((r) => [...r.tones, ...r.glow])]);
return { REFERENCES, CONCEPTS, SQUARE_REFS, INK, REFERENCE_COLOURS };
})();
// src/art/redraw/kit.js
const __m37 = (() => {
const { art, hex, rnd } = __m34;
const { INK: INKS } = __m38;
const INK = hex(INKS.warm);
const NAVY = hex(INKS.navy);
const ramp = (r) => r.map(hex);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
const layer = (a) => art(a.w, a.h);
function outline(a, l, o = {}) {
const { w, h, px } = l, out = new Uint32Array(px);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
const k = y * w + x;
if (!(px[k] >>> 24) || (o.keep && o.keep.has(px[k]))) continue;
const open = (X, Y) => (X < 0 || Y < 0 || X >= w || Y >= h ? !!o.edges : !(px[Y * w + X] >>> 24));
if (open(x - 1, y) || open(x + 1, y) || open(x, y - 1) || open(x, y + 1)) out[k] = INK;
}
for (let k = 0; k < out.length; k++) if (out[k] >>> 24) a.px[k] = out[k];
}
function bands(a, y0, y1, bands, mask) {
const n = bands.length, span = (y1 - y0) / n, edge = Math.max(1, Math.round(span * 0.22));
for (let y = y0; y < y1; y++) {
const f = (y - y0) / span, i = Math.min(n - 1, Math.floor(f)), into = (y - y0) - i * span;
for (let x = 0; x < a.w; x++) {
let c = bands[i];
if (i < n - 1 && span - into <= edge && bayer(x, y) < 1 - (span - into) / (edge + 1)) c = bands[i + 1];
a.set(x, y, c);
if (mask) mask[y * a.w + x] = 1;
}
}
}
function clouds(a, seed, n, box, lit, shade) {
const [x0, y0, x1, y1] = box;
for (let i = 0; i < n; i++) {
const cx = x0 + rnd(i, 1, seed) * (x1 - x0), base = y0 + rnd(i, 2, seed) * (y1 - y0), w = 10 + rnd(i, 3, seed) * 18;
const puffs = 3 + Math.floor(rnd(i, 4, seed) * 3);
const l = layer(a);
for (let p = 0; p < puffs; p++) {
const px = cx - w / 2 + (p + 0.5) * (w / puffs), r = 2.5 + rnd(i, 10 + p, seed) * (w / puffs) * 0.7;
l.oval(px, base - r * 0.6, r, r * 0.8, lit);
}
l.box(Math.round(cx - w / 2), Math.round(base - 1), Math.round(w), 2, shade);
for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) {
const c = l.px[y * a.w + x];
if (!(c >>> 24)) continue;
const below = l.get(x, y + 2);
a.set(x, y, c === shade || !(below >>> 24) ? shade : c);
}
}
}
function range(a, seed, base, amp, fill, lit, o = {}) {
const P = o.period || 60, top = new Float32Array(a.w);
for (let x = 0; x < a.w; x++) {
let v = 0;
for (let k = 0; k < 3; k++) v += Math.abs(Math.sin((x + rnd(k, 1, seed) * 200) / (P / (k + 1)) * Math.PI)) * (1 / (k + 1));
top[x] = base - amp * (v / 1.6) ** 1.6;
}
for (let x = 0; x < a.w; x++) for (let y = Math.max(0, Math.round(top[x])); y < base + 2 && y < a.h; y++) {
const rising = x > 0 && top[x] < top[x - 1] + 0.01; // the slope that faces the light (the light comes from the left)
let c = rising && y < top[x] + amp * 0.5 ? lit : fill;
if (o.snow !== undefined && y < base - amp * 0.72 && y < top[x] + 3) c = o.snow;
a.set(x, y, c);
if (o.mask) o.mask[y * a.w + x] = 0;
}
}
function foliage(l, cx, cy, rx, ry, r, seed) {
const n = Math.round(rx * ry * 1.8);
for (let i = 0; i < n; i++) {
const t = rnd(i, 1, seed) * Math.PI * 2, d = Math.sqrt(rnd(i, 2, seed));
const x = cx + Math.cos(t) * d * rx, y = cy + Math.sin(t) * d * ry, s = 2 + Math.floor(rnd(i, 3, seed) * 3);
const lightness = (-(x - cx) / rx - (y - cy) / ry) * 0.5 + (rnd(i, 4, seed) - 0.5) * 0.6;
const c = lightness > 0.62 ? r[3] : lightness > 0.15 ? r[2] : lightness > -0.45 ? r[1] : r[0];
l.box(Math.round(x - s / 2), Math.round(y - s / 2), s, s - 1, c);
}
}
function conifer(l, x, foot, h, r, seed) {
const tiers = Math.max(3, Math.round(h / 5));
l.box(x, foot - 3, 1, 3, r[0]);
for (let k = 0; k < tiers; k++) {
const y = foot - 3 - (k * (h - 4)) / tiers, hw = ((tiers - k) / tiers) * h * 0.28 + 1;
for (let dy = 0; dy < (h - 4) / tiers + 2; dy++) {
const w = Math.round(hw * (dy / ((h - 4) / tiers + 2)) + 1);
for (let dx = -w; dx <= w; dx++) l.set(Math.round(x + dx), Math.round(y - (h - 4) / tiers - 1 + dy), dx < -w / 3 ? r[2] : dx > w / 3 || rnd(dx, dy + k * 9, seed) < 0.2 ? r[0] : r[1]);
}
}
l.set(x, foot - h, r[2]);
}
function thatchDome(l, x, foot, w, h, r, seed) {
const wallH = Math.round(h * 0.38), roofH = h - wallH + 3, hw = w / 2;
l.box(x - hw + 3, foot - wallH, w - 6, wallH, r.wall[1]);
l.box(x - hw + 3, foot - wallH, 2, wallH, r.wall[0]).box(x + hw - 5, foot - wallH, 2, wallH, r.wall[0]);
l.box(x - 3, foot - wallH + 3, 6, wallH - 3, r.door);
for (let y = 0; y < roofH; y++) {
const v = y / roofH, half = hw * Math.sqrt(Math.max(0, 1 - (1 - v) ** 2)) + (v > 0.85 ? 2 : 0);
const row = Math.floor(y / 3), inRow = y % 3;
for (let dx = -Math.round(half); dx <= Math.round(half); dx++) {
const side = dx / Math.max(1, half);
let s = side < -0.35 ? 2 : side > 0.45 ? 0 : 1;
if (inRow === 2) s = Math.max(0, s - 1); // the shadow under each row
if (inRow === 0 && rnd(dx >> 1, row, seed) > 0.55) s = Math.min(3, s + 1); // straw ends catching the light
if (rnd(dx, y, seed + 1) < 0.08) s = Math.max(0, s - 1);
l.set(x + dx, foot - wallH - roofH + 3 + y, r.straw[s]);
}
}
}
function tiledHouse(l, x0, foot, w, h, r, seed, o = {}) {
const storeys = o.storeys || 2, roofH = Math.round(h * 0.42), bodyH = h - roofH, st = Math.round(bodyH / storeys);
const bodyTop = foot - bodyH;
l.box(x0, foot - 3, w, 3, r.stone[1]);
for (let x = x0; x < x0 + w; x += 4) l.box(x, foot - 3, 1, 3, r.stone[0]);
l.box(x0 + 1, bodyTop, w - 2, bodyH - 3, r.wall[1]);
for (let s = 0; s <= storeys; s++) l.box(x0 + 1, Math.min(foot - 4, bodyTop + s * st), w - 2, 2, r.timber[1]);
for (let x = x0 + 1; x < x0 + w; x += 9) l.box(x, bodyTop, 2, bodyH - 3, r.timber[0]);
l.box(x0 + w - 3, bodyTop, 2, bodyH - 3, r.timber[0]);
const bays = Math.floor((w - 2) / 9), mid = Math.floor(bays / 2);
for (let s = 0; s < storeys; s++) for (let b = 0; b < bays; b++) {
const bx = x0 + 1 + b * 9 + 2, by = bodyTop + s * st + 3;
if (s === storeys - 1 && b === mid) { l.box(bx, foot - 3 - (st - 4), 6, st - 4, r.door); l.set(bx + 4, foot - 3 - (st - 4) / 2, r.lit[1]); continue; }
if (rnd(b, s, seed) < 0.25) continue;
l.box(bx, by, 6, 5, r.timber[0]);
l.box(bx + 1, by + 1, 2, 1, r.lit[1]).box(bx + 3, by + 1, 2, 1, r.lit[1]).box(bx + 1, by + 3, 2, 1, r.lit[0]).box(bx + 3, by + 3, 2, 1, r.lit[0]);
}
const over = 4, rx0 = x0 - over, rx1 = x0 + w + over;
for (let y = 0; y < roofH; y++) {
const inset = Math.round((roofH - y) * 0.55), row = Math.floor(y / 3), k = y % 3;
for (let x = rx0 + inset; x < rx1 - inset; x++) {
const t = (x + (row & 1 ? 2 : 0)) % 4;
let c = k === 2 ? r.tile[0] : t === 0 ? r.tile[0] : k === 0 ? r.tile[2] : r.tile[1];
if (k === 0 && x < (rx0 + rx1) / 2 && t === 1) c = r.tile[3];
l.set(x, bodyTop - roofH + y, c);
}
}
l.box(rx0 - 1, bodyTop - 2, 3, 2, r.tile[1]).box(rx1 - 2, bodyTop - 2, 3, 2, r.tile[1]);
l.p(rx0 - 2, bodyTop - 3, r.tile[2]).p(rx1 + 1, bodyTop - 3, r.tile[2]);
l.box(rx0 + Math.round(roofH * 0.55) - 1, bodyTop - roofH - 1, rx1 - rx0 - 2 * Math.round(roofH * 0.55) + 2, 2, r.tile[0]);
if (o.chimney !== undefined) {
const cx = o.chimney;
l.box(cx, bodyTop - roofH - 7, 5, roofH - 2, r.stone[1]).box(cx, bodyTop - roofH - 7, 1, roofH - 2, r.stone[2]).box(cx - 1, bodyTop - roofH - 8, 7, 2, r.stone[0]);
}
}
function bambooFence(l, x0, x1, foot, h, r, seed) {
for (let x = x0; x < x1; x += 3) {
const hh = h - Math.floor(rnd(x, 1, seed) * 3);
l.box(x, foot - hh, 2, hh, r[1]).box(x, foot - hh, 1, hh, r[2]);
for (let y = foot - hh + 2; y < foot; y += 5) l.box(x, y, 2, 1, r[0]);
}
for (const ry of [foot - Math.round(h * 0.7), foot - Math.round(h * 0.3)]) l.box(x0 - 1, ry, x1 - x0 + 1, 1, r[0]);
}
const brighter = (r) => { const m = new Map(); r.forEach((c, i) => m.set(c, r[Math.min(r.length - 1, i + 1)])); return m; };
return { INK, NAVY, ramp, bayer, layer, outline, bands, clouds, range, foliage, conifer, thatchDome, tiledHouse, bambooFence, brighter };
})();
// src/art/redraw/distance.js
const __m36 = (() => {
const { rnd, hex } = __m34;
const { biomePalette } = __m35;
const { INK, bayer } = __m37;
function noise1(x, seed) {
const i = Math.floor(x), f = x - i, t = f * f * (3 - 2 * f);
return rnd(i, seed, 71) * (1 - t) + rnd(i + 1, seed, 71) * t;
}
const PLAN = {
forest: { layers: [['range', 0.66, 0.22, 60, 'snow'], ['conifers', 0.72, 0.12, 6], ['hills', 0.78, 0.06, 40]] },
meadow: { clouds: 3, layers: [['hills', 0.64, 0.14, 70], ['roofs', 0.72, 0.1, 22], ['hills', 0.78, 0.05, 40]] },
steppe: { clouds: 2, stars: 10, layers: [['mesa', 0.66, 0.16, 50], ['mesa', 0.72, 0.1, 34], ['hills', 0.78, 0.05, 30]] },
river: { clouds: 3, layers: [['range', 0.6, 0.3, 64, 'snow'], ['range', 0.68, 0.16, 40], ['conifers', 0.74, 0.1, 5]] },
skyshard: { clouds: 3, layers: [['range', 0.6, 0.36, 70, 'snow'], ['range', 0.7, 0.14, 36, 'snow'], ['conifers', 0.76, 0.1, 5]] },
morphgrove: { stars: 12, layers: [['hills', 0.64, 0.12, 60], ['conifers', 0.72, 0.16, 5], ['hills', 0.79, 0.05, 30]] },
moonfen: { stars: 70, moon: [0.64, 0.2, 7], layers: [['range', 0.66, 0.22, 56], ['conifers', 0.72, 0.12, 6], ['hills', 0.78, 0.05, 30]] },
ghostglass: { stars: 90, moon: [0.3, 0.22, 6], layers: [['range', 0.68, 0.2, 44], ['hills', 0.76, 0.08, 30]] },
chronoglass: { stars: 40, layers: [['hills', 0.66, 0.1, 60], ['roofs', 0.74, 0.12, 26, 'lit'], ['hills', 0.8, 0.04, 30]] },
quarry: { layers: [['mesa', 0.62, 0.18, 46], ['roofs', 0.7, 0.12, 30, 'lit'], ['hills', 0.78, 0.05, 30]] },
netherwood: { cave: true, layers: [] },
crags: { stars: 6, layers: [['stalactites', 0, 0.22, 9], ['spires', 0.7, 0.34, 18], ['spires', 0.76, 0.18, 11]] },
springs: { layers: [['stalactites', 0, 0.18, 11], ['spires', 0.7, 0.28, 22], ['hills', 0.78, 0.06, 30]] },
barrows: { stars: 30, layers: [['hills', 0.68, 0.12, 50], ['stones', 0.74, 0.14, 24], ['hills', 0.8, 0.05, 30]] },
veilhollow: { layers: [['stalactites', 0, 0.2, 10], ['spires', 0.72, 0.26, 16], ['hills', 0.79, 0.05, 30]] },
};
function colours(region) {
const P = biomePalette(region), h = (a) => (a || []).map(hex);
return { sky: [...h(P.sky), ...h(P.sunset)], far: h(P.far), glow: h(P.glow), star: hex(P.star), disc: P.disc ? hex(P.disc) : 0, cloud: P.cloud ? h(P.cloud) : null, turf: h(P.turf), stone: h(P.stone), cave: h(P.cave) };
}
function paintDistance(region, W, H, seed, land = new Uint8Array(W * H)) {
const plan = PLAN[region] || PLAN.forest, C = colours(PLAN[region] ? region : 'forest'), out = new Uint32Array(W * H);
const put = (x, y, c, solid = true) => { if (x >= 0 && y >= 0 && x < W && y < H) { out[y * W + x] = c; if (solid) land[y * W + x] = 1; } };
if (plan.cave) return cave(out, land, W, H, seed, C, put);
const n = C.sky.length, rows = skyRows(C.sky, H);
for (let y = 0; y < H; y++) out.fill(rows[y], y * W, y * W + W);
for (let i = 0; i < (plan.stars || 0); i++) {
const x = Math.floor(rnd(i, 1, seed) * W), y = Math.floor(rnd(i, 2, seed) * H * 0.42);
put(x, y, C.star, false);
if (i % 9 === 4) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) put(x + dx, y + dy, C.sky[Math.min(n - 1, 1)], false);
}
if (plan.moon && C.disc) {
const [fx, fy, r] = plan.moon, cx = Math.round(fx * W), cy = Math.round(fy * H);
for (let y = -r * 3; y <= r * 3; y++) for (let x = -r * 3; x <= r * 3; x++) {
const d = Math.hypot(x, y);
if (d <= r) { put(cx + x, cy + y, (x - r * 0.35) ** 2 + (y + r * 0.1) ** 2 < r * r * 0.7 ? C.sky[0] : C.disc, false); continue; }
const ring = d < r * 2 ? 1 : d < r * 3 ? 2 : 0;
if (ring === 1 && bayer(cx + x, cy + y) < 0.5) put(cx + x, cy + y, C.sky[Math.min(n - 1, 2)], false);
else if (ring === 2 && bayer(cx + x, cy + y) < 0.25) put(cx + x, cy + y, C.sky[Math.min(n - 1, 1)], false);
}
}
if (plan.clouds && C.cloud) for (let i = 0; i < plan.clouds; i++) {
const cx = rnd(i, 3, seed) * W, base = H * (0.14 + rnd(i, 4, seed) * 0.22), w = W * (0.08 + rnd(i, 5, seed) * 0.1), puffs = 3;
for (let p = 0; p < puffs; p++) {
const px = cx - w / 2 + (p + 0.5) * (w / puffs), r = (w / puffs) * (0.55 + rnd(i, 6 + p, seed) * 0.4);
for (let y = Math.floor(base - r * 1.4); y <= base; y++) for (let x = Math.floor(px - r); x <= px + r; x++) {
const dx = (x - px) / r, dy = (y - (base - r * 0.6)) / (r * 0.8);
if (dx * dx + dy * dy <= 1) put(x, y, y >= base - 1 ? C.cloud[1] : C.cloud[0], false);
}
}
}
const L = plan.layers, farAt = (i) => C.far[Math.min(C.far.length - 1, Math.round((i * (C.far.length - 1)) / Math.max(1, L.length - 1)))];
L.forEach(([kind, base, height, period, extra], i) => {
const col = farAt(i), lit = i === 0 ? C.sky[n - 1] : farAt(i - 1), y0 = Math.round(H * base), hh = H * height, s = seed + i * 37;
if (kind === 'stalactites') {
for (let x = 0; x < W; x++) {
const c = Math.floor(x / period), u = (x % period) / period, len = hh * (0.3 + 0.7 * rnd(c, 1, s)) * (1 - Math.abs(u - 0.5) * 2) ** 1.4;
for (let y = 0; y < len; y++) put(x, y, col, false);
}
return;
}
if (kind === 'range') {
const snow = extra === 'snow' ? C.far[0] : 0;
const shade = snow && col === snow ? C.far[1] : col;
mountainRange(put, W, H, y0, hh, period, s, shade, snow || lit, snow, C.star);
return;
}
for (let x = 0; x < W; x++) {
let top;
if (kind === 'hills') top = y0 - hh * (0.35 + 0.65 * noise1(x / period, s));
else if (kind === 'mesa') top = y0 - hh * (noise1(x / period, s) > 0.5 ? 0.85 + 0.15 * rnd(Math.floor(x / 7), 1, s) : 0.35);
else if (kind === 'conifers') { const c = Math.floor(x / period), u = Math.abs((x % period) / period - 0.5) * 2; top = y0 - hh * (0.4 + 0.6 * rnd(c, 2, s)) * (1 - u * 0.85); }
else if (kind === 'spires') { const c = Math.floor(x / period), u = Math.abs((x % period) / period - 0.5) * 2, on = rnd(c, 3, s) > 0.35; top = y0 - (on ? hh * (0.4 + 0.6 * rnd(c, 4, s)) * (1 - u) ** 0.8 : hh * 0.1); }
else if (kind === 'stones') { const c = Math.floor(x / period), on = (x % period) < 4 + (c % 3) * 2 && rnd(c, 5, s) > 0.3; top = y0 - (on ? hh * (0.5 + 0.5 * rnd(c, 6, s)) : hh * 0.12 * noise1(x / 9, s)); }
else if (kind === 'roofs') {
const c = Math.floor(x / period), u = (x % period) / period, tall = 0.55 + 0.45 * rnd(c, 7, s);
top = y0 - hh * tall * (u < 0.1 || u > 0.9 ? 0.55 : 1 - Math.abs(u - 0.5) * 0.7) - (u < 0.06 || u > 0.94 ? 1 : 0);
} else top = y0;
top = Math.max(0, Math.round(top));
for (let y = top; y < H; y++) {
let c = col;
if (kind === 'spires' && (x % period) / period < 0.5 && y < top + hh * 0.5) c = lit;
put(x, y, c);
}
}
if (kind === 'roofs' && extra === 'lit') for (let c = 0; c * period < W; c++) {
if (rnd(c, 8, s) < 0.45) continue;
const x = Math.round(c * period + period * (0.3 + rnd(c, 9, s) * 0.3)), y = Math.round(y0 - hh * 0.3);
put(x, y, C.glow[0]); put(x + 1, y, C.glow[0]); put(x, y + 1, C.glow[0]); put(x + 1, y + 1, C.glow[0]);
}
});
for (let i = 0; i < 7; i++) {
const x = Math.floor(rnd(i, 23, seed) * W), y = Math.floor(H * (0.62 + rnd(i, 24, seed) * 0.12));
put(x, y, C.glow[C.glow.length - 1], false);
if (i % 2 === 0) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) put(x + dx, y + dy, C.glow[0], false);
}
return out;
}
function blend(a, b, t) {
const ch = (k) => Math.round(((a >>> k) & 255) * (1 - t) + ((b >>> k) & 255) * t);
return (0xff000000 | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
}
function skyRows(steps, H) {
const n = steps.length, end = Math.round(H * 0.76), rows = new Uint32Array(H);
for (let y = 0; y < H; y++) {
const f = Math.min(n - 1, (y / Math.max(1, end)) * (n - 1)), i = Math.min(n - 2, Math.floor(f));
rows[y] = n < 2 ? steps[0] : blend(steps[Math.max(0, i)], steps[Math.min(n - 1, i + 1)], Math.max(0, Math.min(1, f - i)));
}
return rows;
}
function skyColours(region, H) { return new Set(skyRows(colours(PLAN[region] ? region : 'forest').sky, H)); }
function mountainRange(put, W, H, base, height, period, seed, rock, shade, snow, peakSnow) {
const steps = [];
for (let i = -2; i * period * 0.64 < W + period; i++) {
const x = (i + (rnd(i, 1, seed) - 0.5) * 0.65) * period * 0.64;
steps.push({
x,
h: height * (0.52 + 0.46 * rnd(i, 2, seed)),
left: period * (0.34 + rnd(i, 3, seed) * 0.29),
right: period * (0.39 + rnd(i, 4, seed) * 0.31),
turn: rnd(i, 5, seed) * 0.62 - 0.17,
});
}
for (let x = 0; x < W; x++) {
let top = base, owner = steps[0];
for (const peak of steps) {
const d = x - peak.x, width = d < 0 ? peak.left : peak.right;
if (Math.abs(d) >= width) continue;
const u = Math.abs(d) / width;
const flank = base - peak.h * (1 - u) * (1 - 0.24 * u) + 2.2 * noise1(x / 3.7, seed);
if (flank < top) { top = flank; owner = peak; }
}
const y0 = Math.max(0, Math.round(top));
for (let y = y0; y < base; y++) {
const relief = y - (base - owner.h);
const crest = owner.x + owner.turn * relief + 3 * (noise1(relief / 5, seed + 73) - 0.5);
const sunlit = x < crest;
const gully = noise1((x + (sunlit ? 0.36 : -0.48) * y) / 6, seed + 10);
const slope = Math.min(1, Math.abs(x - crest) / (sunlit ? owner.left : owner.right));
const field = snow && relief < owner.h * (0.67 - 0.24 * slope - 0.26 * gully);
put(x, y, field ? (sunlit ? peakSnow : snow) : sunlit ? shade : rock);
}
for (let y = Math.max(0, base); y < H; y++) put(x, y, rock);
}
}
function cave(out, land, W, H, seed, C, put) {
land.fill(1);
const [d, m, l] = C.cave.length >= 3 ? C.cave : [INK, C.stone[0], C.stone[1]];
out.fill(m);
for (let row = 0; row < Math.ceil(H / 12); row++) {
for (let x = 0; x < W; x++) {
const seam = row * 12 + Math.round(5 * noise1(x / 24, seed + row * 31) - 2);
const exposure = noise1(x / 17 + 4, seed + row * 13);
if (exposure < 0.4) continue;
put(x, seam, d);
if (exposure > 0.56 && noise1(row + 0.35, seed) > 0.28) put(x, seam + 1, l);
}
}
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
const v = Math.min(y / (H * 0.25), (H - y) / (H * 0.2));
if (v < 1 && bayer(x, y) > v) put(x, y, d);
}
for (let x = 0; x < W; x++) {
const c = Math.floor(x / 9), u = (x % 9) / 9, len = H * 0.3 * (0.3 + 0.7 * rnd(c, 4, seed)) * (1 - Math.abs(u - 0.5) * 2) ** 1.4;
for (let y = 0; y < len; y++) put(x, y, d);
}
const cx = W * (0.35 + rnd(1, 9, seed) * 0.3), cy = H * 0.5, R = Math.min(W, H) * 0.25;
for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
const t = Math.hypot(x - cx, (y - cy) * 1.4) / R;
if (t < 1 && out[y * W + x] === m && bayer(x, y) < (1 - t) * 0.6) put(x, y, l);
}
for (let i = 0; i < 10; i++) {
const x = Math.floor(rnd(i, 21, seed) * W), y = Math.floor(H * (0.2 + rnd(i, 22, seed) * 0.5));
put(x, y, C.glow[C.glow.length - 1]);
if (i % 2 === 0) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) put(x + dx, y + dy, C.glow[0]);
}
return out;
}
return { paintDistance, skyColours };
})();
// src/rendering/wild-materials.js
const __m32 = (() => {
const { Pixels } = __m3;
const { hashString } = __m10;
const { pixelColor } = __m33;
const { INK, P, rnd, hex, mix } = __m34;
const { biomePalette } = __m35;
const { paintDistance } = __m36;
const BW = 8, BH = 4;
const SHAPE = {
netherwood: { cave: true },
crags: { basalt: true, lava: true },
};
const built = new Map();
function biomeOf(region) {
const id = region;
let B = built.get(id);
if (B) return B;
const P = biomePalette(id), h = (a) => a.map(hex);
B = {
...SHAPE[id], ref: P.ref,
sky: h(P.sky), sunset: h(P.sunset), far: h(P.far), stone: h(P.stone), soil: h(P.soil), turf: h(P.turf), glow: h(P.glow),
star: hex(P.star), discCol: P.disc ? hex(P.disc) : 0, cloud: P.cloud ? h(P.cloud) : null, tint: [hex(P.tint[0]), P.tint[1]],
caveCols: P.cave ? h(P.cave) : null,
};
if (!P.disc) B.disc = null;
built.set(id, B);
return B;
}
function mixPacked(a, b, t) {
const ch = (sh) => Math.round(((a >>> sh) & 255) * (1 - t) + ((b >>> sh) & 255) * t);
return (0xff000000 | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
}
function paintBackdrop(region, W, H, seed, land = new Uint8Array(W * H)) {
return paintDistance(region, W, H, seed, land);
}
const backdrops = new Map();
function wildBackdropOf(region, W, H, seed) {
const key = `${region}:${W}x${H}:${seed}`;
let backdrop = backdrops.get(key);
if (backdrop) return backdrop;
const land = new Uint8Array(W * H);
const pixels = paintBackdrop(region, W, H, hashString(seed + ':materials') & 0xffff, land);
const B = biomeOf(region);
const haze = B.cave ? B.caveCols.at(-1) : mixPacked(B.sky.at(-1), 0xffbfaa92, 0.26);
for (let k = 0; k < pixels.length; k++) {
if (land[k]) pixels[k] = mixPacked(pixels[k], haze, B.cave ? 0.19 : 0.34);
}
backdrop = { pixels, land };
if (backdrops.size >= 6) backdrops.delete(backdrops.keys().next().value);
backdrops.set(key, backdrop);
return backdrop;
}
const lum = (c) => (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11;
const greens = [P.leaf[1], P.leaf[2], P.leaf[3], P.leaf[4], P.leaf[6], P.leaf[8], P.leaf[9]];
const greenValues = greens.map(lum);
function leafGreen(value) {
const hi = greenValues.findIndex((v) => v >= value);
if (hi < 0) return greens.at(-1);
if (hi === 0 || greenValues[hi] - value < value - greenValues[hi - 1]) return greens[hi];
return greens[hi - 1];
}
function darker(c, t) {
const ch = (s) => Math.round(((c >>> s) & 255) * (1 - t) + ((INK >>> s) & 255) * t);
return ((c & 0xff000000) | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
}
function materialRamp(colors) {
return Array.from({ length: 10 }, (_, i) => {
const j = Math.min(2, Math.floor(i / 3));
return mix(colors[j], colors[j + 1], i / 3 - j);
});
}
function loadWildMaterials() { return Promise.resolve(); }
function wildMaterialKey(style) { return style === 'painted' ? 'strata-v2' : 'classic'; }
const painted = new Map();
function paintMaterialScene(scene, region, seed) {
const W = scene.pix.w, H = scene.pix.h, N = W * H, phase = hashString(seed + ':materials'), B = biomeOf(region);
const things = scene.things || scene.props, src = scene.pix.px;
const terrain = (k) => k >= 0 && k < N && (scene.solid[k] || scene.rock[k]) && !scene.liquid[k];
const nearLeaves = new Uint8Array(N);
if (scene.sway) for (let i = 0; i < scene.sway.k.length; i++) if (!scene.sway.far?.[scene.sway.g[i]]) nearLeaves[scene.sway.k[i]] = 1;
const distant = (k) => !nearLeaves[k] && !scene.solid[k] && !scene.rock[k] && !scene.trees[k] && !things[k] && !scene.liquid[k] && !scene.depth[k];
const { pixels: back } = wildBackdropOf(region, W, H, seed);
const CELL = 8, cw = Math.ceil(W / CELL), ch = Math.ceil(H / CELL);
const cellLum = new Float32Array(cw * ch).fill(-1), all = [];
for (let cy = 0; cy < ch; cy++) for (let cx = 0; cx < cw; cx++) {
let sum = 0, n = 0;
for (let y = cy * CELL; y < Math.min(H, (cy + 1) * CELL); y++) for (let x = cx * CELL; x < Math.min(W, (cx + 1) * CELL); x++) {
const k = y * W + x;
if (terrain(k)) { sum += lum(src[k]); n++; }
}
if (n) { cellLum[cy * cw + cx] = sum / n; all.push(sum / n); }
}
all.sort((a, b) => a - b);
const percentile = (f) => all[Math.floor((all.length - 1) * f)] ?? 0;
const lo = percentile(0.12), hi = Math.max(lo + 20, percentile(0.92));
const sample = (x, y, c) => {
const gx = Math.max(0, x / CELL - 0.5), gy = Math.max(0, y / CELL - 0.5);
const ix = Math.floor(gx), iy = Math.floor(gy), dx = gx - ix, dy = gy - iy;
const at = (cx, cy) => {
const a = cellLum[Math.min(ch - 1, cy) * cw + Math.min(cw - 1, cx)];
return a < 0 ? c : a;
};
const a = at(ix, iy) * (1 - dx) + at(ix + 1, iy) * dx;
const b = at(ix, iy + 1) * (1 - dx) + at(ix + 1, iy + 1) * dx;
return Math.max(0, Math.min(1, (a * (1 - dy) + b * dy - lo) / (hi - lo)));
};
const ox = phase % BW, oy = (phase >>> 8) % BH;
const course = (x, y) => {
const row = Math.floor((y + oy) / BH), bx = x + ox + (row & 1 ? BW >> 1 : 0);
return [bx % BW, (y + oy) % BH, bx, row];
};
const stone = materialRamp(B.stone), soil = materialRamp(B.soil), turf = materialRamp(B.turf);
const tone = (ramp, n) => {
const middle = (ramp.length - 1) / 2;
const index = Math.round(middle + (n - middle) * 1.16);
return ramp[Math.max(0, Math.min(ramp.length - 1, index))];
};
const warmRock = stone.map((c, i) => mix(c, soil[i], 0.35));
const ground = (c, k) => {
const x = k % W, y = (k - x) / W, r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
const green = g > r * 1.06 && g > b * 0.94, earth = r - b > g * 0.4 && r - g > 15;
const light = sample(x, y, lum(c));
const up = !terrain(k - W), under = !terrain(k + W);
const left = x > 0 && !terrain(k - 1), right = x < W - 1 && !terrain(k + 1);
const turfLip = (scene.grass[k] || (green && !scene.rock[k])) && !terrain(k - (3 + (rnd(x >> 2, 1, phase) > 0.7 ? 1 : 0)) * W);
if (turfLip) {
if (up) return tone(turf, 8 + light);
return tone(turf, (terrain(k - 2 * W) ? 4 : 5.5) + 2 * light);
}
if (under && !up) return INK;
if (left || right) return tone(stone, (left ? 3.5 : 1.4) + light * 2 + (up ? 2 : 0));
const bedY = y + oy + 4 + Math.floor(Math.sin(x * 0.067 + y * 0.065 + (phase & 7)) * 1.9 + Math.sin(x * 0.21) * 0.9);
const row = Math.floor(bedY / 9), edge = bedY % 9;
const col = Math.floor((x + ox + (row & 1) * 8 + (edge >> 1)) / 17);
const patch = rnd(col, row, phase), chips = rnd(Math.floor((x + y) / 3), Math.floor(y / 2), phase + 41);
if (!B.basalt && !scene.rock[k] && (earth || green)) {
const base = 3 + light * 3 + (patch - 0.5) * 1.8;
const rim = up ? 2 : !terrain(k - 2 * W) ? 1 : 0;
return tone(green ? turf : soil, base + rim + (chips > 0.93 ? 1 : 0));
}
if (!B.basalt && Math.max(r, g, b) - Math.min(r, g, b) > 64 && lum(c) > 70) return pixelColor(c);
if (up) return tone(stone, 8 + light);
const seam = edge === 0 && patch > 0.15 ? -1.65 : edge === 1 && patch > 0.28 ? 0.8 : 0;
const fissure = patch < 0.27 && edge >= 2 && (x + ox + (row & 1) * 8 + (edge >> 1)) % 17 === 0;
const base = 2.5 + 4 * light + 1.3 * (patch - 0.5);
return tone(patch > 0.63 ? warmRock : stone, base + seam + (fissure ? -1.5 : chips > 0.93 ? 1 : 0));
};
const paint = (c, k, from = src) => {
if (!(c >>> 24)) return c;
if (distant(k)) return ((c & 0xff000000) | (back[k] & 0xffffff)) >>> 0;
if (scene.liquid[k]) {
const x = k % W, y = Math.floor(k / W), top = k >= W && !scene.liquid[k - W];
const water = pixelColor(mix(c, B.tint[0], B.tint[1] + 0.1));
if (!top) return water;
const streak = rnd(x >> 2, y, phase);
return ((c & 0xff000000) | (mix(water, B.glow[0], streak > 0.7 ? 0.57 : 0.26) & 0xffffff)) >>> 0;
}
if (terrain(k) && !scene.trees[k] && !things[k] && !nearLeaves[k]) return ((c & 0xff000000) | (ground(c, k) & 0xffffff)) >>> 0;
const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255, l = r * 0.3 + g * 0.59 + b * 0.11;
const contrast = Math.max(-7, Math.min(8, (l - 105) * 0.12));
const highlight = scene.trees[k] || nearLeaves[k] ? Math.max(0, l - 115) * 0.48 : 0;
const lift = (v) => Math.max(0, Math.min(255, Math.round(l + (v - l) * 1.12 + (l < 60 ? 14 : 0) + contrast - highlight)));
const lit = mix(((c & 0xff000000) | (lift(b) << 16) | (lift(g) << 8) | lift(r)) >>> 0, B.tint[0], B.tint[1]);
const green = (scene.trees[k] || nearLeaves[k]) && g >= b && g > r + 4;
let out = green ? leafGreen(lum(lit)) : pixelColor(lit);
if (from === src && (scene.trees[k] || things[k])) {
const x = k % W;
const open = (j) => j >= 0 && j < N && distant(j);
if (open(k + W) || (x < W - 1 && open(k + 1))) out = darker(out, 0.65);
else if ((x > 0 && open(k - 1)) || open(k - W)) out = darker(out, 0.28);
}
return out;
};
const pix = new Pixels(W, H);
for (let k = 0; k < N; k++) pix.px[k] = paint(src[k], k);
const lava = B.lava ? lavaNet(pix.px, W, H, (k) => terrain(k) && !scene.trees[k] && !things[k] && !nearLeaves[k], course, phase) : null;
let sway = scene.sway;
if (sway) {
const bare = new Uint32Array(sway.bare.length), colors = new Uint32Array(sway.c.length);
const fine = new Uint32Array(N), crown = new Uint32Array(N), totals = [0, 0, 0, 0];
for (let i = 0; i < sway.k.length; i++) {
const k = sway.k[i];
if (!scene.trees[k] || scene.canopyMass?.[i] || sway.far?.[sway.g[i]] || sway.layer?.[k] > sway.s?.[i]) continue;
const c = paint(sway.c[i], k, sway.c), r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
if (r * 0.3 + g * 0.5 + b * 0.2 > 190) continue;
fine[k] = c; totals[0] += r; totals[1] += g; totals[2] += b; totals[3]++;
}
const crownAt = (k) => {
if (crown[k]) return crown[k];
let r = 0, g = 0, b = 0, n = 0;
const x = k % W, y = Math.floor(k / W);
for (const radius of [2, 4, 8]) {
for (let yy = Math.max(0, y - radius); yy <= Math.min(H - 1, y + radius); yy++) for (let xx = Math.max(0, x - radius); xx <= Math.min(W - 1, x + radius); xx++) {
const c = fine[yy * W + xx];
if (c) { r += c & 255; g += (c >>> 8) & 255; b += (c >>> 16) & 255; n++; }
}
if (n) break;
}
if (!n) { [r, g, b, n] = totals; if (!n) { r = 65; g = 100; b = 72; n = 1; } }
const channels = [r / n, g / n, b / n], light = channels[0] * 0.3 + channels[1] * 0.5 + channels[2] * 0.2;
const lift = Math.max(0, 76 - light * 0.9);
const out = channels.map((v) => Math.min(255, Math.round(v * 0.9 + lift)));
const fill = (0xff000000 | (out[2] << 16) | (out[1] << 8) | out[0]) >>> 0;
return (crown[k] = out[1] > out[0] + 4 && out[1] >= out[2] ? leafGreen(lum(fill)) : pixelColor(fill));
};
for (let k = 0; k < bare.length; k++) {
bare[k] = paint(sway.bare[k], k, sway.bare);
if (!nearLeaves[k] || !scene.canopyUnder || terrain(k) || things[k] || scene.liquid[k]) continue;
if (scene.trees[k] && scene.canopyMass && scene.canopyUnder[k] === 1) bare[k] = crownAt(k); // gaps inside a crown keep its density as it moves
else if (scene.canopyUnder[k] === 1) bare[k] = darker(pix.px[k], 0.12); // a quiet shade of the crown itself
else if (scene.canopyUnder[k] === 0) bare[k] = ((sway.bare[k] & 0xff000000) | (back[k] & 0xffffff)) >>> 0; // a leaf's edge uncovers the distance as it is shown now
}
const paintedSkip = new Uint8Array(sway.c.length), visible = new Int32Array(N).fill(-1);
for (let i = 0; i < colors.length; i++) {
const k = sway.k[i];
colors[i] = scene.canopyMass?.[i] && scene.trees[k] ? crownAt(k) : paint(sway.c[i], k, sway.c);
if (sway.far?.[sway.g[i]] || distant(k)) paintedSkip[i] = 1;
if (!sway.layer || sway.layer[k] <= sway.s?.[i]) visible[k] = i;
}
if (scene.canopyMass) for (let k = 0; k < N; k++) {
const i = visible[k];
if (i >= 0 && scene.trees[k] && scene.canopyMass[i] && !paintedSkip[i]) pix.px[k] = colors[i];
}
sway = { ...sway, bare, c: colors, paintedSkip };
}
return { ...scene, pix, sway, lava };
}
const hexP = (h) => (0xff000000 | (parseInt(h.slice(5, 7), 16) << 16) | (parseInt(h.slice(3, 5), 16) << 8) | parseInt(h.slice(1, 3), 16)) >>> 0;
const LAVA_COLS = ['#fff0a0', '#ffd060', '#ffb040', '#ff8a2a', '#e05a18', '#b03a10', '#6a1e0c'].map(hexP);
function lavaNet(px, W, H, rock, course, seed) {
const N = W * H, depth = new Uint16Array(N);
for (let x = 0; x < W; x++) for (let y = 0, d = 0; y < H; y++) { const k = y * W + x; d = rock(k) ? d + 1 : 0; depth[k] = d; }
const used = new Uint8Array(N), warm = new Float32Array(N);
const pools = [], want = 1 + Math.floor(rnd(7, 7, seed) * 3);
for (let i = 0; i < 80 && pools.length < want; i++) {
const rx = 4 + Math.floor(rnd(i, 1, seed) * 5), ry = 2 + Math.floor(rnd(i, 2, seed) * 2);
const cx = rx + 3 + Math.floor(rnd(i, 3, seed) * (W - 2 * rx - 6)), cy = Math.floor(H * 0.6 + rnd(i, 4, seed) * (H * 0.36 - ry - 3));
let ok = cy + ry + 3 < H;
for (let y = cy - ry - 3; ok && y <= cy + ry + 3; y++) for (let x = cx - rx - 3; ok && x <= cx + rx + 3; x++) {
const k = y * W + x;
if (x < 0 || x >= W || y < 0 || !rock(k) || used[k] || (y === cy - ry - 3 && depth[k] < 6)) ok = false;
}
if (!ok || pools.some((p) => Math.abs(p.cx - cx) < 60)) continue;
const level = cy - Math.round(ry * 0.25), cells = [], under = [];
for (let y = cy - ry - 3; y <= cy + ry + 3; y++) for (let x = cx - rx - 3; x <= cx + rx + 3; x++) {
const k = y * W + x, e = Math.hypot((x - cx) / rx, (y - cy) / ry);
if (e <= 1 + 1.4 / Math.min(rx, ry)) used[k] = 1;
if (e <= 1) {
if (y < level) px[k] = darker(LAVA_COLS[6], 0.55 + 0.25 * (level - y) / ry); // the hollow over the lava, lit from below
else { cells.push(k); under.push(y - level); px[k] = LAVA_COLS[y === level ? 0 : Math.min(5, 1 + Math.floor((y - level) * 4 / (ry + 1)))]; }
} else if (e <= 1 + 1.4 / Math.min(rx, ry)) px[k] = darker(LAVA_COLS[6], 0.4); // the crust round it
else warm[k] = Math.max(warm[k], 0.35 * (1 - (e - 1) * Math.min(rx, ry) / 4));
}
pools.push({ cx, cy, rx, ry, x0: cx - rx, x1: cx + rx, level, cells: Int32Array.from(cells), depth: Int8Array.from(under) });
}
for (let k = 0; k < N; k++) if (warm[k] > 0 && rock(k) && !used[k]) px[k] = mixPacked(px[k], LAVA_COLS[5], warm[k]);
return { veins: new Int32Array(0), along: new Float32Array(0), pools };
}
function materialScene(original, region, seed, style) {
if (style !== 'painted') return original;
const key = region + ':' + seed;
let sc = painted.get(key);
if (!sc || sc.props !== original.props) {
sc = paintMaterialScene(original, region, seed);
if (painted.size >= 6) painted.delete(/** @type {string} */ (painted.keys().next().value));
painted.set(key, sc);
}
return sc;
}
function adoptMaterialScene(original, region, seed, transfer) {
const pix = new Pixels(transfer.pix.w, transfer.pix.h);
pix.data = new Uint8ClampedArray(transfer.pix.buffer);
pix.px = new Uint32Array(transfer.pix.buffer);
if (painted.size >= 6) painted.delete(painted.keys().next().value);
painted.set(region + ':' + seed, { ...original, pix, sway: transfer.sway, lava: transfer.lava });
}
function forgetMaterialScenes() { painted.clear(); skies.clear(); }
const skies = new Map();
function skyMaskOf(scene, region, seed, style) {
const key = region + ':' + seed + ':' + style;
let s = skies.get(key);
if (s && s.scene === scene) return s;
const W = scene.pix.w, H = scene.pix.h, N = W * H, things = scene.things || scene.props;
const { pixels: back, land } = wildBackdropOf(region, W, H, seed), B = biomeOf(region);
const painted = style === 'painted';
const resting = new Uint8Array(N);
if (scene.sway && !painted) for (let i = 0; i < scene.sway.k.length; i++) resting[scene.sway.k[i]] = 1;
const mask = new Uint8Array(N), list = [];
let low = 0;
if (!B.cave) for (let k = 0; k < N; k++) {
if (land[k] || resting[k] || scene.solid[k] || scene.rock[k] || scene.trees[k] || things[k] || scene.liquid[k] || scene.depth[k]) continue;
mask[k] = 1; list.push(k);
low = Math.max(low, Math.floor(k / W));
}
const at = Int32Array.from(list), col = new Uint32Array(at.length);
for (let i = 0; i < at.length; i++) col[i] = painted ? (0xff000000 | (back[at[i]] & 0xffffff)) >>> 0 : scene.pix.px[at[i]];
let sum = 0, n = 0;
for (let x = 0; x < W; x++) { let y = 0; while (y < H && !land[y * W + x]) y++; if (y < H) { sum += y; n++; } }
const glow = [];
for (let k = 0; k < N; k++) {
const c = scene.pix.px[k], r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
if (r > 200 && g > 90 && r - b > 110 && !mask[k] && !scene.trees[k] && !things[k] && (scene.liquid[k] || (region === 'crags' && (scene.solid[k] || scene.rock[k])))) glow.push(k);
}
s = { scene, mask, at, col, glow: Int32Array.from(glow), horizon: n ? sum / n / H : 0.7, cave: !!B.cave || low === 0 };
if (skies.size >= 6) skies.delete(/** @type {string} */ (skies.keys().next().value));
skies.set(key, s);
return s;
}
return { paintBackdrop, wildBackdropOf, loadWildMaterials, wildMaterialKey, paintMaterialScene, LAVA_COLS, lavaNet, materialScene, adoptMaterialScene, forgetMaterialScenes, skyMaskOf };
})();
// src/visual/env/scene-worker.js
const __m0 = (() => {
const { composeScene } = __m1;
const { paintMaterialScene } = __m32;
function buffers(v, out) {
if (!v || typeof v !== 'object') return out;
if (ArrayBuffer.isView(v)) { out.add(/** @type {ArrayBuffer} */ (v.buffer)); return out; }
for (const x of Array.isArray(v) ? v : Object.values(v)) buffers(x, out);
return out;
}
self.onmessage = (/** @type {MessageEvent} */ e) => {
const { id, region, seed, style } = e.data;
try {
const sc = composeScene(region, seed);
const { pix, meta, ...rest } = sc;
const scene = { ...rest, meta, pix: { w: pix.w, h: pix.h, buffer: pix.data.buffer } };
let painted;
if (style === 'painted') {
const p = paintMaterialScene(sc, region, seed);
painted = { pix: { w: p.pix.w, h: p.pix.h, buffer: p.pix.data.buffer }, sway: p.sway, lava: p.lava };
}
const transfer = buffers(rest, new Set([/** @type {ArrayBuffer} */ (pix.data.buffer)]));
if (painted) {
transfer.add(/** @type {ArrayBuffer} */ (painted.pix.buffer));
buffers(painted, transfer);
}
self.postMessage({ id, scene, painted }, { transfer: [...transfer] });
} catch (err) {
self.postMessage({ id, error: String(err && /** @type {any} */ (err).message || err) });
}
};
return {  };
})();