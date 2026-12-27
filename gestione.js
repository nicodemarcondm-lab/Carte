{
const $ = id => document.getElementById(id);
const el = (tag, testo, cls) => Object.assign(document.createElement(tag), { textContent: testo || '', className: cls || '' });
let password = '';
const chiedi = async (method, q = '') => {
  const r = await fetch('api/gestione' + q, { method, headers: { Authorization: 'Bearer ' + encodeURIComponent(password) } });
  const d = await r.json().catch(() => ({ errore: 'Servizio non disponibile.' }));
  if (!r.ok) throw new Error(d.errore); return d;
};
const conta = () => { const n = $('elenco').children.length; $('stato').textContent = n ? (n === 1 ? '1 recensione online.' : n + ' recensioni online.') : 'Nessuna recensione.'; };
$('entra').addEventListener('submit', async e => {
  e.preventDefault(); password = $('password').value; $('stato').textContent = 'Un momento…';
  try {
    const lista = await chiedi('GET'); $('entra').hidden = true; $('password').value = '';
    lista.forEach(r => {
      const li = el('li'), b = el('button', 'Elimina', 'btn'); let sicura = false; b.type = 'button';
      b.addEventListener('click', async () => {
        if (!sicura) { sicura = true; b.textContent = 'Tocca ancora per eliminare'; setTimeout(() => { sicura = false; b.textContent = 'Elimina'; }, 4000); return; }
        b.disabled = true;
        try { await chiedi('DELETE', '?id=' + r.id); li.remove(); conta(); } catch (x) { $('stato').textContent = x.message; b.disabled = false; }
      });
      li.append(el('p', r.voto + ' stelle su 5, ' + r.data.split('-').reverse().join('/')), el('blockquote', r.testo), el('p', r.nome + ', ' + r.lettura, 'firma'), b);
      $('elenco').append(li);
    });
    conta();
  } catch (x) { $('stato').textContent = x.message; }
});
}
