"""Genera index.html: la struttura della pagina e le schermate d'avvio di iOS."""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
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
<link rel="icon" href="icons/eiffel-192.png">
<link rel="apple-touch-icon" href="icons/eiffel-apple-180.png">
{avvio}
<link rel="preload" href="fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/playfair-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="app.css">
</head>
<body class="home">
<div id="splash"><img src="splash.jpg" alt="Le français avec Chloé"></div>
<div id="provenza" aria-hidden="true"></div>
<header>
  <div class="tricolore"></div>
  <div class="bar">
    <button type="button" class="back" id="back" aria-label="Indietro" hidden>‹</button>
    <h1 id="titolo">Français</h1>
  </div>
</header>
<div id="scena"></div>
<main id="app"><p class="muted center">Chargement…</p></main>
<script src="disegni.js"></script>
<script src="giro.js"></script>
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
