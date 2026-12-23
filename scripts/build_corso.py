#!/usr/bin/env python3
"""Costruisce corso.json dai sorgenti in corso/ (formato: corso/FORMATO.md).

    python3 scripts/build_corso.py

Stampa gli avvisi (parole doppie, frasi da tradurre con parole non ancora
introdotte, sezioni mancanti…) e termina con errore se un sorgente non si legge.
"""
import hashlib
import json
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from coniuga import coniuga  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
CORSO = ROOT / "corso"

avvisi = []
def avviso(msg):
    avvisi.append(msg)

def errore(msg):
    sys.exit("ERRORE: " + msg)

def hid(pref, testo):
    return pref + hashlib.sha1(testo.strip().lower().encode()).hexdigest()[:10]

# ---------- programma: moduli e titoli dei 365 giorni ----------
def leggi_programma():
    moduli, titoli, modulo_di, settimane = [], {}, {}, {}
    sett = 0
    for r in (CORSO / "PROGRAMMA.md").read_text(encoding="utf-8").splitlines():
        m = re.match(r"## Modulo (\d+) · (.+?) \| (.+?) \| (\w\d)\s*$", r)
        if m:
            moduli.append({"n": int(m[1]), "titolo": m[2], "it": m[3], "livello": m[4]})
            continue
        m = re.match(r"### Settimana (\d+) \| (.+)", r)
        if m:
            sett = int(m[1])
            settimane[sett] = m[2].strip()
            continue
        m = re.match(r"(\d+)\. (.+)", r)
        if m:
            g = int(m[1])
            titoli[g] = m[2].strip()
            modulo_di[g] = min(13, (g - 1) // 28 + 1)
    if sorted(titoli) != list(range(1, 366)):
        errore("PROGRAMMA.md deve avere i giorni da 1 a 365")
    return moduli, settimane, titoli, modulo_di

def tipo_di(g):
    if g == 365:
        return "esame"
    if g % 28 == 0:
        return "test"
    if g % 7 == 0:
        return "ripasso"
    return "lezione"

# ---------- righe ----------
def coppia(riga, dove):
    """«francese = italiano // nota» -> (fr, it, nota)"""
    nota = ""
    if " // " in riga:
        riga, nota = riga.split(" // ", 1)
    if " = " not in riga:
        errore(f"{dove}: manca « = » in «{riga}»")
    fr, it = riga.split(" = ", 1)
    return fr.strip(), it.strip(), nota.strip()

def parola(riga, dove):
    pron = ""
    m = re.search(r"\s/([^/]*)/\s*$", riga)
    if m:
        pron, riga = m[1].strip(), riga[: m.start()]
    tipo, nota = "", ""
    m = re.search(r"\s\[([^\]]*)\]\s*$", riga)
    if m:
        pezzi = m[1].split(";", 1)
        tipo, nota = pezzi[0].strip(), (pezzi[1].strip() if len(pezzi) > 1 else "")
        riga = riga[: m.start()]
    fr, it, _ = coppia(riga, dove)
    d = {"id": hid("c", fr), "fr": fr, "it": it, "t": tipo}
    if pron:
        d["pr"] = pron
    if nota:
        d["nota"] = nota
    return d

def opzioni(testo, dove):
    m = re.search(r"\{([^}]*)\}", testo)
    if not m:
        errore(f"{dove}: mancano le opzioni tra graffe")
    ops = [o.strip() for o in m[1].split("|")]
    if len(ops) < 2:
        errore(f"{dove}: servono almeno due opzioni")
    if len(set(ops)) != len(ops):
        avviso(f"{dove}: opzioni ripetute {ops}")
    return testo[: m.start()].strip(), ops, testo[m.end() :].strip()

def coda(resto):
    """« = traduzione // spiegazione» dopo le opzioni"""
    tr, sp = "", ""
    if " // " in " " + resto:
        resto, sp = (" " + resto).split(" // ", 1)
        resto = resto.strip()
    if resto.startswith("="):
        tr = resto[1:].strip()
    return tr, sp.strip()

def esercizio(riga, dove):
    segno, testo = riga[0], riga[1:].strip()
    if segno == "?":
        q, ops, resto = opzioni(testo, dove)
        tr, sp = coda(resto)
        d = {"k": "s", "q": q, "o": ops}
    elif segno == ">":
        sp = ""
        if " // " in testo:
            testo, sp = testo.split(" // ", 1)
        if " → " not in testo:
            errore(f"{dove}: manca « → »")
        q, ris = testo.split(" → ", 1)
        tr = ""
        if " = " in ris:
            ris, tr = ris.split(" = ", 1)
        d = {"k": "w", "q": q.strip(), "a": [a.strip() for a in ris.split(" / ")]}
    elif segno in "~%":
        fr, tr, sp = coppia(testo, dove)
        d = {"k": "c" if segno == "~" else "d", "fr": fr}
    elif segno == "@":
        if " → " not in testo:
            errore(f"{dove}: manca « → »")
        fr, resto = testo.split(" → ", 1)
        q, ops, resto = opzioni(resto, dove)
        tr, sp = coda(resto)
        d = {"k": "a", "fr": fr.strip(), "q": q, "o": ops}
    else:
        errore(f"{dove}: esercizio sconosciuto «{riga}»")
    if tr:
        d["it"] = tr
    if sp:
        d["sp"] = sp
    d["id"] = hid("ce", riga)
    return d

# ---------- settimane ----------
def leggi_settimana(percorso):
    giorni, g, sez = {}, None, None
    for n, riga in enumerate(percorso.read_text(encoding="utf-8").splitlines(), 1):
        dove = f"{percorso.name}:{n}"
        m = re.match(r"## Giorno (\d+) \| (.+)", riga)
        if m:
            g = {"g": int(m[1]), "titolo": m[2].strip(), "obiettivo": "", "breve": [],
                 "lezione": [], "parole": [], "frasi": [], "esercizi": [],
                 "traduci": [], "vivo": [], "domande": [], "lettura": None}
            giorni[g["g"]] = g
            sez = None
            continue
        if riga.startswith("### "):
            parti = [p.strip() for p in riga[4:].split("|")]
            sez = parti[0]
            if sez == "Lettura":
                g["lettura"] = {"fr": parti[1], "it": parti[2], "righe": []}
            continue
        if g is None or (sez != "Lezione" and not riga.strip()):
            continue
        if sez is None:
            if riga.startswith("obiettivo:"):
                g["obiettivo"] = riga[10:].strip()
            elif riga.startswith("breve:"):
                g["breve"].append(riga[6:].strip())
            else:
                errore(f"{dove}: riga inattesa «{riga}»")
        elif sez == "Lezione":
            g["lezione"].append(riga)
        elif sez == "Parole":
            g["parole"].append(parola(riga, dove))
        elif sez == "Frasi":
            fr, it, nota = coppia(riga, dove)
            d = {"id": hid("cf", fr), "fr": fr, "it": it}
            if nota:
                d["nota"] = nota
            g["frasi"].append(d)
        elif sez == "Esercizi":
            g["esercizi"].append(esercizio(riga, dove))
        elif sez == "Traduci":
            fr, it, nota = coppia(riga, dove)
            alt = [a.strip() for a in fr.split(" | ")]
            d = {"id": hid("ct", alt[0]), "fr": alt[0], "it": it}
            if alt[1:]:
                d["alt"] = alt[1:]
            if nota:
                d["nota"] = nota
            g["traduci"].append(d)
        elif sez == "Vivo":
            g["vivo"].append(riga.lstrip("- ").strip())
        elif sez == "Lettura":
            fr, it, _ = coppia(riga, dove)
            g["lettura"]["righe"].append({"fr": fr, "it": it})
        elif sez == "Domande":
            g["domande"].append(esercizio(riga, dove))
        else:
            errore(f"{dove}: sezione sconosciuta «{sez}»")
    for g in giorni.values():
        g["lezione"] = "\n".join(g["lezione"]).strip()
    return giorni

# ---------- controllo delle parole in «Traduci tu» ----------
# forme flesse che le regole (+e, +s, +x) non ricavano
FLESSIONI = {"belle": "beau", "belles": "beau", "bel": "beau", "bonne": "bon", "bonnes": "bon",
             "longue": "long", "longues": "long", "blanche": "blanc", "blanches": "blanc",
             "vieille": "vieux", "vieil": "vieux", "gentille": "gentil", "gentilles": "gentil",
             "nouvelle": "nouveau", "nouvel": "nouveau", "nouveaux": "nouveau",
             "heureuse": "heureux", "italienne": "italien", "italiennes": "italien",
             "étrangères": "étranger", "étrangère": "étranger", "vendeuse": "vendeur",
             "animaux": "animal", "journaux": "journal", "chevaux": "cheval", "yeux": "œil",
             "ma": "mon", "mes": "mon", "ta": "ton", "tes": "ton", "sa": "son", "ses": "son",
             "une": "un", "la": "le", "quelle": "quel", "répétez": "répéter",
             "excusez": "excusez", "aux": "au", "du": "de", "des": "des"}
ELISIONI = {"l", "d", "j", "m", "t", "s", "c", "n", "qu"}
NOMI_OK = {"marc", "julie", "paul", "marie", "luca", "marco", "anna", "léa", "hugo", "sophie",
           "claire", "louis", "filou", "rome", "milan", "paris", "lyon", "nantes", "naples",
           "turin", "bologne", "genève", "bruxelles", "nice", "loire", "bretagne", "provence", "colmar",
           "alsace", "anvers", "québec", "québécois", "montréal", "sénégal", "louvre", "seine", "eiffel",
           "jura", "canada", "erasmus", "camille", "portugal"}

def gettoni(testo):
    testo = testo.lower().replace("’", "'")
    return [t for t in re.findall(r"[a-zàâäçéèêëîïôöùûüœæ]+(?:-[a-zàâäçéèêëîïôöùûüœæ]+)*", testo)]

# femminili e plurali regolari: desinenza flessa -> desinenza della voce
REGOLE = [("euse", "eur"), ("euse", "eux"), ("ive", "if"), ("ère", "er"), ("enne", "en"), ("elle", "el"),
          ("onne", "on"), ("che", "c"), ("aux", "al"), ("eaux", "eau"), ("rice", "eur"), ("ette", "et"),
          ("lle", "l"), ("sse", "s"), ("gue", "g"), ("ète", "et")]

def conosciuta(tok, noti):
    if tok in ELISIONI or tok in NOMI_OK or tok in noti:
        return True
    if FLESSIONI.get(tok) in noti:
        return True
    prove = [tok] + ([tok[:-1]] if tok.endswith(("s", "x")) else [])
    for t in prove:
        if t in noti or FLESSIONI.get(t) in noti:
            return True
        if t.endswith("e") and t[:-1] in noti:
            return True
        for fine, base in REGOLE:
            if t.endswith(fine) and t[: -len(fine)] + base in noti:
                return True
    if "-" in tok:                      # inversione: avez-vous, est-ce, lève-toi
        return all(conosciuta(p, noti) for p in tok.split("-") if p != "t")
    return False

VERBO = re.compile(r"^(se |s'|s’)?(en )?[a-zàâçéèêëîïôûü]+(er|ir|re|ïr)$")

def main():
    moduli, settimane, titoli, modulo_di = leggi_programma()
    scritti = {}
    for f in sorted(CORSO.glob("s*.txt")):
        for n, g in leggi_settimana(f).items():
            if n in scritti:
                errore(f"giorno {n} scritto due volte")
            scritti[n] = g

    viste, ids, noti, giorni, verbi = {}, {}, set(), [], []
    for n in range(1, 366):
        s = (n - 1) // 7 + 1
        base = {"g": n, "s": s, "m": modulo_di[n], "tipo": tipo_di(n), "titolo": titoli[n]}
        g = scritti.get(n)
        if not g:
            giorni.append(base)
            continue
        if base["tipo"] == "lezione":
            for k in ("lezione", "parole", "frasi", "esercizi", "traduci", "vivo"):
                if not g[k]:
                    avviso(f"giorno {n}: manca la sezione {k}")
        elif base["tipo"] in ("ripasso", "test") and not g["lettura"]:
            avviso(f"giorno {n}: manca la lettura")
        for w in g["parole"]:
            k = w["fr"].lower()
            if k in viste:
                avviso(f"giorno {n}: «{w['fr']}» già introdotta il giorno {viste[k]}")
            viste[k] = n
            noti.update(gettoni(w["fr"]))
            noti.update(gettoni(w.get("nota", "")))
            if w["t"].split()[0:1] == ["v"]:
                if not VERBO.match(w["fr"]):
                    avviso(f"giorno {n}: «{w['fr']}» è segnata [v] ma non è un infinito")
                    continue
                c = coniuga(w["fr"])
                verbi.append({"inf": w["fr"], "it": w["it"], "g": n, "aux": c["aux"], "tempi": c["tempi"]})
                for forme in c["tempi"].values():
                    for f in forme:
                        noti.update(gettoni(f.replace("(e)", "").replace("(s)", "")))
                        if "(e)" in f:
                            noti.update(gettoni(c["pp"] + "e " + c["pp"] + "s " + c["pp"] + "es"))
                noti.update(gettoni(c["pp"] + " " + c.get("ger", "")))
        for x in g["parole"] + g["frasi"] + g["traduci"] + g["esercizi"] + g["domande"]:
            if x["id"] in ids:
                avviso(f"giorno {n}: elemento ripetuto (già al giorno {ids[x['id']]}): {x.get('fr') or x.get('q')}")
            ids[x["id"]] = n
        frasi = {f["fr"].lower() for f in g["frasi"]}
        for t in g["traduci"]:
            if t["fr"].lower() in frasi:
                avviso(f"giorno {n}: frase da tradurre uguale a una frase del giorno: {t['fr']}")
            ignote = [x for x in gettoni(t["fr"]) if not conosciuta(x, noti)]
            if ignote:
                avviso(f"giorno {n}: Traduci usa parole non introdotte {ignote}: {t['fr']}")
        d = dict(base, pronto=True)
        d["titolo"] = g["titolo"]
        for k in ("obiettivo", "breve", "lezione", "parole", "frasi", "esercizi",
                  "traduci", "vivo", "domande", "lettura"):
            if g[k]:
                d[k] = g[k]
        giorni.append(d)

    for m in moduli:
        m["settimane"] = [{"s": s, "titolo": settimane[s]} for s in range((m["n"] - 1) * 4 + 1, m["n"] * 4 + 1)]
    out = {"moduli": moduli, "giorni": giorni, "verbi": verbi}
    corpo = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
    out = {"versione": hashlib.sha1(corpo.encode()).hexdigest()[:8], **out}
    (ROOT / "corso.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    pronti = [g for g in giorni if g.get("pronto")]
    conta = lambda k: sum(len(g.get(k, [])) for g in pronti)
    print(f"giorni scritti {len(pronti)}/365 · parole {conta('parole')} · frasi {conta('frasi')} · "
          f"esercizi {conta('esercizi')} · da tradurre {conta('traduci')} · verbi {len(verbi)}")
    for a in avvisi:
        print(" ! " + a)
    print(f"{len(avvisi)} avvisi")

if __name__ == "__main__":
    main()
