{
const $ = id => document.getElementById(id);
const letture = {
  carte: 'Cartomanzia', mano: 'Lettura delle mani', sciamanica: 'Lettura sciamanica',
  matrice: 'Matrice del destino', pendoloRisposte: 'Pendolo: risposte', pendoloChakra: 'Pendolo: bilanciamento dei chakra'
};

// Prezzi e contatti da config.js
document.querySelectorAll('[data-price]').forEach(e => e.textContent = CONFIG.prezzi[e.dataset.price] || '');
const wa = CONFIG.whatsapp.replace(/\D/g, ''), ig = CONFIG.instagram.replace('@', '').trim(), mail = CONFIG.email.trim();
const link = (testo, href, cls) => Object.assign(document.createElement('a'), { textContent: testo, href, className: cls || '' });
const contatti = [];
if (wa) contatti.push(link('WhatsApp', 'https://wa.me/' + wa));
if (ig) contatti.push(link('Instagram @' + ig, 'https://www.instagram.com/' + ig + '/'));
if (mail) contatti.push(link(mail, 'mailto:' + mail));
if (CONFIG.partitaIva) contatti.push('P. IVA ' + CONFIG.partitaIva);
contatti.forEach((c, i) => $('contatti').append(i ? ' · ' : '', c));

// Matrice del destino
const arcani = ['Il Bagatto', 'La Papessa', "L'Imperatrice", "L'Imperatore", 'Il Papa', 'Gli Amanti', 'Il Carro', 'La Giustizia', "L'Eremita", 'La Ruota della Fortuna', 'La Forza', "L'Appeso", 'La Morte', 'La Temperanza', 'Il Diavolo', 'La Torre', 'Le Stelle', 'La Luna', 'Il Sole', 'Il Giudizio', 'Il Mondo', 'Il Matto'];
const riduci = n => { while (n > 22) n = [...String(n)].reduce((s, c) => s + +c, 0); return n; };
let nascita = '';
function matrice() {
  const v = $('nascita').value, [y, m, d] = v.split('-').map(Number);
  if (!v || y < 1900 || new Date(y, m - 1, d) > new Date()) { $('nota').textContent = 'Inserisci una data di nascita valida.'; nascita = ''; scrivi(); return; }
  const a = riduci(d), b = m, c = riduci([...String(y)].reduce((s, k) => s + +k, 0)), k = riduci(a + b + c), e = riduci(a + b + c + k);
  const giro = [a, riduci(a + b), b, riduci(b + c), c, riduci(c + k), k, riduci(k + a)];
  const P = giro.map((n, i) => { const t = Math.PI + i * Math.PI / 4; return [300 + 238 * Math.cos(t), 300 + 238 * Math.sin(t), n]; });
  const poli = i => P.filter((_, j) => j % 2 == i).map(p => p[0] + ',' + p[1]).join(' ');
  const col = ['#7d3fc4', '#2f73d8', '#7d3fc4', '#2f73d8', '#d92f3c', '#2f73d8', '#d92f3c', '#2f73d8'];
  const nodo = ([x, y, n], r, f, t = '#fff') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="#211226" stroke-width="3"/><text x="${x}" y="${y + r * .32}" font-size="${r * .95}" fill="${t}">${n}</text>`;
  $('ottagono').innerHTML = `<g fill="none" stroke="#211226" stroke-width="2"><circle cx="300" cy="300" r="238"/><circle cx="300" cy="300" r="119"/>${P.map(p => `<path d="M300 300L${p[0]} ${p[1]}"/>`).join('')}</g>
    <polygon points="${poli(1)}" fill="#4a90e2" fill-opacity=".16" stroke="#2f73d8" stroke-width="5"/><polygon points="${poli(0)}" fill="#d92f3c" fill-opacity=".1" stroke="#d92f3c" stroke-width="5"/>
    ${P.map((p, i) => nodo(p, i % 2 ? 33 : 43, col[i])).join('')}
    ${P.map(p => nodo([(p[0] + 300) / 2, (p[1] + 300) / 2, riduci(p[2] + e)], 24, '#f1ede4', '#211226')).join('')}${nodo([300, 300, e], 52, '#ffcb2e', '#211226')}`;
  $('punti').innerHTML = [['Il tuo carattere', a, col[0]], ['I tuoi talenti', b, col[2]], ['Denaro e materia', c, col[4]], ['Il compito karmico', k, col[6]], ['Il centro, la tua essenza', e, '#ffcb2e']]
    .map(([t, n, f]) => `<li><b style="background:${f};color:${n === e && f === '#ffcb2e' ? '#211226' : '#fff'}">${n}</b><span><strong>${arcani[n - 1]}</strong>${t}</span></li>`).join('');
  if (v !== '1990-03-14') { $('nota').textContent = ''; nascita = v.split('-').reverse().join('/'); } else nascita = '';
  scrivi();
}

// Messaggio di prenotazione
$('scelte').innerHTML = Object.keys(letture).map((k, i) => `<label for="s-${k}"><input type="radio" name="lettura" id="s-${k}" value="${k}"${i ? '' : ' checked'}><span>${letture[k]}</span><small></small></label>`).join('');
for (const k in letture) $('s-' + k).parentNode.querySelector('small').textContent = CONFIG.prezzi[k] || '';
const form = document.forms[0], invio = $('invio');
const bWa = wa && link('Invia su WhatsApp', '#', 'btn'), bMail = mail && link('Invia per email', '#', 'btn');
if (bMail) invio.prepend(bMail);
if (bWa) invio.prepend(bWa);
if (ig) invio.append(link('Apri Instagram', 'https://ig.me/m/' + ig, 'lnk'));
function scrivi() {
  const s = form.elements.lettura.value, nome = $('nome').value.trim(), q = $('quando').value.trim(), dom = $('domanda').value.trim();
  const t = [`Ciao Isabel${nome ? ', sono ' + nome : ''}! Vorrei prenotare: ${letture[s]}.`, s === 'matrice' && nascita && `Sono nata/o il ${nascita}.`, q && `Quando: ${q}.`, dom && `La mia domanda: ${dom}`].filter(Boolean).join('\n');
  $('testo').textContent = t; $('stato').textContent = '';
  if (bWa) bWa.href = `https://wa.me/${wa}?text=${encodeURIComponent(t)}`;
  if (bMail) bMail.href = `mailto:${mail}?subject=${encodeURIComponent('Prenotazione: ' + letture[s])}&body=${encodeURIComponent(t)}`;
}
form.addEventListener('input', scrivi);
form.addEventListener('submit', e => e.preventDefault());
document.querySelectorAll('[data-s]').forEach(a => a.addEventListener('click', () => { $('s-' + a.dataset.s).checked = true; scrivi(); }));
$('copia').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('testo').textContent); $('stato').textContent = 'Copiato. Ora incollalo in un messaggio per me.'; }
  catch { getSelection().selectAllChildren($('testo')); $('stato').textContent = 'Ho selezionato il testo: copialo e mandamelo.'; }
});
$('nascita').addEventListener('change', matrice);
matrice();
}
