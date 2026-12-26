// Illustrazioni del sito, disegnate su canvas. Si esportano con: node genera.js
let seed = 7;
const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const rr = (a, b) => a + R() * (b - a), T = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vn = (x, y) => { const a = Math.floor(x), b = Math.floor(y), s = t => t * t * (3 - 2 * t), u = s(x - a), v = s(y - b); return lerp(lerp(hash(a, b), hash(a + 1, b), u), lerp(hash(a, b + 1), hash(a + 1, b + 1), u), v); };
const fbm = (x, y, o = 5) => { let s = 0, a = .5; for (; o--; a /= 2, x = x * 2 + 17, y = y * 2 + 5) s += a * vn(x, y); return s; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const lin = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((k, i) => g.addColorStop(i / (s.length - 1), k)); return g; };
const rad = (c, x, y, r, ...s) => { const g = c.createRadialGradient(x, y, 0, x, y, r); s.forEach((k, i) => g.addColorStop(i / (s.length - 1), k)); return g; };
const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, T); };

// curva morbida per punti [x, y, raggio]
function curve(P, n = 40) {
  const out = [], g = i => P[clamp(i, 0, P.length - 1)];
  for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < n; k++) {
    const t = k / n, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    out.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
  }
  out.push(P[P.length - 1]); return out;
}
function limb(P) {
  const q = curve(P), p = new Path2D(), L = [], M = [];
  q.forEach((a, i) => { const b = q[Math.max(0, i - 1)], c = q[Math.min(q.length - 1, i + 1)], t = Math.atan2(c[1] - b[1], c[0] - b[0]);
    L.push([a[0] + Math.sin(t) * a[2], a[1] - Math.cos(t) * a[2]]); M.push([a[0] - Math.sin(t) * a[2], a[1] + Math.cos(t) * a[2]]); });
  L.concat(M.reverse()).forEach((a, i) => i ? p.lineTo(...a) : p.moveTo(...a)); p.closePath();
  const o = new Path2D(p); for (const e of [q[0], q[q.length - 1]]) { const k = new Path2D(); k.arc(e[0], e[1], e[2], 0, T); o.addPath(k); }
  return o;
}
function resample(q, step) {
  const o = [[...q[0], 0]]; let s = 0, next = step;
  for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!d) continue;
    while (next <= s + d) { const t = (next - s) / d; o.push([0, 1, 2].map(j => lerp(a[j], b[j], t)).concat(next)); next += step; } s += d; }
  return o;
}
// serpente dipinto pixel per pixel: per ogni punto si cerca il tratto di corpo piu vicino
function snake(c, W, H, P, { period = 230, step = 3 } = {}) {
  const q = resample(curve(P, 60), step), n = q.length, L = q[n - 1][3];
  const best = new Float32Array(W * H).fill(9), S = new Float32Array(W * H), V = new Float32Array(W * H), A = new Float32Array(W * H), Z = new Int32Array(W * H).fill(-1);
  for (let i = 0; i < n; i++) { const a = q[Math.max(0, i - 2)], b = q[Math.min(n - 1, i + 2)], t = Math.atan2(b[1] - a[1], b[0] - a[0]), [x, y, r, s] = q[i], cs = Math.cos(t), sn = Math.sin(t), R0 = r + 4;
    for (let v = Math.max(0, y - R0 | 0); v < Math.min(H, y + R0); v++) for (let u = Math.max(0, x - R0 | 0); u < Math.min(W, x + R0); u++) { const dx = u - x, dy = v - y, d = Math.hypot(dx, dy) / r; if (d > 1.03) continue; const o = v * W + u;
      // le spire successive passano sopra le precedenti
      if (Z[o] < 0 || i - Z[o] > 2.2 * r / step || d < best[o]) { Z[o] = i; best[o] = d; const w = (dy * cs - dx * sn) / r; V[o] = w; S[o] = s + dx * cs + dy * sn; A[o] = t; } } }
  const o = new OffscreenCanvas(W, H), g = o.getContext('2d'), D = g.createImageData(W, H), a = D.data;
  const C = { r: rgb('#e8431c'), n: rgb('#140609'), o: rgb('#ffb14a'), k: rgb('#ffe0a0'), b: rgb('#2747e0') };
  for (let k = 0; k < W * H; k++) { if (Z[k] < 0) continue; const v = V[k], s = S[k], e = Math.abs(v), phi = Math.asin(clamp(e, 0, 1)) / 1.5708, y = Math.sign(v) * phi, r = q[Z[k]][2];
    // griglia di scaglie
    const sc = 13, uu = s / sc, vv = y * r * 1.25 / sc, p1 = uu + vv, p2 = uu - vv, i1 = Math.round(p1 / 2) * 2, i2 = Math.round(p2 / 2) * 2, su = (i1 + i2) / 2 * sc, sv = (i1 - i2) / 2 * sc / (r * 1.25);
    const f = Math.max(Math.abs(p1 - i1), Math.abs(p2 - i2)), pr = period * clamp(r / 80, .55, 1) , U = Math.abs((((su / period) % 1) + 1) % 1 * 2 - 1), m = U + Math.abs(sv) * .9;
    let col = m < .24 ? C.r : m < .36 ? C.k : m < .72 ? C.n : m < .84 ? C.o : C.r; if (Math.abs(sv) > .74 && U > .7) col = C.b; if (Math.abs(sv) > .9) col = C.k;
    let l = f > .86 ? .42 : 1.06 - f * .16;
    const ny = v * Math.cos(A[k]) , lx = -v * Math.sin(A[k]) , lit = clamp(.62 - ny * .62 - lx * .28 + (1 - e * e) * .34, .1, 1.25), spec = Math.pow(clamp(1 - Math.abs(ny + .5 + lx * .3) * 2.4), 3) * .5 * (1 - e * .4);
    l *= lit; const ed = best[k] > .965 ? 0 : 1, rim = clamp((e - .8) * 5) * (ny > 0 ? .28 : 0);
    for (let z = 0; z < 3; z++) a[k * 4 + z] = ed * (col[z] * l + 255 * spec * (f > .86 ? .3 : 1) * [1, .86, .7][z] + [120, 40, 255][z] * rim) + (1 - ed) * [18, 4, 10][z]; a[k * 4 + 3] = 255 * clamp((1.03 - best[k]) * 30); }
  g.putImageData(D, 0, 0); c.save(); c.shadowColor = 'rgba(12,0,12,.8)'; c.shadowBlur = 40; c.shadowOffsetY = 26; c.drawImage(o, 0, 0); c.restore();
}
// testa vista di tre quarti, rivolta a sinistra
function snakeHead(c, x, y, ang, s, flip = 1) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s * flip); c.lineJoin = 'round'; c.lineCap = 'round';
  c.strokeStyle = '#ff2d4a'; c.lineWidth = 6; c.stroke(new Path2D('M-176 26C-206 30-222 18-246 28M-246 28C-262 30-270 18-284 14M-246 28C-258 38-266 44-284 44'));
  const h = new Path2D('M46-60C10-84-34-88-74-66-112-50-160-30-182-2-192 14-182 32-160 36-120 48-70 62-30 66 8 70 34 66 48 56 84 40 86-40 46-60Z');
  c.fillStyle = lin(c, 0, -86, 0, 70, '#ff7a34', '#ea451d', '#a51c1a'); c.fill(h); c.save(); c.clip(h);
  c.fillStyle = '#ffe0a0'; c.fill(new Path2D('M-184 18C-130 26-80 30 60 34V90H-184Z')); c.fillStyle = 'rgba(120,20,40,.28)'; c.fill(new Path2D('M-184 34C-120 44-60 52 60 50V90H-184Z'));
  c.fillStyle = '#140609'; c.fill(new Path2D('M60-22C10-30-30-30-62-22L-84-8C-50-2 0 8 60 16Z')); c.fill(new Path2D('M60-90C20-84-20-76-60-50-20-58 20-56 60-50Z')); c.fillStyle = '#ffb14a'; c.fill(new Path2D('M60-30C16-38-26-38-60-28-20-34 20-28 60-22Z'));
  for (let i = -180; i < 60; i += 11) for (let j = -90; j < 22; j += 11) { const o = (Math.round(j / 11) & 1) * 5.5; c.strokeStyle = 'rgba(20,4,8,.3)'; c.lineWidth = 1.6; c.beginPath(); c.arc(i + o, j, 5.5, 0, Math.PI); c.stroke(); }
  c.fillStyle = 'rgba(255,240,210,.35)'; c.filter = 'blur(5px)'; c.fill(new Path2D('M-150-22C-110-44-70-66-30-70-60-52-110-28-150-12Z')); c.filter = 'none'; c.restore();
  c.fillStyle = '#ffe0a0'; c.fill(new Path2D('M46-60C86-40 84 40 48 56 66 34 66-36 30-68Z')); c.strokeStyle = '#140609'; c.lineWidth = 4; c.stroke(new Path2D('M30-68C66-36 66 34 48 56M46-60C86-40 84 40 48 56')); c.lineWidth = 4; c.stroke(new Path2D('M-182 14C-140 26-100 20-60 28-30 34-10 36 14 26')); c.lineWidth = 5; c.stroke(new Path2D('M46-60C10-84-34-88-74-66-112-50-160-30-182-2-192 14-182 32-160 36-120 48-70 62-30 66 8 70 34 66 48 56'));
  c.fillStyle = '#140609'; c.beginPath(); c.ellipse(-163, -3, 6, 3.5, -.6, 0, T); c.fill();
  c.fillStyle = '#140609'; c.beginPath(); c.ellipse(-74, -26, 24, 20, -.2, 0, T); c.fill(); c.fillStyle = rad(c, -76, -28, 18, '#eaff5a', '#8fd62a', '#2f7a1e'); c.beginPath(); c.ellipse(-75, -26, 18, 15.5, -.2, 0, T); c.fill(); c.fillStyle = '#08030a'; c.beginPath(); c.ellipse(-76, -26, 4, 14, .1, 0, T); c.fill(); c.fillStyle = '#fff'; circ(c, -82, -32, 3.6); c.fill(); c.lineWidth = 6; c.stroke(new Path2D('M-104-32C-88-52-62-52-46-38')); c.restore();
}
function star(c, x, y, r, col, n = 4, k = .14) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r * k : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }
function stars(c, W, H, n, big = n / 26) { for (let i = 0; i < n; i++) { const x = R() * W, y = R() * H; c.globalAlpha = rr(.25, .95); c.fillStyle = '#fff3dc'; circ(c, x, y, rr(.6, 2.3)); c.fill(); } c.globalAlpha = 1; for (let i = 0; i < big; i++) star(c, R() * W, R() * H, rr(9, 22), '#fbe6bd'); }
function sun(c, x, y, r) {
  for (let i = 0; i < 24; i++) { c.save(); c.translate(x, y); c.rotate(i * T / 24); c.fillStyle = i % 2 ? '#ef5a22' : '#f8a233';
    c.fill(new Path2D(i % 2 ? `M${r * .9}-${r * .13}C${r * 1.2}-${r * .3} ${r * 1.3} ${r * .16} ${r * 1.72} 0C${r * 1.4} ${r * .3} ${r * 1.2} 0 ${r * .9} ${r * .13}Z` : `M${r * .9}-${r * .12}L${r * 1.5} 0 ${r * .9} ${r * .12}Z`)); c.restore(); }
  c.fillStyle = rad(c, x - r * .3, y - r * .3, r * 1.4, '#ffc34e', '#ef5a22', '#c43415'); circ(c, x, y, r); c.fill();
}
function crescent(c, x, y, r, col, rot = .5) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col; c.beginPath(); c.arc(0, 0, r, .9, T - .9); c.arc(r * .5, 0, r * .81, T - 1.31, 1.31, true); c.fill(); c.restore(); }
function mandala(c, x, y, r) {
  const ring = (n, a, b, w, col) => { for (let i = 0; i < n; i++) { c.save(); c.translate(x, y); c.rotate(i * T / n); c.fillStyle = col; c.beginPath(); c.moveTo(a * r, 0); c.quadraticCurveTo((a + b) / 2 * r, -w * r, b * r, 0); c.quadraticCurveTo((a + b) / 2 * r, w * r, a * r, 0); c.fill(); c.restore(); } };
  const disc = (k, col) => { c.fillStyle = col; circ(c, x, y, k * r); c.fill(); };
  disc(1, '#17090a'); ring(32, .84, .98, .06, '#f3d9a4'); disc(.84, '#e4501f'); ring(24, .58, .84, .1, '#17090a'); ring(24, .64, .8, .05, '#f8a233'); disc(.58, '#2348b8'); ring(16, .3, .57, .1, '#f3d9a4'); ring(16, .34, .52, .055, '#c4321a'); disc(.3, '#17090a'); ring(12, .06, .29, .07, '#f8a233'); disc(.09, '#f3d9a4');
}
// colora ogni pixel dentro un tracciato
function shade(c, W, H, path, fn) {
  const o = new OffscreenCanvas(W, H), x = o.getContext('2d'); x.fill(path); const d = x.getImageData(0, 0, W, H), a = d.data;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = (j * W + i) * 4; if (a[k + 3]) { const v = fn(i, j); a[k] = v[0]; a[k + 1] = v[1]; a[k + 2] = v[2]; if (v[3] != null) a[k + 3] *= v[3]; } }
  x.putImageData(d, 0, 0); c.drawImage(o, 0, 0);
}
function grain(c, W, H, k) { const d = c.getImageData(0, 0, W, H), a = d.data; for (let i = 0; i < a.length; i += 4) { const n = (R() - .5) * k; a[i] += n; a[i + 1] += n; a[i + 2] += n; } c.putImageData(d, 0, 0); }

// ---- materiali di scena
const mix = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * clamp(t)), ramp = (cs, t) => { t = clamp(t) * (cs.length - 1); const i = Math.min(cs.length - 2, t | 0); return mix(cs[i], cs[i + 1], t - i); };
const rect = (x, y, w, h) => { const p = new Path2D(); p.rect(x, y, w, h); return p; };
const VR = ['#1c0310', '#5c0820', '#a30f30', '#e0304a'].map(rgb), VM = ['#22052a', '#6a0f58', '#b81f86', '#f56cc0'].map(rgb);
// tenda: pieghe verticali che si aprono verso il basso
const curtain = (c, W, H, p, pal, f = 1, cx = 0) => shade(c, W, H, p, (x, y) => { const u = (x - cx) / (92 * f) + fbm(x / 260, y / 700, 2) * 1.6, k = .5 + .5 * Math.sin(u * 2.1) * (.72 + .28 * Math.sin(u * .7 + 2)), n = fbm(x / 5, y / 34, 3); return ramp(pal, Math.pow(k, 1.7) * .82 + (n - .47) * .3 + .04 - Math.max(0, y / H - .55) * .28); });
// velluto martellato
const crushed = (c, W, H, p, pal, y0, k = 1) => shade(c, W, H, p, (x, y) => { const w = fbm(x / 90 * k, y / 60 * k, 4) * 3, n = fbm(x / 34 * k + w, y / 20 * k + w * 1.4, 5), r = 1 - Math.abs(n - .48) * 5; return ramp(pal, .12 + clamp(r) * .62 + (fbm(x / 240, y / 180, 2) - .4) * .7 - (y - y0) / H * .5); });
const glow = (c, x, y, r, col, a = .8) => { c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = a; c.fillStyle = rad(c, x, y, r, col, col + '55', col + '16', col + '00'); c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); };
function flare(c, x, y, r, col, n = 8) { c.save(); c.globalCompositeOperation = 'screen'; c.translate(x, y); for (let i = 0; i < n; i++) { c.rotate(T / n); const g = c.createLinearGradient(0, 0, r * (i % 2 ? .55 : 1), 0); g.addColorStop(0, col); g.addColorStop(1, col + '00'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -r * .018); c.lineTo(r, 0); c.lineTo(0, r * .018); c.fill(); } c.restore(); }
function candle(c, x, y, w, h, col = ['#ffcf7a', '#f08a2c', '#8a2f16']) {
  c.fillStyle = '#c98f35'; c.beginPath(); c.ellipse(x, y, w * 1.25, w * .36, 0, 0, T); c.fill(); c.fillStyle = '#5c3212'; c.beginPath(); c.ellipse(x, y + 5, w * 1.25, w * .36, 0, 0, Math.PI); c.fill();
  c.fillStyle = lin(c, 0, y - h, 0, y, ...col); c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h); c.bezierCurveTo(x - w / 4, y - h + w * .3, x + w / 4, y - h + w * .1, x + w / 2, y - h - 4); c.lineTo(x + w / 2, y); c.fill();
  c.fillStyle = 'rgba(255,225,160,.6)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(x - w / 2 + i * w * .26, y - h, w * .14, h * rr(.15, .5), w * .07); c.fill(); }
  c.fillStyle = lin(c, x - w / 2, 0, x + w / 2, 0, 'rgba(0,0,0,0)', 'rgba(70,5,20,.65)'); c.fillRect(x - w / 2, y - h, w, h);
  c.strokeStyle = '#2a0b08'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y - h + 6); c.lineTo(x + 2, y - h - 16); c.stroke();
  const f = y - h - 14, F = new Path2D(`M${x} ${f + 12}C${x - 26} ${f - 14} ${x - 12} ${f - 46} ${x + 3} ${f - 92}C${x + 14} ${f - 48} ${x + 28} ${f - 14} ${x} ${f + 12}Z`); c.save(); c.shadowColor = '#ff8a2a'; c.shadowBlur = 50; c.fillStyle = lin(c, 0, f - 92, 0, f + 12, '#ffb13a', '#fff3c4', '#ff9a3a'); c.fill(F); c.restore(); glow(c, x, f - 30, 330, '#ff7a22', .75); flare(c, x, f - 32, 170, '#ffd08a', 8);
}
const ZOD = '♈♉♊♋♌♍♎♏♐♑♒♓';
function zodiac(c, x, y, r, col = '#e6ac4a') {
  c.save(); c.translate(x, y); c.strokeStyle = col; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const [k, w] of [[1, 7], [.965, 2.5], [.76, 5], [.73, 2], [.44, 4]]) { c.lineWidth = w; circ(c, 0, 0, r * k); c.stroke(); }
  for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * T / 12); c.lineWidth = 3; c.beginPath(); c.moveTo(0, -r * .76); c.lineTo(0, -r * .965); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(0, -r * .44); c.lineTo(0, -r * .73); c.stroke(); c.rotate(T / 24); c.font = `${r * .13}px "DejaVu Sans"`; c.fillText(ZOD[i] + '\uFE0E', 0, -r * .863); star(c, 0, -r * .585, r * .05, col, 4, .25); c.restore(); }
  for (let i = 0; i < 72; i++) { c.save(); c.rotate(i * T / 72); c.fillRect(-1, -r * (i % 6 ? .75 : .76), 2, r * .02); c.restore(); } c.restore();
}
function palm(c, x, y, ang, len, col, dark) { c.save(); c.translate(x, y); c.rotate(ang); for (let i = 0; i < 19; i++) for (const s of [-1, 1]) { const t = i / 19, px = t * len, py = Math.sin(t * 1.5) * len * .16, l = len * .5 * Math.sin((t * .82 + .16) * Math.PI) + 20; c.save(); c.translate(px, py); c.rotate(s * (1.15 - t * .75) + .12); c.fillStyle = lin(c, 0, 0, l, 0, dark, col); c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(l * .5, -13, l, 4); c.quadraticCurveTo(l * .5, 9, 0, 5); c.fill(); c.restore(); } c.strokeStyle = dark; c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(i / 20 * len, Math.sin(i / 20 * 1.5) * len * .16); c.stroke(); c.restore(); }
function clouds(c, W, H, y0, h, col, x0 = 0, x1 = W) { shade(c, W, H, rect(x0, y0 - h, x1 - x0, 2 * h), (x, y) => { const e = 1 - Math.abs(y - y0) / h, n = fbm(x / 230, y / 46, 5); return [...rgb(col), clamp((n * .9 + e * .36 - .66) * 40)]; }); }
function lotus(c, x, y, r) { const pt = (a, l, w, k) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = lin(c, 0, -l, 0, 0, ...k); const p = new Path2D(`M0 0C${w} ${-l * .3} ${w * .9} ${-l * .75} 0 ${-l}C${-w * .9} ${-l * .75} ${-w} ${-l * .3} 0 0Z`); c.fill(p); c.strokeStyle = 'rgba(60,0,40,.8)'; c.lineWidth = 3; c.stroke(p); c.restore(); };
  for (const a of [-1.35, 1.35, -1.02, 1.02]) pt(a, r, r * .3, ['#ff9ad0', '#c21f7c', '#5c0a4a']); for (const a of [-.7, .7, -.36, .36]) pt(a, r * .98, r * .32, ['#ffd0e6', '#ee4fa2', '#7d1262']); pt(0, r, r * .33, ['#fff0f4', '#ff8ac4', '#a51f78']); for (const a of [-.95, .95, -.5, .5]) pt(a, r * .66, r * .27, ['#ffe4ee', '#ff78bb', '#a51f78']); }
// morbidezza da pellicola: alone sulle luci, bordi scuri, grana
function film(c, W, H, k = 16) { const o = new OffscreenCanvas(W, H), x = o.getContext('2d'); x.filter = 'blur(26px) brightness(.8) contrast(1.3)'; x.drawImage(c.canvas, 0, 0); c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = .3; c.drawImage(o, 0, 0); c.restore(); grain(c, W, H, k); }

const disegni = {
  serpente: [2400, 1500, (c, W, H) => {
    // finestra sulla notte
    c.fillStyle = lin(c, 0, 0, 0, 1000, '#0a0f5c', '#1a2fd0', '#3350ff'); c.fillRect(0, 0, W, H); stars(c, W, 500, 140);
    c.save(); c.shadowColor = '#ff3a20'; c.shadowBlur = 130; c.fillStyle = lin(c, 0, 60, 0, 660, '#ff2f24', '#ff5a2e'); circ(c, 1610, 380, 300); c.fill(); c.restore();
    clouds(c, W, H, 560, 130, '#0a0618', 900); clouds(c, W, H, 340, 70, '#0a0618', 800);
    const mt = new Path2D('M820 1010C1080 960 1250 850 1400 690 1450 640 1500 660 1540 650 1600 640 1640 680 1690 740 1820 880 2010 960 2300 1010Z'); shade(c, W, H, mt, (x, y) => { const n = fbm(x / 16, y / 60, 4), t = (y - 650) / 150; return rgb(t + (n - .47) * 2.4 < .16 ? '#4a66ff' : '#090516'); });
    shade(c, W, H, rect(800, 990, 1500, 200), (x, y) => rgb(fbm(x / 26, y / 5, 3) > .56 ? '#ff5a3a' : '#1526a8'));
    palm(c, 2290, 60, 2.6, 640, '#1f7a44', '#04200f'); palm(c, 2330, 240, 2.95, 560, '#196a3a', '#04200f'); palm(c, 2300, 520, 2.75, 430, '#1f7a44', '#04200f');
    // tende
    curtain(c, W, H, new Path2D('M0 0H1010C990 260 1010 560 940 820 900 960 860 1080 850 1240H0Z'), VR); curtain(c, W, H, new Path2D('M2400 0H2130C2150 260 2140 560 2200 820 2230 960 2240 1100 2250 1240H2400Z'), VR);
    c.lineWidth = 10; c.strokeStyle = '#e6ac4a'; c.stroke(new Path2D('M1012 0C992 260 1012 560 942 820 902 960 862 1080 852 1240')); c.stroke(new Path2D('M2128 0C2148 260 2138 560 2198 820 2228 960 2238 1100 2248 1240'));
    // mantovana con frangia
    const val = new Path2D('M0 0H2400V60C2250 150 2100 150 1980 70 1840 160 1660 160 1520 70 1380 160 1200 160 1060 70 920 160 740 160 600 70 460 160 280 160 140 70 90 110 40 120 0 118Z'); curtain(c, W, H, val, VR, .7, 40); c.save(); c.lineWidth = 9; c.strokeStyle = '#e6ac4a'; c.stroke(val); c.setLineDash([4, 7]); c.lineWidth = 34; c.translate(0, 20); c.strokeStyle = 'rgba(230,172,74,.85)'; c.stroke(new Path2D('M2400 60C2250 150 2100 150 1980 70 1840 160 1660 160 1520 70 1380 160 1200 160 1060 70 920 160 740 160 600 70 460 160 280 160 140 70 90 110 40 120 0 118')); c.restore();
    // tavolo
    const tb = new Path2D('M0 1190C500 1150 1800 1150 2400 1190V1500H0Z'); crushed(c, W, H, tb, VM, 1190); c.strokeStyle = '#ffb14a'; c.lineWidth = 7; c.stroke(new Path2D('M0 1190C500 1150 1800 1150 2400 1190'));
    candle(c, 2090, 1205, 62, 330); candle(c, 2215, 1235, 74, 210); candle(c, 1080, 1200, 58, 250);
    // serpente: spire larghe a terra, collo a S
    const X = 1610, P = [[2160, 1400, 8], [2060, 1425, 22], [1900, 1440, 40]];
    for (let i = 0; i <= 34; i++) { const k = i / 34, a = .9 + k * T * 2.36; P.push([X + Math.cos(a) * lerp(400, 225, k), lerp(1310, 1105, k) + Math.sin(a) * lerp(112, 78, k), lerp(54, 80, Math.min(1, k * 2))]); }
    P.push([1420, 960, 78], [1530, 860, 75], [1655, 780, 71], [1700, 680, 67], [1640, 600, 62], [1540, 576, 58], [1465, 588, 55]);
    c.fillStyle = 'rgba(20,0,24,.6)'; c.save(); c.filter = 'blur(24px)'; c.beginPath(); c.ellipse(X, 1390, 560, 80, 0, 0, T); c.fill(); c.restore();
    snake(c, W, H, P); snakeHead(c, 1448, 588, -.06, 1.06);
    film(c, W, H);
  }],

  carte: [1400, 1600, (c, W, H) => {
    c.fillStyle = '#2a0c52'; c.fillRect(0, 0, W, H); shade(c, W, H, rect(0, 0, W, H), (x, y) => ramp(['#180630', '#3f1270', '#6a1f8c'].map(rgb), .35 + (fbm(x / 6, y / 6, 2) - .5) * .5 + (fbm(x / 300, y / 260, 3) - .45)));
    stars(c, W, H, 90); zodiac(c, 700, 660, 650);
    for (const [x, y] of [[110, 110], [1290, 110]]) { sun(c, x, y, 44); }
    curtain(c, W, H, new Path2D('M0 0H120C90 400 130 800 60 1300H0Z'), VR, .6); curtain(c, W, H, new Path2D('M1400 0H1280C1310 400 1270 800 1340 1300H1400Z'), VR, .6);
    const card = (x, y, a, name, num, draw) => { c.save(); c.translate(x, y); c.rotate(a); c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 60; c.shadowOffsetY = 30; c.fillStyle = '#eddcb4'; c.beginPath(); c.roundRect(-235, -400, 470, 800, 24); c.fill(); c.shadowColor = 'transparent';
      c.save(); c.beginPath(); c.rect(-203, -330, 406, 630); c.clip(); draw(); c.restore(); c.strokeStyle = '#241012'; c.lineWidth = 5; c.strokeRect(-203, -330, 406, 630); c.lineWidth = 2; c.strokeRect(-213, -378, 426, 756); c.fillStyle = '#241012'; c.textAlign = 'center'; c.font = '36px Marcellus'; c.fillText(num, 0, -342); c.font = '38px Marcellus'; c.fillText(name, 0, 352); c.restore(); };
    card(420, 720, -.24, 'LA LUNA', 'XVIII', () => { c.fillStyle = lin(c, 0, -330, 0, 300, '#12236f', '#2d62c4', '#8fb8d8'); c.fillRect(-210, -340, 420, 650);
      for (let i = 0; i < 20; i++) { c.save(); c.translate(0, -150); c.rotate(i * T / 20); c.fillStyle = '#f2d27a'; c.beginPath(); c.moveTo(-9, 108); c.lineTo(0, i % 2 ? 176 : 150); c.lineTo(9, 108); c.fill(); c.restore(); } c.fillStyle = '#f7e2a0'; circ(c, 0, -150, 100); c.fill(); crescent(c, 0, -150, 100, '#e79a3a', Math.PI);
      for (const s of [-1, 1]) { c.fillStyle = '#6d2436'; c.fillRect(s * 150 - 48, -10, 96, 200); for (let k = 0; k < 3; k++) c.fillRect(s * 150 - 48 + k * 37, -34, 22, 30); c.fillStyle = '#f7c95e'; c.fillRect(s * 150 - 9, 40, 18, 42); }
      c.fillStyle = '#305a48'; c.fill(new Path2D('M-210 170Q-90 110 0 160T210 150V310H-210Z')); c.fillStyle = '#e9c178'; c.fill(new Path2D('M-14 150C30 180-40 210 0 250L40 250C10 210 60 180 14 150Z')); c.fillStyle = '#17357f'; c.beginPath(); c.ellipse(0, 300, 190, 62, 0, 0, T); c.fill(); c.strokeStyle = '#8fb8d8'; c.lineWidth = 4; for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(0, 300, 160 - k * 45, 46 - k * 13, 0, Math.PI, T); c.stroke(); } });
    card(980, 720, .24, 'LE STELLE', 'XVII', () => { c.fillStyle = lin(c, 0, -330, 0, 300, '#0c0d2e', '#3a1c66', '#c6456b', '#f2a071'); c.fillRect(-210, -340, 420, 650); star(c, 0, -120, 165, '#f8a233', 8, .4); star(c, 0, -120, 150, '#fff0c4', 4, .2); [[-140, -255], [140, -255], [-160, -120], [160, -120], [-125, 25], [125, 25], [0, 70]].forEach(p => star(c, p[0], p[1], 40, '#ffe6a8', 8, .4));
      c.fillStyle = '#4a1238'; c.fill(new Path2D('M-210 150L-120 80-60 140 30 90 110 150 210 100V310H-210Z')); c.fillStyle = '#1c0a22'; c.fill(new Path2D('M-210 215Q-60 160 40 210T210 200V310H-210Z')); c.fillStyle = '#4c8fd0'; c.fill(new Path2D('M20 206C70 230-90 240-40 310H110C10 260 110 240 44 206Z')); });
    card(700, 800, 0, 'IL SOLE', 'XIX', () => { c.fillStyle = lin(c, 0, -330, 0, 300, '#1f49b8', '#5d9be0'); c.fillRect(-210, -340, 420, 650); sun(c, 0, -100, 112);
      c.strokeStyle = '#7d1d12'; c.lineWidth = 5; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 18, -122); c.quadraticCurveTo(s * 40, -145, s * 66, -124); c.quadraticCurveTo(s * 42, -108, s * 18, -122); c.stroke(); c.fillStyle = '#7d1d12'; circ(c, s * 42, -124, 8); c.fill(); c.beginPath(); c.moveTo(s * 14, -146); c.quadraticCurveTo(s * 40, -172, s * 76, -146); c.stroke(); } c.beginPath(); c.moveTo(-14, -146); c.quadraticCurveTo(-6, -110, -14, -84); c.quadraticCurveTo(0, -74, 13, -86); c.stroke(); c.fillStyle = '#a01c24'; c.fill(new Path2D('M-34-56Q-14-68 0-60 14-68 34-56 0-28-34-56Z'));
      c.fillStyle = '#c4512c'; c.fill(new Path2D('M-210 165H210V310H-210Z')); c.strokeStyle = '#7d1d12'; c.lineWidth = 4; for (let j = 0; j < 4; j++) for (let i = -4; i < 5; i++) c.strokeRect(i * 70 + (j & 1 ? 35 : 0), 165 + j * 36, 70, 36);
      for (const x of [-140, -48, 48, 140]) { c.strokeStyle = '#2d6b45'; c.lineWidth = 9; c.beginPath(); c.moveTo(x, 172); c.lineTo(x, 110); c.stroke(); for (let k = 0; k < 14; k++) { c.save(); c.translate(x, 92); c.rotate(k * T / 14); c.fillStyle = '#ffc63f'; c.beginPath(); c.ellipse(32, 0, 17, 7, 0, 0, T); c.fill(); c.restore(); } c.fillStyle = '#5a2415'; circ(c, x, 92, 20); c.fill(); } });
    const tb = new Path2D('M0 1290C300 1250 1100 1250 1400 1290V1600H0Z'); crushed(c, W, H, tb, VM, 1290); c.strokeStyle = '#ffb14a'; c.lineWidth = 6; c.stroke(new Path2D('M0 1290C300 1250 1100 1250 1400 1290'));
    candle(c, 170, 1400, 76, 300); candle(c, 290, 1460, 66, 170); candle(c, 1250, 1390, 74, 340); candle(c, 1130, 1465, 66, 150);
    film(c, W, H);
  }],

  mano: [1400, 1700, (c, W, H) => {
    shade(c, W, H, rect(0, 0, W, H), (x, y) => { const d = Math.hypot(x - 700, (y - 760) * .85) / 1000; return ramp(['#e0509a', '#8d1c78', '#3f0f5c', '#19062e'].map(rgb), d + (fbm(x / 160, y / 160, 4) - .47) * .5); });
    stars(c, W, 1300, 120); c.save(); c.translate(700, 760); for (let i = 0; i < 48; i++) { c.rotate(T / 48); c.fillStyle = i % 2 ? 'rgba(255,190,90,.5)' : 'rgba(255,130,120,.28)'; c.beginPath(); c.moveTo(-5, -560); c.lineTo(0, i % 2 ? -690 : -640); c.lineTo(5, -560); c.fill(); } c.strokeStyle = '#e6ac4a'; c.lineWidth = 5; circ(c, 0, 0, 548); c.stroke(); c.lineWidth = 2; circ(c, 0, 0, 532); c.stroke(); c.restore();
    // mano: dita affusolate con falangi, palmo, pollice opponibile
    const F = [
      [[528, 830, 62], [508, 690, 57], [494, 590, 55], [482, 500, 50], [476, 430, 48], [470, 350, 40], [468, 318, 33]],
      [[652, 800, 64], [650, 640, 59], [650, 520, 57], [650, 420, 52], [651, 340, 50], [653, 250, 41], [654, 216, 34]],
      [[776, 820, 61], [790, 670, 56], [803, 560, 54], [815, 465, 49], [823, 390, 47], [832, 308, 39], [836, 278, 32]],
      [[884, 890, 54], [918, 770, 48], [944, 690, 46], [966, 615, 42], [982, 560, 40], [1000, 500, 33], [1008, 476, 27]]];
    const thumb = [[560, 1240, 120], [470, 1130, 96], [392, 1030, 72], [330, 940, 60], [286, 860, 57], [250, 785, 45], [238, 756, 36]];
    const palmo = new Path2D('M466 850C468 770 560 748 640 752 760 744 860 770 936 862 962 940 958 1060 934 1160 912 1250 872 1310 862 1400 858 1470 868 1560 884 1720H520C534 1560 540 1480 522 1400 500 1330 452 1260 440 1130 436 1030 452 930 466 850Z');
    const parts = [...F.map(limb), limb(thumb), palmo];
    // sagoma unica: profondita calcolata dalla distanza dal bordo
    const o = new OffscreenCanvas(W, H), g = o.getContext('2d'); g.fillStyle = '#fff'; parts.forEach(p => g.fill(p));
    const blur = r => { const b = new OffscreenCanvas(W, H), q = b.getContext('2d', { willReadFrequently: true }); q.fillStyle = '#000'; q.fillRect(0, 0, W, H); q.filter = `blur(${r}px)`; q.drawImage(o, 0, 0); return q.getImageData(0, 0, W, H).data; }, b1 = blur(16), b2 = blur(46);
    // rilievi: polpastrelli, monti, conca del palmo
    const M = [[500, 850, 62, 1], [650, 830, 62, .9], [782, 845, 60, .9], [880, 915, 56, .9], [560, 1170, 135, 1.25], [860, 1170, 105, 1.05], [690, 1050, 110, -.9]]; F.concat([thumb]).forEach((f, k) => { (k < 4 ? [1, 3, 5] : [3, 5]).forEach(i => M.push([f[i][0], f[i][1], f[i][2] * 1.15, .8])); });
    const hgt = (x, y) => { const k = (y * W + x) * 4; let h = b1[k] / 255 * 42 + b2[k] / 255 * 60; for (const [a, b, r, w] of M) { const d = ((x - a) ** 2 + (y - b) ** 2) / (r * r); if (d < 6) h += w * 15 * Math.exp(-d * 1.3); } return h; };
    const hm = new Float32Array(W * H), a0 = g.getImageData(0, 0, W, H).data; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (a0[(y * W + x) * 4 + 3]) hm[y * W + x] = hgt(x, y);
    const all = new Path2D(); parts.forEach(p => all.addPath(p)); c.save(); c.shadowColor = '#ffb46a'; c.shadowBlur = 90; c.strokeStyle = '#1c0518'; c.lineWidth = 13; c.lineJoin = 'round'; parts.forEach(p => c.stroke(p)); c.restore();
    const skin = ['#3a1550', '#8c2f5c', '#d9694c', '#f4a072', '#ffd2a2', '#fff0cf'].map(rgb), im = c.getImageData(0, 0, W, H);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (!a0[k * 4 + 3]) continue; const ho = hm[k], gx = (hm[k + 1] || ho - 3) - (hm[k - 1] || ho - 3), gy = (hm[k + W] || ho - 3) - (hm[k - W] || ho - 3), l = 1 / Math.hypot(gx * .75, gy * .75, 1), dl = (gx * .75 * .62 + gy * .75 * .5 + .62) * l; const col = ramp(skin, .1 + dl * .92 + (fbm(x / 40, y / 40, 3) - .47) * .13), al = a0[k * 4 + 3] / 255; for (let z = 0; z < 3; z++) im.data[k * 4 + z] = lerp(im.data[k * 4 + z], col[z], al); }
    c.putImageData(im, 0, 0);
    const ink = (d, w, col, al = 1) => { c.save(); c.globalAlpha = al; c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(new Path2D(d)); c.restore(); };
    // separazione delle dita e pieghe
    ['M588 762C584 800 586 828 590 846', 'M714 756C712 796 714 822 716 838', 'M842 786C838 822 836 842 834 860', 'M470 1010C452 1040 440 1060 436 1090'].forEach(d => ink(d, 6, '#4a1238', .8));
    const crease = (f, i, k = 1) => { const p = f[i], q = f[i + 1], t = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2, r = p[2] * .82 * k, X = Math.cos(t) * r, Y = Math.sin(t) * r, n = [-Math.sin(t) * -9, Math.cos(t) * -9]; for (const [o, w] of [[0, 4], [9, 2.4]]) ink(`M${p[0] - X} ${p[1] - Y + o}Q${p[0] + n[0]} ${p[1] - n[1] + 6 + o} ${p[0] + X} ${p[1] + Y + o}`, w, '#7a2440', .7); };
    F.forEach(f => { crease(f, 2); crease(f, 4); }); crease(thumb, 4); [['M476 800Q530 826 584 802'], ['M594 782Q652 806 708 782'], ['M722 796Q780 822 832 806'], ['M842 850Q888 880 938 868']].forEach(d => ink(d[0], 4, '#7a2440', .7));
    ['M530 1452Q690 1490 860 1450', 'M534 1478Q690 1516 862 1476'].forEach(d => ink(d, 4, '#7a2440', .7)); ['M560 1000C590 1040 600 1090 596 1140', 'M880 1040L918 1026', 'M876 1062L916 1050', 'M760 900Q800 930 850 912'].forEach(d => ink(d, 2.6, '#7a2440', .5));
    // le quattro linee
    const LN = { cuore: ['#c8102e', 'M940 990C880 1000 800 990 730 950 670 916 620 890 590 866'], testa: ['#1d35d8', 'M456 990C560 984 680 1010 780 1070 830 1100 868 1130 892 1160'], vita: ['#0d6b3c', 'M456 1000C560 1010 640 1080 660 1180 672 1270 640 1350 606 1424'], destino: ['#6a1fb0', 'M706 1430C716 1300 706 1150 690 1040 680 960 664 900 654 862'] };
    for (const [col, d] of Object.values(LN)) { ink(d, 20, '#ffe9c8', .55); ink(d, 10, col); }
    // etichette sul posto
    const lab = (t, x, y, col, d) => { ink(d, 4, '#ffe0a0'); c.font = '62px Elsie'; const w = c.measureText(t).width + 56; c.fillStyle = col; c.strokeStyle = '#ffe0a0'; c.lineWidth = 5; c.beginPath(); c.roundRect(x - w / 2, y - 48, w, 92, 46); c.fill(); c.stroke(); c.fillStyle = '#fff4dc'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y); };
    lab('Cuore', 1210, 890, LN.cuore[0], 'M936 988L1130 915'); lab('Testa', 1210, 1150, LN.testa[0], 'M888 1156L1130 1150'); lab('Vita', 230, 1290, LN.vita[0], 'M664 1230L310 1284'); lab('Destino', 1180, 1390, LN.destino[0], 'M712 1330L1060 1384');
    // anelli
    const ring = (f, i, gem) => { const p = f[i], q = f[i + 1], t = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2; c.save(); c.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); c.rotate(t); const r = (p[2] + q[2]) / 2 + 5; c.fillStyle = lin(c, -r, 0, r, 0, '#8a4a12', '#ffe28a', '#d9932c', '#fff0b4', '#7a3c10'); const b = new Path2D(`M${-r}-12Q0 6 ${r}-12V12Q0 32 ${-r} 12Z`); c.fill(b); c.strokeStyle = '#3a1408'; c.lineWidth = 3; c.stroke(b); if (gem) { c.fillStyle = rad(c, -5, 4, 24, '#fff', ...gem); c.beginPath(); c.ellipse(0, 9, 20, 25, 0, 0, T); c.fill(); c.stroke(); } c.restore(); }; ring(F[0], 0, ['#ff5a7a', '#7d0a24']); ring(F[2], 0); ring(F[3], 0, ['#7a9aff', '#14209a']);
    // manica di velluto
    const cuff = new Path2D('M452 1560C560 1610 820 1612 936 1556 980 1610 1010 1660 1030 1700H370C388 1650 416 1604 452 1560Z'); curtain(c, W, H, cuff, VR, .5); c.strokeStyle = '#e6ac4a'; c.lineWidth = 9; c.stroke(new Path2D('M452 1560C560 1610 820 1612 936 1556'));
    film(c, W, H);
  }],

  gatto: [2400, 1500, (c, W, H) => {
    c.fillStyle = lin(c, 0, 0, 0, H, '#04061f', '#0b1470', '#1c34d8'); c.fillRect(0, 0, W, H); stars(c, W, 1100, 420, 0); [[1080, 120], [1180, 330], [980, 700], [2130, 90], [1130, 760]].forEach(p => star(c, p[0], p[1], 20, '#fbe6bd'));
    c.save(); c.shadowColor = '#ffc45a'; c.shadowBlur = 140; c.fillStyle = lin(c, 0, 100, 0, 900, '#ffe08a', '#ff9a3a'); circ(c, 1640, 560, 430); c.fill(); c.restore(); c.save(); circ(c, 1640, 560, 430); c.clip(); c.translate(1640, 560); for (let i = 0; i < 60; i++) { c.rotate(T / 60); c.fillStyle = 'rgba(224,70,30,.35)'; c.fillRect(-3, -430, 6, 90); } c.restore(); c.strokeStyle = '#e6ac4a'; c.lineWidth = 6; circ(c, 1640, 560, 466); c.stroke();
    clouds(c, W, H, 900, 110, '#070a34');
    const hills = new Path2D('M0 1130C260 1010 460 1080 700 1010 960 930 1200 1060 1500 1010 1800 960 2100 900 2400 1000V1500H0Z'); shade(c, W, H, hills, (x, y) => { const n = fbm(x / 60, y / 24, 5), l = (y - 980) / 420 + (n - .47) * 1.2; return rgb(l < .16 ? '#e0302a' : l < .4 ? '#8c1230' : '#2a0620'); });
    palm(c, 2430, 180, 2.7, 720, '#1f7a44', '#03180c'); palm(c, 2460, 520, 3, 640, '#1a6a3c', '#03180c'); palm(c, 2440, 900, 3.35, 520, '#1f7a44', '#03180c'); palm(c, 1010, 1330, -2.2, 380, '#1f7a44', '#03180c'); palm(c, 1040, 1340, -1.4, 420, '#1a6a3c', '#03180c');
    // gatto
    const cat = new Path2D('M1640 500C1590 500 1555 512 1530 530L1462 408C1446 390 1436 398 1432 420 1420 490 1420 560 1424 620 1420 700 1450 770 1510 816 1440 900 1390 1040 1380 1200 1374 1300 1384 1370 1420 1400H1860C1896 1370 1906 1300 1900 1200 1890 1040 1840 900 1770 816 1830 770 1860 700 1856 620 1860 560 1860 490 1848 420 1844 398 1834 390 1818 408L1750 530C1725 512 1690 500 1640 500Z');
    const tail = limb([[1850, 1360, 46], [2000, 1400, 44], [2120, 1350, 42], [2170, 1240, 40], [2130, 1140, 38], [2060, 1130, 30]]);
    for (const p of [tail, cat]) { c.save(); c.strokeStyle = '#04020a'; c.lineWidth = 16; c.lineJoin = 'round'; c.stroke(p); c.restore(); shade(c, W, H, p, (x, y) => { const n = fbm(x / 6, y / 30, 3), d = Math.abs(x - 1640) / 260, l = n * .55 + Math.min(d * d, 1) * .5 - .3; return mix(rgb('#06030e'), rgb(x < 1640 ? '#5a3aff' : '#ff6a3a'), l * .62); }); }
    // pelo sul bordo
    c.lineCap = 'round'; c.strokeStyle = '#07040f'; for (let i = 0; i < 520; i++) { const t = R(), y = lerp(830, 1390, t), w = lerp(150, 262, Math.pow(t, .6)), s = R() < .5 ? -1 : 1; c.lineWidth = rr(2, 5); c.beginPath(); c.moveTo(1640 + s * (w - 8), y); c.quadraticCurveTo(1640 + s * (w + 12), y + 14, 1640 + s * (w + rr(8, 26)), y + rr(24, 46)); c.stroke(); }
    for (const s of [-1, 1]) { c.save(); c.translate(1640, 0); c.scale(s, 1); c.fillStyle = '#5c1240'; c.fill(new Path2D('M126 530L192 436C200 480 202 530 198 566 178 546 152 534 126 530Z')); const e = new Path2D('M44 662C70 606 134 596 172 618 158 668 98 694 44 662Z'); c.save(); c.shadowColor = '#a8ff3a'; c.shadowBlur = 44; c.fillStyle = rad(c, 106, 645, 66, '#f8ff9a', '#b6f02c', '#3f9a1e'); c.fill(e); c.restore(); c.strokeStyle = '#04020a'; c.lineWidth = 7; c.stroke(e); c.fillStyle = '#04020a'; c.beginPath(); c.ellipse(108, 645, 11, 36, 0, 0, T); c.fill(); c.fillStyle = '#fff'; circ(c, 96 , 628, 6); c.fill(); c.strokeStyle = 'rgba(255,235,220,.75)'; c.lineWidth = 2.6; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(56, 734 + i * 9); c.quadraticCurveTo(160, 716 + i * 20, 268, 720 + i * 34); c.stroke(); } c.strokeStyle = '#3a2a6a'; c.lineWidth = 5; c.stroke(new Path2D('M0 742C6 768 34 772 50 756')); c.restore(); }
    c.fillStyle = '#e0508a'; c.fill(new Path2D('M1616 712H1664C1664 730 1650 742 1640 744 1630 742 1616 730 1616 712Z')); c.strokeStyle = '#1c1440'; c.lineWidth = 6; c.stroke(new Path2D('M1560 1120C1550 1220 1560 1320 1556 1398M1720 1120C1730 1220 1720 1320 1724 1398M1640 1190V1398'));
    // collana con occhio
    c.strokeStyle = '#e6ac4a'; c.lineWidth = 12; c.stroke(new Path2D('M1498 836C1560 912 1720 912 1782 836')); c.fillStyle = rad(c, 1626, 930, 80, '#ffe9a0', '#e6ac4a', '#8a4a12'); circ(c, 1640, 940, 60); c.fill(); c.strokeStyle = '#3a1408'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#fff4dc'; const ey = new Path2D('M1594 940Q1640 900 1686 940 1640 976 1594 940Z'); c.fill(ey); c.stroke(ey); c.fillStyle = '#1d35d8'; circ(c, 1640, 938, 17); c.fill(); c.fillStyle = '#04020a'; circ(c, 1640, 938, 8); c.fill();
    lotus(c, 1330, 1470, 210); lotus(c, 1960, 1490, 220); lotus(c, 1650, 1530, 190); lotus(c, 2280, 1510, 170); lotus(c, 1060, 1520, 150);
    film(c, W, H);
  }],

  grotta: [2400, 1500, (c, W, H) => {
    c.fillStyle = '#0a0316'; c.fillRect(0, 0, W, H); const X = 1500;
    shade(c, W, H, rect(0, 0, W, H), (x, y) => { const d = Math.hypot((x - X) / 900, (y - 680) / 640); return ramp(['#7a35e0', '#3a1290', '#170640', '#07020f'].map(rgb), d + (fbm(x / 130, y / 130, 4) - .47) * .4); });
    // pavimento
    shade(c, W, H, new Path2D('M0 1050C600 990 1900 990 2400 1050V1500H0Z'), (x, y) => { const n = fbm(x / 60, y / 12, 5), g = clamp(1.1 - Math.hypot((x - X) / 900, (y - 1130) / 330)); return ramp(['#1a0a1c', '#4a2348', '#b05a9a', '#ffc0e8'].map(rgb), g * .62 + (n - .47) * .8 + .08); });
    // ametiste
    const gem = (x, y, h, w, a) => { c.save(); c.translate(x, y); c.rotate(a); const t = h * .24, fc = (d, k) => { c.fillStyle = k; c.fill(new Path2D(d)); }; fc(`M${-w} 0V${-h + t}L${-w * .3} ${-h}V0Z`, lin(c, 0, -h, 0, 0, '#e2ccff', '#7a3ad8', '#2a0a5c')); fc(`M${-w * .3} 0V${-h}L${w * .35} ${-h + t * .9}V0Z`, lin(c, 0, -h, 0, 0, '#ffffff', '#b080ff', '#4a1a9c')); fc(`M${w * .35} 0V${-h + t * .9}L${-w * .3} ${-h} ${w} ${-h + t * 1.1}V0Z`, lin(c, 0, -h, 0, 0, '#a878f0', '#4a1a9c', '#1a0640')); c.strokeStyle = 'rgba(255,225,255,.55)'; c.lineWidth = 2.5; c.stroke(new Path2D(`M${-w * .3} 0V${-h}L${w * .35} ${-h + t * .9}V0`)); c.restore(); };
    for (const [bx, k] of [[1000, 1], [2030, 1.15]]) { glow(c, bx, 960, 380, '#8a4aff', .6); [[-95, 170, 26, -.42], [95, 190, 28, .4], [-50, 280, 34, -.18], [58, 250, 32, .2], [4, 360, 42, .02], [-120, 90, 20, -.7], [128, 100, 22, .66], [-18, 150, 26, -.08]].forEach(g => gem(bx + g[0] * k, 1130, g[1] * k, g[2] * k, g[3])); }
    // cerchi dei chakra
    ['#a24fe6', '#5a55e6', '#2fa0f0', '#3fc060', '#ffd23c', '#ff8a2a', '#e8263c'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.ellipse(X, 1210, 470 - i * 60, 118 - i * 15, 0, 0, T); c.fill(); c.strokeStyle = '#1c0518'; c.lineWidth = 5; c.stroke(); }); c.fillStyle = '#fff4dc'; c.beginPath(); c.ellipse(X, 1210, 46, 12, 0, 0, T); c.fill();
    for (let y = 90, i = 0; y < 430; y += 25, i++) { c.strokeStyle = '#ffdf96'; c.lineWidth = 6; c.beginPath(); c.ellipse(X, y, i % 2 ? 3 : 10, 17, 0, 0, T); c.stroke(); }
    const f = (d, k) => { c.fillStyle = k; c.fill(new Path2D(d)); }; glow(c, X, 740, 760, '#8a4aff', 1);
    f(`M${X - 20} 420H${X + 20}L${X + 58} 490H${X - 58}Z`, lin(c, X - 50, 0, X + 50, 0, '#fff0c0', '#d79a3c', '#6d3a14'));
    f(`M${X} 470L${X - 136} 680 ${X - 40} 700Z`, '#c9a8ff'); f(`M${X} 470L${X - 40} 700H${X + 46}Z`, '#8a4af5'); f(`M${X} 470L${X + 46} 700 ${X + 136} 680Z`, '#5a22c4'); f(`M${X - 136} 680L${X - 40} 700 ${X} 1130Z`, '#8f5cf0'); f(`M${X - 40} 700H${X + 46}L${X} 1130Z`, '#d9c0ff'); f(`M${X + 46} 700L${X + 136} 680 ${X} 1130Z`, '#3a1296'); c.strokeStyle = 'rgba(255,240,255,.85)'; c.lineWidth = 3; c.stroke(new Path2D(`M${X} 470L${X - 136} 680 ${X} 1130 ${X + 136} 680ZM${X - 136} 680L${X - 40} 700H${X + 46}L${X + 136} 680M${X} 470L${X - 40} 700 ${X} 1130 ${X + 46} 700Z`));
    for (let i = 0; i < 26; i++) { const y = rr(540, 1040), w = 120 * (y < 690 ? (y - 470) / 220 : (1130 - y) / 440); star(c, X + rr(-w, w), y, rr(6, 18), ['#fff', '#9ad0ff', '#ffc0f0'][i % 3], 4, .2); }
    glow(c, X, 760, 150, '#ffffff', .8); flare(c, X, 760, 560, '#a070ff', 24); flare(c, X, 760, 240, '#ffffff', 12);
    // arco di roccia
    const cave = new Path2D('M0 0H2400V1500H2330C2300 1300 2390 1120 2340 900 2330 640 2210 420 2010 300 1800 160 1660 150 1500 130 1300 120 1060 200 930 340 780 480 700 700 720 960 740 1160 640 1320 600 1500H0Z');
    shade(c, W, H, cave, (x, y) => { const w = fbm(x / 150, y / 150, 3) * 4, n = fbm(x / 70 + w, y / 40 + w, 6), rg = 1 - Math.abs(n - .48) * 4.5, d = clamp(1.25 - Math.hypot((x - X) / 1050, (y - 720) / 800)); return ramp(['#0c0512', '#33182e', '#7a4468', '#d58cc4', '#ffd8f4'].map(rgb), .1 + rg * .22 + d * 1.0 * clamp(rg) + (n - .47) * .3); });
    for (let i = 0; i < 34; i++) { const t = i / 33, a = Math.PI * (1.06 + t * .9), x = 1520 + Math.cos(a) * 800, y = 760 + Math.sin(a) * 620, l = rr(40, 150), w = rr(12, 28); c.fillStyle = lin(c, x - w, 0, x + w, 0, '#2a1228', '#a8649a', '#3a1a38'); c.beginPath(); c.moveTo(x - w, y - 30); c.lineTo(x + rr(-4, 4), y + l); c.lineTo(x + w, y - 30); c.fill(); }
    // donna di spalle, capelli lunghi, abito giallo
    const dress = new Path2D('M120 1500C130 1300 170 1130 300 1060 430 1010 640 1010 760 1070 870 1130 900 1300 920 1500Z'); shade(c, W, H, dress, (x, y) => { const k = .5 + .5 * Math.sin(x / 34 + fbm(x / 80, y / 200, 3) * 7); return ramp(['#7a5a08', '#e0b81c', '#ffee5a', '#fffbc0'].map(rgb), .16 + k * .42 + (x - 300) / 1500); });
    const hair = new Path2D('M520 400C390 396 318 500 304 640 286 830 236 1060 210 1500H800C800 1300 772 1050 748 860 738 760 744 690 730 600 712 480 640 402 520 400Z'); c.save(); c.shadowColor = '#b06aff'; c.shadowBlur = 50; c.fillStyle = '#1a0608'; c.fill(hair); c.restore();
    shade(c, W, H, hair, (x, y) => { const cx = 520, sp = lerp(210, 296, clamp((y - 420) / 1000)), u = (x - cx) / sp, s = fbm(u * 26 + 60, y / 520, 4), s2 = fbm(u * 70 + 90, y / 700, 2), band = Math.exp(-(((y - 640 - u * u * 60) / 100) ** 2)) + .7 * Math.exp(-(((y - 1040 + u * 60) / 150) ** 2)), l = s * .5 + (s2 - .47) * .5 + band * s * .75 + clamp(u - .55) * .5 - .1; return ramp(['#120406', '#4a160e', '#a8451c', '#f0a060', '#ffe6d8'].map(rgb), l); });
    film(c, W, H);
  }]
};
