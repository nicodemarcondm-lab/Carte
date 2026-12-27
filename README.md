# Sito di Isabel

Sito statico, senza installazione: apri `index.html` nel browser.

- `config.js`: WhatsApp, Instagram, email, partita IVA, prezzi, orari e giorni di chiusura del calendario. È l'unico file da compilare. Qui si aggiungono anche le recensioni ricevute, una riga ciascuna.
- Prenotazioni via email: si attivano in `wrangler.jsonc` mettendo `PRENOTAZIONI_EMAIL` a `si`, dopo aver confermato su Cloudflare il dominio e l’indirizzo che le riceve. Finché è `no` il modulo passa da WhatsApp o email.
- `index.html`: i testi.
- `style.css`, `script.js`: grafica, calcolo della matrice, messaggio di prenotazione.
- `img/`: scene 3D originali, create con Blender dagli script in `scene/`. `chi-sono.webp` è la foto fornita da Isabel. Titoli e numeri delle carte nelle scene sono riscritti in italiano (`scene/carte_it.py`).
- `img/arcani/`: arcani maggiori del mazzo Rider-Waite (1909, Pamela Colman Smith), pubblico dominio. Numerati come nella matrice: 8 Giustizia, 11 Forza, 22 Matto.
- `fonts/`: Cinzel Decorative e Rosarivo, licenza OFL, ospitati qui e non caricati da Google.

## Pubblicazione su Cloudflare

Il sito è un Worker con file statici (`wrangler.jsonc`). Collegato a GitHub, si aggiorna a ogni modifica.

- `server/index.js`: recensioni automatiche. L'archivio D1 viene creato alla prima pubblicazione.
- `gestione.html`: pagina per eliminare le recensioni. Serve il segreto `PASSWORD_GESTIONE` (almeno 10 caratteri), da impostare su Cloudflare e mai nel codice.
- `privacy.html`: bozza dell'informativa.
- `.assetsignore`: file che non vanno online. `_headers`: regole di sicurezza.
- Senza archivio (per esempio su GitHub Pages) il tasto Pubblica apre WhatsApp.
- Prova in locale: `npx wrangler dev --var PASSWORD_GESTIONE:una-password-di-prova`
