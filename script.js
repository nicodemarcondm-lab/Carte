{
const $ = id => document.getElementById(id);
const letture = {
  carte: 'Cartomanzia', mano: 'Lettura della mano', sciamanica: 'Lettura sciamanica',
  matrice: 'Matrice del destino', pendoloRisposte: 'Pendolo: risposte', pendoloChakra: 'Pendolo: bilanciamento dei chakra',
  evento: 'Evento privato'
};

// Prezzi e contatti da config.js
document.querySelectorAll('[data-price]').forEach(e => e.textContent = CONFIG.prezzi[e.dataset.price] || '');
const wa = CONFIG.whatsapp.replace(/\D/g, ''), ig = CONFIG.instagram.replace('@', '').trim(), mail = CONFIG.email.trim();
const link = (testo, href, cls) => Object.assign(document.createElement('a'), { textContent: testo, href, className: cls || '' });
const contatti = [];
if (wa) contatti.push(link('WhatsApp ' + CONFIG.whatsapp, 'https://wa.me/' + wa));
if (ig) contatti.push(link('Instagram @' + ig, 'https://www.instagram.com/' + ig + '/'));
if (mail) contatti.push(link(mail, 'mailto:' + mail));
if (CONFIG.partitaIva) contatti.push('P. IVA ' + CONFIG.partitaIva);
contatti.forEach(c => $('contatti').append(c.nodeType ? c : Object.assign(document.createElement('span'), { textContent: c })));

// Matrice del destino
const arcani = ['Il Bagatto', 'La Sacerdotessa', "L’Imperatrice", "L’Imperatore", 'Il Papa', 'Gli Amanti', 'Il Carro', 'La Giustizia', "L’Eremita", 'La Ruota della Fortuna', 'La Forza', "L’Appeso", 'La Morte', 'La Temperanza', 'Il Diavolo', 'La Torre', 'Le Stelle', 'La Luna', 'Il Sole', 'Il Giudizio', 'Il Mondo', 'Il Matto'];
const riduci = n => { while (n > 22) n = [...String(n)].reduce((s, c) => s + +c, 0); return n; };
let nascita = '';
function matrice() {
  const v = $('nascita').value, [y, m, d] = v.split('-').map(Number);
  if (!v || y < 1900 || new Date(y, m - 1, d) > new Date()) { $('nota').textContent = 'Inserisci una data di nascita valida.'; nascita = ''; scrivi(); return; }
  // Metodo Ladini: rombo personale (giorno, mese, anno, somma), centro, quadrato ancestrale
  const a = riduci(d), b = m, c = riduci([...String(y)].reduce((s, k) => s + +k, 0)), k = riduci(a + b + c), e = riduci(a + b + c + k);
  const giro = [a, riduci(a + b), b, riduci(b + c), c, riduci(c + k), k, riduci(k + a)];
  const P = giro.map((n, i) => { const t = Math.PI + i * Math.PI / 4; return [300 + 232 * Math.cos(t), 300 + 232 * Math.sin(t), n]; });
  const poli = i => P.filter((_, j) => j % 2 == i).map(p => p[0] + ',' + p[1]).join(' ');
  const crema = '#fff3e8', rosso = '#960a24';
  const nodo = ([x, y, n], r, f, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${crema}" stroke-width="2"/><text x="${x}" y="${y + r * .34}" font-size="${r}" fill="${c}">${n}</text>`;
  $('ottagono').innerHTML = `<g fill="none" stroke="${crema}"><g stroke-opacity=".5"><circle cx="300" cy="300" r="290"/><circle cx="300" cy="300" r="280"/><circle cx="300" cy="300" r="232"/>${P.map(p => `<path d="M300 300L${p[0]} ${p[1]}"/>`).join('')}</g>
    <polygon points="${poli(1)}" stroke-width="2"/><polygon points="${poli(0)}" fill="#f9b1b6" fill-opacity=".16" stroke-width="3"/></g>
    ${P.map((p, i) => i % 2 ? nodo(p, 25, rosso, crema) : nodo(p, 40, crema, rosso)).join('')}${nodo([300, 300, e], 56, '#f9b1b6', rosso)}`;
  $('punti').innerHTML = [['Carattere', a], ['Talenti', b], ['Centro', e], ['Materia', c], ['Compito karmico', k]]
    .map(([t, n]) => `<li><img src="img/arcani/${n}.webp" width="348" height="533" alt=""><span>${t}, ${n}</span><strong>${arcani[n - 1]}</strong></li>`).join('');
  if (v !== '1990-03-14') { $('nota').textContent = ''; nascita = v.split('-').reverse().join('/'); } else nascita = '';
  scrivi();
}

// Messaggio di prenotazione
$('scelte').innerHTML = Object.keys(letture).map((k, i) => `<label for="s-${k}"><input type="radio" name="lettura" id="s-${k}" value="${k}"${i ? '' : ' checked'}><span>${letture[k]}</span><small></small></label>`).join('');
for (const k in letture) $('s-' + k).parentNode.querySelector('small').textContent = CONFIG.prezzi[k] || '';
const form = $('fprenota'), invio = $('invio');
const bWa = wa && link('Invia su WhatsApp', '#', 'btn'), bMail = mail && link('Invia per email', '#', 'btn');
if (bMail) invio.prepend(bMail);
if (bWa) invio.prepend(bWa);
if (ig) invio.append(link('Apri Instagram', 'https://ig.me/m/' + ig, 'lnk'));
function scrivi() {
  const s = form.elements.lettura.value, nome = $('nome').value.trim(), q = $('quando').value.trim(), dom = $('domanda').value.trim();
  const ev = s === 'evento';
  $('ldomanda').textContent = ev ? 'Dove, e quante persone sarete?' : 'Cosa vuoi chiedere? (facoltativo)';
  const t = [`Ciao Isabel${nome ? ', sono ' + nome : ''}! ${ev ? 'Vorrei le tue letture a un evento privato' : 'Vorrei prenotare: ' + letture[s]}.`, s === 'matrice' && nascita && `Sono nata/o il ${nascita}.`, q && `Quando: ${q}.`, dom && `${ev ? 'L’evento' : 'La mia domanda'}: ${dom}`].filter(Boolean).join('\n');
  $('testo').textContent = t; $('stato').textContent = '';
  if (bWa) bWa.href = `https://wa.me/${wa}?text=${encodeURIComponent(t)}`;
  if (bMail) bMail.href = `mailto:${mail}?subject=${encodeURIComponent('Prenotazione: ' + letture[s])}&body=${encodeURIComponent(t)}`;
}
form.addEventListener('input', scrivi);
form.addEventListener('submit', e => e.preventDefault());
document.querySelectorAll('[data-s]').forEach(a => a.addEventListener('click', () => { $('s-' + a.dataset.s).checked = true; scrivi(); }));
const copia = async (testo, stato) => {
  try { await navigator.clipboard.writeText(testo); stato.textContent = 'Copiato. Ora incollalo in un messaggio per me.'; }
  catch { stato.textContent = 'La copia automatica non è riuscita: seleziona il testo e copialo a mano.'; }
};
$('copia').addEventListener('click', () => copia($('testo').textContent, $('stato')));

// Recensioni: quelle pubblicate stanno in config.js, quelle nuove arrivano come messaggio
const el = (tag, testo, cls) => Object.assign(document.createElement(tag), { textContent: testo || '', className: cls || '' });
const pubblicate = CONFIG.recensioni || [];
$('vuoto').hidden = pubblicate.length > 0;
const scheda = r => {
  const li = el('li'), v = Math.min(5, Math.max(1, Math.round(r.voto) || 5)), st = el('p', '★'.repeat(v) + '☆'.repeat(5 - v), 'voto');
  st.setAttribute('role', 'img'); st.setAttribute('aria-label', v + (v === 1 ? ' stella' : ' stelle') + ' su 5');
  li.append(st, el('blockquote', r.testo), el('p', [r.nome, r.lettura].filter(Boolean).join(', '), 'firma'));
  return li;
};
$('elenco').append(...pubblicate.map(scheda));

// Con l'archivio attivo la recensione esce subito; senza, si passa da WhatsApp
const inizio = Date.now();
const archivio = fetch('api/recensioni').then(r => r.ok ? r.json() : null).then(lista => {
  if (!Array.isArray(lista)) return false;
  $('elenco').prepend(...lista.map(scheda)); $('vuoto').hidden = $('elenco').children.length > 0;
  $('rnota').textContent = 'Compare subito qui, con il nome che hai scritto.'; $('verifica').hidden = $('privacy').hidden = false;
  return true;
}).catch(() => false);
$('stelle').innerHTML = [5, 4, 3, 2, 1].map(n => `<input type="radio" name="voto" id="v${n}" value="${n}"><label for="v${n}" aria-label="${n} ${n === 1 ? 'stella' : 'stelle'}">★</label>`).join('');
Object.values(letture).forEach(t => $('rlettura').append(new Option(t)));
const fr = $('frecensione');
const recensione = () => [`Ciao Isabel! Ecco la mia recensione (${fr.elements.voto.value} su 5).`, `Lettura: ${$('rlettura').value}.`, `Nome: ${$('rnome').value.trim() || 'anonimo'}.`, $('rtesto').value.trim()].join('\n');
fr.addEventListener('input', () => { $('rstato').textContent = ''; });
fr.addEventListener('submit', async e => {
  e.preventDefault();
  const voto = fr.elements.voto.value;
  if (!voto || !$('rtesto').value.trim()) {
    $('rstato').textContent = voto ? 'Scrivi prima due parole su com’è andata.' : 'Scegli prima un voto, da una a cinque stelle.';
    $(voto ? 'rtesto' : 'v5').focus(); return;
  }
  const tasto = fr.querySelector('button');
  if (tasto.disabled) return;
  if (await archivio) {
    tasto.disabled = true; $('rstato').textContent = 'Un momento…';
    try {
      const r = await fetch('api/recensioni', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nome: $('rnome').value, lettura: $('rlettura').value, voto: +voto, testo: $('rtesto').value, sito: $('sito').value, attesa: Date.now() - inizio }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.errore);
      const li = scheda(d); $('elenco').prepend(li); $('vuoto').hidden = true; fr.reset();
      $('rstato').textContent = 'Grazie! La tua recensione è online.'; li.scrollIntoView({ block: 'center' });
    } catch (x) { $('rstato').textContent = x instanceof TypeError || x instanceof SyntaxError ? 'Connessione non riuscita. Riprova tra poco.' : x.message; }
    tasto.disabled = false; return;
  }
  const t = encodeURIComponent(recensione());
  if (wa) { open(`https://wa.me/${wa}?text=${t}`, '_blank', 'noopener'); $('rstato').textContent = 'Ultimo passo: premi invia su WhatsApp. Appena la leggo, compare qui.'; }
  else if (mail) location.href = `mailto:${mail}?subject=${encodeURIComponent('La mia recensione')}&body=${t}`;
  else copia(recensione(), $('rstato'));
});

// Menu su telefono e tablet
const menu = si => { $('apri').setAttribute('aria-expanded', si); document.body.classList.toggle('aperto', si); $('apri').textContent = si ? 'Chiudi' : 'Menu'; };
$('apri').addEventListener('click', () => menu($('apri').getAttribute('aria-expanded') !== 'true'));
document.querySelector('header').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('aperto')) { menu(false); $('apri').focus(); } });
$('nascita').addEventListener('change', matrice);
matrice();
}
