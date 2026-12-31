#!/usr/bin/env python3
"""L'icona dell'app: la Torre Eiffel illuminata al tramonto sulla Senna (disegno originale).
Gemella di quella dell'app d'inglese (il Big Ben sul Tamigi).
Uso: python3 arte/icona.py && node arte/icona.js  -> arte/icona.svg e le PNG in icons/"""
import random, pathlib

random.seed(7)
QUI = pathlib.Path(__file__).parent
S = []
a = S.append

NOTTE, ORO, LUCE, BRUNO = '#24204c', '#ffd45c', '#ffe58a', '#7a4128'

def rett(x, y, w, h, fill, extra=''):
    a(f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" fill="{fill}" {extra}/>')

def poli(punti, fill, extra=''):
    a(f'<path d="M{"L".join(f"{x:.1f} {y:.1f}" for x, y in punti)}Z" fill="{fill}" {extra}/>')

a('<defs>'
  '<linearGradient id="cielo" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="512"><stop offset="0" stop-color="#141c4f"/><stop offset=".38" stop-color="#4a3577"/>'
  '<stop offset=".62" stop-color="#c4527a"/><stop offset=".8" stop-color="#f7885a"/><stop offset="1" stop-color="#ffd27d"/></linearGradient>'
  '<radialGradient id="alone"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset=".45" stop-color="#ffc56b" stop-opacity=".5"/><stop offset="1" stop-color="#ff9a5a" stop-opacity="0"/></radialGradient>'
  '<linearGradient id="ferro" gradientUnits="userSpaceOnUse" x1="0" y1="80" x2="0" y2="440"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#ffd27a"/><stop offset="1" stop-color="#e59a45"/></linearGradient>'
  '<linearGradient id="ombra" gradientUnits="userSpaceOnUse" x1="0" y1="80" x2="0" y2="440"><stop offset="0" stop-color="#d99a50"/><stop offset="1" stop-color="#a5623a"/></linearGradient>'
  '<linearGradient id="fascio" x1="0" x2="1"><stop offset="0" stop-color="#fff3c4" stop-opacity=".5"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>'
  '<linearGradient id="fiume" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a3466f"/><stop offset="1" stop-color="#1b1f52"/></linearGradient>'
  '</defs>')

# cielo, stelle, bagliore dietro la torre
rett(-60, -60, 632, 632, 'url(#cielo)')
for _ in range(34):
    x, y = random.uniform(10, 502), random.uniform(10, 170)
    a(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{random.choice((1.2, 1.6, 2.2))}" fill="#fff" opacity="{random.uniform(.4, .9):.2f}"/>')
a('<circle cx="256" cy="262" r="230" fill="url(#alone)"/>')
for x, y, w, o in ((20, 236, 150, .5), (350, 186, 150, .42), (376, 288, 120, .55), (-20, 312, 130, .4)):
    a(f'<g fill="#ffd9c2" opacity="{o}"><rect x="{x}" y="{y}" width="{w}" height="14" rx="7"/><rect x="{x + 26}" y="{y - 10}" width="{w * .5:g}" height="16" rx="8"/></g>')

# il faro in cima alla torre
a('<path d="M256 66L620 -40V34Z" fill="url(#fascio)"/><path d="M256 66L620 -40V34Z" fill="url(#fascio)" transform="matrix(-1 0 0 1 512 0)"/>')

# i palazzi di Parigi: tetti a mansarda, comignoli, abbaini accesi
for lato in (-1, 1):
    X = lambda d: 256 + lato * d
    for d, w, h in ((84, 74, 50), (158, 62, 72), (220, 96, 56)):
        y = 442 - h
        poli([(X(d), 442), (X(d), y), (X(d + 7), y - 24), (X(d + w - 7), y - 24), (X(d + w), y), (X(d + w), 442)], NOTTE)
        a(f'<path d="M{X(d - 1)} {y}H{X(d + w + 1)}" stroke="#5b4a86" stroke-width="3"/>')
        for c in (d + 14, d + w - 24):
            rett(min(X(c), X(c + 10)), y - 38, 10, 16, NOTTE)
        k = (w - 12) // 16
        for i in range(k):
            x = d + w / 2 + (i - (k - 1) / 2) * 16
            rett(X(x) - 3, y - 15, 6, 9, LUCE, f'opacity="{random.choice((.95, .75, .35))}"')
            for r in range(10, h - 12, 21):
                rett(X(x) - 3, y + r, 6, 13, LUCE, f'opacity="{random.choice((.95, .75, .35))}"')

# ---- la torre ----
def interp(tab, y):
    """mezza larghezza a quota y, con curva dolce tra i punti dati"""
    for (y0, v0), (y1, v1) in zip(tab, tab[1:]):
        if y0 <= y <= y1:
            t = (y - y0) / (y1 - y0)
            return v0 + (v1 - v0) * (t * .72 + t * t * .28)
    raise ValueError(y)

FUORI = [(84, 11), (180, 25), (268, 45), (350, 76), (442, 128)]
DENTRO = [(268, 14), (350, 32), (442, 74)]
fuori = lambda y: interp(FUORI, y)
dentro = lambda y: interp(DENTRO, y)

def quote(y0, y1, n=8):
    return [y0 + (y1 - y0) * i / n for i in range(n + 1)]

def tratto(x0, y0, x1, y1, w, colore=BRUNO, o=.85):
    a(f'<path d="M{x0:.1f} {y0:.1f}L{x1:.1f} {y1:.1f}" stroke="{colore}" stroke-width="{w}" stroke-linecap="round" opacity="{o}"/>')

# le gambe, sotto e sopra il primo piano
for y0, y1, fasce in ((350, 442, 3), (268, 350, 3)):
    for lato in (-1, 1):
        q = quote(y0, y1)
        poli([(256 + lato * fuori(y), y) for y in q] + [(256 + lato * dentro(y), y) for y in reversed(q)], 'url(#ferro)')
        # il lato in ombra
        s = [(y, (fuori(y) - dentro(y)) * .3) for y in q]
        if lato > 0:
            poli([(256 + fuori(y), y) for y in q] + [(256 + fuori(y) - d, y) for y, d in reversed(s)], 'url(#ombra)')
        else:
            poli([(256 - dentro(y), y) for y in q] + [(256 - dentro(y) - d, y) for y, d in reversed(s)], 'url(#ombra)')
        g = quote(y0, y1, fasce)
        for ya, yb in zip(g, g[1:]):
            tratto(256 + lato * fuori(ya), ya, 256 + lato * dentro(yb), yb, 3.4)
            tratto(256 + lato * dentro(ya), ya, 256 + lato * fuori(yb), yb, 3.4)
            if yb < y1:
                tratto(256 + lato * fuori(yb), yb, 256 + lato * dentro(yb), yb, 3.4)

# il grande arco sotto il primo piano
a('<path d="M190 440C190 340 322 340 322 440" fill="none" stroke="#a5623a" stroke-width="13"/>'
  '<path d="M190 440C190 340 322 340 322 440" fill="none" stroke="#ffd98a" stroke-width="7"/>')

# il fusto
q = quote(84, 180, 6) + quote(180, 268, 6)[1:]
poli([(256 - fuori(y), y) for y in q] + [(256 + fuori(y), y) for y in reversed(q)], 'url(#ferro)')
poli([(256 + fuori(y) * .42, y) for y in q] + [(256 + fuori(y), y) for y in reversed(q)], 'url(#ombra)')
g = [88, 106, 126, 149, 175, 203, 234, 266]
for i, (ya, yb) in enumerate(zip(g, g[1:])):
    w = 2 + i * .22
    tratto(256 - fuori(ya), ya, 256 + fuori(yb), yb, round(w, 1))
    tratto(256 + fuori(ya), ya, 256 - fuori(yb), yb, round(w, 1))
    if i:
        tratto(256 - fuori(ya), ya, 256 + fuori(ya), ya, round(w, 1))

# i tre piani, con le luci
def piano(y, m, h, luci):
    rett(256 - m, y, 2 * m, h, '#a5623a', 'rx="2"')
    rett(256 - m - 4, y - 4, 2 * m + 8, 6, ORO, 'rx="2"')
    for i in range(luci):
        rett(256 - m + 6 + i * (2 * m - 18) / (luci - 1), y + 5, 6, h - 9, '#fff3b8', 'rx="1"')
piano(340, 82, 19, 11)
piano(260, 51, 16, 6)
rett(242, 74, 28, 13, '#a5623a', 'rx="2"')
rett(239, 71, 34, 5, ORO, 'rx="2"')
rett(247, 56, 18, 16, 'url(#ferro)', 'rx="4"')
rett(254, 22, 4, 36, ORO, 'rx="2"')
a('<circle cx="256" cy="64" r="15" fill="#fff3c4" opacity=".45"/><circle cx="256" cy="64" r="6" fill="#fffdf2"/>')

# i basamenti
for lato in (-1, 1):
    rett(256 + lato * 101 - 34, 432, 68, 12, '#8d5634', 'rx="2"')

# lo scintillio della torre
for x, y, r in ((214, 318, 9), (287, 232, 8), (244, 162, 7), (322, 400, 9), (177, 405, 8)):
    k = r * .2
    a(f'<path d="M{x} {y - r}L{x + k:g} {y - k:g}L{x + r} {y}L{x + k:g} {y + k:g}L{x} {y + r}L{x - k:g} {y + k:g}L{x - r} {y}L{x - k:g} {y - k:g}Z" fill="#fffdf2"/>')

# il lungosenna
rett(-60, 442, 632, 14, '#3d5a4c')
rett(-60, 440, 632, 4, '#5d8068')

# la Senna con i riflessi
rett(-60, 456, 632, 116, 'url(#fiume)')
for _ in range(40):
    y = random.uniform(461, 506)
    x = random.gauss(240, 46) if random.random() < .6 else random.uniform(0, 500)
    a(f'<rect x="{x:.0f}" y="{y:.0f}" width="{random.uniform(10, 34):.0f}" height="3" rx="1.5" fill="#ffd98a" opacity="{random.uniform(.3, .85):.2f}"/>')

# il battello, col tricolore a poppa
a('<g transform="translate(318 436)"><path d="M12 14Q12 6 20 6H80Q92 6 98 20V26H12Z" fill="#fff6e6"/>'
  + ''.join(f'<rect x="{x}" y="11" width="12" height="10" rx="2" fill="#f2a63c"/>' for x in (18, 34, 50, 66))
  + '<path d="M0 25H116Q110 46 92 46H14Q4 46 0 25Z" fill="#d81f2a"/><path d="M2 31H114" stroke="#ffd45c" stroke-width="3"/>'
  '<path d="M5 26V-8" stroke="#17142f" stroke-width="3"/>'
  '<path d="M-19 -8h8v16h-8z" fill="#d81f2a"/><path d="M-11 -8h8v16h-8z" fill="#fff"/><path d="M-3 -8h8v16h-8z" fill="#2447c9"/></g>')

(QUI / 'icona.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">' + ''.join(S) + '</svg>\n')
