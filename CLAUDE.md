# Progetto Francese — istruzioni per Claude

PWA per imparare il francese (da zero al B2, per italiani). Sorella
dell'app russa (`andrisis2/russo`), di cui ha tutte le sezioni.
**Leggi `STATO.md`** prima di lavorare.

## File
- App, senza librerie né build, caricata in quest'ordine:
  `disegni.js` (scena di Parigi, sfondo, motivi: tutto SVG originale) ·
  `giro.js` (mappa del Tour de France e cartoline delle tappe) ·
  `base.js` (memoria, voce, SRS, navigazione, icone) · `sessioni.js` (motore
  degli esercizi) · `spiega.js` · `pratica.js` · `teoria.js` · `tutor.js`
  (Chloé, Gemini con la chiave dell'utente) · `app.js` (corso, home, avvio).
  `app.css`; caratteri in `fonts/` (Inter e Playfair Display, licenza OFL).
- Gli emoji nei contenuti diventano motivi disegnati (`EMBLEMI` in `base.js`):
  un'icona nuova in `contenuti/` va aggiunta lì.
- `index.html` — **generato** da `python3 arte/pagina.py` (struttura della
  pagina e schermate d'avvio): non modificarlo a mano.
- `corso/` — sorgenti del corso: `PROGRAMMA.md` (i 365 titoli), `FORMATO.md`,
  `sNN.txt` (una settimana per file). `corso.json` è **generato** da
  `python3 scripts/build_corso.py`; `scripts/coniuga.py` coniuga da solo ogni
  parola segnata `[v]`.
- `contenuti/` — dialoghi, letture, cultura, regole, frasario… (vedi
  `contenuti/FORMATO.md`). `dati.json` è **generato** da
  `python3 scripts/build_dati.py`.
- `arte/` — copertina e ritratto di Chloé (`copertina.py`; le immagini si fanno
  con `node arte/rendi.js <font Baloo 2>`), icona dell'app (`python3
  arte/icona.py && node arte/icona.js`, che scrive in `icons/`).
- `sw.js` — service worker. Cambiando i file dell'app si alza il numero in
  `CACHE`; un file nuovo va aggiunto anche a `FILE`.

## Regole
- Il dominio `andrisis2.github.io` è condiviso con le altre app: chiavi di
  `localStorage` con prefisso `francese_`, cache con prefisso `francese-`, e
  non si cancellano mai cache o chiavi di altri.
- Gli id di parole, frasi ed esercizi nascono dal testo: cambiare una frase
  ne azzera il ripasso.
- «Traduci» usa solo parole e grammatica già introdotte; i due build devono
  finire con 0 avvisi (le parole le controlla il build, la grammatica va
  controllata a mano).
- Deploy: GitHub Pages da `main`.
