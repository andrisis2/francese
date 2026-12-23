#!/usr/bin/env python3
"""Disegna la copertina (Parigi + la tutor Chloé) e il suo ritratto, in SVG.
Uso: python3 arte/copertina.py  -> arte/copertina.svg, arte/chloe.svg
Le immagini PNG/JPG si ottengono con arte/rendi.js."""
import math, random, pathlib
random.seed(7)
QUI = pathlib.Path(__file__).parent
W, H = 800, 1422
S = []
def a(x): S.append(x)
def path(d, fill="none", stroke=None, sw=0, extra=""):
    st = f' stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"' if stroke else ""
    a(f'<path d="{d}" fill="{fill}"{st} {extra}/>')
def circ(x, y, r, fill, stroke=None, sw=0, extra=""):
    st = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
    a(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{fill}"{st} {extra}/>')
def ell(x, y, rx, ry, fill, stroke=None, sw=0, extra=""):
    st = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
    a(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{fill}"{st} {extra}/>')
def rect(x, y, w, h, fill, rx=0, stroke=None, sw=0, extra=""):
    st = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
    a(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}"{st} {extra}/>')
INK = "#3b2b2a"

def cielo():
    a('<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">'
      '<stop offset="0" stop-color="#7cc6f2"/><stop offset=".55" stop-color="#cdeafb"/><stop offset="1" stop-color="#ffe9cc"/></linearGradient>'
      '<linearGradient id="prato" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9d56b"/><stop offset="1" stop-color="#6fae45"/></linearGradient></defs>')
    rect(0, 0, W, H, "url(#sky)")
    for x, y, s in [(110, 330, 1.0), (640, 300, .8), (400, 420, .55), (730, 470, .6)]:
        a(f'<g transform="translate({x},{y}) scale({s})" fill="#fff" opacity=".92">'
          '<ellipse cx="0" cy="12" rx="80" ry="24"/><circle cx="-30" cy="0" r="30"/><circle cx="14" cy="-14" r="40"/><circle cx="48" cy="6" r="24"/></g>')

def mongolfiera(x, y, s):
    a(f'<g transform="translate({x},{y}) scale({s})">')
    path("M0 -70C46 -70 70 -40 70 -6C70 30 28 55 14 78L-14 78C-28 55 -70 30 -70 -6C-70 -40 -46 -70 0 -70Z", "#d9364a", INK, 3)
    path("M0 -70C22 -60 34 -34 34 -6C34 30 14 55 7 78L-7 78C-14 55 -34 30 -34 -6C-34 -34 -22 -60 0 -70Z", "#fff6e6")
    path("M0 -70C8 -55 12 -30 12 -6C12 30 5 55 2 78L-2 78C-5 55 -12 30 -12 -6C-12 -30 -8 -55 0 -70Z", "#2447c9")
    path("M-12 80L-9 98M12 80L9 98", "none", INK, 2)
    rect(-13, 96, 26, 18, "#a9713d", 4, INK, 3)
    a('</g>')

def torre(cx, base, h):
    """La tour Eiffel: profilo curvo, traliccio a croci, tre piani."""
    col, scuro = "#a8765a", "#6f4a3a"
    def larg(t):               # mezza larghezza all'altezza t (0 base, 1 cima)
        return h * (0.225 * math.exp(-3.1 * t) + 0.004)
    pts_s = [(cx - larg(t/40), base - h*t/40) for t in range(41)]
    pts_d = [(cx + larg(t/40), base - h*t/40) for t in range(41)]
    d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts_s) + " L" + " L".join(f"{x:.1f} {y:.1f}" for x, y in reversed(pts_d)) + "Z"
    path(d, col, scuro, 3)
    t = .02
    while t < .93:
        t2 = t + max(.018, larg(t)*1.25/h)
        x1, x2, y1 = cx-larg(t), cx+larg(t), base-h*t
        x3, x4, y2 = cx-larg(t2), cx+larg(t2), base-h*t2
        path(f"M{x1:.1f} {y1:.1f}L{x4:.1f} {y2:.1f}M{x2:.1f} {y1:.1f}L{x3:.1f} {y2:.1f}M{x3:.1f} {y2:.1f}H{x4:.1f}", "none", scuro, 1.6)
        t = t2
    # arco alla base
    w0 = larg(0)
    path(f"M{cx-w0*.66:.1f} {base}C{cx-w0*.6:.1f} {base-h*.13:.1f} {cx+w0*.6:.1f} {base-h*.13:.1f} {cx+w0*.66:.1f} {base}Z", "#cfeaf6", scuro, 5)
    for t, spess in [(.17, 16), (.36, 11), (.79, 7)]:
        w = larg(t) + 12
        rect(f"{cx-w:.1f}", f"{base-h*t-spess/2:.1f}", f"{2*w:.1f}", spess, scuro, 3)
    path(f"M{cx} {base-h}V{base-h-34}", "none", scuro, 5)
    path(f"M{cx} {base-h-34}h30l-6 8l6 8h-30z", "#d9364a")

def cupola(x, y, r, alta):
    bianco, ombra = "#fbf7ee", "#cfc4ae"
    path(f"M{x-r} {y}C{x-r*1.02} {y-alta*.62} {x-r*.45} {y-alta*.9} {x} {y-alta}C{x+r*.45} {y-alta*.9} {x+r*1.02} {y-alta*.62} {x+r} {y}Z", bianco, ombra, 3)
    for k in (-.45, 0, .45):
        path(f"M{x+r*k} {y}Q{x+r*k*1.1} {y-alta*.6} {x} {y-alta}", "none", ombra, 1.5)
    rect(x-r*.16, y-alta-r*.34, r*.32, r*.34, bianco, 2, ombra, 2)
    ell(x, y-alta-r*.36, r*.2, r*.22, bianco, ombra, 2)
    path(f"M{x} {y-alta-r*.56}v-12m-5 4h10", "none", "#b09b72", 2.5)

def sacrecoeur(x, y):
    bianco, ombra = "#fbf7ee", "#cfc4ae"
    path(f"M{x-190} {y+190}C{x-150} {y+40} {x-70} {y+20} {x} {y+20}C{x+90} {y+20} {x+170} {y+60} {x+220} {y+190}Z", "#8fc35a")
    rect(x+52, y-150, 30, 150, bianco, 2, ombra, 3); cupola(x+67, y-150, 17, 34)
    for dx in (-58, 58):
        rect(x+dx-22, y-52, 44, 52, bianco, 2, ombra, 3); cupola(x+dx, y-52, 24, 52)
    rect(x-42, y-86, 84, 86, bianco, 2, ombra, 3); cupola(x, y-86, 42, 96)
    rect(x-96, y-6, 192, 48, bianco, 3, ombra, 3)
    for i in range(5):
        xx = x - 82 + i*34
        path(f"M{xx} {y+42}v-18a10 10 0 0 1 20 0v18z", "#b9a98c")
    path(f"M{x-40} {y-6}L{x} {y-30}L{x+40} {y-6}Z", bianco, ombra, 3)

def palazzo(x, y, w, h, muro, tetto="#7d8ba6"):
    rect(x, y, w, h, muro, 0, INK, 2.5)
    path(f"M{x-4} {y}L{x+10} {y-46}H{x+w-10}L{x+w+4} {y}Z", tetto, INK, 2.5)
    for cx in (x+w*.22, x+w*.72):
        rect(cx, y-66, 14, 24, "#c4785a", 1, INK, 2)
    n = max(2, int(w//42))
    passo = w / n
    for i in range(n):
        wx = x + i*passo + passo/2 - 9
        rect(wx, y-34, 18, 22, "#ffe8a8", 8, INK, 2)
        for j in range(int((h-20)//58)):
            wy = y + 14 + j*58
            rect(wx, wy, 18, 34, "#bfe3f5", 2, INK, 2)
            path(f"M{wx+9} {wy}v34M{wx} {wy+14}h18", "none", "#fff", 1.5)
            path(f"M{wx-5} {wy+36}h28", "none", INK, 3)
    path(f"M{x} {y+4}h{w}", "none", "#fff", 4)

def albero(x, y, s):
    a(f'<g transform="translate({x},{y}) scale({s})">')
    path("M-9 90L-6 10L6 10L10 90Z", "#9a6b47", INK, 3)
    for cx, cy, r, c in [(-38, -4, 36, "#5da443"), (36, -8, 38, "#5da443"), (0, -44, 46, "#72bb4c"), (-6, -4, 40, "#80c755")]:
        circ(cx, cy, r, c, "#3f7d31", 3)
    for _ in range(16):
        ell(round(random.uniform(-55, 55), 1), round(random.uniform(-70, 18), 1), 6, 4, "#a5dc74")
    a('</g>')

def caffe(x, y):
    rect(x, y, 210, 230, "#f3d9b1", 0, INK, 3)
    rect(x+8, y+8, 194, 40, "#2b3a67", 6, INK, 2)
    a(f'<text x="{x+105}" y="{y+38}" text-anchor="middle" font-family="Baloo" font-size="30" fill="#ffd66b" letter-spacing="4">CAFÉ</text>')
    rect(x+20, y+100, 70, 130, "#7a4a32", 4, INK, 3); circ(x+78, y+168, 4, "#ffd66b")
    rect(x+28, y+110, 54, 60, "#bfe3f5", 3, INK, 2)
    rect(x+104, y+100, 90, 84, "#bfe3f5", 4, INK, 3)
    path(f"M{x+149} {y+100}v84M{x+104} {y+140}h90", "none", INK, 2)
    for i in range(8):
        xx = x - 4 + i*27.2
        col = "#d9364a" if i % 2 == 0 else "#fff6ea"
        path(f"M{xx+4} {y+54}H{xx+31.2}L{xx+27.2} {y+96}a13.6 12 0 0 1 -27.2 0Z", col, INK, 2.5)

def lavanda(x, y, s=1):
    a(f'<g transform="translate({x},{y}) scale({s})">')
    for dx, h, inc in [(-24, 70, -14), (-10, 92, -6), (4, 100, 2), (18, 84, 9), (30, 62, 17)]:
        path(f"M{dx*.4} 0Q{dx*.7} {-h*.5} {dx+inc} {-h}", "none", "#5f8f3f", 3.5)
        for k in range(8):
            t = .55 + k*.062
            px, py = dx*.4 + (dx+inc-dx*.4)*t, -h*t
            ell(round(px-3, 1), round(py, 1), 4.6, 6, "#8b6fd1" if k % 2 else "#a78bea")
            ell(round(px+3, 1), round(py-3, 1), 4, 5.5, "#7a5ec4")
    a('</g>')

def fiore(x, y, c, r=8):
    for k in range(5):
        an = k*2*math.pi/5
        circ(x+math.cos(an)*r, y+math.sin(an)*r, r*.72, c, INK, 1.4)
    circ(x, y, r*.6, "#ffd34d", INK, 1.4)

def gatto(x, y, s):
    nero, bianco = "#33282b", "#fdfaf4"
    a(f'<g transform="translate({x},{y}) scale({s})">')
    path("M48 40C102 46 118 6 98 -18C112 6 92 30 54 16", nero, INK, 3)
    path("M-44 70C-60 14 -34 -30 0 -30C34 -30 62 14 46 70Z", nero, INK, 3)
    path("M-20 70C-28 26 -16 -6 0 -6C16 -6 28 26 20 70Z", bianco)
    for dx in (-22, 22):
        ell(dx, 70, 17, 10, bianco, INK, 3)
    path("M-38 -66L-40 -112L-10 -88ZM38 -66L40 -112L10 -88Z", nero, INK, 3)
    path("M-33 -78L-34 -100L-18 -88ZM33 -78L34 -100L18 -88Z", "#f2a3ab")
    ell(0, -56, 44, 38, nero, INK, 3)
    path("M0 -76C8 -58 30 -52 30 -38C20 -22 -20 -22 -30 -38C-30 -52 -8 -58 0 -76Z", bianco)
    for dx in (-18, 18):
        ell(dx, -60, 9, 11, "#b7e04f", INK, 2); ell(dx, -60, 3, 9, INK); circ(dx+2, -65, 2.4, "#fff")
    path("M-5 -45L5 -45L0 -39Z", "#e8798a", INK, 1.5)
    path("M0 -39q-5 7 -11 3M0 -39q5 7 11 3", "none", INK, 2)
    path("M-22 -40l-28 -6M-22 -34l-28 4M22 -40l28 -6M22 -34l28 4", "none", "#8a7c7c", 1.6)
    path("M-26 -22Q0 -10 26 -22", "none", "#d9364a", 8)
    circ(0, -12, 7, "#ffd34d", INK, 2)
    a('</g>')

def chloe(cx, top):
    """La tutor. (cx, top) = centro e cima del basco; alta circa 640."""
    pelle, ombra, capelli, scuro = "#fcd9bd", "#eeb995", "#8a4b2a", "#5e2f19"
    a(f'<g transform="translate({cx},{top})">')
    # capelli dietro (caschetto lungo)
    path("M-108 112C-132 190 -130 268 -96 302C-70 322 -40 300 -40 300H40C40 300 70 322 96 302C130 268 132 190 108 112C92 34 -92 34 -108 112Z", capelli, INK, 3.5)
    # gonna
    path("M-92 500L-132 700H132L92 500Z", "#27325c", INK, 3.5)
    for dx in (-60, -20, 20, 60):
        path(f"M{dx*.7} 515L{dx*1.45} 696", "none", "#3b4a80", 4)
    # braccia dietro la schiena
    braccio = "M70 300C118 318 136 380 134 460C132 505 118 530 96 540L78 505C96 470 98 420 86 376Z"
    a(f'<clipPath id="braccio"><path d="{braccio}"/></clipPath>')
    for s in (-1, 1):
        a(f'<g transform="scale({s},1)">')
        path(braccio, "#fdfbf5")
        a('<g clip-path="url(#braccio)">')
        for yy in range(318, 540, 30):
            rect(60, yy, 90, 13, "#27325c")
        a('</g>')
        path(braccio, "none", INK, 3.5)
        a('</g>')
    # busto a righe
    busto = "M-30 270C-70 280 -96 296 -102 330C-92 390 -82 440 -94 510C-40 526 40 526 94 510C82 440 92 390 102 330C96 296 70 280 30 270Z"
    a(f'<clipPath id="busto"><path d="{busto}"/></clipPath>')
    path(busto, "#fdfbf5")
    a('<g clip-path="url(#busto)">')
    for yy in range(318, 530, 30):
        rect(-120, yy, 240, 13, "#27325c")
    a('</g>')
    path(busto, "none", INK, 3.5)
    # collo
    path("M-28 232V280Q0 306 28 280V232Z", pelle, INK, 3.5)
    path("M-28 250Q0 268 28 250V262Q0 282 -28 262Z", ombra)
    path("M-44 274Q0 320 44 274", "none", "#27325c", 9)
    # fazzoletto rosso
    path("M-30 278Q0 300 30 278L8 306L18 346L-2 318L-22 342L-10 306Z", "#d9364a", INK, 3)
    # viso
    path("M-80 128C-82 78 -44 56 0 56C44 56 82 78 80 128C80 200 44 252 0 254C-44 252 -80 200 -80 128Z", pelle, INK, 3.5)
    for s in (-1, 1):
        a(f'<g transform="scale({s},1)">')
        ell(84, 160, 10, 17, pelle, INK, 3)
        circ(85, 178, 5, "#ffd34d", INK, 1.5)
        ell(48, 188, 17, 10, "#f59f9a", extra='opacity=".55"')
        path("M14 126Q34 112 58 124", "none", scuro, 5)
        ell(35, 154, 17, 19, "#fff", INK, 2.5)
        circ(33, 156, 12, "#4a7fb5"); circ(33, 156, 6.5, INK); circ(38, 150, 4.2, "#fff"); circ(29, 161, 2, "#fff")
        path("M16 144Q34 128 54 144", "none", INK, 5)
        path("M52 142l9 -6M55 149l9 -3", "none", INK, 2.5)
        a('</g>')
    path("M2 160Q10 184 -2 190", "none", ombra, 4)
    path("M-28 208Q0 236 28 208Q0 220 -28 208Z", "#c8485a", INK, 3)
    path("M-20 212Q0 222 20 212", "none", "#fff", 4)
    # frangia e ciocche
    path("M-84 138C-96 70 -40 42 6 46C62 50 96 82 84 140C74 116 66 100 52 92C36 118 -2 120 -40 108C-28 104 -18 96 -12 88C-34 106 -66 110 -70 112C-78 120 -82 128 -84 138Z", capelli, INK, 3.5)
    for s in (-1, 1):
        a(f'<g transform="scale({s},1)">')
        path("M78 108C100 150 96 220 116 262C96 286 72 284 62 268C86 232 78 176 70 130Z", capelli, INK, 3)
        path("M92 150Q92 212 102 252", "none", "#b06a40", 4)
        a('</g>')
    # basco
    path("M-104 70C-112 22 -46 -4 14 2C84 8 124 36 108 66C96 86 46 70 0 68C-46 68 -96 98 -104 70Z", "#d9364a", INK, 3.5)
    path("M14 2q-4 -18 10 -24", "none", "#a5202f", 8)
    path("M-72 40Q-30 14 30 18", "none", "#ee6572", 7)
    a('</g>')

def tavolo(y):
    legno, chiaro = "#a96c3f", "#c98a55"
    path(f"M70 {y}H730L770 {y+70}H30Z", chiaro, INK, 4)
    for x in (170, 300, 430, 560, 680):
        path(f"M{x} {y+2}L{x+(x-400)*.11:.0f} {y+68}", "none", legno, 3)
    rect(30, y+70, 740, 30, legno, 4, INK, 4)
    for x in (70, 690):
        rect(x, y+100, 40, 190, legno, 4, INK, 4)

def oggetti(y):
    # libro
    path(f"M180 {y+30}l150 -10l14 34l-158 12z", "#2447c9", INK, 3.5)
    path(f"M186 {y+66}l158 -12v14l-158 12z", "#fff6e6", INK, 3)
    a(f'<text x="262" y="{y+51}" text-anchor="middle" font-family="Baloo" font-size="28" fill="#ffd66b" transform="rotate(-4 262 {y+46})">français</text>')
    # tazzina
    ell(452, y+52, 62, 17, "#fff", INK, 3.5)
    path(f"M420 {y+6}H484C484 {y+44} 470 {y+56} 452 {y+56}C434 {y+56} 420 {y+44} 420 {y+6}Z", "#fff", INK, 3.5)
    path(f"M484 {y+14}q26 -2 20 18q-4 12 -24 10", "none", INK, 5)
    ell(452, y+7, 31, 8, "#8a5334", INK, 3)
    path(f"M426 {y+26}h52", "none", "#2447c9", 6)
    for dx in (-14, 12):
        path(f"M{452+dx} {y-8}c-12 -16 14 -22 0 -42", "none", "#fff", 5, 'opacity=".85"')
    # croissant
    a(f'<g transform="translate(580,{y+38}) rotate(-6)">')
    path("M-62 18C-58 -26 -20 -36 6 -34C38 -32 62 -10 66 20C46 6 30 8 22 26C8 14 -12 14 -24 28C-30 8 -44 6 -62 18Z", "#e7a24a", INK, 3.5)
    path("M-30 -24Q-34 -2 -24 24M6 -32Q0 -8 22 24M36 -22Q34 -6 46 6", "none", "#a9641f", 3.5)
    path("M-22 -26Q-8 -30 2 -28", "none", "#ffd58a", 5)
    a('</g>')
    # baguette
    a(f'<g transform="translate(668,{y-22}) rotate(-58)">')
    rect(-112, -19, 224, 38, "#d99a4b", 19, INK, 3.5)
    for x in (-70, -30, 10, 50):
        path(f"M{x} -17q18 8 24 24", "none", "#ffe0a8", 7)
    a('</g>')
    path(f"M626 {y+4}h98l-12 60h-74z", "#c99556", INK, 3.5)
    for k in (20, 36, 50):
        path(f"M632 {y+k}h86", "none", "#8a5a2b", 3)
    # bandierina e macarons
    path(f"M122 {y+44}V{y-78}", "none", INK, 5)
    for i, c in enumerate(["#2447c9", "#fff", "#d9364a"]):
        rect(124+i*24, y-76, 24, 46, c, 0, INK, 2)
    ell(122, y+48, 22, 8, "#ffd66b", INK, 3)
    for i, c in enumerate(["#f29ab0", "#a6d96a", "#ffd166"]):
        x = 340 + i*14
        yy = y + 52 - (30 if i == 1 else 0)
        xx = x + (0 if i != 2 else 18)
        ell(xx, yy-6, 22, 9, c, INK, 2.5); rect(xx-18, yy-3, 36, 6, "#fff3dc", 3, INK, 1.5); ell(xx, yy+8, 22, 9, c, INK, 2.5)

def titolo():
    def parola(testo, y, dim, colori, spazio):
        i = 0
        spans = []
        for ch in testo:
            if ch == " ":
                spans.append('<tspan> </tspan>'); continue
            spans.append(f'<tspan fill="{colori[i % len(colori)]}">{ch}</tspan>'); i += 1
        a(f'<text x="400" y="{y}" text-anchor="middle" font-family="Baloo" font-size="{dim}" letter-spacing="{spazio}" '
          f'stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round">{"".join(spans)}</text>')
    parola("LE FRANÇAIS", 172, 112, ["#2447c9", "#d9364a", "#e8920c", "#1f9a5d", "#7a4fc4"], 2)
    parola("avec Chloé", 262, 82, ["#27325c"], 1)

def copertina():
    S.clear(); random.seed(7)
    cielo()
    mongolfiera(680, 390, .8)
    titolo()
    sacrecoeur(620, 700)
    torre(175, 900, 560)
    for x, y, w, h, c in [(-10, 812, 120, 170, "#f6dfb8"), (112, 846, 100, 140, "#f2c9b0"), (520, 830, 130, 150, "#f6e7c4"), (652, 800, 160, 180, "#eed3b6")]:
        palazzo(x, y, w, h, c)
    path(f"M0 950C180 915 320 965 460 945C600 925 720 935 800 920V{H}H0Z", "url(#prato)")
    path(f"M0 1090C200 1060 600 1060 800 1090V{H}H0Z", "#e8d3ae")
    for riga in range(9):
        for k in range(15):
            x = k*58 + (riga % 2)*29 - 10
            ell(x, 1118 + riga*38, 25, 13, "#dcc298", extra='opacity=".8"')
    albero(40, 900, 1.15); albero(770, 870, 1.05)
    caffe(-14, 860)
    for x in (236, 262, 546, 572, 596):
        lavanda(x, 1085, .9)
    chloe(400, 640)
    tavolo(1150)
    oggetti(1150)
    gatto(690, 1052, .92) if False else None
    gatto(180, 1345, .85)
    for x, s in [(36, 1.1), (66, .8), (716, 1.0), (770, 1.2)]:
        lavanda(x, 1400, s)
    for x, y, c, r in [(300, 1392, "#d9364a", 9), (330, 1372, "#fff", 7), (470, 1396, "#fff", 8), (520, 1370, "#2f66e8", 7), (600, 1392, "#d9364a", 8), (650, 1365, "#fff", 9), (90, 1330, "#fff", 7)]:
        fiore(x, y, c, r)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">' + "".join(S) + "</svg>"

def ritratto():
    S.clear()
    a('<defs><linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ed4f7"/><stop offset="1" stop-color="#ffe9cc"/></linearGradient></defs>')
    rect(-200, -40, 400, 420, "url(#sky2)")
    torre(-128, 390, 300)
    chloe(0, 30)
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-190 -20 380 380" preserveAspectRatio="xMidYMid slice">' + "".join(S) + "</svg>"

(QUI / "copertina.svg").write_text(copertina(), encoding="utf-8")
(QUI / "chloe.svg").write_text(ritratto(), encoding="utf-8")
