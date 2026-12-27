{
const $ = id => document.getElementById(id);
const el = (tag, testo, cls) => Object.assign(document.createElement(tag), { textContent: testo || '', className: cls || '' });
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
if (bWa) invio.append(bWa);
if (bMail) invio.append(bMail);

// Calendario: giorni e orari sono sempre quelli italiani
const cal = { dalle: '08:00', ultima: '22:30', ogni: 30, chiuso: [], ...CONFIG.calendario };
const italia = (piu = 0) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome', dateStyle: 'short', timeStyle: 'short' }).format(Date.now() + piu);
const iso = d => d.toISOString().slice(0, 10), utc = g => new Date(g + 'T12:00:00Z');
const esteso = (g, o) => utc(g).toLocaleDateString('it-IT', { timeZone: 'UTC', ...o });
const minuti = o => o.split(':').reduce((h, m) => h * 60 + +m, 0);
const slot = []; for (let m = minuti(cal.dalle); m <= minuti(cal.ultima); m += cal.ogni) slot.push([m / 60 | 0, m % 60].map(x => String(x).padStart(2, '0')).join(':'));
const liberi = g => cal.chiuso.includes(g) ? [] : slot.filter(o => `${g} ${o}` >= italia(36e5)); // almeno un'ora di preavviso
const oggi = italia().slice(0, 10), ultimo = iso(new Date(+utc(oggi) + 90 * 864e5));
let vista = oggi.slice(0, 7), data = '', ora = '';
const sposta = (m, n) => iso(new Date(Date.UTC(+m.slice(0, 4), +m.slice(5) - 1 + n, 1, 12))).slice(0, 7);
function disegna() {
  const primo = utc(vista + '-01'), vuoti = (primo.getUTCDay() + 6) % 7, fine = new Date(Date.UTC(+vista.slice(0, 4), +vista.slice(5), 0)).getUTCDate();
  $('mese').textContent = esteso(vista + '-01', { month: 'long', year: 'numeric' });
  $('prima').disabled = vista <= oggi.slice(0, 7); $('dopo').disabled = vista >= ultimo.slice(0, 7);
  $('giorni').replaceChildren(...Array.from({ length: fine }, (_, i) => {
    const g = `${vista}-${String(i + 1).padStart(2, '0')}`, b = Object.assign(document.createElement('button'), { type: 'button', textContent: i + 1, disabled: g < oggi || g > ultimo || !liberi(g).length });
    b.dataset.g = g; if (!i) b.style.gridColumnStart = vuoti + 1;
    b.setAttribute('aria-label', esteso(g, { weekday: 'long', day: 'numeric', month: 'long' })); b.setAttribute('aria-pressed', g === data);
    if (g === oggi) b.className = 'oggi';
    return b;
  }));
}
function orari() {
  const box = $('orari'); box.replaceChildren();
  if (!data) { box.append(el('p', 'Tocca un giorno per vedere gli orari.', 'note')); return; }
  box.append(el('p', esteso(data, { weekday: 'long', day: 'numeric', month: 'long' }), 'scelto'));
  const lista = liberi(data);
  for (const [nome, da, a] of [['Mattina', '00:00', '13:00'], ['Pomeriggio', '13:00', '19:00'], ['Sera', '19:00', '24:00']]) {
    const ore = lista.filter(o => o >= da && o < a); if (!ore.length) continue;
    const g = el('div', '', 'ore'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', nome);
    g.append(...ore.map(o => { const b = el('button', o); b.type = 'button'; b.dataset.o = o; b.setAttribute('aria-pressed', o === ora); return b; }));
    box.append(el('p', nome, 'fascia'), g);
  }
}
$('prima').addEventListener('click', () => { vista = sposta(vista, -1); disegna(); });
$('dopo').addEventListener('click', () => { vista = sposta(vista, 1); disegna(); });
$('giorni').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  data = b.dataset.g; if (!liberi(data).includes(ora)) ora = '';
  $('giorni').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); orari(); scrivi();
});
$('orari').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  ora = b.dataset.o; $('orari').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); scrivi();
});
disegna();

function scrivi() {
  const s = form.elements.lettura.value, nome = $('nome').value.trim(), dom = $('domanda').value.trim();
  const ev = s === 'evento', q = data && ora && `${esteso(data, { weekday: 'long', day: 'numeric', month: 'long' })} alle ${ora}`;
  $('ldomanda').textContent = ev ? 'Dove, e quante persone sarete?' : 'Cosa vuoi chiedere? (facoltativo)';
  const t = [`Ciao Isabel${nome ? ', sono ' + nome : ''}! ${ev ? 'Vorrei le tue letture a un evento privato' : 'Vorrei prenotare: ' + letture[s]}.`, q && `Quando: ${q}.`, s === 'matrice' && nascita && `Sono nata/o il ${nascita}.`, dom && `${ev ? 'L’evento' : 'La mia domanda'}: ${dom}`].filter(Boolean).join('\n');
  $('testo').textContent = t; $('stato').textContent = '';
  if (bWa) bWa.href = `https://wa.me/${wa}?text=${encodeURIComponent(t)}`;
  if (bMail) bMail.href = `mailto:${mail}?subject=${encodeURIComponent('Prenotazione: ' + letture[s])}&body=${encodeURIComponent(t)}`;
}
form.addEventListener('input', scrivi);
document.querySelectorAll('[data-s]').forEach(a => a.addEventListener('click', () => { $('s-' + a.dataset.s).checked = true; scrivi(); }));
const manca = (testo, campo) => { $('stato').textContent = testo; campo.focus(); if (campo.tagName === 'BUTTON') campo.scrollIntoView({ block: 'center' }); return false; };
const quando = () => {
  if (data && ora && !liberi(data).includes(ora)) { ora = ''; orari(); scrivi(); }
  if (!data) return manca('Scegli prima il giorno sul calendario.', $('giorni').querySelector('button:enabled') || $('dopo'));
  return !!ora || manca('Scegli anche l’orario.', $('orari').querySelector('button'));
};
[bWa, bMail].forEach(a => a && a.addEventListener('click', e => { if (!quando()) e.preventDefault(); }));

// Invio diretto all'email di Isabel, quando è attivo sul server; altrimenti restano WhatsApp ed email
const inizio = Date.now();
fetch('api/prenotazioni').then(r => r.ok ? r.json() : {}).then(r => {
  if (!r.attivo) return;
  $('invia').hidden = $('contatto').hidden = $('lcontatto').hidden = false;
  if (bMail) bMail.hidden = true;
  if (bWa) bWa.textContent = 'Preferisco WhatsApp';
}).catch(() => {});
form.addEventListener('submit', async e => {
  e.preventDefault();
  const b = $('invia'), s = form.elements.lettura.value;
  if (b.hidden || b.disabled || !quando()) return;
  if (!$('nome').value.trim()) return manca('Scrivi come ti chiami.', $('nome'));
  if (!$('contatto').value.trim()) return manca('Lascia un’email o un telefono, così posso risponderti.', $('contatto'));
  b.disabled = true; $('stato').textContent = 'Un momento…';
  try {
    const r = await fetch('api/prenotazioni', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lettura: letture[s], data, ora, nome: $('nome').value, contatto: $('contatto').value, domanda: $('domanda').value, nascita: s === 'matrice' ? nascita : '', sito: $('sito').value, attesa: Date.now() - inizio }) });
    const d = await r.json(); if (!r.ok) throw new Error(d.errore);
    const q = `${esteso(data, { weekday: 'long', day: 'numeric', month: 'long' })} alle ${ora}`;
    data = ora = ''; $('domanda').value = ''; disegna(); orari(); scrivi();
    $('stato').textContent = `Richiesta inviata per ${q}. Ti rispondo per confermare.`;
  } catch (x) { $('stato').textContent = x instanceof TypeError || x instanceof SyntaxError ? 'Invio non riuscito. Riprova o scrivimi su WhatsApp.' : x.message; }
  b.disabled = false;
});
const copia = async (testo, stato) => {
  try { await navigator.clipboard.writeText(testo); stato.textContent = 'Copiato. Ora incollalo in un messaggio per me.'; }
  catch { stato.textContent = 'La copia automatica non è riuscita: seleziona il testo e copialo a mano.'; }
};

// Recensioni: quelle pubblicate stanno in config.js, quelle nuove arrivano come messaggio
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
