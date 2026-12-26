"""Costruisce dati.json (le sezioni fuori dal corso) dai sorgenti in contenuti/.

Ogni blocco comincia con «## …». Il formato di ciascun file è spiegato in
contenuti/FORMATO.md. Esegui: python3 scripts/build_dati.py
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "contenuti"
errori = []


def blocchi(nome):
    testa, righe = None, []
    for r in (SRC / nome).read_text(encoding="utf-8").splitlines():
        if r.startswith("## "):
            if testa is not None:
                yield testa, righe
            testa, righe = r[3:].strip(), []
        elif testa is not None:
            righe.append(r.rstrip())
    if testa is not None:
        yield testa, righe


def coppia(r, dove):
    if " = " not in r:
        errori.append(f"{dove}: manca « = » in «{r}»")
        return {"fr": r, "it": ""}
    fr, it = r.split(" = ", 1)
    return {"fr": fr.strip(), "it": it.strip()}


def domanda(r, dove):
    m = re.match(r"\? (.*?)\{(.*)\}\s*(?:= (.*?))?\s*(?://\s*(.*))?$", r)
    if not m:
        errori.append(f"{dove}: domanda scritta male: {r}")
        return None
    q, opzioni, it, sp = m.groups()
    o = [x.strip() for x in opzioni.split("|")]
    if len(set(o)) != len(o) or len(o) < 2:
        errori.append(f"{dove}: opzioni ripetute o troppo poche: {r}")
    d = {"k": "s", "q": q.strip(), "o": o}
    if it:
        d["it"] = it.strip()
    if sp:
        d["sp"] = sp.strip()
    return d


def dialoghi():
    out = []
    for i, (testa, righe) in enumerate(blocchi("dialoghi.txt")):
        icona, resto = testa.split(" ", 1)
        titolo, it, livello = [x.strip() for x in resto.split("|")]
        d = {"id": f"d{i + 1}", "icona": icona, "titolo": titolo, "it": it, "livello": livello,
             "scena": "", "ruoli": {}, "battute": [], "parole": [], "nota": ""}
        for r in filter(None, righe):
            if r.startswith("scena:"):
                d["scena"] = r[6:].strip()
            elif r.startswith("ruoli:"):
                a, b = r[6:].split("|")
                d["ruoli"] = {"A": a.strip(), "B": b.strip()}
            elif r.startswith(("A: ", "B: ")):
                d["battute"].append(dict(s=r[0], **coppia(r[3:], titolo)))
            elif r.startswith("+ "):
                d["parole"].append(coppia(r[2:], titolo))
            elif r.startswith("nota:"):
                d["nota"] = r[5:].strip()
            else:
                errori.append(f"{titolo}: riga non capita: {r}")
        if len(d["battute"]) < 6 or not d["ruoli"]:
            errori.append(f"{titolo}: dialogo troppo corto o senza ruoli")
        out.append(d)
    return out


def letture():
    out = []
    for i, (testa, righe) in enumerate(blocchi("letture.txt")):
        icona, resto = testa.split(" ", 1)
        titolo, it, livello = [x.strip() for x in resto.split("|")]
        d = {"id": f"l{i + 1}", "icona": icona, "titolo": titolo, "it": it, "livello": livello,
             "frasi": [], "glossario": [], "domande": []}
        for r in filter(None, righe):
            if r.startswith("? "):
                d["domande"].append(domanda(r, titolo))
            elif r.startswith("+ "):
                d["glossario"].append(coppia(r[2:], titolo))
            else:
                d["frasi"].append(coppia(r, titolo))
        if not d["domande"]:
            errori.append(f"{titolo}: senza domande")
        out.append(d)
    return out


def pillole():
    out = []
    for testa, righe in blocchi("cultura.txt"):
        icona, titolo = testa.split(" ", 1)
        testo, parole = [], []
        for r in righe:
            if r.startswith("+ "):
                parole.append(coppia(r[2:], titolo))
            else:
                testo.append(r)
        out.append({"icona": icona, "titolo": titolo, "testo": "\n".join(testo).strip(), "parole": parole})
    return out


def tabella(nome, campi):
    out = []
    for r in (SRC / nome).read_text(encoding="utf-8").splitlines():
        if not r.strip() or r.startswith("#"):
            continue
        v = [x.strip() for x in r.split("|")]
        if len(v) != len(campi):
            errori.append(f"{nome}: campi sbagliati in «{r}»")
            continue
        out.append(dict(zip(campi, v)))
    return out


def gemelle():
    return [{"regola": t, "parole": [coppia(r, t) for r in filter(None, righe)]} for t, righe in blocchi("gemelle.txt")]


def regole():
    out = []
    for testa, righe in blocchi("regole.txt"):
        rid, livello, g, titolo = [x.strip() for x in testa.split("|")]
        testo, drill, in_drill = [], [], False
        for r in righe:
            if r == "### drill":
                in_drill = True
            elif in_drill:
                if r:
                    drill.append(domanda(r, titolo))
            else:
                testo.append(r)
        if len(drill) < 6:
            errori.append(f"{titolo}: meno di 6 esercizi")
        out.append({"id": rid, "livello": livello, "g": int(g), "titolo": titolo,
                    "testo": "\n".join(testo).strip(), "drill": drill})
    return sorted(out, key=lambda r: r["g"])


def spiegate():
    out = []
    for testa, righe in blocchi("spiegate.txt"):
        frase, livello = testa.rsplit("|", 1)
        d = dict(coppia(frase.strip(), "spiegate"), livello=livello.strip(), pezzi=[], nota="")
        for r in filter(None, righe):
            if r.startswith("nota:"):
                d["nota"] = r[5:].strip()
            elif " :: " in r:
                d["pezzi"].append(r.split(" :: ", 1))
            else:
                errori.append(f"spiegate «{d['fr']}»: riga non capita: {r}")
        out.append(d)
    return out


def frasario():
    out = []
    for testa, righe in blocchi("frasario.txt"):
        icona, titolo = testa.split(" ", 1)
        out.append({"icona": icona, "titolo": titolo, "frasi": [coppia(r, titolo) for r in filter(None, righe)]})
    return out


def modi():
    """modi di dire: «## tema», poi «fr | alla lettera | significato | esempio = traduzione»"""
    out = []
    for tema, righe in blocchi("modi.txt"):
        for r in filter(None, righe):
            v = [x.strip() for x in r.split("|")]
            if len(v) != 4:
                errori.append(f"modi «{tema}»: campi sbagliati in «{r}»")
                continue
            fr, lett, it, esempio = v
            out.append({"fr": fr, "lett": lett, "it": it, "es": coppia(esempio, fr), "tema": tema})
    if len({m["fr"] for m in out}) != len(out):
        errori.append("modi: espressioni ripetute")
    return out


def glossario():
    """forma -> italiano, per le parole che «Spiega» non ricava dal vocabolario"""
    g = {}
    for r in (SRC / "glossario.txt").read_text(encoding="utf-8").splitlines():
        if r.startswith("#") or not r.strip():
            continue
        for voce in r.split(" ; "):
            if "=" not in voce:
                errori.append(f"glossario: manca = in «{voce}»")
                continue
            forma, it = voce.split("=", 1)
            g[forma.strip().lower()] = it.strip()
    return g


def main():
    dati = {
        "dialoghi": dialoghi(), "letture": letture(), "pillole": pillole(),
        "proverbi": tabella("proverbi.txt", ["fr", "lett", "it"]),
        "falsiAmici": tabella("falsi_amici.txt", ["fr", "it", "sembra", "invece"]),
        "gemelle": gemelle(), "regole": regole(), "spiegate": spiegate(), "frasario": frasario(),
        "glossario": glossario(), "modi": modi(),
    }
    for e in errori:
        print("!", e)
    (ROOT / "dati.json").write_text(json.dumps(dati, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(" · ".join(f"{k} {len(v)}" for k, v in dati.items()))
    print(f"{len(errori)} errori")
    sys.exit(1 if errori else 0)


if __name__ == "__main__":
    main()
