"""Toglie dai sorgenti le parole già introdotte in un giorno precedente.

Uso: python3 scripts/doppie.py          (modifica i file e dice che cosa ha tolto)
"""
import pathlib

CORSO = pathlib.Path(__file__).resolve().parent.parent / "corso"

viste = {}
for f in sorted(CORSO.glob("s*.txt")):
    righe, dentro, giorno, tolte = [], False, "", []
    for r in f.read_text(encoding="utf-8").split("\n"):
        if r.startswith("## "):
            giorno = r.split("|")[0][3:].strip()
            dentro = False
        elif r.startswith("### "):
            dentro = r == "### Parole"
        elif dentro and " = " in r:
            chiave = r.split(" = ")[0].strip().lower().replace("’", "'")
            if chiave in viste:
                tolte.append(f"{chiave} ({viste[chiave]})")
                continue
            viste[chiave] = giorno
        righe.append(r)
    if tolte:
        f.write_text("\n".join(righe), encoding="utf-8")
        print(f.name, "tolte:", ", ".join(tolte))
