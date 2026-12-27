// Prenotazioni per email, recensioni automatiche e gestione riservata a Isabel.
const LETTURE = ['Cartomanzia', 'Lettura della mano', 'Lettura sciamanica', 'Matrice del destino', 'Pendolo: risposte', 'Pendolo: bilanciamento dei chakra', 'Evento privato'];
const PER_PERSONA = 3, PER_GIORNO = 60, TENTATIVI = 10; // limiti in un giorno

const json = (dati, status = 200) => Response.json(dati, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const errore = (testo, status) => json({ errore: testo }, status);
const oggi = () => new Date().toISOString().slice(0, 10);
const impronta = async t => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
const hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join('');
const pulisci = (t, max) => typeof t === 'string' ? t.normalize('NFC').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, max) : '';

let pronto;
const prepara = db => pronto ??= db.batch([
  db.prepare('CREATE TABLE IF NOT EXISTS recensioni (id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT NOT NULL, lettura TEXT NOT NULL, voto INTEGER NOT NULL, testo TEXT NOT NULL, data TEXT NOT NULL)'),
  db.prepare('CREATE TABLE IF NOT EXISTS limiti (chiave TEXT NOT NULL, giorno TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (chiave, giorno))'),
  db.prepare('DELETE FROM limiti WHERE giorno < ?1').bind(oggi())
]).catch(e => { pronto = undefined; throw e; });

// L'indirizzo IP non viene salvato: solo un'impronta che cambia ogni giorno e viene cancellata nei giorni successivi.
const chiave = async (tipo, req, env) => tipo + ':' + hex(await impronta([req.headers.get('CF-Connecting-IP') || 'locale', oggi(), env.PASSWORD_GESTIONE || ''].join('|')));
const conta = async (db, k) => (await db.prepare('INSERT INTO limiti (chiave, giorno, n) VALUES (?1, ?2, 1) ON CONFLICT (chiave, giorno) DO UPDATE SET n = n + 1 RETURNING n').bind(k, oggi()).first()).n;
const quanti = async (db, k) => (await db.prepare('SELECT n FROM limiti WHERE chiave = ?1 AND giorno = ?2').bind(k, oggi()).first())?.n || 0;

// Controlli comuni ai due moduli: stessa provenienza, dimensioni, campo trappola e tempo minimo
async function leggi(req) {
  const origine = req.headers.get('Origin');
  if (origine && origine !== new URL(req.url).origin) return errore('Richiesta non valida.', 403);
  if (!(req.headers.get('Content-Type') || '').startsWith('application/json')) return errore('Richiesta non valida.', 415);
  const corpo = await req.text();
  if (corpo.length > 6000) return errore('Il testo è troppo lungo.', 413);
  let r; try { r = JSON.parse(corpo); } catch { return errore('Richiesta non valida.', 400); }
  if (!r || typeof r !== 'object' || r.sito || !(r.attesa >= 3000)) return errore('Non ha funzionato. Riprova tra qualche secondo.', 400);
  return r;
}

// Le prenotazioni arrivano per email e non vengono salvate nell'archivio.
async function prenota(req, env) {
  if (env.PRENOTAZIONI_EMAIL !== 'si') return errore('Al momento le prenotazioni passano da WhatsApp.', 503);
  const db = env.DB, r = await leggi(req);
  if (r instanceof Response) return r;
  const riga = (t, max) => pulisci(t, max).replace(/\s+/g, ' ');
  const nome = riga(r.nome, 60), contatto = riga(r.contatto, 100), domanda = pulisci(r.domanda, 600), nascita = riga(r.nascita, 10);
  const email = /^[^\s@<>",;:]+@[^\s@<>",;:]+\.[a-z]{2,}$/i.test(contatto), telefono = /^\+?[\d\s().\/-]+$/.test(contatto) && contatto.replace(/\D/g, '').length >= 8;
  if (!LETTURE.includes(r.lettura)) return errore('Scegli una lettura.', 400);
  const quando = `${r.data} ${r.ora}`, giorno = new Date(`${r.data}T12:00:00Z`);
  if (!/^\d{4}-\d\d-\d\d ([01]\d|2[0-3]):[0-5]\d$/.test(quando) || isNaN(giorno) || giorno.toISOString().slice(0, 10) !== r.data) return errore('Scegli giorno e orario.', 400);
  const adesso = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome', dateStyle: 'short', timeStyle: 'short' }).format();
  if (quando <= adesso || giorno - Date.now() > 200 * 864e5) return errore('Questo orario non è più disponibile. Scegline un altro.', 400);
  if (!nome) return errore('Scrivi come ti chiami.', 400);
  if (!email && !telefono) return errore('Lascia un’email o un numero di telefono valido, così posso risponderti.', 400);
  if (await conta(db, await chiave('p', req, env)) > 5 || await conta(db, 'prenotazioni') > 80) return errore('Troppe richieste per oggi. Scrivimi su WhatsApp.', 429);
  const data = giorno.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  await env.EMAIL.send({
    to: env.EMAIL_A, from: { email: env.EMAIL_DA, name: 'Prenotazioni dal sito' }, ...(email && { replyTo: contatto }),
    subject: `Prenotazione: ${r.lettura}, ${data} alle ${r.ora}`,
    text: ['Nuova richiesta dal sito.', '', `Lettura: ${r.lettura}`, `Quando: ${data}, ore ${r.ora}`, `Nome: ${nome}`, `Contatto: ${contatto}`, nascita ? `Data di nascita: ${nascita}` : null, domanda ? `\n${r.lettura === 'Evento privato' ? 'Evento' : 'Domanda'}:\n${domanda}` : null, '', 'La richiesta non è ancora confermata: rispondi alla persona per confermare.'].filter(x => typeof x === 'string').join('\n')
  });
  return json({ ok: true }, 201);
}

async function pubblica(req, env) {
  const db = env.DB, r = await leggi(req);
  if (r instanceof Response) return r;
  const nome = pulisci(r.nome, 40).replace(/\n/g, ' ') || 'Anonimo', testo = pulisci(r.testo, 600);
  if (!Number.isInteger(r.voto) || r.voto < 1 || r.voto > 5) return errore('Scegli un voto, da una a cinque stelle.', 400);
  if (testo.length < 3) return errore('Scrivi due parole su com’è andata.', 400);
  if (!LETTURE.includes(r.lettura)) return errore('Scegli quale lettura hai fatto.', 400);
  if (/https?:|www\.|<\s*a\b|\b[\w-]+\.(com|net|org|ru|xyz|top|info|shop|site|online)\b/i.test(nome + ' ' + testo)) return errore('Togli i link dal testo e riprova.', 400);
  await db.prepare('DELETE FROM limiti WHERE giorno < ?1').bind(oggi()).run();
  if (await conta(db, await chiave('r', req, env)) > PER_PERSONA || await conta(db, 'totale') > PER_GIORNO) return errore('Per oggi hai già scritto abbastanza recensioni. Riprova domani.', 429);
  const nuova = { nome, lettura: r.lettura, voto: r.voto, testo, data: oggi() };
  await db.prepare('INSERT INTO recensioni (nome, lettura, voto, testo, data) VALUES (?1, ?2, ?3, ?4, ?5)').bind(nome, nuova.lettura, nuova.voto, testo, nuova.data).run();
  return json(nuova, 201);
}

async function gestione(req, env, url) {
  const db = env.DB, vera = env.PASSWORD_GESTIONE;
  if (!vera || vera.length < 10) return errore('Imposta su Cloudflare una PASSWORD_GESTIONE di almeno 10 caratteri.', 503);
  const k = await chiave('g', req, env);
  if (await quanti(db, k) >= TENTATIVI) return errore('Troppi tentativi. Riprova domani.', 429);
  let data = ''; try { data = decodeURIComponent((req.headers.get('Authorization') || '').replace(/^Bearer /, '')); } catch {}
  const [a, b] = await Promise.all([impronta(data), impronta(vera)]);
  if (a.reduce((s, x, i) => s | x ^ b[i], 0)) { await conta(db, k); return errore('Password sbagliata.', 401); }
  if (req.method === 'GET') return json((await db.prepare('SELECT * FROM recensioni ORDER BY id DESC LIMIT 500').all()).results);
  if (req.method === 'DELETE') {
    const id = Number(url.searchParams.get('id'));
    if (!Number.isInteger(id)) return errore('Recensione non trovata.', 400);
    const { meta } = await db.prepare('DELETE FROM recensioni WHERE id = ?1').bind(id).run();
    return meta.changes ? json({ ok: true }) : errore('Recensione non trovata.', 404);
  }
  return errore('Metodo non previsto.', 405);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    try {
      if (url.pathname === '/api/recensioni') {
        await prepara(env.DB);
        if (req.method === 'GET') return json((await env.DB.prepare('SELECT nome, lettura, voto, testo, data FROM recensioni ORDER BY id DESC LIMIT 100').all()).results);
        if (req.method === 'POST') return await pubblica(req, env);
        return errore('Metodo non previsto.', 405);
      }
      if (url.pathname === '/api/prenotazioni') {
        if (req.method === 'GET') return json({ attivo: env.PRENOTAZIONI_EMAIL === 'si' });
        if (req.method === 'POST') { await prepara(env.DB); return await prenota(req, env); }
        return errore('Metodo non previsto.', 405);
      }
      if (url.pathname === '/api/gestione') { await prepara(env.DB); return await gestione(req, env, url); }
      return errore('Pagina non trovata.', 404);
    } catch (e) {
      console.error(e);
      return errore('Qualcosa non ha funzionato. Riprova tra poco.', 500);
    }
  }
};
