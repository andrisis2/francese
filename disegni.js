/* Français — le illustrazioni dell'app, disegnate in SVG: nessuna immagine esterna.
   La scena di Parigi in cima alla home (cielo secondo l'ora, meteo, stagione),
   la Provenza sullo sfondo, i motivi delle schede e le piccole scene. */
'use strict';

const DIS = (() => {
  // numeri «casuali» ripetibili: il disegno è lo stesso a ogni apertura
  const sorte = seme => { let s = (seme >>> 0) % 2147483647 || 1; return () => (s = (s * 48271) % 2147483647) / 2147483647; };
  const f = n => Math.round(n * 10) / 10;
  const mix = (a, b, t) => {
    const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    const m = k => Math.round(((x >> k) & 255) * (1 - t) + ((y >> k) & 255) * t);
    return '#' + ((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1);
  };
  const R = (x, y, w, h, fill, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${extra}/>`;
  const C = (x, y, r, fill, extra = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${extra}/>`;
  const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const S = (d, stroke, w, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

  /* ---------- l'ora, il meteo, la stagione ---------- */
  function momento(d = new Date()) {
    const h = d.getHours();
    return h >= 5 && h < 10 ? 'mattina' : h >= 10 && h < 17 ? 'giorno' : h >= 17 && h < 21 ? 'sera' : 'notte';
  }
  function stagione(d = new Date()) {
    const m = d.getMonth();
    return m === 11 || m < 2 ? 'inverno' : m < 5 ? 'primavera' : m < 8 ? 'estate' : 'autunno';
  }
  // Il cielo della scena cambia ogni giorno: stesso giorno, stesso tempo.
  function meteo(d = new Date()) {
    const g = sorte(d.getFullYear() * 1000 + d.getMonth() * 37 + d.getDate() * 101)();
    const s = stagione(d);
    const lista = s === 'inverno' ? [['snow', .2], ['rain', .3], ['cloudy', .2], ['sunny', .3]]
      : s === 'autunno' ? [['rain', .35], ['windy', .2], ['cloudy', .2], ['sunny', .25]]
        : s === 'primavera' ? [['sunny', .5], ['rain', .25], ['windy', .1], ['cloudy', .15]]
          : [['sunny', .7], ['cloudy', .15], ['rain', .15]];
    let t = 0;
    for (const [m, p] of lista) { t += p; if (g < t) return m; }
    return 'sunny';
  }
  const METEO_FRASE = {
    sunny: ['☀️', 'Il fait beau', 'C’è bel tempo'],
    rain: ['☔', 'Il pleut', 'Sta piovendo'],
    snow: ['❄️', 'Il neige', 'Sta nevicando'],
    cloudy: ['☁️', 'Il y a des nuages', 'È nuvoloso'],
    windy: ['🍃', 'Il y a du vent', 'C’è vento'],
    night: ['🌙', 'La nuit est claire', 'È una notte serena'],
  };

  /* ---------- la scena di Parigi ---------- */
  // viewBox 900 × 172: sul telefono si vede la fascia centrale (255 … 645)
  function scena({ quando = momento(), stag = stagione(), tempo = meteo(), ora = new Date() } = {}) {
    const notte = quando === 'notte', sera = quando === 'sera', luce = notte || sera;
    const brutto = tempo === 'rain' || tempo === 'snow' || tempo === 'cloudy';
    let cielo = { mattina: ['#92cdf5', '#ffe1cf'], giorno: ['#6fbaf0', '#dcf0fd'], sera: ['#4b3f87', '#ffa07c'], notte: ['#0b1030', '#2a3370'] }[quando];
    if (brutto) cielo = cielo.map((c, i) => mix(c, notte ? '#1b2036' : i ? '#d5dbe3' : '#8793a6', .6));
    // tutti i colori del paesaggio passano da qui: di notte blu, di sera caldi
    const t = c => notte ? mix(c, '#141b46', .55) : sera ? mix(c, '#a2486f', .2) : brutto ? mix(c, '#8b97aa', .2) : c;
    const vetro = luce ? '#ffd772' : t('#5f6d8c');
    const neve = tempo === 'snow';
    const r = sorte(11);
    let o = '';

    o += `<defs><linearGradient id="par-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cielo[0]}"/><stop offset=".82" stop-color="${cielo[1]}"/></linearGradient>
      <linearGradient id="par-senna" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t('#7fb9dc')}"/><stop offset="1" stop-color="${t('#3b78a8')}"/></linearGradient>
      <radialGradient id="par-luce"><stop offset="0" stop-color="#ffd56b" stop-opacity=".75"/><stop offset="1" stop-color="#ffd56b" stop-opacity="0"/></radialGradient></defs>`;
    o += R(0, 0, 900, 172, 'url(#par-cielo)');
    if (notte && !brutto) for (let i = 0; i < 70; i++) o += C(r() * 900, r() * 80, r() * .9 + .35, '#fff', `class="stella" style="animation-delay:${f(r() * 4)}s" opacity="${f(.35 + r() * .6)}"`);
    if (!brutto) {
      if (notte) o += C(528, 30, 11, '#f6f0cf') + C(533, 27, 10, cielo[0]);
      else if (sera) o += C(520, 88, 17, '#ffb266') + C(520, 88, 27, '#ffb266', 'opacity=".25"');
      else {
        const y = quando === 'mattina' ? 50 : 32;
        o += C(522, y, 20, '#ffe38a', 'opacity=".45" class="alone"') + C(522, y, 12, '#ffd23f');
      }
    }
    const nuvola = (x, y, s, dur, op = .95) => `<g class="nuvola" style="animation-duration:${dur}s"><g transform="translate(${x} ${y}) scale(${s})" fill="${notte ? '#46507c' : sera ? '#f4c2b6' : brutto ? '#eef1f5' : '#fff'}" opacity="${notte ? .7 : op}">
      <ellipse cx="0" cy="6" rx="30" ry="9"/><circle cx="-11" cy="0" r="11"/><circle cx="6" cy="-5" r="14"/><circle cx="20" cy="3" r="9"/></g></g>`;
    o += nuvola(280, 68, .7, 46) + nuvola(560, 58, .75, 60) + nuvola(690, 34, .9, 52) + nuvola(150, 44, 1, 70) + nuvola(800, 56, 1.1, 64);
    if (brutto) o += nuvola(395, 14, 1.2, 80) + nuvola(240, 8, 1.4, 90) + nuvola(540, 18, 1.1, 58, .85) + nuvola(720, 8, 1.3, 75);

    // tetti lontani di Parigi
    const lontano = notte ? '#2a3466' : sera ? '#8e689a' : brutto ? '#a6b3c7' : '#a8c4e4';
    let lon = 'M0 140V116h22v-8h18v12h30v-20h16v14h24v-10h20v18h26v-14h22v-8h14v18h30V108h20v12h18v-14h16v20h40v-16h20v10h30v-8h24v14h32v-18h22v16h28v-10h18v-6h12v18h34v-20h16v12h26v-8h20v16h30v-22h14v18h28v-10h24v14h20v-16h26v10h30v-12h18v16h30v-8h28v14h24v-20h16v18h26V152H0z';
    o += P(lon, lontano, 'opacity=".8"');
    o += S('M246 128l4-8 4 8M712 116l3-8 3 8M858 124l4-10 4 10', lontano, 2);
    if (luce) for (let i = 0; i < 80; i++) o += R(r() * 890, 112 + r() * 24, 1.6, 2, '#ffd772', `opacity="${f(.35 + r() * .5)}"`);

    // Notre-Dame
    const pietra = t('#e6d6b6'), pietraS = t('#c4ae87'), ardesia = t('#5c6786'), crema = luce ? '#f6e7bd' : t('#f8f4ea'), cremaS = t('#d9cfbd');
    o += S('M404 104V72', ardesia, 1.6) + P('M401 92l3-22l3 22z', ardesia);
    o += R(398, 104, 12, 36, pietraS) + P('M397 104l7-10l7 10z', ardesia);
    for (const x of [385, 410]) {
      o += R(x, 92, 13, 48, pietra) + R(x - 1, 90, 15, 3, pietraS);
      o += P(`M${x + 2.5} 112v-12q1.6-3 3.2 0v12zM${x + 7.3} 112v-12q1.6-3 3.2 0v12z`, luce ? vetro : t('#8b7a5c'));
      o += P(`M${x + 3} 134v-9a3.5 3.5 0 0 1 7 0v9z`, pietraS);
    }
    o += C(404, 113, 4.6, luce ? vetro : t('#7a86a8')) + C(404, 113, 4.6, 'none', `stroke="${pietraS}" stroke-width="1.4"`);

    // il Panthéon
    o += R(520, 116, 30, 24, pietra) + R(518, 113, 34, 4, pietraS);
    for (let x = 522; x < 550; x += 5) o += R(x, 118, 2, 22, pietraS, 'opacity=".7"');
    o += P('M521 113l14-7l14 7z', pietra) + R(525, 98, 20, 9, pietraS) + P('M524 99C524 86 530 82 535 80C540 82 546 86 546 99Z', t('#8c96ad')) + R(533.4, 74, 3.2, 7, pietraS) + S('M535 74v-5M533 71h4', pietraS, 1);

    // la collina di Montmartre e il Sacré-Cœur
    o += P('M222 142C244 112 268 94 300 90C336 86 366 108 398 142Z', t('#86b473'));
    o += P('M236 142C254 124 270 118 292 120C318 122 340 132 356 142Z', t('#73a262'), 'opacity=".8"');
    for (const [x, y, c] of [[262, 112, '#f2d9b6'], [273, 106, '#e8c39b'], [344, 104, '#f6e3c8'], [356, 112, '#e5b7a0'], [250, 124, '#f6e3c8'], [368, 124, '#f2d9b6']]) {
      o += R(x, y, 9, 8, t(c)) + P(`M${x - 1} ${y}l5.5-5l5.5 5z`, t('#a5553f')) + R(x + 3, y + 2.5, 3, 3, vetro);
    }
    o += R(292, 80, 44, 13, crema) + R(338, 62, 7, 30, crema) + P('M337 62l4.5-9l4.5 9z', cremaS) + P('M339.5 76v-8q2-3 4 0v8z', t('#8b7f6c'));
    for (const dx of [-12, 12]) {
      const x = 314 + dx;
      o += R(x - 4.5, 72, 9, 9, crema) + P(`M${x - 5.5} 73C${x - 5.5} 66 ${x - 2.5} 62 ${x} 60C${x + 2.5} 62 ${x + 5.5} 66 ${x + 5.5} 73Z`, crema) + S(`M${x} 60v-4`, cremaS, 1);
    }
    o += R(304.5, 66, 19, 15, crema) + P('M303 67C302 54 309 48 314 43C319 48 326 54 325 67Z', crema) + R(312, 37, 4, 7, cremaS) + S('M314 37v-6M311.6 33.5h4.8', cremaS, 1.1);
    for (const x of [297, 309, 321, 329]) o += P(`M${x - 3} 93v-6a3 3 0 0 1 6 0v6z`, luce ? '#ffdf8c' : t('#b7a98e'));

    // la tour Eiffel: profilo curvo, traliccio, tre piani
    const cx = 468, base = 140, h = 134;
    const larg = u => h * (0.214 * Math.exp(-3.15 * u) + 0.008);
    const ferro = notte ? '#f2b33a' : sera ? '#c9793f' : t('#9a6a4b');
    const ferroS = notte ? '#b97f17' : sera ? '#8c4f2a' : t('#6c4634');
    const sx = [], dx = [];
    for (let i = 0; i <= 30; i++) { const u = i / 30; sx.push(`${f(cx - larg(u))} ${f(base - h * u)}`); dx.push(`${f(cx + larg(u))} ${f(base - h * u)}`); }
    let tour = '';
    if (luce) tour += `<ellipse cx="${cx}" cy="${base - h * .45}" rx="44" ry="80" fill="url(#par-luce)" opacity="${notte ? .5 : .3}"/>`;
    tour += P(`M${sx.join('L')}L${dx.reverse().join('L')}L${cx + 18} ${base}C${cx + 14} ${base - 14} ${cx + 8} ${base - 18} ${cx} ${base - 18}C${cx - 8} ${base - 18} ${cx - 14} ${base - 14} ${cx - 18} ${base}Z`, ferro);
    for (let u = .2; u < .8; ) {
      const u2 = u + Math.max(.035, larg(u) * 1.6 / h);
      tour += S(`M${f(cx - larg(u))} ${f(base - h * u)}L${f(cx + larg(u2))} ${f(base - h * u2)}M${f(cx + larg(u))} ${f(base - h * u)}L${f(cx - larg(u2))} ${f(base - h * u2)}`, ferroS, .7, 'opacity=".8"');
      u = u2;
    }
    for (const [u, sp] of [[.165, 3.4], [.36, 2.6], [.82, 1.8]]) tour += R(cx - larg(u) - sp, base - h * u - 2, (larg(u) + sp) * 2, 3.6, ferroS);
    tour += S(`M${cx} ${base - h}v-8M${cx - 2} ${base - h - 2}h4`, ferroS, 1.2);
    tour += S(`M${cx - 17} ${base - 1}C${cx - 12} ${base - 13} ${cx - 6} ${base - 16} ${cx} ${base - 16}C${cx + 6} ${base - 16} ${cx + 12} ${base - 13} ${cx + 17} ${base - 1}`, ferroS, 1.4);
    if (luce) {
      const s = sorte(5);
      for (let i = 0; i < 34; i++) { const u = s() * .97; tour += C(cx + (s() * 2 - 1) * larg(u), base - h * u, .7 + s() * .6, '#fffbe6', `class="scintilla" style="animation-delay:${f(s() * 3)}s"`); }
    }
    o += `<g data-tocco="tour">${tour}<rect x="${cx - 30}" y="0" width="60" height="${base}" fill="transparent"/></g>`;

    // l'Arc de Triomphe
    const arco = t('#e9d8b4'), arcoS = t('#c2a97e');
    o += R(560, 96, 40, 7, arco) + R(558, 102, 44, 3, arcoS) + R(562, 105, 36, 35, arco);
    o += P('M573 140V120a7 7 0 0 1 14 0v20z', t('#8c7757')) + R(565, 109, 5, 11, arcoS) + R(590, 109, 5, 11, arcoS) + R(565, 124, 5, 8, arcoS) + R(590, 124, 5, 8, arcoS);
    for (let x = 563; x < 598; x += 4) o += R(x, 98.4, 2, 2.4, arcoS);

    // i palazzi haussmanniani (con un varco per la torre e per l'arco)
    const facciate = ['#f2e4c8', '#ebdab9', '#f7eeda', '#e5d1ab', '#f0dcc0'];
    const negozi = ['#c8102e', '#1f6f54', '#234a9c', '#b7791f', '#7b3f7b'];
    for (let x = -4; x < 900;) {
      let w = 26 + Math.floor(r() * 18);
      const varco = [[436, 500], [556, 606]].find(([a, b]) => x + w > a && x < b);
      if (varco) { if (varco[0] - x >= 18) w = varco[0] - x; else { x = varco[1]; continue; } }
      const hh = 18 + Math.floor(r() * 8), top = 140 - hh;
      const muro = t(facciate[Math.floor(r() * facciate.length)]), tetto = t(r() < .7 ? '#66739a' : '#7d8aa8');
      o += R(x, top, w, hh, muro) + R(x, top, 1.4, hh, t('#c9b48f'), 'opacity=".7"');
      o += P(`M${x} ${top}l3-8h${w - 6}l3 8z`, tetto);
      if (neve) o += P(`M${x + 3} ${top - 8}h${w - 6}l1 2.4h${-(w - 4)}z`, '#f4f8fd');
      for (let k = 0; k < 2 + (w > 34 ? 1 : 0); k++) { const cxx = x + 6 + k * ((w - 16) / 2); o += R(cxx, top - 12, 3, 5, t('#b4654a')) + (neve ? R(cxx - .5, top - 13, 4, 1.4, '#f4f8fd') : ''); }
      for (let wx = x + 4; wx < x + w - 4; wx += 7) {
        o += R(wx, top + 3.4, 3, 5, luce && r() < .55 ? '#ffd772' : t('#66749a')) + R(wx, top + 11.6, 3, 4.6, luce && r() < .45 ? '#ffd772' : t('#66749a'));
      }
      o += S(`M${x + 1.5} ${top + 10}h${w - 3}`, t('#4e4a55'), .7);
      const neg = t(negozi[Math.floor(r() * negozi.length)]);
      o += R(x + 3, 133.6, w - 6, 6.4, luce ? '#ffcf72' : t('#7c8aa6')) + P(`M${x + 2} 133.6h${w - 4}v2.4q-2 2.4-4 0q-2 2.4-4 0q-2 2.4-4 0q-2 2.4-4 0${w > 24 ? 'q-2 2.4-4 0q-2 2.4-4 0' : ''}`, neg);
      x += w;
    }
    // il tricolore su un tetto
    o += S('M520 104V86', t('#555a6e'), 1) + `<g class="bandiera">${R(520.6, 86, 5, 9, '#1f3a8a')}${R(525.6, 86, 5, 9, '#fff')}${R(530.6, 86, 5, 9, '#d0222f')}</g>`;

    // gli alberi del Champ de Mars e dei viali
    const chioma = stag === 'autunno' ? ['#d9822b', '#e8a53c', '#b95a20'] : stag === 'inverno' ? null : stag === 'primavera' ? ['#7cbb52', '#9ccf68', '#f4b8cc'] : ['#4f9a47', '#69b255', '#3f8440'];
    const albero = (x, y, s) => {
      let a = S(`M${x} ${y}v${-9 * s}`, t('#7a5436'), 1.8 * s);
      if (chioma) a += C(x, y - 12 * s, 5.4 * s, t(chioma[0])) + C(x - 3.4 * s, y - 9.6 * s, 3.8 * s, t(chioma[1])) + C(x + 3.6 * s, y - 10 * s, 3.8 * s, t(chioma[2]));
      else a += S(`M${x} ${y - 8 * s}l-${5 * s}-${5 * s}M${x} ${y - 9 * s}l${5 * s}-${6 * s}M${x - 1} ${y - 10 * s}v-${6 * s}`, t('#7a5436'), 1 * s) + (neve ? C(x - 4 * s, y - 13 * s, 1.6, '#f4f8fd') + C(x + 4 * s, y - 15 * s, 1.6, '#f4f8fd') : '');
      return a;
    };
    for (const x of [442, 494, 504, 556, 604, 236, 682, 760, 118, 40, 846]) o += albero(x, 140, x === 442 || x === 494 ? .9 : 1.05);

    // la Senna con i riflessi e il bateau-mouche
    o += R(0, 140, 900, 7, t('#d3c09a')) + R(0, 140, 900, 1.6, t('#efe2c4')) + R(0, 146, 900, 16, 'url(#par-senna)');
    let onde = '';
    for (let i = 0; i < 46; i++) onde += S(`M${f(i * 20 + r() * 8)} ${f(150 + r() * 9)}q4-2 8 0`, t('#e8f4fb'), 1, 'opacity=".6"');
    if (luce) for (let i = 0; i < 26; i++) onde += S(`M${f(r() * 900)} ${f(149 + r() * 10)}h${f(4 + r() * 8)}`, '#ffd772', 1.4, 'opacity=".55"');
    o += `<g class="onda">${onde}</g>`;
    o += `<g class="barca" data-tocco="bateau">${P('M356 153h66l-8 8h-52z', t('#24355f'))}${R(366, 147, 46, 7, t('#f4f7fb'), 'rx="3"')}${[369, 376, 383, 390, 397, 404].map(x => R(x, 148.6, 5, 3.6, luce ? '#ffd772' : t('#5a86b4'))).join('')}${R(362, 154.4, 58, 1.6, '#d0222f')}${S('M416 147v-8', t('#444'), .8)}${R(416.4, 139, 2.4, 4, '#1f3a8a')}${R(418.8, 139, 2.4, 4, '#fff')}${R(421.2, 139, 2.4, 4, '#d0222f')}<rect x="352" y="134" width="74" height="28" fill="transparent"/></g>`;

    // il lungosenna in primo piano
    o += R(0, 161, 900, 11, t('#cdbb98')) + R(0, 161, 900, 1.8, t('#efe2c4'));
    for (let x = 4; x < 900; x += 14) o += S(`M${x} 164v8M${x + 7} 167h5`, t('#b39f7c'), .8, 'opacity=".6"');

    // la colonna Morris
    const verde = t('#2f6b4e'), verdeS = t('#1f4d37');
    let morris = R(270, 134, 18, 33, verde) + R(268, 165, 22, 4, verdeS) + R(266, 131, 26, 4, verdeS) + P('M268 131l4-6h14l4 6z', verde) + P('M272 125q7-10 14 0z', verdeS) + S('M279 116v-4', verdeS, 1.4) + C(279, 111, 1.6, t('#e8b33a'));
    morris += R(273, 139, 12, 21, t('#f7efdc')) + R(274.6, 141, 8.8, 7, t('#d0424f')) + R(274.6, 150, 8.8, 2, t('#2447c9')) + R(274.6, 154, 6, 2, t('#444a66'));
    o += `<g data-tocco="colonna">${morris}<rect x="264" y="108" width="30" height="62" fill="transparent"/></g>`;

    // l'ombrellone del caffè con il tavolino
    let caffe = S('M334 170V139', t('#5b4636'), 1.6);
    caffe += P('M312 146C315 137 324 133 334 133C344 133 353 137 356 146Z', t('#d0222f'));
    caffe += P('M323 146C324 138 328 134 334 133C340 134 344 138 345 146Z', t('#f7f2e8'));
    caffe += P('M329 146C329.6 139 331.6 134 334 133C336.4 134 338.4 139 339 146Z', t('#d0222f'));
    caffe += P('M312 146q2.8 3.4 5.6 0q2.7 3.4 5.4 0q2.8 3.4 5.6 0q2.7 3.4 5.4 0q2.8 3.4 5.6 0q2.7 3.4 5.4 0q2.8 3.4 5.6 0q2.2 3 5.4 0z', t('#b4142a'));
    caffe += R(322, 156, 22, 2.4, t('#5b4636'), 'rx="1"') + S('M333 158v12M327 170h12', t('#5b4636'), 1.3);
    caffe += R(326, 151.6, 4, 4.4, t('#fdfbf6')) + S('M330 152.6q2 1 0 2', t('#fdfbf6'), .9) + P('M336 156q1-4.6 3.6-4.6t3.6 4.6z', t('#e8a53c'));
    caffe += S('M310 170v-9h8M317 161v9M352 170v-9h-8M345 161v9M310 161v-9M352 161v-9', t('#3c4a6b'), 1.3);
    o += `<g data-tocco="caffe">${caffe}<rect x="306" y="130" width="52" height="42" fill="transparent"/></g>`;

    // il gatto sul muretto
    const gatto = notte ? '#0d0f1c' : t('#2e2a2c');
    o += `<g data-tocco="gatto" transform="translate(421 162)">${P('M0 0c-1-6 1-9 4-10c-1-2-1-6 0-8l2.6 2.6h3L12-18c1 2 1 6 0 8c3 2 4 6 3 10z', gatto)}${S('M14-1c5 0 7-3 5-7', gatto, 1.8)}${C(5.6, -12.4, .9, '#ffd23f')}${C(9.6, -12.4, .9, '#ffd23f')}<rect x="-4" y="-24" width="28" height="26" fill="transparent"/></g>`;

    // il lampione con l'orologio (l'ora vera)
    const hh = ora.getHours() % 12, mm = ora.getMinutes();
    const lanc = (a, l) => `${f(507 + Math.sin(a * Math.PI / 180) * l)} ${f(128 - Math.cos(a * Math.PI / 180) * l)}`;
    let lamp = S('M507 170V136', t('#27344f'), 2.6) + S('M501 170h12', t('#27344f'), 2.6);
    lamp += C(507, 128, 9.4, t('#27344f')) + C(507, 128, 7.4, luce ? '#fff3cc' : t('#fbf8ef'));
    for (let i = 0; i < 12; i++) lamp += S(`M${lanc(i * 30, 5.6)}L${lanc(i * 30, 6.6)}`, t('#27344f'), .7);
    lamp += S(`M507 128L${lanc(hh * 30 + mm / 2, 3.6)}`, t('#1c2147'), 1.3) + S(`M507 128L${lanc(mm * 6, 5.2)}`, t('#c8102e'), .9) + C(507, 128, .9, t('#1c2147'));
    lamp += S('M507 118.6V113', t('#27344f'), 1.6) + P('M502 106l1.4 7h7.2l1.4-7z', luce ? '#ffdd8a' : t('#dbe8f2')) + P('M500.6 106l6.4-4.6l6.4 4.6z', t('#27344f')) + S('M503.4 106l1.4 7M510.6 106l-1.4 7', t('#27344f'), .8);
    if (luce) lamp += `<circle cx="507" cy="109" r="16" fill="url(#par-luce)"/>`;
    o += `<g data-tocco="orologio">${lamp}<rect x="494" y="100" width="26" height="70" fill="transparent"/></g>`;

    // la bicicletta con la baguette
    let bici = C(527, 163, 6.6, 'none', `stroke="${t('#22263a')}" stroke-width="1.6"`) + C(551, 163, 6.6, 'none', `stroke="${t('#22263a')}" stroke-width="1.6"`);
    bici += S('M527 163l8-10h11l5 10M535 153l5 10h-13M540 163l6-10M533 151h5M546 153l1-4h4', t('#c8102e'), 1.6);
    bici += P('M548 150h9l-1.6 6h-6z', t('#a5743e')) + S('M550 149l9-8', t('#e0a94f'), 3.4) + S('M552.6 147l1.2 1.6M555.4 144.6l1.2 1.6', t('#b97f34'), .9);
    o += `<g data-tocco="bici">${bici}<rect x="520" y="140" width="40" height="30" fill="transparent"/></g>`;

    // l'ingresso del métro in stile Guimard
    const liberty = t('#2e7d5b');
    let metro = S('M610 170V142c0-10 4-14 10-12M636 170V142c0-10-4-14-10-12', liberty, 2.4) + C(620.6, 130, 3.2, luce ? '#ffb13d' : t('#e2542f')) + C(625.4, 130, 3.2, luce ? '#ffb13d' : t('#e2542f'));
    metro += R(610, 134, 26, 9.6, t('#f3d56a'), `rx="2" stroke="${liberty}" stroke-width="1.4"`);
    metro += `<text x="623" y="141.6" text-anchor="middle" font-family="Playfair Display,Georgia,serif" font-weight="800" font-size="7" fill="${liberty}">MÉTRO</text>`;
    metro += S('M613 170v-16h20v16M617 154v16M621 154v16M625 154v16M629 154v16', liberty, 1.1);
    o += `<g data-tocco="metro">${metro}<rect x="604" y="124" width="38" height="46" fill="transparent"/></g>`;

    // il passante con il basco e la baguette
    let tizio = C(8, -22, 3.4, '#f0c49c') + P('M3.8-24.6c1.6-3.6 8-4.2 9.6-.4z', '#1c2147') + C(8.6, -26.4, .9, '#1c2147');
    tizio += P('M3.6-18h9l1 9h-11z', '#f6f2ea') + R(3.4, -16.4, 9.4, 1.5, '#1f3a8a') + R(3.2, -13.6, 9.8, 1.5, '#1f3a8a') + R(3, -10.8, 10.2, 1.5, '#1f3a8a');
    tizio += S('M6-9l-2 9M10.4-9l2.4 9', '#22263a', 2.6) + S('M1-18l13-6', '#e2a84c', 3.2) + S('M4-21.4l1 1.6M7.6-23l1 1.6', '#b57b31', .9) + S('M4-16l5 1', '#f6f2ea', 2);
    o += `<g class="passante"><g transform="translate(0 169)" data-tocco="baguette">${tizio}<rect x="-6" y="-32" width="26" height="34" fill="transparent"/></g></g>`;

    // la mongolfiera (i Montgolfier)
    let mon = P('M0-14c9 0 14 6 14 13c0 8-8 13-10 18h-8c-2-5-10-10-10-18c0-7 5-13 14-13z', t('#d0222f'));
    mon += P('M0-14c4 0 6 6 6 13s-2 13-3.6 18h-4.8c-1.6-5-3.6-11-3.6-18s2-13 6-13z', t('#f6efe0'));
    mon += P('M0-14c1.6 0 2.4 6 2.4 13s-.8 13-1.4 18h-2c-.6-5-1.4-11-1.4-18s.8-13 2.4-13z', t('#23409a'));
    mon += S('M-2.6 17.4l.6 5M2.6 17.4l-.6 5', t('#444'), .7) + R(-3.4, 22, 6.8, 5, t('#9c6b3a'), 'rx="1"');
    o += `<g transform="translate(421 42)"><g class="pallone" data-tocco="mongolfiera">${mon}<circle r="20" fill="transparent"/></g></g>`;

    // in dicembre le luci di Natale
    if (ora.getMonth() === 11) {
      let luci = S('M236 126q34 16 68 0M356 128q22 12 44 0M540 124q30 14 60 0', t('#3a4461'), .8);
      const col = ['#ffd23f', '#ff6b6b', '#6fd1ff', '#9be37a'];
      [[244, 129.6], [256, 133], [270, 134], [284, 133], [296, 129.6], [364, 131.6], [378, 134], [392, 131.6], [550, 128], [562, 130.6], [576, 131], [588, 128.6]]
        .forEach(([x, y], i) => { luci += C(x, y + 1.6, 1.8, col[i % 4], `class="lucina" style="animation-delay:${f((i % 5) * .4)}s"`); });
      o += luci;
    }

    // il tempo che fa
    if (tempo === 'rain') {
      let g = ''; const s = sorte(23);
      for (let i = 0; i < 120; i++) { const x = s() * 940, y = s() * 232 - 60; g += S(`M${f(x)} ${f(y)}l-2.4 7`, '#dbeafd', 1, 'opacity=".75"'); }
      o += `<g class="pioggia">${g}</g>`;
    } else if (neve) {
      let g = ''; const s = sorte(31);
      for (let i = 0; i < 110; i++) g += C(s() * 900, s() * 212 - 40, s() * 1.3 + .7, '#fff', 'opacity=".9"');
      o += `<g class="neve">${g}</g>`;
    } else if (tempo === 'windy') {
      o += S('M262 66h36q9 0 9-7t-8-5M350 84h48q8 0 8 6M560 70h30q8 0 8-6t-7-5', '#fff', 2, 'opacity=".75"');
    }
    if (stag === 'autunno' || tempo === 'windy') {
      const s = sorte(41);
      for (let i = 0; i < 8; i++) { const x = 250 + s() * 400, y = 30 + s() * 100; o += `<g transform="translate(${f(x)} ${f(y)})"><path class="foglia" d="M0 0q3-4 6 0q-3 4-6 0z" fill="${['#d9822b', '#c4561c', '#e8a53c'][i % 3]}" style="animation-delay:${f(s() * 6)}s"/></g>`; }
    }
    return `<svg class="parigi" viewBox="0 0 900 172" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Parigi">${o}</svg>`;
  }

  /* ---------- lo sfondo: la Provenza ---------- */
  function provenza({ buio = false } = {}) {
    const c = buio
      ? { monte: '#252d52', cima: '#39436b', colle: '#24344a', colle2: '#20303c', tetto: '#5e3a3c', muro: '#4a4a63', cipresso: '#16302b', lav: ['#4b3c78', '#5b4a8c'], solco: '#1f2b33', fiore: '#8d78c8', girasole: '#b98a22', sole: '#e9e3bf' }
      : { monte: '#b9cbe6', cima: '#eef1f7', colle: '#a9c891', colle2: '#c3d59d', tetto: '#cf7b54', muro: '#f1ddb8', cipresso: '#4b7a52', lav: ['#9b80cf', '#b29ade'], solco: '#b9c98a', fiore: '#7b5cbb', girasole: '#f2bb2e', sole: '#ffd76a' };
    const r = sorte(3);
    let o = '';
    o += C(322, 74, 20, c.sole, `opacity="${buio ? .5 : .55}"`);
    o += P('M0 130L46 112C66 104 84 108 104 96L146 66Q156 60 166 68L208 100C232 114 262 104 300 108C336 112 366 100 400 106V260H0z', c.monte);
    o += P('M128 80L146 66Q156 60 166 68L186 84L172 82L164 88L154 80L144 86L138 80z', c.cima, 'opacity=".8"');
    o += P('M0 150C40 128 80 126 120 138S200 156 240 140C276 126 330 118 400 134V260H0z', c.colle);
    o += P('M0 170C60 150 130 160 200 166S330 150 400 158V260H0z', c.colle2);
    // il villaggio arroccato
    let v = P('M252 150C268 132 290 124 312 126C332 128 350 138 366 150Z', c.colle);
    for (const [x, y, w, h] of [[268, 130, 14, 14], [282, 122, 12, 18], [296, 118, 16, 20], [312, 124, 13, 16], [325, 130, 16, 13], [340, 136, 12, 11], [258, 138, 11, 10]]) {
      v += R(x, y, w, h, c.muro) + P(`M${x - 2} ${y}l${w / 2 + 2}-6l${w / 2 + 2} 6z`, c.tetto) + R(x + w / 2 - 1.5, y + 4, 3, 4, buio ? '#ffd772' : '#8b6e55');
    }
    v += R(304, 100, 8, 22, c.muro) + P('M303 100l5-10l5 10z', c.tetto) + R(306.5, 104, 3, 5, buio ? '#ffd772' : '#8b6e55');
    o += v;
    // il mas con i cipressi
    const cipresso = (x, y, h) => P(`M${x} ${y - h}C${x + h * .16} ${y - h * .62} ${x + h * .14} ${y - h * .12} ${x} ${y}C${x - h * .14} ${y - h * .12} ${x - h * .16} ${y - h * .62} ${x} ${y - h}Z`, c.cipresso);
    o += cipresso(30, 176, 58) + cipresso(44, 178, 42);
    o += R(56, 152, 48, 26, c.muro) + P('M52 152L64 140H98L108 152Z', c.tetto) + R(104, 160, 22, 18, c.muro) + P('M102 160L110 153H122L128 160Z', c.tetto);
    for (const x of [62, 74, 88]) o += R(x, 158, 6, 8, buio ? '#ffd772' : '#5d86b8') + R(x - 2.4, 158, 2.4, 8, buio ? '#3a4f7a' : '#7aa0cf') + R(x + 6, 158, 2.4, 8, buio ? '#3a4f7a' : '#7aa0cf');
    o += P('M78 178v-9a5 5 0 0 1 10 0v9z', buio ? '#3b2d2a' : '#8b5a3c') + cipresso(134, 180, 36);
    // il campo di lavanda in prospettiva
    const fx = 214, fy = 168;
    o += P('M0 180C60 170 130 172 214 170S340 170 400 176V260H0z', c.solco);
    const bordi = [-420, -330, -250, -180, -118, -64, -18, 24, 72, 128, 190, 262, 346, 440, 540, 660, 800];
    for (let i = 0; i < bordi.length - 1; i += 1) {
      const a = bordi[i], b = bordi[i] + (bordi[i + 1] - bordi[i]) * .66;
      o += P(`M${fx - 3} ${fy + 3}L${fx + 3} ${fy + 3}L${b} 262L${a} 262Z`, c.lav[i % 2]);
      for (let k = 0; k < 26; k++) {
        const u = Math.pow(r(), .75), xa = fx + (a - fx) * u, xb = fx + (b - fx) * u, x = xa + (xb - xa) * r(), y = fy + 3 + (262 - fy - 3) * u;
        if (x > -5 && x < 405 && y > 178) o += C(x, y, .5 + u * 1.9, c.fiore, `opacity="${f(.5 + r() * .5)}"`);
      }
    }
    // qualche girasole in primo piano
    for (const [x, y, s] of [[352, 232, 1], [372, 244, 1.2], [336, 248, .9], [388, 226, .8], [18, 246, 1.1], [34, 232, .75]]) {
      let g = S(`M${x} ${y}v${22 * s}`, buio ? '#33503a' : '#5e8a3e', 2.4 * s);
      for (let k = 0; k < 12; k++) g += `<ellipse cx="${x}" cy="${f(y - 7 * s)}" rx="${f(2.4 * s)}" ry="${f(5 * s)}" fill="${c.girasole}" transform="rotate(${k * 30} ${x} ${y})"/>`;
      o += g + C(x, y, 4 * s, '#6d4a26');
    }
    return `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${o}</svg>`;
  }

  /* ---------- i motivi delle schede (100 × 100, colore del testo) ---------- */
  const petali = () => Array.from({ length: 12 }, (_, i) => `<ellipse cx="50" cy="20" rx="9" ry="17" transform="rotate(${i * 30} 50 50)"/>`).join('');
  const MOTIVI = {
    torre: '<path fill-rule="evenodd" d="M47 4h6l1.2 18L57 36l5 18 8 16 13 28H69c-3-11-10-17-19-17s-16 6-19 17H17l13-28 8-16 5-18 2.8-14zM46.8 37h6.4l2.4 13H44.4zM41.4 59h17.2l3.6 8H37.8z"/>',
    croissant: '<path fill-rule="evenodd" d="M5 76C5 62 10 50 18 45c2-9 9-15 17-14 3-7 9-10 15-10s12 3 15 10c8-1 15 5 17 14 8 5 13 17 13 31-3 5-10 5-13 0-2-8-6-14-12-16-2 5-6 8-10 8-3-4-6-6-10-6s-7 2-10 6c-4 0-8-3-10-8-6 2-10 8-12 16-3 5-10 5-15 0zM33 33c5 8 7 20 7 31l-3 .6c0-11-2-22-6-30zM67 33c-5 8-7 20-7 31l3 .6c0-11 2-22 6-30zM18 46c5 3 10 9 13 15l-2.6 1.4c-3-6-7-11-12-14zM82 46c-5 3-10 9-13 15l2.6 1.4c3-6 7-11 12-14z"/>',
    baguette: '<path fill-rule="evenodd" d="M12 80C6 74 9 66 15 60L60 15c8-8 20-12 25-7s1 17-7 25L33 78c-7 7-15 8-21 2zM26 56l4-4 12 12-4 4zM41 41l4-4 12 12-4 4zM56 26l4-4 12 12-4 4z"/>',
    basco: '<path d="M50 14c2.4 0 4 1.4 4 3.4l-1 5c22 2 40 14 40 28 0 10-17 16-43 16S7 60 7 50.400c0-14 18-26 40-28l-1-5c0-2 1.600-3.400 4-3.400zM15 67c8 6 20 8 35 8s27-2 35-8v7c-7 7-20 10-35 10s-28-3-35-10z"/>',
    gallo: '<path fill-rule="evenodd" d="M58 15c3-7 10-5 10 0 3-4 9-1 8 3 4-1 7 3 3 6l-3 2c5 4 6 10 4 16l12 6-13 3c-2 14-12 23-26 25l-2 13h9v5H40v-5h6l2-13c-6-1-12-3-15-7-7 4-17 6-25 2 7-2 10-5 11-9-7 0-13-4-15-11 5 4 11 4 16 2-7-3-11-10-10-17 4 6 10 10 16 9-4-5-6-12-3-19 2 10 9 18 21 20 6-6 8-12 8-20 0-6 2-11 6-11zM64.5 26a2.8 2.8 0 1 0 .1 0z"/>',
    macaron: '<path d="M14 42c0-16 16-24 36-24s36 8 36 24c0 3-3 5-6 5H20c-3 0-6-2-6-5zM15 53c3-3 8-2 11 0 3-3 8-3 11 0 3-3 8-3 11 0 3-3 8-3 11 0 3-3 8-3 11 0 3-2 9-3 13 0 3 3 0 8-4 8H19c-4 0-7-5-4-8zM20 66h60c3 0 6 2 6 5 0 10-16 15-36 15S14 81 14 71c0-3 3-5 6-5z"/>',
    tazza: '<path d="M12 44h70v2c10-2 14 4 13 10-2 9-11 13-19 12-6 8-14 14-24 16l-10 0C24 80 12 64 12 44zm69 8c-1 4-2 8-3 10 5 0 9-2 10-6s-2-5-7-4zM22 90h50v6H22zM34 8c6 7-5 11 2 20h-6c-8-9 3-13-2-20zM52 4c6 7-5 13 2 24h-6c-8-11 3-15-2-24zM70 8c6 7-5 11 2 20h-6c-8-9 3-13-2-20z"/>',
    vino: '<path fill-rule="evenodd" d="M28 8h44c0 6 3 12 3 19 0 15-10 24-21 27v26h12c3 0 5 3 5 6v6H29v-6c0-3 2-6 5-6h12V54C35 51 25 42 25 27c0-7 3-13 3-19zM32 16c-.6 3-1 6-1 10h38c0-4-.4-7-1-10z"/>',
    formaggio: '<path fill-rule="evenodd" d="M8 44L70 16c14 5 22 16 22 30v36H8zM14 46h72c-1-9-6-16-15-20zM30 58a7 7 0 1 0 .1 0zM60 64a8 8 0 1 0 .1 0zM76 54a4 4 0 1 0 .1 0z"/>',
    metro: '<path fill-rule="evenodd" d="M50 4a36 36 0 1 1-.1 0zM29 57h8V37l13 17 13-17v20h8V23h-8L50 40 37 23h-8z"/><path d="M46 76h8v18h-8zM30 92h40v6H30z"/>',
    bici: '<g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><circle cx="22" cy="68" r="17"/><circle cx="78" cy="68" r="17"/><path d="M22 68l18-28h28L50 68H22zM50 68L38 34M68 40l10 28M32 34h13M68 40l-4-12h10"/></g>',
    arco: '<path fill-rule="evenodd" d="M12 30h76v62H66V62c0-10-7-17-16-17s-16 7-16 17v30H12zM20 40v14h8V40zM72 40v14h8V40zM20 62v12h8V62zM72 62v12h8V62z"/><path d="M8 16h84v10H8zM16 8h68v6H16z"/>',
    lavanda: '<g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M50 96V44M36 94C34 74 30 60 24 46M64 94c2-20 6-34 12-48"/></g><g><ellipse cx="50" cy="10" rx="5" ry="8"/><ellipse cx="44" cy="22" rx="5" ry="7" transform="rotate(-25 44 22)"/><ellipse cx="56" cy="22" rx="5" ry="7" transform="rotate(25 56 22)"/><ellipse cx="44" cy="35" rx="5" ry="7" transform="rotate(-25 44 35)"/><ellipse cx="56" cy="35" rx="5" ry="7" transform="rotate(25 56 35)"/><ellipse cx="20" cy="18" rx="5" ry="8" transform="rotate(-22 20 18)"/><ellipse cx="17" cy="32" rx="5" ry="7" transform="rotate(-40 17 32)"/><ellipse cx="29" cy="30" rx="5" ry="7" transform="rotate(6 29 30)"/><ellipse cx="23" cy="44" rx="4" ry="6" transform="rotate(-30 23 44)"/><ellipse cx="80" cy="18" rx="5" ry="8" transform="rotate(22 80 18)"/><ellipse cx="83" cy="32" rx="5" ry="7" transform="rotate(40 83 32)"/><ellipse cx="71" cy="30" rx="5" ry="7" transform="rotate(-6 71 30)"/><ellipse cx="77" cy="44" rx="4" ry="6" transform="rotate(30 77 44)"/></g>',
    girasole: `<g>${petali()}</g><circle cx="50" cy="50" r="17" fill="currentColor" stroke="var(--card,#fff)" stroke-width="4"/>`,
    mongolfiera: '<path fill-rule="evenodd" d="M50 4c22 0 37 16 37 36 0 17-17 28-24 38H37C30 68 13 57 13 40 13 20 28 4 50 4zM40 9c-7 9-11 20-11 31 0 13 5 24 12 36h3c-6-13-9-24-9-36 0-12 2-22 7-31zM60 9l-2 0c5 9 7 19 7 31 0 12-3 23-9 36h3c7-12 12-23 12-36 0-11-4-22-11-31z"/><path d="M42 80h16v2H42zM40 85h20v11H40z"/>',
    faro: '<path fill-rule="evenodd" d="M40 34h20l8 58H32zM37.6 52l24.8 0 1.2 8H36.4zM35 70h30l1.2 8H33.8z"/><path d="M36 22h28v10H36zM43 8h14l7 12H36zM28 92h44v6H28zM4 20l26 6v4L4 34zM96 20l-26 6v4l26 4z"/>',
    castello: '<path fill-rule="evenodd" d="M12 46h20v48H12zM68 46h20v48H68zM32 56h36v38H32zM44 94V80a6 6 0 0 1 12 0v14zM18 56h8v12h-8zM74 56h8v12h-8zM40 66h6v9h-6zM54 66h6v9h-6z"/><path d="M8 46l14-30 14 30zM64 46l14-30 14 30zM38 56l12-32 12 32zM21 6h2v12h-2zM77 6h2v12h-2zM23 6h9l-9 6z"/>',
    gatto: '<path fill-rule="evenodd" d="M29 8l9 15h14l9-15c3 6 4 15 2 21 4 4 6 9 6 14 0 6-3 11-7 14 10 8 14 20 12 35h-8c-2 4-10 4-12 0H44c-2 4-10 4-12 0h-6c0-19 4-29 13-35-6-3-10-9-10-16 0-5 2-9 5-12-3-6-3-15-3-21zM38 35a3.4 3.4 0 1 0 .1 0zM52 35a3.4 3.4 0 1 0 .1 0z"/><path d="M72 90c14-2 16-20 8-30 14 4 18 30 4 40-4 3-10 2-12 0z"/>',
    piuma: '<path d="M90 8C62 10 38 26 30 52l-7 21c10-8 18-11 26-11l-6-4c10-1 18-5 23-9l-8-2c9-4 15-10 17-16l-6-1c8-6 14-13 21-22zM22 78L10 98l-5-3 12-20z"/><path d="M40 90h38c0 5-4 8-8 8H48c-4 0-8-3-8-8z"/>',
    giglio: '<path d="M50 3c14 14 14 34 4 48 10-10 34-18 40 0 4 14-12 22-22 12 2 8-6 12-12 10l6 13H34l6-13c-6 2-14-2-12-10-10 10-26 2-22-12 6-18 30-10 40 0C36 37 36 17 50 3zM30 90h40v7H30z"/>',
    tavolozza: '<path fill-rule="evenodd" d="M50 10c26 0 44 16 44 36 0 14-10 18-20 18h-8c-6 0-10 4-10 10 0 4 3 6 3 9 0 5-5 7-11 7-24 0-42-18-42-40S24 10 50 10zM30 36a7 7 0 1 0 .1 0zM50 23a7 7 0 1 0 .1 0zM70 30a7 7 0 1 0 .1 0zM28 57a7 7 0 1 0 .1 0z"/>',
    ciak: '<path fill-rule="evenodd" d="M10 38h80v52H10zM18 50h64v6H18zM18 64h40v6H18z"/><path fill-rule="evenodd" d="M8 22l78-17 4 19-78 17zM20 22.600l6 12 8-1.600-6-12zM42 17.800l6 12 8-1.600-6-12zM64 13l6 12 8-1.600-6-12z"/>',
    treno: '<path fill-rule="evenodd" d="M4 66c0-12 12-32 36-36h54v42H14C8 72 4 70 4 66zM38 40c-8 2-13 8-15 14h19V40zM50 40h14v14H50zM72 40h14v14H72zM8 62h88v3H8z"/><path d="M6 78h88v5H6zM22 84a7 7 0 1 0 .1 0zM44 84a7 7 0 1 0 .1 0zM74 84a7 7 0 1 0 .1 0z"/>',
    fisarmonica: '<path fill-rule="evenodd" d="M6 22h24v58H6zM70 22h24v58H70zM12 32a4 4 0 1 0 .1 0zM22 32a4 4 0 1 0 .1 0zM12 46a4 4 0 1 0 .1 0zM22 46a4 4 0 1 0 .1 0zM12 60a4 4 0 1 0 .1 0zM22 60a4 4 0 1 0 .1 0zM78 32h8v38h-8z"/><path d="M32 26l6 5 6-5 6 5 6-5 6 5 6-5v50l-6-5-6 5-6-5-6 5-6-5-6 5z"/>',
    cuore: '<path d="M50 90C10 62 3 42 9 27c8-18 33-18 41 4 8-22 33-22 41-4 6 15-1 35-41 63z"/>',
    stella: '<path d="M50 5l12.6 29 31.4 3-23.6 21 7 31L50 73 22.600 89l7-31L6 37l31.400-3z"/>',
    nota: '<path d="M36 16l52-11v61a14 12 0 1 1-10-11.400V25L46 32v45a14 12 0 1 1-10-11.400z"/>',
    valigia: '<path fill-rule="evenodd" d="M36 22v-7c0-3 2-5 5-5h18c3 0 5 2 5 5v7h22c4 0 8 3 8 8v54c0 4-3 7-7 7H13c-4 0-7-3-7-7V30c0-5 4-8 8-8zm8 0h12v-4H44zM24 22h8v69h-8zM68 22h8v69h-8z"/>',
    medico: '<path fill-rule="evenodd" d="M34 24v-8c0-4 3-8 8-8h16c5 0 8 4 8 8v8h18c4 0 9 3 9 8v50c0 4-4 8-9 8H16c-5 0-9-4-9-8V32c0-5 5-8 9-8zm8-8v8h16v-8zM43 40h14v13h13v14H57v13H43V67H30V53h13z"/>',
    casa: '<path fill-rule="evenodd" d="M50 7l45 39H83v46H17V46H5zM42 92V64h16v28zM26 54h12v12H26zM62 54h12v12H62z"/>',
    telefono: '<path d="M27 8c4 0 15 18 15 22s-9 8-9 10c2 8 19 25 27 27 2 0 6-9 10-9s22 11 22 15c0 8-10 19-18 19C42 92 8 58 8 27c0-8 11-19 19-19z"/>',
    libro: '<path fill-rule="evenodd" d="M48 22C38 14 22 12 7 16v64c15-4 31-2 41 6zM16 29c9-2 18-1 24 3v5c-7-4-16-5-24-3zM16 45c9-2 18-1 24 3v5c-7-4-16-5-24-3zM16 61c9-2 18-1 24 3v5c-7-4-16-5-24-3z"/><path fill-rule="evenodd" d="M52 22c10-8 26-10 41-6v64c-15-4-31-2-41 6zM84 29c-9-2-18-1-24 3v5c7-4 16-5 24-3zM84 45c-9-2-18-1-24 3v5c7-4 16-5 24-3zM84 61c-9-2-18-1-24 3v5c7-4 16-5 24-3z"/>',
    orologio: '<path fill-rule="evenodd" d="M50 5a45 45 0 1 1-.1 0zM50 15a35 35 0 1 0 .1 0zM46 24h8v23l17 11-4.400 7L46 52z"/>',
    megafono: '<path d="M8 38h18l44-24v72L26 62H8zM30 66h12l6 26H36zM78 32c10 4 15 10 15 18s-5 14-15 18v-9c4-2 6-5 6-9s-2-7-6-9z"/>',
    maschera: '<path fill-rule="evenodd" d="M12 12c24 9 52 9 76 0 4 32-2 72-38 80C14 84 8 44 12 12zM25 36c6-7 15-5 18 2-7-1-11 1-18-2zM75 36c-6-7-15-5-18 2 7-1 11 1 18-2zM28 58c13 14 31 14 44 0-4 19-40 19-44 0z"/>',
    globo: '<g fill="none" stroke="currentColor" stroke-width="6"><circle cx="50" cy="50" r="42"/><ellipse cx="50" cy="50" rx="19" ry="42"/><path d="M9 50h82M16 28h68M16 72h68"/></g>',
    busta: '<path fill-rule="evenodd" d="M7 20h86v60H7zM13 30v4l37 30 37-30v-4L50 60z"/>',
    chiave: '<path fill-rule="evenodd" d="M31 9a23 23 0 1 1-.1 0zM31 22a10 10 0 1 0 .1 0z"/><path d="M44 48l8-8 42 42v12H80v-9h-9v-9h-9z"/>',
    borsa: '<path fill-rule="evenodd" d="M17 32h66l6 62H11zM40 46a4 4 0 1 0 .1 0zM60 46a4 4 0 1 0 .1 0z"/><path d="M32 36V28c0-13 7-22 18-22s18 9 18 22v8h-7v-8c0-9-4-15-11-15s-11 6-11 15v8z"/>',
    attrezzo: '<path d="M72 7c-12 0-22 10-22 22 0 3 .6 6 1.6 8.600L10 79c-4 4-4 10 0 14s10 4 14 0l41.400-41.600c2.600 1 5.600 1.600 8.600 1.600 12 0 22-10 22-22 0-3-.6-6-1.600-8.600L80 37l-13-4-4-13L77.600 7.800C75.800 7.200 74 7 72 7z"/>',
    scontrino: '<path fill-rule="evenodd" d="M22 6h56v88l-7-6-7 6-7-6-7 6-7-6-7 6-7-6-7 6zM32 20h36v7H32zM32 36h36v6H32zM32 50h24v6H32zM54 66h14v8H54z"/>',
    foglia: '<path fill-rule="evenodd" d="M88 10C42 12 14 36 16 66c.6 6 3 12 6 16L10 95l6 3 12-12c6 4 13 5 21 4 30-4 44-36 39-80zM27 78c10-25 27-43 46-54-15 18-30 34-40 57z"/>',
    giornale: '<path fill-rule="evenodd" d="M7 16h70v68H16c-5 0-9-4-9-9zM16 25v11h52V25zM16 43v22h23V43zM45 43v5h23v-5zM45 52v5h23v-5zM45 61v5h23v-5zM16 72v5h52v-5z"/><path d="M82 30h11v46c0 5-4 8-9 8h-2z"/>',
    auto: '<path fill-rule="evenodd" d="M8 72V62c0-8 5-13 13-15l10-19c2-4 6-6 10-6h20c11 0 20 9 24 21 7 2 10 8 10 15v14H84a12 12 0 0 0-24 0H40a12 12 0 0 0-24 0zM40 30l-8 17h17V30zM55 30v17h23c-3-10-10-17-17-17z"/><path d="M28 63a10 10 0 1 1-.1 0zM72 63a10 10 0 1 1-.1 0z"/>',
    bussola: '<path fill-rule="evenodd" d="M50 4a46 46 0 1 1-.1 0zM50 14a36 36 0 1 0 .1 0zM68 30L57 57 32 70 43 43zM50 46a4 4 0 1 0 .1 0z"/>',
    zaino: '<path fill-rule="evenodd" d="M30 26c1-12 9-20 20-20s19 8 20 20c8 1 12 6 12 14v48c0 4-3 6-6 6H24c-3 0-6-2-6-6V40c0-8 4-13 12-14zm9 0h22c-1-7-5-11-11-11s-10 4-11 11zM30 56v26h40V56zM44 62h12v6H44z"/>',
    letto: '<path d="M6 24h9v36h79v32h-9V80H15v12H6zM30 34a11 11 0 1 1-.1 0zM45 40h35c8 0 14 6 14 14v3H45z"/>',
    salvagente: '<path fill-rule="evenodd" d="M50 6a44 44 0 1 1-.1 0zM50 30a20 20 0 1 0 .1 0zM43 8c4-.6 10-.6 14 0l-2 22a20 20 0 0 0-10 0zM43 92c4 .6 10 .6 14 0l-2-22a20 20 0 0 1-10 0zM8 43c-.6 4-.6 10 0 14l22-2a20 20 0 0 1 0-10zM92 43c.6 4 .6 10 0 14l-22-2a20 20 0 0 0 0-10z"/>',
    fumetto: '<path fill-rule="evenodd" d="M6 10h62v44H36L20 68V54H6zM20 26v6h34v-6zM20 38v6h24v-6z"/><path d="M74 30h20v40h-8v16L70 70H44v-10h30z"/>',
    fuochi: '<g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M38 12v16M38 48v16M12 38h16M48 38h16M20 20l11 11M45 45l11 11M56 20L45 31M31 45L20 56M74 52v10M74 78v10M56 70h10M82 70h10M62 58l6 6M80 76l6 6M86 58l-6 6M68 76l-6 6"/></g>',
    tocco: '<path d="M50 14L97 33 50 52 3 33zM22 46l28 11 28-11v20c-7 8-17 12-28 12s-21-4-28-12zM84 40h5v30h-5zM80 68h13v16H80z"/>',
    onde: '<g fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"><path d="M6 66q11-10 22 0t22 0 22 0 22 0M6 84q11-10 22 0t22 0 22 0 22 0"/></g><path d="M50 8a20 20 0 0 1 20 20 20 20 0 0 1-40 0A20 20 0 0 1 50 8z"/>',
    fiocco: '<g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"><path d="M50 8v84M14 29l72 42M14 71l72-42M38 12l12 10 12-10M38 88l12-10 12 10M12 44l15-2-2-16M88 56l-15 2 2 16M25 74l2-16-15-2M75 26l-2 16 15 2"/></g>',
    moneta: '<path fill-rule="evenodd" d="M50 6a44 44 0 1 1-.1 0zM50 14a36 36 0 1 0 .1 0z"/><path d="M64 33l-4 6c-3-3-6-4-9-4-6 0-10 4-11 9h18l-2 6H39v1.600V52h16l-2 6H41c2 6 6 9 11 9 3 0 6-1 9-4l4 6c-4 4-8 6-14 6-10 0-17-6-19-17h-6l2-6h4v-1.500V44h-6l2-6h5c2-10 9-15 18-15 6 0 10 2 13 5z"/>',
    zero: '<text x="50" y="68" text-anchor="middle" font-family="Playfair Display,Georgia,serif" font-weight="800" font-size="58">70</text>',
    dado: '<path fill-rule="evenodd" d="M18 8h64c6 0 10 4 10 10v64c0 6-4 10-10 10H18c-6 0-10-4-10-10V18c0-6 4-10 10-10zM30 22a8 8 0 1 0 .1 0zM70 22a8 8 0 1 0 .1 0zM50 42a8 8 0 1 0 .1 0zM30 62a8 8 0 1 0 .1 0zM70 62a8 8 0 1 0 .1 0z"/>',
    puzzle: '<path d="M38 12h14a10 10 0 1 0 0 0h14v22a11 11 0 1 1 0 22v32H48a11 11 0 1 0-22 0H10V66a11 11 0 1 0 0-22V12z"/>',
    coppa: '<path fill-rule="evenodd" d="M26 8h48v8h18c0 18-9 28-22 29-3 6-8 11-14 13v12h12v10H32V70h12V58c-6-2-11-7-14-13C17 44 8 34 8 16h18zM16 24c1 8 5 13 11 14-1-4-1-9-1-14zm58 0c0 5 0 10-1 14 6-1 10-6 11-14z"/><path d="M24 84h52v10H24z"/>',
    mappa: '<path fill-rule="evenodd" d="M6 20l28-10 32 10 28-10v70L66 90 34 80 6 90zM32 22v48l4 1.4V23.2zM64 30v48l4 1.400V31.400z"/>',
    piatto: '<path fill-rule="evenodd" d="M50 20a30 30 0 1 1-.1 0zM50 30a20 20 0 1 0 .1 0z"/><path d="M5 12h3v22h3V12h3v22h3V12h3v24c0 5-3 8-6 9v43H8V45c-3-1-6-4-6-9V12zM88 10c6 2 10 12 10 24 0 10-3 14-6 15v39h-6V10z"/>',
  };
  const motivo = (nome, cls = '') => `<svg class="motivo${cls ? ' ' + cls : ''}" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">${MOTIVI[nome] || MOTIVI.giglio}</svg>`;

  /* ---------- le figure in fondo alla home ---------- */
  const FIGURE = [
    // il gatto parigino col basco rosso
    ['gatto', 62, 72, '<path class="coda" d="M44 64c12 2 16-6 14-16" fill="none" stroke="#3a3540" stroke-width="6" stroke-linecap="round"/><path d="M14 70c0-16 6-26 16-26s18 10 18 26z" fill="#3a3540"/><path d="M14 18l4 14h-2c-2 16 6 22 16 22s18-6 16-22h-2l4-14-10 8c-5-2-11-2-16 0z" fill="#3a3540"/><circle cx="24" cy="36" r="3.4" fill="#ffd23f"/><circle cx="40" cy="36" r="3.4" fill="#ffd23f"/><circle cx="24" cy="36" r="1.3" fill="#1c1a20"/><circle cx="40" cy="36" r="1.3" fill="#1c1a20"/><path d="M30 43h4l-2 2.400z" fill="#e58b94"/><path d="M6 40l14 4M6 48l14-2M58 40l-14 4M58 48l-14-2" stroke="#8f8896" stroke-width=".9"/><path d="M12 22C14 10 30 6 42 11c8 3 10 9 6 11-8-6-26-7-36 0z" fill="#c8102e"/><path d="M29 9l2-6 3 6z" fill="#c8102e"/>'],
    // il cesto delle baguette
    ['baguette', 62, 72, '<g stroke="#c5862f" stroke-width="1"><path d="M22 44L14 8c4-6 10-6 12 0l6 34z" fill="#e6a94a"/><path d="M30 44L32 4c3-5 10-5 11 1l-3 40z" fill="#eeb75a"/><path d="M38 44L50 10c5-4 10-1 9 5L46 46z" fill="#e2a243"/></g><path d="M17 16l8 4M18 26l9 4M34 14l8 3M34 26l7 3M49 19l6 5M45 29l6 5" stroke="#b9741f" stroke-width="2" stroke-linecap="round"/><path d="M8 40h46l-5 28c-.5 3-2 4-5 4H18c-3 0-4.500-1-5-4z" fill="#a8743f"/><path d="M10 48h42M11 56h40M13 64h36M18 41l2 30M31 41v30M44 41l-2 30" stroke="#82562a" stroke-width="2" fill="none"/><path d="M6 38h50v5H6z" fill="#c99456"/>'],
    // la piramide di macaron
    ['macaron', 62, 72, '<g>' + [[31, 8, '#d9364a'], [22, 20, '#f2b134'], [40, 20, '#8b6fc7'], [13, 33, '#3fae7a'], [31, 33, '#f48fb1'], [49, 33, '#4f7fe0'], [13, 46, '#f2b134'], [31, 46, '#8b6fc7'], [49, 46, '#d9364a']].map(([x, y, c]) => `<path d="M${x - 9} ${y + 3}c0-5 4-8 9-8s9 3 9 8z" fill="${c}"/><rect x="${x - 8.500}" y="${y + 3}" width="17" height="2.600" rx="1.300" fill="#fff4e4"/><path d="M${x - 9} ${y + 5.600}h18c0 4-4 6-9 6s-9-2-9-6z" fill="${c}"/>`).join('') + '</g><path d="M6 60h50l-4 5H10z" fill="#f4efe6" stroke="#cfc6b4" stroke-width="1"/><path d="M27 65h8v5h-8z" fill="#e6dfd0"/><path d="M20 70h22v2.500H20z" fill="#cfc6b4"/>'],
    // la tazza di caffè con il cornetto
    ['caffe', 72, 62, '<path d="M24 8c4 5-4 7 1 13M36 4c4 6-4 9 1 17M48 8c4 5-4 7 1 13" fill="none" stroke="#b7c3da" stroke-width="2.400" stroke-linecap="round"/><path d="M12 26h50c0 18-10 28-25 28S12 44 12 26z" fill="#fff" stroke="#cdd5e6" stroke-width="1.500"/><path d="M14 30h46" stroke="#2447c9" stroke-width="3"/><path d="M16 38h42" stroke="#d0222f" stroke-width="1.500"/><ellipse cx="37" cy="27" rx="23" ry="4" fill="#b07a48"/><path d="M60 30c9-2 12 3 10 8s-8 8-13 7" fill="none" stroke="#cdd5e6" stroke-width="3"/><ellipse cx="37" cy="57" rx="30" ry="4.500" fill="#eef1f8" stroke="#cdd5e6"/><path d="M2 56c0-8 6-13 14-12s12 6 12 12c-3 2-5 0-6-2-2 3-4 4-6 4s-4-1-6-4c-1 2-5 4-8 2z" fill="#e8a53c" stroke="#b9741f" stroke-width="1"/><path d="M11 46c2 4 2 8 0 11M20 46c-2 4-2 8 0 11" stroke="#b9741f" stroke-width="1.200" fill="none"/>'],
    // il galletto
    ['gallo', 62, 72, '<path d="M34 42c-2-14 2-20 6-26 2-3 8-2 9 2 2 8 0 14-2 18 6 3 8 8 8 12-4 14-18 18-28 14C16 58 14 46 16 40c2 6 6 8 10 8-2-6 2-8 8-6z" fill="#e8772a"/><path d="M16 40C4 34 4 20 12 14c0 8 4 12 8 14-6-8-2-18 6-20-4 8 0 14 4 18-2-7 2-12 8-12-4 6-3 12 0 18-4 4-10 8-22 8z" fill="#2447c9"/><path d="M40 16c0-6 4-8 6-4 2-5 8-3 6 1 4-1 5 4 1 5z" fill="#d0222f"/><path d="M50 22l10 2-9 3z" fill="#f2b134"/><path d="M49 27c3 4 2 8-1 8s-3-4-2-7z" fill="#d0222f"/><circle cx="44.500" cy="21" r="1.800" fill="#1c2147"/><path d="M32 60v10M42 60v10M28 71h8M38 71h8" stroke="#c99034" stroke-width="2.600" stroke-linecap="round"/><path d="M28 46c6 6 14 8 20 4" fill="none" stroke="#c45f1a" stroke-width="1.600"/>'],
  ];
  const figure = () => FIGURE.map(([n, w, h, d]) => `<span class="fig fig-${n}"><svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${d}</svg></span>`).join('');

  /* ---------- i fuochi d'artificio del 14 luglio ---------- */
  function fuochi() {
    const colori = ['#2447c9', '#d9364a', '#f2b134', '#8b6fc7', '#3fae7a'];
    let o = '';
    [[60, 52, 34, 0, 0], [300, 46, 40, 1, .25], [180, 26, 24, 2, .5], [36, 132, 20, 3, .7], [326, 130, 22, 4, .9]].forEach(([x, y, raggio, c, ritardo]) => {
      let g = '';
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * Math.PI * 2;
        g += S(`M${f(x + Math.cos(a) * raggio * .42)} ${f(y + Math.sin(a) * raggio * .42)}L${f(x + Math.cos(a) * raggio)} ${f(y + Math.sin(a) * raggio)}`, colori[c], 2.6);
        g += C(x + Math.cos(a + .22) * raggio * .72, y + Math.sin(a + .22) * raggio * .72, 1.6, colori[(c + 2) % 5]);
      }
      o += `<g class="botto" style="animation-delay:${ritardo}s;transform-origin:${x}px ${y}px">${g}</g>`;
    });
    return `<svg class="fuochi" viewBox="0 0 360 170" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${o}</svg>`;
  }

  return { sorte, momento, stagione, meteo, METEO_FRASE, scena, provenza, motivo, figure, fuochi };
})();
