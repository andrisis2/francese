# Le sezioni fuori dal corso

Si modificano qui; poi `python3 scripts/build_dati.py` rigenera `dati.json`
(non modificarlo a mano). Ogni blocco comincia con `## `. Le coppie si scrivono
`francese = italiano`.

| File | Intestazione del blocco | Righe |
|---|---|---|
| `dialoghi.txt` | `## ☕ Titre \| Titolo \| A1` | `scena:`, `ruoli: A \| B`, `A: fr = it`, `B: fr = it`, `+ parola = traduzione`, `nota:` |
| `letture.txt` | `## 🐈 Titre \| Titolo \| A1` | frasi, `+` glossario, `? domanda {giusta \| sbagliata}` |
| `cultura.txt` | `## 🥖 Titolo` | testo in markdown, `+` parole |
| `regole.txt` | `## id \| A1 \| 15 \| Titolo` (15 = giorno del corso) | testo in markdown, poi `### drill` e almeno 6 righe `? … {giusta \| …} = traduzione // spiegazione` |
| `spiegate.txt` | `## frase = traduzione \| A1` | `pezzo :: spiegazione`, `nota:` |
| `frasario.txt` | `## 👋 Categoria` | coppie |
| `gemelle.txt` | `## regola` | coppie |
| `modi.txt` | `## Tema` | `espressione \| alla lettera \| significato \| esempio = traduzione` |
| `proverbi.txt` | (una riga) | `francese \| alla lettera \| equivalente italiano` |
| `falsi_amici.txt` | (una riga) | `francese \| significato \| sembra \| come si dice «sembra»` |

Nei file di testo una domanda si scrive come nel corso: la prima opzione è
quella giusta.
