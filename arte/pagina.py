"""Genera index.html: skyline di Parigi per la testata, schermate d'avvio."""
import pathlib, random

ROOT = pathlib.Path(__file__).resolve().parent.parent
random.seed(14)
t, m, f, neve = [], [], [], []

# palazzi haussmanniani con tetto mansardato, camini e finestre
x = -4
while x < 764:
    w = random.randint(34, 56)
    h = random.randint(14, 24)
    y = 58 - h
    m.append(f"M{x} 58V{y}h{w - 2}v{h}z")
    t.append(f"M{x} {y}l4-8h{w - 10}l4 8z")
    neve.append(f"M{x + 3} {y - 6}l1-2h{w - 10}l1 2z")
    for cx in (x + 9, x + w - 16):
        t.append(f"M{cx} {y - 7}v-6h4v6z")
    for fy in range(y + 4, 54, 8):
        for fx in range(x + 5, x + w - 8, 9):
            f.append(f"M{fx} {fy}h3.5v5h-3.5z")
    x += w

def monumento(cx):
    """Tour Eiffel"""
    t.append(f"M{cx-1} 2h2l1 14 4 13 7 14 10 15h-8c-2-7-7-11-15-11s-13 4-15 11h-8l10-15 7-14 4-13z")
    t.append(f"M{cx-9} 29h18v3h-18z M{cx-15} 42h30v3h-30z")

def sacro_cuore(cx):
    t.append(f"M{cx-13} 40V30c0-9 6-14 13-18 7 4 13 9 13 18v10z M{cx-1} 4h2v9h-2z")
    for dx in (-24, 24):
        t.append(f"M{cx+dx-7} 42v-8c0-6 3-9 7-11 4 2 7 5 7 11v8z")
    m.append(f"M{cx-34} 58V40h68v18z")
    for dx in range(-26, 22, 12):
        f.append(f"M{cx+dx+3} 56v-8a3.5 3.5 0 0 1 7 0v8z")

def arco(cx):
    t.append(f"M{cx-24} 58V24h48v34h-13V46a11 11 0 0 0-22 0v12z M{cx-27} 19h54v6h-54z")

monumento(380); sacro_cuore(262); arco(505)
svg = ('<svg viewBox="0 0 760 58" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'
       '<circle class="luna" cx="475" cy="14" r="8"/>'
       f'<path class="m" d="{"".join(m)}"/><path class="t" d="{"".join(t)}"/>'
       f'<path class="f" d="{"".join(f)}"/><path class="neve" d="{"".join(neve)}"/></svg>')

ios = [(750,1334,375,667,2),(828,1792,414,896,2),(1125,2436,375,812,3),(1170,2532,390,844,3),
       (1179,2556,393,852,3),(1242,2688,414,896,3),(1284,2778,428,926,3),(1290,2796,430,932,3)]
avvio = "\n".join(
    f'<link rel="apple-touch-startup-image" media="(device-width:{dw}px) and (device-height:{dh}px) and (-webkit-device-pixel-ratio:{r}) and (orientation:portrait)" href="splash-ios/splash-{w}x{h}.jpg">'
    for w, h, dw, dh, r in ios)

pagina = f"""<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#ffffff">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Français">
<meta name="description" content="Dal primo bonjour al B2: un corso di francese per italiani in 365 giorni.">
<title>Français — Impara il francese</title>
<link rel="manifest" href="manifest.json">
<link rel="icon" href="icon.png">
<link rel="apple-touch-icon" href="icon.png">
{avvio}
<link rel="stylesheet" href="app.css">
</head>
<body class="home">
<div id="splash"><img src="splash.jpg" alt="Le français avec Chloé"></div>
<header>
  <div class="tricolore"></div>
  <div class="bar">
    <button type="button" class="back" id="back" aria-label="Indietro" hidden>‹</button>
    <h1 id="titolo">Français</h1>
  </div>
  <div class="skyline">{svg}</div>
</header>
<main id="app"><p class="muted center">Chargement…</p></main>
<script src="base.js"></script>
<script src="sessioni.js"></script>
<script src="spiega.js"></script>
<script src="pratica.js"></script>
<script src="teoria.js"></script>
<script src="tutor.js"></script>
<script src="app.js"></script>
</body>
</html>
"""
(ROOT / "index.html").write_text(pagina, encoding="utf-8")
