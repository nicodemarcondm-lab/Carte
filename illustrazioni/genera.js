// Rigenera le immagini in ../img. Serve Playwright con Chromium.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const f = fs.readFileSync(path.join(__dirname, '../fonts/marcellus-latin-400-normal.woff2')).toString('base64');
  await p.setContent('<body></body>');
  await p.evaluate(async f => { const k = new FontFace('Marcellus', `url(data:font/woff2;base64,${f})`); await k.load(); document.fonts.add(k); }, f);
  await p.addScriptTag({ path: path.join(__dirname, 'disegni.js') });
  for (const n of process.argv[2] ? process.argv.slice(2) : ['sfera', 'carte', 'mano', 'serpente', 'pendolo']) {
    const u = await p.evaluate(n => { const [W, H, d] = disegni[n], k = document.createElement('canvas'); k.width = W; k.height = H; seed = 7; d(k.getContext('2d', { willReadFrequently: true }), W, H); return k.toDataURL('image/webp', .7); }, n);
    const buf = Buffer.from(u.split(',')[1], 'base64'); fs.writeFileSync(path.join(__dirname, `../img/${n}.webp`), buf); console.log(n, (buf.length / 1024 | 0) + ' KB');
  }
  await b.close();
})();
