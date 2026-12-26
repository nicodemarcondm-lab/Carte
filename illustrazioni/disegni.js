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
// serpente a perline: ogni scaglia prende il colore dal motivo a rombi
function snake(c, q, { rows = 17, period = 190, from = 0, to = 1 } = {}) {
  const pts = resample(q, 9), n = pts.length, A = Math.floor(from * n), B = Math.floor(to * n);
  for (let i = A; i < B; i++) { const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], t = Math.atan2(b[1] - a[1], b[0] - a[0]), r = p[2];
    c.save(); c.translate(p[0], p[1]); c.rotate(t); c.fillStyle = '#120708'; c.fillRect(-7, -r, 14, 2 * r);
    for (let k = 0; k < rows; k++) { const v = ((k + (i % 2) / 2) / (rows - .5)) * 2 - 1; if (v > 1) continue;
      const y = Math.sin(v * 1.45) / Math.sin(1.45) * r * .96, h = r * 2 / rows * 1.25 * Math.max(.4, Math.cos(v * 1.25));
      const u = Math.abs(((p[3] / period) % 1) * 2 - 1), m = u + Math.abs(v) * .95;
      let col = m < .3 ? '#e4501f' : m < .42 ? '#f3d9a4' : m < .82 ? '#17090a' : m < .95 ? '#f3c98a' : '#dd4a1d';
      if (Math.abs(v) > .8 && u > .72) col = '#3a62d6';
      c.fillStyle = col; c.beginPath(); c.moveTo(-9, y); c.lineTo(0, y - h / 1.7); c.lineTo(9, y); c.lineTo(0, y + h / 1.7); c.fill(); }
    c.fillStyle = lin(c, 0, -r, 0, r, 'rgba(0,0,0,.15)', 'rgba(255,220,170,.2)', 'rgba(0,0,0,.05)', 'rgba(8,2,14,.5)', 'rgba(8,2,14,.85)'); c.fillRect(-5, -r, 10, 2 * r); c.restore(); }
}
function snakeHead(c, x, y, ang, s) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  c.strokeStyle = '#e4303a'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(118, 6); c.quadraticCurveTo(160, 0, 185, 12); c.lineTo(215, -4); c.moveTo(185, 12); c.lineTo(214, 28); c.stroke();
  const h = new Path2D('M-30-38C10-62 60-52 100-26 126-10 128 14 104 24 60 46 10 58-30 38Z');
  c.fillStyle = lin(c, 0, -55, 0, 55, '#f0692c', '#dd4a1d', '#7d1d12'); c.fill(h); c.save(); c.clip(h);
  c.fillStyle = '#17090a'; c.fill(new Path2D('M-30-14C10-30 40-40 74-34L50-20C20-16 0-4-30 6Z')); c.fillStyle = '#f3d9a4'; c.fill(new Path2D('M-30 24C20 34 70 30 122 6L110 40-30 60Z'));
  for (let i = -30; i < 110; i += 9) for (let j = -50; j < 50; j += 9) { c.fillStyle = 'rgba(20,5,5,.28)'; circ(c, i + (j / 9 % 2 ? 4 : 0), j, 1.8); c.fill(); }
  c.restore(); c.strokeStyle = '#17090a'; c.lineWidth = 4; c.stroke(h); c.lineWidth = 3; c.beginPath(); c.moveTo(118, 8); c.quadraticCurveTo(70, 26, 14, 22); c.stroke();
  c.fillStyle = '#ffd35a'; circ(c, 58, -14, 12); c.fill(); c.stroke(); c.fillStyle = '#17090a'; c.beginPath(); c.ellipse(59, -14, 3, 10, 0, 0, T); c.fill(); c.restore();
}
function star(c, x, y, r, col, n = 4, k = .14) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r * k : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }
function stars(c, W, H, n) { for (let i = 0; i < n; i++) { const x = R() * W, y = R() * H; c.globalAlpha = rr(.25, .95); c.fillStyle = '#fff3dc'; circ(c, x, y, rr(.6, 2.3)); c.fill(); } c.globalAlpha = 1; for (let i = 0; i < n / 26; i++) star(c, R() * W, R() * H, rr(9, 22), '#fbe6bd'); }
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

const disegni = {
  sfera: [2400, 1500, (c, W, H) => {
    c.fillStyle = '#08060c'; c.fillRect(0, 0, W, H); c.fillStyle = rad(c, 1690, 900, 1150, '#1b48c9', '#12299a', '#0c1250', '#08060c'); c.fillRect(0, 0, W, H); stars(c, W, H, 420);
    const X = 1640, Y = 830, Q = 430;
    const coil = []; for (let i = 0; i <= 90; i++) { const a = -.35 + i / 90 * T * 1.405, k = i / 90; coil.push([X + Math.cos(a) * lerp(430, 530, k), 1250 + Math.sin(a) * lerp(105, 135, k) + lerp(70, -10, k), lerp(18, 74, Math.min(1, k * 2.4))]); }
    const e = coil[90]; coil.push([1170, 1318, 73], [1020, 1245, 66], [900, 1235, 58], [810, 1275, 50]);
    const q = curve(coil, 12);
    c.fillStyle = 'rgba(4,2,10,.8)'; c.beginPath(); c.ellipse(X, 1390, 760, 120, 0, 0, T); c.fill();
    snake(c, q, { from: 0, to: 1 });
    // sfera
    c.save(); circ(c, X, Y, Q); c.clip(); c.fillStyle = rad(c, X, Y - 60, Q * 1.15, '#27376f', '#101a45', '#0a0d26'); c.fillRect(X - Q, Y - Q, 2 * Q, 2 * Q);
    for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(255,240,210,${rr(.2, .9)})`; circ(c, X + rr(-Q, Q), Y + rr(-Q, Q), rr(.8, 2.4)); c.fill(); }
    c.fillStyle = lin(c, 0, Y + 200, 0, Y + Q, '#f6b79f', '#d6648a', '#5d2463'); c.beginPath(); c.ellipse(X, Y + 330, 400, 130, 0, 0, T); c.fill();
    c.fillStyle = 'rgba(80,25,75,.55)'; [[-130, 325, 110, 26], [10, 345, 140, 36], [120, 320, 110, 24]].forEach(k => { c.beginPath(); c.ellipse(X + k[0], Y + k[1], k[2], k[3], 0, 0, T); c.fill(); });
    c.restore();
    // germoglio
    c.strokeStyle = '#4d8b64'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(X + 4, Y + 325); c.quadraticCurveTo(X - 12, Y + 240, X + 4, Y + 165); c.stroke();
    for (const [sx, sy, ro, k] of [[1, 1, -.12, 1], [-1, 1, .16, 1.05], [1, 1, -.75, .6], [-1, 1, .8, .55]]) { c.save(); c.translate(X + 2, Y + (k < 1 ? 172 : 205)); c.scale(sx * k, sy * k); c.rotate(ro);
      c.fillStyle = lin(c, 0, -40, 0, 30, '#a7dba0', '#3f8a66'); c.fill(new Path2D('M0 0C30-52 100-56 150-16 100 20 40 26 0 0Z')); c.fillStyle = 'rgba(13,58,60,.6)'; c.fill(new Path2D('M0 0C50-14 100-18 150-16 100 20 40 26 0 0Z')); c.restore(); }
    // nuvola
    const cl = new Path2D(); [[-190, 20, 62], [-120, -28, 84], [-30, -70, 104], [70, -52, 96], [150, -8, 78], [215, 28, 50], [-60, 28, 84], [50, 34, 86], [140, 40, 58], [-150, 40, 52]].forEach(([x, y, r]) => { const k = new Path2D(); k.arc(X + x, Y - 125 + y, r, 0, T); cl.addPath(k); });
    c.save(); c.shadowColor = '#ffd98a'; c.shadowBlur = 90; c.fillStyle = '#ffd98a'; c.fill(cl); c.restore();
    shade(c, W, H, cl, (x, y) => { const n = fbm(x / 62, y / 62), n2 = fbm(x / 24 + 9, y / 24), l = (Y - 60 - y) / 220 + (X - x) / 560 + (n - .47) * 2.1 + (n2 - .5) * .7; return rgb(l > .62 ? '#fffbe2' : l > .36 ? '#ffe9a0' : l > .1 ? '#e6bb6b' : l > -.12 ? '#8d86a0' : '#4b5a8c'); });
    // vetro
    c.save(); circ(c, X, Y, Q); c.clip(); c.lineWidth = 46; c.strokeStyle = 'rgba(120,170,255,.16)'; circ(c, X, Y, Q - 12); c.stroke(); c.lineWidth = 15; c.lineCap = 'round'; c.strokeStyle = 'rgba(235,245,255,.75)'; c.beginPath(); c.arc(X, Y, Q - 38, 2.6, 3.75); c.stroke(); c.beginPath(); c.arc(X, Y, Q - 38, 2.38, 2.48); c.stroke(); c.strokeStyle = 'rgba(255,170,150,.7)'; c.beginPath(); c.arc(X, Y, Q - 30, .15, 1); c.stroke(); c.restore();
    c.lineWidth = 6; c.strokeStyle = lin(c, X - Q, Y - Q, X + Q, Y + Q, '#eaf3ff', '#7fa8ff', '#ffb39c'); circ(c, X, Y, Q); c.stroke();
    // spire davanti
    c.save(); c.beginPath(); c.rect(0, 1240, W, 400); c.clip(); snake(c, q, { from: 0, to: 1 }); c.restore();
    const z = q[q.length - 1]; snakeHead(c, z[0] - 14, z[1] - 4, Math.PI - .25, 1.45);
    // mano
    const fill = lin(c, 1500, 640, 2200, 100, '#ffc3a0', '#f58a64', '#c8442f');
    const parts = [
      [[1900, 330, 66], [1770, 300, 50], [1640, 330, 40], [1530, 405, 33], [1478, 480, 25]],
      [[1900, 350, 66], [1790, 372, 48], [1690, 420, 41], [1610, 510, 34], [1580, 596, 25]],
      [[1920, 370, 66], [1840, 420, 47], [1765, 490, 40], [1715, 585, 33], [1703, 668, 24]],
      [[1950, 380, 60], [1905, 450, 42], [1860, 525, 35], [1832, 600, 28], [1830, 662, 21]],
      [[2560, -60, 150], [2300, 100, 112], [2110, 220, 84], [2010, 296, 100], [1925, 335, 88]],
      [[2050, 265, 70], [1930, 225, 52], [1800, 218, 40], [1690, 258, 33], [1622, 312, 24]]];
    const order = [5, 4, 3, 2, 1, 0];
    order.forEach(i => { const L = limb(parts[i]); c.save(); c.shadowColor = 'rgba(40,6,30,.65)'; c.shadowBlur = 34; c.shadowOffsetY = 22; c.fillStyle = fill; c.fill(L); c.restore();
      c.save(); c.clip(L); c.translate(16, 24); c.lineWidth = 34; c.strokeStyle = 'rgba(150,30,50,.38)'; c.filter = 'blur(12px)'; c.stroke(L); c.restore();
      c.save(); c.clip(L); c.translate(-4, -5); c.lineWidth = 11; c.strokeStyle = 'rgba(255,232,205,.75)'; c.filter = 'blur(3px)'; c.beginPath(); curve(parts[i]).forEach((p, k, a) => { const b = a[Math.min(k + 1, a.length - 1)], d = a[Math.max(0, k - 1)], t = Math.atan2(b[1] - d[1], b[0] - d[0]); c.lineTo(p[0] + Math.sin(t) * p[2], p[1] - Math.cos(t) * p[2]); }); if (i != 4) c.stroke(); c.restore();
      if (i == 0) { const k = new Path2D(); k.ellipse(1965, 318, 118, 104, -.45, 0, T); c.save(); c.filter = 'blur(16px)'; c.fillStyle = '#f08a66'; c.fill(k); c.restore(); }
      if (i != 4) { const a = parts[i][3], b = parts[i][4], t = Math.atan2(b[1] - a[1], b[0] - a[0]); c.save(); c.translate(b[0], b[1]); c.rotate(t); c.fillStyle = lin(c, 0, -20, 0, 20, '#c21f3c', '#6d0a22'); c.beginPath(); c.ellipse(12, -3, 38, b[2] * .68, 0, 0, T); c.fill(); c.fillStyle = 'rgba(255,220,220,.7)'; c.beginPath(); c.ellipse(10, -9, 18, 3, 0, 0, T); c.fill(); c.restore(); } });
    grain(c, W, H, 20);
  }],

  carte: [1400, 1600, (c, W, H) => {
    c.fillStyle = '#4d0b1d'; c.fillRect(0, 0, W, H);
    const leaf = (x, y, r, a, w, col) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(w, -r * .3, w, -r * .75, 0, -r); c.bezierCurveTo(-w, -r * .75, -w, -r * .3, 0, 0); c.fill(); c.restore(); };
    for (let j = -1; j < 7; j++) for (let i = -1; i < 6; i++) { const x = i * 280 + (j & 1 ? 140 : 0) + 70, y = j * 250 + 60;
      c.lineWidth = 16; c.strokeStyle = '#7e1a2c'; c.stroke(new Path2D(`M${x} ${y - 250}C${x + 20} ${y - 150} ${x + 140} ${y - 130} ${x + 140} ${y}C${x + 140} ${y + 130} ${x + 20} ${y + 150} ${x} ${y + 250}M${x} ${y - 250}C${x - 20} ${y - 150} ${x - 140} ${y - 130} ${x - 140} ${y}C${x - 140} ${y + 130} ${x - 20} ${y + 150} ${x} ${y + 250}`));
      for (let k = -3; k <= 3; k++) leaf(x, y + 70, 150 - Math.abs(k) * 16, k * .42, 30, k % 2 ? '#a5482f' : '#8c2032'); for (let k = -2; k <= 2; k++) leaf(x, y + 66, 86, k * .45, 14, '#33304f'); for (let k = -1; k <= 1; k++) leaf(x, y + 60, 60, Math.PI + k * .8, 16, '#b8693c'); c.fillStyle = '#d79a57'; circ(c, x, y + 66, 13); c.fill(); }
    c.fillStyle = rad(c, 700, 720, 1150, 'rgba(60,5,20,.05)', 'rgba(35,3,14,.45)', 'rgba(12,1,6,.93)'); c.fillRect(0, 0, W, H);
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
    c.fillStyle = lin(c, 0, 1240, 0, 1600, '#a01f2b', '#6d0f1f', '#2c0510'); c.fill(new Path2D('M0 1330C200 1240 420 1300 700 1285S1200 1240 1400 1330V1600H0Z')); c.strokeStyle = 'rgba(255,130,120,.3)'; c.lineWidth = 8; c.stroke(new Path2D('M0 1334C200 1244 420 1304 700 1289S1200 1244 1400 1334'));
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const x = 100 + i * 250 + j * 120, y = 1400 + j * 110; c.fillStyle = rad(c, x, y, 120, 'rgba(20,0,8,.75)', 'rgba(20,0,8,0)'); c.fillRect(x - 120, y - 120, 240, 240); c.fillStyle = rad(c, x - 5, y - 6, 20, '#d2505a', '#5c0c1c'); circ(c, x, y, 17); c.fill(); }
    grain(c, W, H, 24);
  }],

  mano: [1400, 1600, (c, W, H) => {
    c.fillStyle = '#275a7f'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) { const x = R() * W, y = R() * H, a = fbm(x / 420, y / 420, 3) * 7, l = rr(60, 210); c.strokeStyle = ['#1f4b6d', '#2d668c', '#3a7599', '#1a3f5e', '#4583a3'][i % 5] + '66'; c.lineWidth = rr(3, 16); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l / 2 + 12, y + Math.sin(a) * l / 2, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    const P = [[[560, 880, 84], [530, 660, 73], [506, 480, 67], [492, 330, 52]], [[700, 850, 84], [700, 610, 76], [702, 400, 69], [704, 226, 53]], [[832, 870, 80], [854, 650, 71], [876, 470, 65], [892, 316, 49]], [[940, 950, 72], [1000, 790, 60], [1046, 650, 53], [1078, 524, 41]], [[590, 1270, 130], [470, 1130, 100], [370, 990, 76], [300, 850, 66], [262, 742, 48]]].map(limb);
    P.push(new Path2D('M478 880C500 800 1000 800 1014 950 1030 1090 1000 1210 930 1320 890 1400 890 1500 900 1660H520C536 1500 530 1420 510 1360 450 1240 450 1000 478 880Z'));
    c.strokeStyle = '#0d1c2b'; c.lineWidth = 26; c.lineJoin = 'round'; P.forEach(p => c.stroke(p)); const hand = new Path2D(); P.forEach(p => hand.addPath(p)); c.fillStyle = '#e9b088'; P.forEach(p => c.fill(p));
    P.forEach((p, i) => shade(c, W, H, p, (x, y) => { const n = fbm(x / 26 + y / 60, y / 90), m = fbm(x / 130, y / 150), l = (x - 700) / 620 + (y - 900) / 2300 + (m - .47) * .7 + (n - .47) * .55; return rgb(l > .5 ? '#c98a70' : l > .2 ? '#dca07c' : l > -.2 ? '#ecb78f' : '#f7cfa8'); }));
    // pieghe e linee della mano
    const ink = (d, w, col = '#8b1427') => { c.strokeStyle = col; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { c.lineWidth = w * (1 - k * .28); c.globalAlpha = .75; c.save(); c.translate(rr(-2, 2), rr(-2, 2)); c.stroke(new Path2D(d)); c.restore(); } c.globalAlpha = 1; };
    ink('M985 1010C900 1062 760 1050 680 990 640 960 615 925 612 880', 13); ink('M500 1052C620 1040 780 1090 930 1200', 12); ink('M500 1040C640 1070 720 1180 690 1300 680 1350 660 1400 640 1430', 14); ink('M740 1420C750 1260 730 1100 712 900', 10); ink('M880 1330C900 1200 890 1060 866 930', 7);
    ['M476 640Q530 660 588 634', 'M452 478Q506 498 560 474', 'M640 590Q700 612 762 590', 'M646 396Q702 416 758 396', 'M800 632Q856 654 910 640', 'M826 460Q876 480 930 468', 'M950 772Q1000 796 1048 800', 'M1004 640Q1044 660 1088 664', 'M500 858Q556 880 616 860', 'M640 838Q700 858 764 840', 'M786 858Q836 880 900 868', 'M250 880Q304 890 350 846', 'M560 1490Q700 1530 880 1488', 'M556 1524Q700 1562 884 1520'].forEach(d => ink(d, 5, '#7a3a3a'));
    // segni dei monti
    c.fillStyle = '#17324a'; c.font = '64px "DejaVu Sans"'; c.textAlign = 'center'; [['♃', 552, 985], ['♄', 706, 830 - 40], ['☉', 838, 810], ['☿', 948, 940], ['♀', 580, 1240], ['☽', 815, 1310]].forEach(([t, x, y]) => c.fillText(t + '\uFE0E', x, y));
    for (let i = 0; i < 20; i++) { const a = -Math.PI * .98 + i / 19 * Math.PI * .96, r = 640; star(c, 700 + Math.cos(a) * r * 1.0, 800 + Math.sin(a) * r * 1.1, i % 3 ? 13 : 34, '#f4e3bd', i % 3 ? 4 : 8, .22); }
    grain(c, W, H, 30);
  }],

  serpente: [2400, 1500, (c, W, H) => {
    c.fillStyle = lin(c, 0, 0, 0, H, '#07070d', '#0f1c66', '#1c45c0'); c.fillRect(0, 0, W, H); stars(c, W, H, 260); sun(c, 1640, 60, 210); crescent(c, 2220, 250, 86, '#f6ecd2', -.5); star(c, 2080, 430, 46, '#f8c24a', 8, .3);
    const S = []; for (let i = 0; i <= 74; i++) { const a = i / 74 * T * 2.35 + .6, r = lerp(255, 500, i / 74); S.push([1690 + Math.cos(a) * r, 830 + Math.sin(a) * r, lerp(38, 80, Math.min(1, i / 40))]); }
    const e = S[74]; S.push([1080, 1235, 76], [900, 1330, 70], [760, 1270, 62], [640, 1180, 56], [510, 1200, 48]);
    const h = new Path2D('M0 1330L160 1230 260 1290 420 1180 600 1320 820 1250 1050 1360 1300 1290 1560 1400 1850 1300 2050 1370 2240 1250 2400 1320V1500H0Z'); c.fillStyle = '#6d1a2a'; c.fill(h); c.fillStyle = '#c4431d'; c.fill(new Path2D('M0 1410Q400 1310 900 1420T1800 1400 2400 1430V1500H0Z'));
    mandala(c, 1690, 830, 262); const q = curve(S, 14); c.save(); c.shadowColor = 'rgba(0,0,0,.7)'; snake(c, q, { period: 215, rows: 19 }); c.restore(); snakeHead(c, 500, 1200, Math.PI - .12, 1.45);
    // sonaglio di piume
    [['#e4501f', -.5], ['#f3d9a4', -.15], ['#2f5fe0', .2], ['#e4501f', .55]].forEach(([col, a]) => { c.save(); c.translate(2250, 760); c.rotate(a); c.fillStyle = col; c.fill(new Path2D('M0 0C46 60 44 190 0 270-44 190-46 60 0 0Z')); c.strokeStyle = '#17090a'; c.lineWidth = 4; c.stroke(new Path2D('M0 0V262M0 90L26 70M0 90L-26 70M0 140L28 116M0 140L-28 116M0 190L22 168M0 190L-22 168')); c.restore(); }); c.strokeStyle = '#f3d9a4'; c.lineWidth = 6; c.beginPath(); c.moveTo(2250, 760); c.quadraticCurveTo(2290, 620, 2222, 336); c.stroke(); mandala(c, 2250, 750, 44);
    grain(c, W, H, 20);
  }],

  pendolo: [2400, 1500, (c, W, H) => {
    c.fillStyle = '#141215'; c.fillRect(0, 0, W, H); stars(c, W, 900, 300);
    const cir = new Path2D(); cir.arc(260, 170, 260, 0, T); shade(c, W, H, cir, (x, y) => { const n = fbm(x / 90, y / 60, 6), l = (260 - x) / 500 + (170 - y) / 500 + n; return rgb(l > .75 ? '#c4f25a' : l > .55 ? '#6fc23a' : l > .4 ? '#2a6b2c' : '#10240f'); });
    const mt = new Path2D('M20 1010C120 900 170 820 240 690 290 600 300 480 350 400L372 330 430 326 452 410C500 480 510 590 580 680 650 790 760 850 900 1010Z');
    shade(c, W, H, mt, (x, y) => { const n = fbm(x / 34 + y / 90, y / 46, 6), l = (460 - x) / 420 + (n - .47) * 3.2; return rgb(l > .5 ? '#ff9a3a' : l > .22 ? '#d63f8f' : l > -.05 ? '#5d2aa8' : l > -.3 ? '#1d1535' : '#b5e04a'); });
    const g1 = new Path2D('M0 960C500 890 900 980 1300 940S2100 860 2400 930V1500H0Z'); shade(c, W, H, g1, (x, y) => { const n = fbm(x / 240, y / 22, 6), l = n + (y - 940) / 1500; return rgb(l > .74 ? '#7d1f72' : l > .4 ? '#e858b4' : l > .33 ? '#7d1f72' : '#1c1118'); });
    const g2 = new Path2D('M0 1210C300 1050 640 1080 900 1230S1700 1420 2400 1200V1500H0Z'); shade(c, W, H, g2, (x, y) => { const d = y - (1210 - 90 * Math.sin(x / 480) + 60 * Math.sin(x / 1100)), n = fbm(x / 70, y / 30, 6), l = d / 190 + (n - .47) * 1.3; const k = ['#f36b2c', '#a22c2c', '#401a4a', '#2338c4', '#2fa3dc', '#7fe08a', '#1a1230']; return rgb(k[clamp(Math.floor(l * 3.4 + 1), 0, 6)]); });
    // sette cerchi, uno per chakra
    const X = 1560, Y = 1090; ['#8b3fd1', '#4a43c9', '#2f9be8', '#46b75a', '#ffd23c', '#ff8a2a', '#e02a36'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.ellipse(X, Y, 560 - i * 72, 150 - i * 19, 0, 0, T); c.fill(); c.strokeStyle = '#141215'; c.lineWidth = 6; c.stroke(); }); c.fillStyle = '#fff3dc'; c.beginPath(); c.ellipse(X, Y, 62, 17, 0, 0, T); c.fill();
    // catenella e cristallo
    for (let y = -10, i = 0; y < 440; y += 27, i++) { c.strokeStyle = '#f3dfae'; c.lineWidth = 6; c.beginPath(); c.ellipse(X, y, i % 2 ? 4 : 10, 18, 0, 0, T); c.stroke(); }
    c.fillStyle = lin(c, X - 50, 0, X + 50, 0, '#fff0c0', '#d79a3c', '#6d3a14'); c.fill(new Path2D(`M${X - 22} 440H${X + 22}L${X + 70} 520H${X - 70}Z`)); circ(c, X, 436, 24); c.fill();
    const f = (d, k) => { c.fillStyle = k; c.fill(new Path2D(d)); }; c.save(); c.shadowColor = '#b98cff'; c.shadowBlur = 110; f(`M${X - 70} 520H${X + 70}L${X + 122} 640 ${X} 1010 ${X - 122} 640Z`, '#9b6bf0'); c.restore();
    f(`M${X - 70} 520L${X - 122} 640 ${X - 42} 660 ${X - 26} 520Z`, '#d9c4ff'); f(`M${X - 26} 520H${X + 30}L${X + 46} 660H${X - 42}Z`, '#b48cff'); f(`M${X + 30} 520H${X + 70}L${X + 122} 640 ${X + 46} 660Z`, '#6b3cc4'); f(`M${X - 122} 640L${X - 42} 660 ${X} 1010Z`, '#a77cf5'); f(`M${X - 42} 660H${X + 46}L${X} 1010Z`, '#e9dcff'); f(`M${X + 46} 660L${X + 122} 640 ${X} 1010Z`, '#4a2496'); f(`M${X - 42} 660L${X - 6} 660 ${X} 1010Z`, '#fbf6ff');
    // figura in cammino
    f('M905 905a17 17 0 1 1 .1 0ZM888 910C870 940 876 985 882 1010L870 1085H886L902 1022 918 1084H934L922 1008C930 980 934 936 920 910Z', '#fff3dc');
    grain(c, W, H, 34);
  }]
};
