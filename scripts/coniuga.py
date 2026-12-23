"""Coniugatore francese: dall'infinito a tutti i tempi usati nel corso.

    coniuga("se lever") -> {"aux": "être", "pp": "levé", "tempi": {"présent": [6 forme], …}}

Le forme composte con être portano «(e)», «(s)» per l'accordo. I verbi
impersonali (falloir, pleuvoir…) hanno solo la terza persona: le altre sono "".
`python3 scripts/coniuga.py` stampa una prova di controllo.
"""
import re

VOCALI = "aàâeéèêëiîïoôuùûœh"

# ---------- irregolari: (presente, participio, radice futuro, passato remoto) ----------
# il passato remoto è «tipo:radice»: a (-ai), i (-is), u (-us), in (-ins)
def _f(s):
    return s.split()

IRREGOLARI = {
    "être": (_f("suis es est sommes êtes sont"), "été", "ser", "u:f"),
    "avoir": (_f("ai as a avons avez ont"), "eu", "aur", "u:e"),
    "aller": (_f("vais vas va allons allez vont"), "allé", "ir", "a:all"),
    "faire": (_f("fais fais fait faisons faites font"), "fait", "fer", "i:f"),
    "dire": (_f("dis dis dit disons dites disent"), "dit", "dir", "i:d"),
    "lire": (_f("lis lis lit lisons lisez lisent"), "lu", "lir", "u:l"),
    "rire": (_f("ris ris rit rions riez rient"), "ri", "rir", "i:r"),
    "boire": (_f("bois bois boit buvons buvez boivent"), "bu", "boir", "u:b"),
    "croire": (_f("crois crois croit croyons croyez croient"), "cru", "croir", "u:cr"),
    "voir": (_f("vois vois voit voyons voyez voient"), "vu", "verr", "i:v"),
    "devoir": (_f("dois dois doit devons devez doivent"), "dû", "devr", "u:d"),
    "pouvoir": (_f("peux peux peut pouvons pouvez peuvent"), "pu", "pourr", "u:p"),
    "vouloir": (_f("veux veux veut voulons voulez veulent"), "voulu", "voudr", "u:voul"),
    "savoir": (_f("sais sais sait savons savez savent"), "su", "saur", "u:s"),
    "valoir": (_f("vaux vaux vaut valons valez valent"), "valu", "vaudr", "u:val"),
    "mourir": (_f("meurs meurs meurt mourons mourez meurent"), "mort", "mourr", "u:mour"),
    "courir": (_f("cours cours court courons courez courent"), "couru", "courr", "u:cour"),
    "vivre": (_f("vis vis vit vivons vivez vivent"), "vécu", "vivr", "u:véc"),
    "suivre": (_f("suis suis suit suivons suivez suivent"), "suivi", "suivr", "i:suiv"),
    "naître": (_f("nais nais naît naissons naissez naissent"), "né", "naîtr", "i:naqu"),
    "plaire": (_f("plais plais plaît plaisons plaisez plaisent"), "plu", "plair", "u:pl"),
    "taire": (_f("tais tais tait taisons taisez taisent"), "tu", "tair", "u:t"),
    "rompre": (_f("romps romps rompt rompons rompez rompent"), "rompu", "rompr", "i:romp"),
    "vaincre": (_f("vaincs vaincs vainc vainquons vainquez vainquent"), "vaincu", "vaincr", "i:vainqu"),
    "asseoir": (_f("assieds assieds assied asseyons asseyez asseyent"), "assis", "assiér", "i:ass"),
    "résoudre": (_f("résous résous résout résolvons résolvez résolvent"), "résolu", "résoudr", "u:résol"),
    "conclure": (_f("conclus conclus conclut concluons concluez concluent"), "conclu", "conclur", "u:concl"),
    "suffire": (_f("suffis suffis suffit suffisons suffisez suffisent"), "suffi", "suffir", "i:suff"),
    "fuir": (_f("fuis fuis fuit fuyons fuyez fuient"), "fui", "fuir", "i:fu"),
}

# famiglie: desinenza dell'infinito -> modello, con il pezzo da sostituire
FAMIGLIE = [
    # (verbi, suffisso, presente, participio, futuro, remoto)
    (("venir", "devenir", "revenir", "prévenir", "parvenir", "intervenir", "convenir", "survenir", "provenir", "se souvenir", "souvenir"),
     "venir", "viens viens vient venons venez viennent", "venu", "viendr", "in:v"),
    (("tenir", "obtenir", "soutenir", "maintenir", "retenir", "appartenir", "contenir", "entretenir", "détenir", "abstenir"),
     "tenir", "tiens tiens tient tenons tenez tiennent", "tenu", "tiendr", "in:t"),
    (("prendre", "apprendre", "comprendre", "reprendre", "surprendre", "entreprendre", "méprendre"),
     "prendre", "prends prends prend prenons prenez prennent", "pris", "prendr", "i:pr"),
    (("mettre", "permettre", "promettre", "admettre", "remettre", "soumettre", "transmettre", "commettre", "compromettre"),
     "mettre", "mets mets met mettons mettez mettent", "mis", "mettr", "i:m"),
    (("écrire", "décrire", "inscrire", "prescrire", "souscrire", "transcrire"),
     "crire", "cris cris crit crivons crivez crivent", "crit", "crir", "i:criv"),
    (("battre", "combattre", "débattre", "abattre", "rabattre"),
     "battre", "bats bats bat battons battez battent", "battu", "battr", "i:batt"),
    (("connaître", "reconnaître", "paraître", "apparaître", "disparaître", "comparaître"),
     "aître", "ais ais aît aissons aissez aissent", "u", "aîtr", "u:"),
    (("recevoir", "apercevoir", "décevoir", "concevoir", "percevoir"),
     "cevoir", "çois çois çoit cevons cevez çoivent", "çu", "cevr", "u:ç"),
    (("partir", "repartir"), "tir", "s s t tons tez tent", "ti", "tir", "i:t"),
    (("sortir", "mentir", "sentir", "ressentir", "consentir", "ressortir"), "tir", "s s t tons tez tent", "ti", "tir", "i:t"),
    (("dormir", "endormir", "rendormir"), "mir", "s s t mons mez ment", "mi", "mir", "i:m"),
    (("servir", "desservir"), "vir", "s s t vons vez vent", "vi", "vir", "i:v"),
    (("ouvrir", "rouvrir", "couvrir", "découvrir", "recouvrir"), "vrir", "vre vres vre vrons vrez vrent", "vert", "vrir", "i:vr"),
    (("offrir", "souffrir"), "frir", "fre fres fre frons frez frent", "fert", "frir", "i:fr"),
    (("cueillir", "accueillir", "recueillir"), "llir", "lle lles lle llons llez llent", "lli", "ller", "i:ll"),
    (("acquérir", "conquérir", "requérir"), "quérir", "quiers quiers quiert quérons quérez quièrent", "quis", "querr", "i:qu"),
]
# -uire e -indre: tutta la famiglia per desinenza
PER_DESINENZA = [
    ("uire", "uis uis uit uisons uisez uisent", "uit", "uir", "i:uis"),
    ("aindre", "ains ains aint aignons aignez aignent", "aint", "aindr", "i:aign"),
    ("eindre", "eins eins eint eignons eignez eignent", "eint", "eindr", "i:eign"),
    ("oindre", "oins oins oint oignons oignez oignent", "oint", "oindr", "i:oign"),
]
COMPOSTI = {"refaire": "faire", "satisfaire": "faire", "défaire": "faire", "relire": "lire", "élire": "lire",
            "sourire": "rire", "revoir": "voir", "entrevoir": "voir", "parcourir": "courir", "accourir": "courir",
            "survivre": "vivre", "poursuivre": "suivre", "déplaire": "plaire", "interrompre": "rompre",
            "corrompre": "rompre", "convaincre": "vaincre", "exclure": "conclure", "inclure": "conclure",
            "redire": "dire", "enfuir": "fuir"}
CON_VOUS_SEZ = ("interdire", "contredire", "prédire", "médire")

CON_ETRE = {"aller", "venir", "arriver", "partir", "entrer", "sortir", "monter", "descendre", "naître", "mourir",
            "rester", "tomber", "retourner", "devenir", "revenir", "rentrer", "repartir", "parvenir", "intervenir",
            "survenir", "décéder"}
IMPERSONALI = {
    "falloir": {"présent": "faut", "passé composé": "a fallu", "imparfait": "fallait", "futur": "faudra",
                "conditionnel": "faudrait", "subjonctif": "faille", "plus-que-parfait": "avait fallu", "passé simple": "fallut"},
    "pleuvoir": {"présent": "pleut", "passé composé": "a plu", "imparfait": "pleuvait", "futur": "pleuvra",
                 "conditionnel": "pleuvrait", "subjonctif": "pleuve", "plus-que-parfait": "avait plu", "passé simple": "plut"},
    "neiger": {"présent": "neige", "passé composé": "a neigé", "imparfait": "neigeait", "futur": "neigera",
               "conditionnel": "neigerait", "subjonctif": "neige", "plus-que-parfait": "avait neigé", "passé simple": "neigea"},
}

ENDINGS_IMP = ["ais", "ais", "ait", "ions", "iez", "aient"]
ENDINGS_FUT = ["ai", "as", "a", "ons", "ez", "ont"]
REMOTO = {"a": ["ai", "as", "a", "âmes", "âtes", "èrent"], "i": ["is", "is", "it", "îmes", "îtes", "irent"],
          "u": ["us", "us", "ut", "ûmes", "ûtes", "urent"], "in": ["ins", "ins", "int", "înmes", "întes", "inrent"]}


def _morbido(radice, desinenza):
    """commencer → nous commençons; manger → je mangeais"""
    if desinenza and desinenza[0] in "aâo":
        if radice.endswith("c"):
            return radice[:-1] + "ç" + desinenza
        if radice.endswith("g"):
            return radice + "e" + desinenza
    return radice + desinenza


def _radice_muta(inf):
    """radice davanti a una e muta: acheter → achèt, appeler → appell, préférer → préfèr"""
    r = inf[:-2]
    if inf.endswith(("appeler", "jeter", "épeler", "renouveler", "projeter", "rejeter")):
        return r + r[-1]
    if re.search(r"e([bcdfgmnprstv]|[tp]r)er$", inf) and not inf.endswith(("cter", "rrer", "ller", "sser", "tter")):
        return re.sub(r"e([bcdfgmnprstv]|[tp]r)$", r"è\1", r)
    if re.search(r"é([bcdfgjlmnprstv]|gl|gr|br|cr|vr|tr)er$", inf):
        return re.sub(r"é([bcdfgjlmnprstv]|gl|gr|br|cr|vr|tr)$", r"è\1", r)
    if inf.endswith("yer"):
        return r[:-1] + "i"
    return r


def _regolare(inf):
    """(presente, participio, radice futuro, remoto, modo) dei verbi regolari"""
    if inf.endswith("er"):
        r, m = inf[:-2], _radice_muta(inf)
        pres = [m + "e", m + "es", m + "e", _morbido(r, "ons"), r + "ez", m + "ent"]
        if re.search(r"é[^aeiou]{1,2}er$", inf):      # préférer: futuro con é
            fut = inf
        elif inf in ("envoyer", "renvoyer"):
            fut = inf[:-5] + "verr"
        else:
            fut = m + "er"
        return pres, r + "é", fut, "a:" + r
    if inf.endswith("ir"):
        r = inf[:-2]
        pres = [r + "is", r + "is", r + "it", r + "issons", r + "issez", r + "issent"]
        return pres, r + "i", inf, "i:" + r
    if inf.endswith("re"):
        r = inf[:-2]
        terza = r if r.endswith("d") else r + "t"
        pres = [r + "s", r + "s", terza, r + "ons", r + "ez", r + "ent"]
        return pres, r + "u", inf[:-1], "i:" + r
    raise ValueError("verbo non riconosciuto: " + inf)


def _base(inf):
    if inf in IRREGOLARI:
        return IRREGOLARI[inf]
    if inf in COMPOSTI:
        modello = COMPOSTI[inf]
        pref = inf[: -len(modello)] if inf.endswith(modello) else None
        if inf == "élire":
            pref = "é"
        if inf == "convaincre":
            pref = "con"
        if inf in ("exclure", "inclure"):
            pres, pp, fut, ps = IRREGOLARI["conclure"]
            via = lambda s: inf[:-5] + s[len("concl") - 3:] if False else s.replace("concl", inf[:-3])
            return [via(x) for x in pres], via(pp) + ("s" if inf == "inclure" else ""), via(fut), ps.replace("concl", inf[:-3])
        if pref is not None:
            pres, pp, fut, ps = IRREGOLARI[modello]
            tipo, rad = ps.split(":")
            return [pref + x for x in pres], pref + pp, pref + fut, f"{tipo}:{pref}{rad}"
    for verbi, suff, pres, pp, fut, ps in FAMIGLIE:
        if inf in verbi:
            pref = inf[: -len(suff)]
            tipo, rad = ps.split(":")
            if inf in ("sortir", "mentir", "sentir", "partir", "repartir", "ressentir", "consentir", "ressortir"):
                pref = inf[:-3]
            return ([pref + x for x in pres.split()], pref + pp, pref + fut, f"{tipo}:{pref}{rad}")
    if inf in CON_VOUS_SEZ:
        pref = inf[:-4]
        pres = [pref + x for x in "dis dis dit disons disez disent".split()]
        return pres, pref + "dit", pref + "dir", f"i:{pref}d"
    for suff, pres, pp, fut, ps in PER_DESINENZA:
        if inf.endswith(suff):
            pref = inf[: -len(suff)]
            tipo, rad = ps.split(":")
            return ([pref + x for x in pres.split()], pref + pp, pref + fut, f"{tipo}:{pref}{rad}")
    return _regolare(inf)


def _semplici(inf):
    pres, pp, fut, ps = _base(inf)
    rad_imp = "ét" if inf == "être" else inf[:-2] if inf.endswith(("cer", "ger")) else pres[3][:-3]
    imp = [_morbido(rad_imp, d) if inf.endswith("er") else rad_imp + d for d in ENDINGS_IMP]
    futuro = [fut + d for d in ENDINGS_FUT]
    cond = [fut + d for d in ENDINGS_IMP]
    # congiuntivo: dalla radice di «ils» e dalle forme dell'imperfetto
    speciali = {
        "être": "sois sois soit soyons soyez soient", "avoir": "aie aies ait ayons ayez aient",
        "aller": "aille ailles aille allions alliez aillent", "faire": "fasse fasses fasse fassions fassiez fassent",
        "pouvoir": "puisse puisses puisse puissions puissiez puissent",
        "savoir": "sache saches sache sachions sachiez sachent",
        "vouloir": "veuille veuilles veuille voulions vouliez veuillent",
        "valoir": "vaille vailles vaille valions valiez vaillent",
    }
    speciale = speciali.get(COMPOSTI.get(inf, inf))
    if speciale:
        pref = inf[: -len(COMPOSTI[inf])] if inf in COMPOSTI else ""
        sub = [pref + x for x in speciale.split()]
    else:
        r = pres[5][:-3]
        sub = [r + "e", r + "es", r + "e", imp[3], imp[4], r + "ent"]
    tipo, rad = ps.split(":")
    if tipo == "a":
        remoto = [_morbido(rad, d) for d in REMOTO["a"]]
    else:
        remoto = [rad + d for d in REMOTO[tipo]]
    return pres, pp, imp, futuro, cond, sub, remoto


def _elidi(pron, forma):
    if pron in ("me", "te", "se") and forma and forma[0].lower() in VOCALI:
        return pron[0] + "'" + forma
    return pron + " " + forma


RIFLESSIVI = ["me", "te", "se", "nous", "vous", "se"]


def _accordo(pp, i):
    """participio con être: allé(e), allé(e)s"""
    base = pp + "(e)"
    if i == 3 or i == 5:
        return base if pp.endswith("s") else base + "s"
    if i == 4:
        return base + ("" if pp.endswith("s") else "(s)")
    return base


def coniuga(verbo):
    v = verbo.strip().lower().replace("’", "'")
    riflessivo = v.startswith(("se ", "s'"))
    inf = v[3:] if v.startswith("se ") else v[2:] if v.startswith("s'") else v
    ne_ = ""
    if inf == "en aller":
        ne_, inf = "en ", "aller"
    if inf in IMPERSONALI:
        tempi = {t: ["", "", f, "", "", ""] for t, f in IMPERSONALI[inf].items()}
        pp = IMPERSONALI[inf]["passé composé"].split()[-1]
        return {"aux": "avoir", "pp": pp, "tempi": tempi}
    pres, pp, imp, fut, cond, sub, remoto = _semplici(inf)
    aux = "être" if riflessivo or inf in CON_ETRE else "avoir"
    a_pres = IRREGOLARI[aux][0]
    a_imp = _semplici(aux)[2]

    def rifl(forme):
        if not riflessivo:
            return forme
        return [_elidi(RIFLESSIVI[i], ne_ + f) if not ne_ else RIFLESSIVI[i][0] + ("'en " if i in (0, 1, 2, 5) else "") + f
                if i in (0, 1, 2, 5) else f"{RIFLESSIVI[i]} {ne_}{f}" for i, f in enumerate(forme)]

    def composto(ausiliare):
        out = []
        for i, a in enumerate(ausiliare):
            p = _accordo(pp, i) if aux == "être" else pp
            out.append(f"{a} {p}")
        return rifl(out)

    tempi = {
        "présent": rifl(pres),
        "passé composé": composto(a_pres),
        "imparfait": rifl(imp),
        "futur": rifl(fut),
        "conditionnel": rifl(cond),
        "subjonctif": rifl(sub),
        "plus-que-parfait": composto(a_imp),
        "passé simple": rifl(remoto),
    }
    # imperativo: tu, nous, vous
    tu = pres[1]
    if tu.endswith("es") or inf == "aller":
        tu = tu[:-1]
    speciale = {"être": ["sois", "soyons", "soyez"], "avoir": ["aie", "ayons", "ayez"],
                "savoir": ["sache", "sachons", "sachez"], "vouloir": ["veuille", "veuillons", "veuillez"]}.get(inf)
    imper = speciale or [tu, pres[3], pres[4]]
    if riflessivo:
        imper = [f"{imper[0]}-toi", f"{imper[1]}-nous", f"{imper[2]}-vous"]
    if inf not in ("pouvoir", "devoir"):
        tempi["impératif"] = ["", imper[0], "", imper[1], imper[2], ""]
    gerundio = {"être": "étant", "avoir": "ayant", "savoir": "sachant"}.get(inf) or (_semplici(inf)[0][3][:-3] + "ant")
    return {"aux": aux, "pp": pp, "ger": gerundio, "tempi": tempi}


if __name__ == "__main__":
    prove = ["être", "avoir", "aller", "parler", "manger", "commencer", "acheter", "appeler", "préférer", "payer",
             "finir", "vendre", "prendre", "venir", "partir", "ouvrir", "faire", "dire", "pouvoir", "vouloir",
             "devoir", "savoir", "voir", "boire", "connaître", "mettre", "écrire", "conduire", "craindre",
             "se lever", "s'appeler", "s'en aller", "falloir", "exclure", "s'asseoir", "envoyer", "vivre"]
    for v in prove:
        t = coniuga(v)["tempi"]
        print(v, "|", ", ".join(t["présent"]), "|", t["passé composé"][0] or t["passé composé"][2], "|",
              t["imparfait"][3] or t["imparfait"][2], "|", t["futur"][0] or t["futur"][2], "|",
              t["subjonctif"][0] or t["subjonctif"][2])
