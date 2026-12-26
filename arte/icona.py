#!/usr/bin/env python3
"""Disegna l'icona dell'app (Torre Eiffel al tramonto sopra la lavanda), in SVG.
Uso: python3 arte/icona.py  -> arte/icona.svg
L'immagine icon.png si ottiene con arte/rendi.js. Il disegno tiene tutto ciò che
conta nel cerchio centrale, perché Android ritaglia l'icona a suo piacere."""
import pathlib

QUI = pathlib.Path(__file__).parent
S = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">',
     '<defs><linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1">'
     '<stop offset="0" stop-color="#1d3593"/><stop offset=".42" stop-color="#5a5fc4"/>'
     '<stop offset=".68" stop-color="#f08a8c"/><stop offset=".84" stop-color="#ffc98a"/></linearGradient>'
     '<radialGradient id="alone" cx=".5" cy=".5" r=".5"><stop offset=".45" stop-color="#ffe29a" stop-opacity=".75"/>'
     '<stop offset="1" stop-color="#ffe29a" stop-opacity="0"/></radialGradient></defs>']
a = S.append

# cielo, sole, stelle
a('<rect width="512" height="512" fill="url(#cielo)"/>')
a('<circle cx="256" cy="318" r="196" fill="url(#alone)"/>')
a('<circle cx="256" cy="318" r="112" fill="#ffd977"/>')
for x, y, r in [(150, 84, 4), (372, 70, 3), (424, 150, 4), (330, 118, 2.5), (92, 214, 3), (200, 52, 2.5), (448, 250, 2.5)]:
    a(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity=".85"/>')

# nuvole
for x, y, s, o in [(96, 300, .9, .5), (420, 282, .75, .45)]:
    a(f'<g transform="translate({x},{y}) scale({s})" fill="#fff" opacity="{o}">'
      '<rect x="-58" y="-2" width="116" height="22" rx="11"/><circle cx="-18" cy="0" r="20"/><circle cx="12" cy="-6" r="27"/></g>')

# mongolfiera tricolore
a('<g transform="translate(142,170) scale(.68)">'
  '<path d="M0-70C46-70 70-40 70-6C70 30 28 55 14 78H-14C-28 55-70 30-70-6C-70-40-46-70 0-70Z" fill="#e0394c"/>'
  '<path d="M0-70C24-60 38-34 38-6C38 30 15 55 8 78H-8C-15 55-38 30-38-6C-38-34-24-60 0-70Z" fill="#fff6e6"/>'
  '<path d="M0-70C9-55 13-30 13-6C13 30 6 55 3 78H-3C-6 55-13 30-13-6C-13-30-9-55 0-70Z" fill="#2447c9"/>'
  '<path d="M-11 79L-8 98M11 79L8 98" stroke="#14205a" stroke-width="4"/>'
  '<rect x="-13" y="94" width="26" height="20" rx="5" fill="#14205a"/></g>')

# la torre
T = "#14205a"
a(f'<g fill="{T}">')
a('<rect x="253" y="48" width="6" height="52" rx="3"/>')
a('<rect x="242" y="96" width="28" height="20" rx="6"/>')
a('<path d="M248 112H264C266 160 272 196 286 232H226C240 196 246 160 248 112Z"/>')
a('<rect x="214" y="228" width="84" height="18" rx="5"/>')
a('<path d="M229 244H283C288 274 297 300 312 326H200C215 300 224 274 229 244Z"/>')
a('<rect x="182" y="322" width="148" height="24" rx="6"/>')
a('<path d="M192 344H320C330 386 352 424 386 456H326C318 408 292 378 256 378S194 408 186 456H126C160 424 182 386 192 344Z"/>')
a('</g>')
# il traliccio: finestrelle di cielo
a('<g stroke="#ffd977" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".9">'
  '<path d="M249 196L256 180L263 196Z"/>'
  '<path d="M243 312L256 262L269 312Z"/>'
  '<path d="M222 334H290" stroke-dasharray="1 13"/></g>')

# il campo di lavanda, con le file che vanno verso la torre
CAMPO = "M0 432C90 414 170 446 256 440S420 412 512 430V512H0Z"
a(f'<clipPath id="campo"><path d="{CAMPO}"/></clipPath><path d="{CAMPO}" fill="#6d9a55"/>')
a('<g fill="#8c6fd1" clip-path="url(#campo)">')
for x1, x2 in [(-150, -60), (-20, 62), (98, 176), (210, 302), (336, 414), (450, 532), (572, 662)]:
    a(f'<path d="M256 424L{x1} 512H{x2}Z"/>')
a('</g>')
a('<path d="M0 432C90 414 170 446 256 440S420 412 512 430" stroke="#4f7a3f" stroke-width="10" fill="none"/>')
a('</svg>')

(QUI / "icona.svg").write_text("".join(S), encoding="utf-8")
print("arte/icona.svg")
