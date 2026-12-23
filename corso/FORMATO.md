# Formato dei sorgenti

Una settimana per file (`s01.txt` … `s52.txt`). Titoli dei giorni e dei moduli:
`PROGRAMMA.md`. Si costruisce con `python3 scripts/build_corso.py`.

```
# Settimana 5 | L'ora e il calendario

## Giorno 29 | Che ore sono?
obiettivo: Che cosa saprai fare.
breve: Punto chiave per il riepilogo (anche più righe).

### Lezione
Markdown: #### titoletti, **francese** (si tocca per ascoltarlo), *corsivo*,
elenchi «- », tabelle «|», riquadri «> ». «---» divide le pagine.

### Parole
la maison = la casa [f] /la mèzõ/
beau = bello [agg; femminile belle] /bo/

### Frasi
C'est ma maison. = È casa mia. // nota facoltativa

### Esercizi
? Domanda ___ {giusta | sbagliata | sbagliata} = traduzione // spiegazione
> Scrivi «gatto» → le chat / un chat = traduzione
~ Frase da ricomporre. = Traduzione.
@ Frase da ascoltare. → Domanda in italiano {giusta | sbagliata} = Traduzione.
% Frase da scrivere sotto dettatura. = Traduzione.

### Traduci
Il est ici. | Il est là. = Lui è qui. // la prima è quella mostrata

### Vivo
- Ascolto (15 min): compito concreto fuori dall'app.
```

- Il **7° giorno** ha `### Lettura | Titre | Titolo` (righe `francese = italiano`),
  `### Domande` (righe `?`), `### Traduci` e `### Vivo`. Riepilogo e test si
  generano da soli; ogni 28 giorni c'è anche il test del modulo.
- I verbi segnati `[v]` devono essere infiniti (si coniugano da soli); le
  locuzioni si segnano `[espr]`.
- Una parola si introduce **una volta sola**, con l'articolo se è un nome.
- Pronuncia «all'italiana»: `ü ö`, `ã õ ẽ` nasali, `j` di «garage», `sh`,
  `z` = s di «rosa».
- Una forma flessa irregolare che il controllo di «Traduci» non riconosce si
  aggiunge in `FLESSIONI` (`scripts/build_corso.py`).
