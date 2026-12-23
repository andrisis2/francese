# Progetto Francese — istruzioni per Claude

PWA per imparare il francese (da zero al B2, per italiani). Sorella
dell'app russa (`andrisis2/russo`). **Leggi `STATO.md`** prima di lavorare.

## File
- `index.html`, `app.css`, `app.js` — l'app, senza librerie né build.
- `corso/` — sorgenti del corso: `PROGRAMMA.md` (i 365 titoli), `FORMATO.md`,
  `sNN.txt` (una settimana per file).
- `corso.json` — **generato** da `python3 scripts/build_corso.py`: non si
  modifica a mano. Si fa commit dei sorgenti e del json insieme.
- `sw.js` — service worker. Cambiando i file dell'app si alza il numero in
  `CACHE`.

## Regole
- Il dominio `andrisis2.github.io` è condiviso con le altre app: chiavi di
  `localStorage` con prefisso `francese_`, cache con prefisso `francese-`, e
  non si cancellano mai cache o chiavi di altri.
- Gli id di parole, frasi ed esercizi nascono dal testo: cambiare una frase
  ne azzera il ripasso.
- «Traduci» usa solo parole e grammatica già introdotte; il build deve finire
  con 0 avvisi (le parole le controlla lui, la grammatica va controllata a mano).
- Deploy: GitHub Pages da `main`.
