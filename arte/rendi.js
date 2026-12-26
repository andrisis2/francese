// Trasforma i disegni SVG in immagini. Uso: node arte/rendi.js <font-baloo.ttf>
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const QUI = __dirname, RADICE = path.join(QUI, '..');
const font = process.argv[2];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const css = font ? `@font-face{font-family:Baloo;src:url(data:font/ttf;base64,${fs.readFileSync(font).toString('base64')})}` : '';
  async function scatta(svg, w, h, file, tipo) {
    await p.setViewportSize({ width: w, height: h });
    await p.setContent(`<style>${css}body{margin:0;background:#7cc6f2}svg{display:block;width:${w}px;height:${h}px}</style>${fs.readFileSync(path.join(QUI, svg), 'utf8')}`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(RADICE, file), type: tipo || 'jpeg', ...(tipo === 'png' ? {} : { quality: 86 }) });
  }
  await scatta('copertina.svg', 800, 1422, 'splash.jpg');
  fs.mkdirSync(path.join(RADICE, 'splash-ios'), { recursive: true });
  for (const [w, h] of [[750, 1334], [828, 1792], [1125, 2436], [1170, 2532], [1179, 2556], [1242, 2688], [1284, 2778], [1290, 2796]])
    await scatta('copertina.svg', w, h, `splash-ios/splash-${w}x${h}.jpg`);
  await scatta('chloe.svg', 512, 512, 'chloe.jpg');
  await scatta('icona.svg', 512, 512, 'icon.png', 'png');
  await b.close();
})();
