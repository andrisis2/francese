/* Français — il Tour de France: un anno di corso come un giro della Francia,
   una tappa per modulo. Contorno da Natural Earth (world-atlas, pubblico dominio),
   cartoline disegnate in SVG. */
'use strict';

const GIRO = (() => {
  const MAPPA = {w: 334, h: 320, d: 'M173.7 6L175.6 10L175.1 13.7L177.4 14.8L179.5 17.5L181.7 18.4L183.5 16.4L187 15.7L189.1 18.1L190.1 23.8L192.1 24.9L194.9 24L195.1 25L197.5 25.3L199.4 31L200.7 29.4L203.8 30.1L206.2 29.5L208.8 32.3L210.4 32.3L208.9 36.4L210.1 36.4L210.7 38.5L208.9 39.9L208.9 41.2L216.3 42.5L220.5 40.8L221 37.8L223.9 35.3L225.2 36L223.2 41.7L225 43.2L224.6 46.9L227.3 46.9L231.7 50.4L233.6 50.2L234.6 51.1L234.5 52.7L236.8 53L238 56.3L244.6 54.7L248.3 56.8L249 58.1L254.1 56.3L257.5 57.7L258.5 57.3L261.1 58.6L262.6 60.8L262.1 61.8L265.3 65.3L265.5 67.1L267.9 67.4L268.3 65.4L269.9 65.5L272 66.3L272.8 68.7L273.7 67.6L277.8 68.8L280.4 66.7L282.2 67.3L283.2 69.5L285.7 70.9L291.8 70.9L298.1 73.4L295.7 78.2L293 79.8L289.6 84.3L288.2 93L284.5 100.2L285.4 104.7L283 113.1L284.7 117L282.4 118.3L282.5 119.8L280.9 120L280.3 121.8L277 122.3L275.5 121.5L275.8 120L271.3 120L271.6 121.1L268.9 124.3L271.9 123.8L272.8 124.7L270.9 126.3L270.9 127.7L265 133L264.5 134.8L259.6 137.2L259.3 143.1L252.5 148.7L253.1 149.7L251.1 153.9L252.9 155.4L251.9 159.4L248.9 160.8L249 163L253 162.4L256 159.5L254.6 157.2L255.8 155.3L260.5 153L263.4 152.7L267.2 154L266.4 156.2L268 158.6L266.8 162.9L269 163.6L268.5 165.5L269.9 165.6L272.3 169.5L270.7 171.7L267.5 172.7L267.3 176.1L271 178.5L271.4 182.7L275.4 185.8L273 192.1L270.9 192.2L268.4 194.7L266.1 193.8L263.1 195.6L264.2 197.7L265.7 198.4L266.2 201.8L272 204.5L273 208.8L270.9 208.9L270.6 210.7L268.2 213.6L270 216.7L269 219.2L271.4 222.9L272.8 222.9L279.1 226.6L286.2 225L285.8 226L287 228.4L282.6 234.1L282.1 238.1L280.3 238.2L279.1 240.5L277.4 240.3L276.5 241.7L275.1 241.5L274.9 244.7L273.7 244.2L272.6 245.3L270.9 245.1L269.4 248.7L265.9 249.3L265.7 251.1L262.8 253.7L265.1 253.5L264.4 256.2L259.1 257.4L258.1 259.3L255.5 258.4L253.8 258.9L253.8 261.1L252 261.2L252.8 260.6L252.3 259.5L250.5 259.8L248.6 258L247.3 258.4L248.9 259.7L246.7 260.8L245.1 259.7L245.8 258.8L242.8 256.5L241.4 257.1L239.5 255.5L235.6 255.4L236.1 253.7L234.4 251L233.2 251.8L228.7 251.6L228.6 249.3L231.8 248.6L232.9 247L232.8 246.3L231 246.8L228.6 244.5L229.1 248.6L225.1 248.9L225.1 250.7L225.8 250.6L224.8 251.4L222.7 248.8L221.3 243.9L222.4 248.8L224.1 250.6L223.4 251.3L219 250.8L218.8 248.6L217.3 247.8L209.6 247.3L208.4 244.7L205.1 245.1L197.8 250.3L195.4 253.3L191.1 253.9L186.6 258.8L185 264L185 274L185.3 276.3L187.2 277.2L188.1 280.2L186.6 280.5L184.7 279.1L182.7 279L177.4 281L176.3 282.1L176.8 283.2L174.7 282.7L173.8 283.6L168.3 280.3L165.2 280.7L163.4 282.8L162.2 282.9L160.7 280.1L155.9 278.3L157.1 276.1L156.2 274.6L151.9 273.3L150.6 273.6L149.8 275.1L147.8 271.5L143.6 271.5L142.3 269.5L138.6 269.1L134.3 267.1L132.8 267.3L132.5 272.2L127.4 272.3L126.2 271.1L124.5 272.7L122.1 270.9L117.6 272.2L115.8 271.2L114.9 268.7L113.3 269L111.4 267.2L109.2 268.8L106.7 268.3L105.9 269.4L102.2 265.8L101.8 263.9L97.7 263.9L93.2 262.1L89.7 260L90.2 258.7L88.9 259.3L88.5 261.1L86.5 260.8L85.8 259.6L87.6 256.9L87.7 254.5L84.7 253.2L83.1 254.5L82.4 253.6L81.8 252.6L80.1 253L79 250.3L83.5 248.2L86.1 243.9L90.4 221L90.9 212.9L92.4 209.5L95.5 209.3L95.1 207.8L92.8 205.9L90.8 210.6L94.3 181.3L95.1 180.7L95.4 182.6L101.7 188.5L102.6 194.2L106.2 199.3L106.4 202L106.6 199.6L105.4 198.1L107.6 198.9L104 195.7L102.7 187.4L101 183.7L94.7 177.9L91.1 176.3L91.5 173.7L92.9 173.3L96.8 176.1L93.6 173L93.2 171.4L95.1 169.8L94.1 166.6L94.9 166.9L95.4 165.8L93.2 162.2L91.9 161.6L94.1 159L94.1 157.6L92.6 156.8L91.3 158.2L88.7 156.1L86.7 156.3L86 154.2L82.8 153.5L79.8 151.6L79.3 150.3L79.1 151.5L77.8 147L72 141.2L71.9 138.5L74.9 134.3L74 132.6L69.3 131L71 130.2L71.3 126.6L76.2 126.4L78.9 128.6L80.6 128.8L74.4 125.4L71.4 125.6L68.5 127.7L66.5 126.4L65.5 127.1L62.7 126L65.1 125.7L64.1 124.4L63.7 125.3L62.4 123.3L64.2 122.3L65 123L66 122L64.8 121.8L63.8 119.9L66.7 119.4L61 119.2L62 117.9L59.7 119.5L56.7 119.7L54.7 117.8L58.4 118L59.6 116.3L59.2 115.1L59.1 116.4L57.3 115.1L54.5 116.6L53.2 114.4L54.1 117.6L52.9 116.6L52.6 117.2L52.5 116.3L52.4 117.1L50 116.5L50.9 120.3L49.9 120.3L49.8 117.1L48.3 115.2L50.1 112.3L48.5 111.8L49.2 112.9L47.8 114.7L44.9 113.4L46.5 113.6L44.9 112.9L46.5 110.5L44.3 112.1L44.7 112.7L42.9 113.2L41.1 110.8L36.8 109.7L34.1 110.1L32.2 107.3L31.1 106.8L31.1 108L30 108.4L27.9 106.2L28.4 107.9L26.7 107.8L27.5 108.8L26.7 109.7L22.6 109.9L23.2 108.1L21.3 104.5L19.1 102.9L18.3 103.6L14.8 102.5L15.5 101.4L24.5 100.4L24.1 97.6L22.5 96.4L20.2 96.1L18.6 98.2L18.8 95.8L17 95.3L18.2 94.6L18.5 93L19.5 94.4L26.7 94.1L23.7 93.6L24.9 92.3L20.8 93.2L24.5 90.1L17.7 92.7L14.3 93L14 87.3L16 85.4L18.1 85.8L17.5 84.7L19.2 84.8L18.5 83.8L20.7 83.8L23.3 82.3L24.1 83.5L26.6 83.2L27 81.9L29.4 82.1L31.4 80.6L31.8 83L33.1 82.3L34.1 83.8L33.9 82.1L34.4 82.6L34.9 80.6L39.9 82.2L40 80.6L41.1 80.4L40 78.8L41.4 77.1L44 78.2L47.6 76.1L47.9 78.7L49.5 76.5L50.9 76.5L49.9 79.7L52.3 77.6L51.7 78.8L54.2 79.5L53.9 80.6L59.6 87.7L59.8 86.7L61.1 86.6L64.5 83.6L64 83.2L66.2 83.2L67.7 81.6L68.5 82.6L67.4 83.8L69.1 83.2L70 85.3L70.4 84.3L70.8 85.3L71.9 84.5L71.5 83.6L73.4 83.2L75 87.5L76 86.9L74 83.4L75.8 81.6L78 81.2L77.7 83.5L79.1 84.3L88.7 83.4L86.8 82.8L84.4 80.2L83.3 76.9L84.6 74.2L84.4 71.6L85.4 71.1L83.5 71.2L83.2 68.9L84.1 67.6L83.1 65.3L84.5 65L82.8 65.2L81.2 60.8L80.9 61.4L78.6 60L78.6 57.8L77.1 55.3L78.2 52.5L75.8 50.6L76 49.2L83.1 51.5L87.6 49.5L90.8 50.1L91.5 52.3L89.8 54.4L92.7 59L92.5 60.8L93.9 61.2L94.6 59.7L97.8 59.7L109.4 61.3L113.7 63.2L118.7 61.5L122 59L127.5 57.8L129.2 56.5L125.9 57.6L121.6 56.9L120.1 55.8L122.5 49.8L131.5 44.9L145.2 41.1L150.3 36.5L151.8 33.6L155.1 34.4L152.2 31.6L152.4 29.4L153.7 28.7L152.5 27.6L153.7 23.1L152.7 18.9L153.7 15.4L153.1 12.9L160.5 8.8ZM306.1 287.3L305.7 286.2L308.8 285.3L306.9 283.9L307.1 282.8L305.8 283.2L305.7 282L308.2 280.3L309.3 275.5L310.6 276.2L311.3 274.7L316.1 273.3L318.2 270.7L320.8 271L322.1 272.5L323.2 270.2L322.3 267.3L323.6 264.5L323.2 262.1L324.9 261.7L325.8 262.5L326.2 268.5L325.3 273.6L327.3 276.7L327.9 289.3L324.4 295.4L324.4 303.2L323.2 306L321.8 306.3L323.3 307.2L321.4 308.8L321.6 310.7L320.2 311.4L320.2 312.7L321.1 312L320.2 314L317.7 312.8L318.3 311.8L317.1 311L317.4 310.3L316.5 311L311.2 308L311.2 305.3L313.9 303.6L308.1 301.8L310.9 299.4L310.1 298.8L311.1 298.4L311.3 296.8L310 296L307.1 297L306.6 294.9L308.1 294.6L308.2 293.5L310.1 292.1L309 290.5L306 289L306.8 288.6ZM91.7 169L92.7 170.4L92 173.1L88.3 167.6L87.6 165.5L88.3 165.6L91.1 167.1ZM50.2 125L51.4 125.3L50.6 126.1L47.8 125.6L47.1 123.8L47.4 123ZM90.4 162.2L85.5 160.6L84.3 159.2L85.6 159.4L85.7 160.1L87.6 159.6L87.2 160.1L89.8 160.6Z'};
  const PUNTI = [[277.7,240],[236.1,252.7],[223.8,232.1],[169.9,255.6],[150,243.2],[105.7,203.9],[84.5,128.5],[85.4,83.5],[142.5,58.2],[185.5,20.5],[288.2,85.4],[224.5,174.8],[170,76.6]];

  /* ---------- pezzi comuni delle cartoline (120 × 80) ---------- */
  const sky = (a = '#a9dbf7') => `<rect width="120" height="80" fill="${a}"/>`;
  const sole = (x, y, r = 7, c = '#ffd23f') => `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="${c}" opacity=".3"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const nube = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 6h22a5 5 0 0 0 0-10a7 7 0 0 0-12-3a6 6 0 0 0-10 5a4 4 0 0 0 0 8z" fill="#fff" opacity=".92"/>`;
  const acqua = (y, c = '#3d8ebf') => `<rect y="${y}" width="120" height="${80 - y}" fill="${c}"/><path d="M5 ${y + 6}q4-2 8 0M34 ${y + 13}q4-2 8 0M66 ${y + 5}q4-2 8 0M92 ${y + 14}q4-2 8 0M104 ${y + 7}q4-2 8 0" stroke="#fff" stroke-width="1.1" fill="none" opacity=".65"/>`;
  const R = (x, y, w, h, c, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"${rx ? ` rx="${rx}"` : ''}/>`;
  const P = (d, c, e = '') => `<path d="${d}" fill="${c}" ${e}/>`;
  const L = (d, c, w, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
  const fin = (x, y, n, passo, c = '#5d6c86', w = 2.6, h = 4) => Array.from({length: n}, (_, i) => R(x + i * passo, y, w, h, c, .6)).join('');
  const palma = (x, y, h) => L(`M${x} ${y}q3-${h * .5} 1-${h}`, '#9a6b3d', 2.4) +
    P(`M${x + 1} ${y - h}q-7-6-13 0q7-2 12 2zM${x + 1} ${y - h}q6-7 13-1q-7-1-12 3zM${x + 1} ${y - h}q-1-9-9-9q6 3 7 10zM${x + 1} ${y - h}q3-8 10-7q-6 2-8 9zM${x + 1} ${y - h}q-9 1-10 8q4-6 11-6z`, '#3f8f4a');
  const casetta = (x, y, w, h, muro, tetto) => R(x, y, w, h, muro) + P(`M${x - 1} ${y}L${x + w / 2} ${y - h * .34}L${x + w + 1} ${y}z`, tetto);

  const VIGNETTE = [
    // Nice: la Promenade des Anglais
    () => sky('#9ed6f6') + sole(98, 13, 8) + nube(52, 12, .7) +
      P('M0 40Q26 22 58 34T120 30V46H0z', '#9bbd85') +
      P('M48 42H120V80H80C72 66 62 52 48 46Z', '#1fa6c4') +
      L('M64 52q4-2 8 0M92 60q4-2 8 0M104 50q4-2 8 0M86 72q4-2 8 0', '#fff', 1.1, 'opacity=".7"') +
      P('M42 46C58 54 72 68 80 80H62C56 70 46 58 34 50z', '#ded4c3') +
      P('M0 50H36C48 58 56 70 62 80H0z', '#f2e8d0') +
      casetta(2, 32, 13, 18, '#f6e2c4', '#c65a3c') + casetta(17, 28, 14, 22, '#fdf3e6', '#c65a3c') + R(33, 32, 16, 18, '#f8e9d8') +
      P('M36 32c0-8 4-13 5-13s5 5 5 13z', '#e58b94') + R(40.4, 15, 1.2, 5, '#b86b72') + fin(4, 37, 2, 6) + fin(19, 34, 2, 7) + fin(19, 42, 2, 7) + fin(35, 37, 3, 4.4) +
      palma(12, 68, 18) + palma(38, 62, 15) + R(22, 66, 6, 4, '#2f6fc4', 1) + R(31, 70, 6, 4, '#2f6fc4', 1) +
      P('M66 66q6-7 12 0z', '#d0424f') + L('M72 66v7', '#7a5b40', 1) + P('M100 52l7 10h-9z', '#fff') + P('M96 63h13l-2 3h-9z', '#2a4a8a'),
    // Marseille: il Vieux-Port e Notre-Dame de la Garde
    () => sky('#a6dbf8') + sole(18, 14, 8) + nube(46, 8, .8) +
      P('M44 50L72 24L94 18L120 36V52H44z', '#e3d6b8') + P('M80 24L94 18L106 28L92 34z', '#c9bb98') +
      R(83, 12, 18, 9, '#efe4cc') + L('M84 15h16M84 18h16', '#b9845a', 1) + R(86, 4, 5, 9, '#efe4cc') + P('M94 12c0-6 6-6 6 0z', '#efe4cc') + '<circle cx="88.5" cy="2.6" r="2" fill="#f2c23a"/>' +
      casetta(0, 34, 14, 18, '#f2d6a2', '#b45a3a') + casetta(15, 38, 12, 14, '#eab08c', '#a94f37') + casetta(28, 32, 13, 20, '#f7e7c4', '#b45a3a') + R(42, 40, 13, 12, '#e9c9a0') + R(56, 42, 16, 10, '#f3dab2') +
      fin(3, 39, 2, 5) + fin(31, 37, 2, 5) + fin(31, 44, 2, 5) + fin(18, 42, 2, 5) +
      acqua(52, '#2f7fae') +
      [[14, 60, '#fff'], [44, 68, '#f4f4f4'], [78, 62, '#e94f4f'], [100, 72, '#fff']].map(([x, y, c]) => P(`M${x - 12} ${y}h24l-4 5h-16z`, c) + L(`M${x} ${y}v-20`, '#5c5a64', 1) + P(`M${x + 1} ${y - 19}l9 15h-9z`, '#fdfbf5')).join('') +
      P('M2 80v-4h116v4z', '#c9b89a'),
    // Avignon: il ponte spezzato e il Palazzo dei Papi
    () => sky('#b6def7') + nube(12, 10) + nube(84, 18, .7) +
      P('M0 46Q30 34 60 40T120 36V56H0z', '#8fb06c') +
      R(8, 22, 44, 22, '#e9d6ab') + R(10, 12, 10, 32, '#e2cc9c') + R(40, 14, 11, 30, '#e2cc9c') + L('M8 22h44M10 12h2v-3h2v3h2v-3h2v3h2M40 14h2v-3h2v3h2v-3h2v3h3', '#e2cc9c', 1.6) +
      fin(14, 27, 6, 6, '#7b6440', 2, 6) + fin(13, 17, 2, 4, '#7b6440', 2, 4) + fin(43, 19, 2, 4, '#7b6440', 2, 4) +
      acqua(56, '#3f8fbd') +
      P('M0 44H88v7H0z', '#ecdcb4') + L('M0 44H88', '#c9b07d', 1.4) +
      P('M0 51h88v5c-2 0-3-1-4-2c-2 9-18 9-20 0c-1 2-4 2-5 0c-2 9-18 9-20 0c-1 2-4 2-5 0c-2 9-18 9-20 0c-3 2-6 2-8 1c-2 3-6 4-6 4z', '#e0cc9e') +
      R(2, 51, 5, 18, '#d8c290') + R(29, 51, 5, 18, '#d8c290') + R(57, 51, 5, 18, '#d8c290') + R(83, 51, 5, 14, '#d8c290') +
      R(44, 34, 12, 10, '#f1e2bd') + P('M43 34l7-5l7 5z', '#9b6a45') + R(48, 37, 4, 5, '#8a6a40', 2) +
      [66, 73, 80].map((x, i) => `<circle cx="${x}" cy="36" r="2" fill="#f0c9a0"/>` + P(`M${x - 2.4} 44l1-6h2.8l1 6z`, ['#d0424f', '#2f5fc4', '#e2a21f'][i])).join('') + L('M67 40h5M74 40h5', '#f0c9a0', 1),
    // Carcassonne: la cittadella
    () => sky('#c8dcf6') + sole(100, 16, 7) + nube(10, 12, .9) +
      P('M0 60Q28 34 60 40T120 48V80H0z', '#a6b66a') +
      R(14, 34, 92, 18, '#d9c59c') + L('M14 34h4v-3h4v3h4v-3h4v3h4v-3h4v3h4v-3h4v3h4v-3h4v3h4v-3h4v3h4v-3h4v3h4v-3h4v3h4v-3h4v3h4v-3h4v3h4v-3h4v3h4', '#d9c59c', 2) +
      [[14, 28], [30, 22], [48, 30], [68, 20], [86, 28], [104, 24]].map(([x, y], i) => R(x - 5, y, 10, 52 - y, i % 2 ? '#cdb787' : '#d3bf94') + P(`M${x - 7} ${y}L${x} ${y - 14}L${x + 7} ${y}z`, i % 3 === 1 ? '#a0512f' : '#4d5b7a') + R(x - 1, y + 6, 2, 4, '#6b5433', 1)).join('') +
      R(54, 40, 10, 12, '#7b6039', 4) +
      P('M0 62Q40 50 120 62V80H0z', '#7a9a4a') + [62, 68, 74].map((y, j) => L(`M${-4 + j * 3} ${y}Q60 ${y - 10 + j * 2} 124 ${y}`, '#5b7a34', 1.6, 'stroke-dasharray="2.5 4"')).join(''),
    // Toulouse: la città rosa, Saint-Sernin e gli aerei
    () => sky('#bfe0f8') + nube(70, 8, .8) +
      L('M88 22L114 12', '#fff', 1.4, 'opacity=".8" stroke-dasharray="4 3"') + P('M74 27l13-6l4 1l-5 4l8-1l1 2l-10 3l-3 6h-2l1-6l-6 1l-2 3h-2l1-5z', '#f4f6fb') +
      R(10, 52, 24, 18, '#d9786a') + [46, 38, 30, 23].map((y, i) => R(14 + i * 1.6, y, 16 - i * 3.2, 8, i % 2 ? '#d06c5e' : '#e18a77') + fin(16 + i * 2, y + 2, i < 2 ? 3 : 2, 4.4, '#8a3b32', 1.8, 4)).join('') + P('M18.4 23h7.2L22 8z', '#8c4a40') + L('M22 8V4', '#555', .8) +
      R(36, 46, 68, 24, '#e79a84') + R(36, 42, 68, 5, '#f2e6da') + P('M58 42l12-8l12 8z', '#f2e6da') + [40, 46, 52, 58, 64, 70, 76, 82, 88, 94, 100].map(x => R(x - .9, 48, 1.8, 16, '#fbf3ea')).join('') + fin(41, 50, 5, 12, '#7d3b35', 4, 6) + fin(41, 60, 5, 12, '#7d3b35', 4, 8) +
      P('M0 70H120V80H0z', '#d7cdbd') + R(106, 56, 10, 14, '#d9786a') + P('M105 56l6-6l6 6z', '#9c4d40') + L('M5 76h110', '#bfb3a0', 1),
    // Bordeaux: il castello tra le vigne
    () => sky('#bfdcf6') + sole(20, 15, 7) + nube(80, 9, .9) +
      P('M0 44Q30 36 60 40T120 38V56H0z', '#a9c277') +
      R(40, 30, 40, 18, '#f1e4c2') + P('M38 30l6-9h32l6 9z', '#5a6582') + [36, 84].map(x => R(x - 4, 24, 8, 24, '#e8d8b2') + P(`M${x - 6} 24L${x} 8L${x + 6} 24z`, '#4a5575')).join('') +
      fin(45, 34, 6, 6, '#6e7f9c', 3, 6) + R(56, 38, 8, 10, '#8a6a45', 4) +
      P('M0 48H120V80H0z', '#94ae55') +
      [-60, -30, 0, 30, 60, 90, 120, 150, 180].map(x => L(`M60 46L${x} 80`, '#5f7d35', 2.4, 'stroke-dasharray="3 3"')).join('') +
      '<g fill="#6a2f7a">' + [[14, 66], [19, 66], [24, 66], [16.5, 70], [21.5, 70], [19, 74]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('') + '</g>' + P('M19 62c2-6 8-6 9-3c-3 0-6 1-9 3z', '#4f8a3a') +
      P('M94 62c6-3 14-3 18 0v12c-4 3-12 3-18 0c-2-4-2-8 0-12z', '#a96d3c') + L('M94 65c6 2 12 2 18 0M94 71c6 2 12 2 18 0', '#6e4426', 1.4),
    // Nantes: Jules Verne, il pallone e il castello dei duchi di Bretagna
    () => sky('#cfe3fa') + nube(8, 22, .8) + nube(92, 40, .6) +
      P('M24 6c9 0 15 6 15 14c0 9-9 16-12 20h-6c-3-4-12-11-12-20c0-8 6-14 15-14z', '#d0424f') + P('M24 6c4 0 6 6 6 14s-3 16-4 20h-4c-1-4-4-12-4-20s2-14 6-14z', '#f6efe0') + L('M21 40l1 6M27 40l-1 6', '#5a4a3a', .8) + R(20.5, 46, 7, 5, '#8a5a30', 1) +
      R(46, 34, 66, 22, '#ece5d8') + [46, 70, 112].map(x => R(x - 7, 28, 14, 28, '#f4efe4') + P(`M${x - 9} 28L${x} 14L${x + 9} 28z`, '#5c6a80')).join('') +
      P('M76 34l8-10l8 10z', '#5c6a80') + fin(54, 40, 2, 6, '#6a7486', 3, 6) + fin(78, 40, 4, 7, '#6a7486', 3, 6) + R(94, 44, 8, 12, '#7b6d5a', 4) +
      P('M40 56h80v4H40z', '#c9c0ae') +
      acqua(60, '#4a93bd'),
    // Le Mont-Saint-Michel con l'alta marea
    () => sky('#d5e4f7') + sole(20, 20, 8, '#ffcf6e') + nube(76, 12, .9) +
      acqua(54, '#6ba7c9') +
      P('M24 62L36 48L46 46L52 36H70L76 44L86 50L98 62z', '#8b9b64') +
      P('M30 62h62l-4-10l-10-2l-4-8H48l-4 8l-10 3z', '#d5c3a1') +
      [[40, 52], [48, 47], [72, 48], [82, 52]].map(([x, y]) => casetta(x - 4, y, 8, 8, '#e8dcc3', '#6b7386')).join('') +
      R(46, 30, 30, 14, '#e2d3b2') + P('M46 30l6-6h18l6 6z', '#6b7386') + R(55, 18, 12, 12, '#dbcaa4') + P('M55 18l6-8l6 8z', '#596276') + L('M61 10V1', '#596276', 1.6) + '<circle cx="61" cy="1.6" r="1.6" fill="#f2c23a"/>' +
      fin(49, 33, 7, 4, '#7a6a4c', 1.8, 6) + R(28, 60, 66, 3, '#b9a786') +
      L('M40 70h16M62 74h22M48 77h10', '#e8f1f7', 1.4, 'opacity=".7"') + P('M0 68q14-4 30 2v10H0z', '#93b05c') +
      [[8, 72], [18, 74]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4.6" ry="3.2" fill="#fdfaf2"/><circle cx="${x + 4.6}" cy="${y - .8}" r="1.8" fill="#3b3940"/>`).join(''),
    // Rouen: la cattedrale come la dipingeva Monet
    () => sky('#c9dcf6') +
      '<g opacity=".9">' + [[10, 14, '#f7d9c4'], [104, 10, '#f4c9d4'], [20, 40, '#fbe6b8'], [100, 46, '#cfe0f4'], [112, 26, '#fbe6b8'], [8, 58, '#d9cdee']].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" fill="${c}"/>`).join('') + '</g>' +
      R(30, 30, 60, 46, '#e9c9b4') + R(24, 14, 18, 62, '#dcb8bd') + R(78, 20, 18, 56, '#cfb3cd') +
      P('M24 14l9-12l9 12z', '#b08aa8') + P('M78 20l9-14l9 14z', '#9d93c4') + P('M42 30l18-16l18 16z', '#f0d2a8') +
      '<circle cx="60" cy="38" r="8" fill="#7d8fc9"/><circle cx="60" cy="38" r="3.4" fill="#f5cf7a"/>' + L('M60 30v16M52 38h16M54.4 32.4l11.2 11.2M65.6 32.4L54.4 43.6', '#e9c9b4', .9) +
      P('M50 76V60q10-18 20 0v16z', '#8a74a8') + P('M54 76V63q6-10 12 0v13z', '#5f5788') + [28, 36, 82, 90].map(x => P(`M${x - 2} 34v-9q2-4 4 0v9zM${x - 2} 52v-9q2-4 4 0v9zM${x - 2} 70v-9q2-4 4 0v9z`, '#8d7fb0')).join('') +
      '<g stroke-width="1.6" stroke-linecap="round" opacity=".75">' + L('M26 46h7M82 40h8M44 52h9M67 52h9M40 68h6M74 66h7', '#fbe8c8', 1.6) + L('M30 58h6M86 62h7M55 24h9', '#f2b7c0', 1.6) + '</g>' +
      P('M0 74H120V80H0z', '#c6b7a6'),
    // Lille: le case fiamminghe e la Braderie
    () => sky('#b9dbf5') + nube(84, 6, .7) +
      [[2, '#c0553f', 1], [24, '#e2a94e', 0], [46, '#b84a44', 1], [68, '#d7874e', 0], [90, '#a9433c', 1]].map(([x, c, g]) => R(x, 24, 22, 40, c) +
        (g ? P(`M${x} 24h3v-4h3v-4h3v-4h4v4h3v4h3v4h3z`, c) : P(`M${x} 24c2-6 6-6 7-10c2-4 2-6 4-6s2 2 4 6c1 4 5 4 7 10z`, c)) +
        L(`M${x} 38h22M${x} 50h22`, '#f6ead6', 1.6) + fin(x + 3, 28, 3, 6, '#f6ead6', 4, 7) + fin(x + 4, 29, 3, 6, '#4d5a73', 2, 5) + fin(x + 3, 41, 3, 6, '#f6ead6', 4, 7) + fin(x + 4, 42, 3, 6, '#4d5a73', 2, 5)).join('') +
      P('M0 64H120V80H0z', '#c9bfae') +
      [[6, '#2f5fc4'], [46, '#d0424f'], [86, '#2f8a5a']].map(([x, c]) => R(x + 2, 62, 1.6, 14, '#5a4a3a') + R(x + 26, 62, 1.6, 14, '#5a4a3a') + P(`M${x} 56h30v6q-2.5 3-5 0q-2.5 3-5 0q-2.5 3-5 0q-2.5 3-5 0q-2.5 3-5 0q-2.5 3-5 0z`, c) + L(`M${x + 6} 56v6M${x + 16} 56v6M${x + 26} 56v6`, '#fff', 2.4, 'opacity=".85"') + R(x + 3, 70, 24, 3, '#8a6a45')).join('') +
      P('M54 68h14l-1 4q-6 2-12 0z', '#23262f') + L('M55 68q6-4 12 0', '#23262f', 1.4) + P('M14 70l3-5l3 5zM20 70l3-6l3 6z', '#e8a83a'),
    // Strasbourg: la Petite France e la guglia rosa
    () => sky('#c3e0f7') + nube(10, 10, .9) +
      R(70, 22, 14, 34, '#d99a86') + R(71, 14, 4, 10, '#d99a86') + P('M75 24l4-22l4 22z', '#c57f6b') + '<circle cx="77" cy="34" r="4" fill="#8e5a4c"/>' +
      [[2, 30, 24, '#f7ecd6', '#8b4a36'], [28, 36, 20, '#f2d2b8', '#6c4a5a'], [88, 32, 30, '#fbf1dc', '#8b4a36']].map(([x, y, w, muro, tetto]) => R(x, y, w, 56 - y, muro) + P(`M${x - 2} ${y}L${x + w / 2} ${y - 14}L${x + w + 2} ${y}z`, tetto) +
        L(`M${x} ${y + 9}h${w}M${x} ${y + 18}h${w}M${x + 4} ${y}v${56 - y}M${x + w - 4} ${y}v${56 - y}M${x + 4} ${y}L${x + w / 2} ${y + 9}L${x + w - 4} ${y}M${x + 4} ${y + 18}l${w / 3} -9M${x + w - 4} ${y + 18}l-${w / 3} -9`, '#6e3f2b', 1.2) +
        fin(x + 7, y + 3, 2, w / 2 - 2, '#48617f', 3.4, 4.4) + fin(x + 7, y + 11, 2, w / 2 - 2, '#48617f', 3.4, 5)).join('') +
      R(48, 40, 20, 16, '#e9dcc4') + P('M47 40l11-9l11 9z', '#7a5a48') +
      P('M0 56h120v4H0z', '#b7a58c') + acqua(60, '#4f95b4') + [4, 10, 16, 30, 36, 92, 98, 104, 110].map((x, i) => `<circle cx="${x}" cy="55.5" r="2" fill="${i % 2 ? '#e0506a' : '#e87b3a'}"/>`).join(''),
    // Lyon: Fourvière, la Saône e il cinema dei Lumière
    () => sky('#bcdcf6') + sole(104, 14, 7) +
      P('M0 46Q30 20 62 30T120 44V58H0z', '#7fa45f') +
      R(36, 18, 30, 16, '#f4efe2') + [36, 62].map(x => R(x - 3, 10, 7, 24, '#f7f3e8') + P(`M${x - 4} 10l4.5-7l4.5 7z`, '#c7bda8')).join('') + P('M40 18l11-8l11 8z', '#e7dfcc') + fin(42, 24, 4, 5.6, '#8c8370', 2.6, 8) +
      [[0, '#e9a35b'], [14, '#f2cf86'], [28, '#dd7f6a'], [42, '#f6e2b8'], [56, '#e7b06c'], [70, '#d9705f'], [84, '#f0c77e'], [98, '#e59a63'], [112, '#f5dfb4']].map(([x, c], i) => R(x, 40 + (i % 3) * 2, 14, 18, c) + P(`M${x} ${40 + (i % 3) * 2}l7-4l7 4z`, '#a5563f') + fin(x + 2.5, 45 + (i % 3) * 2, 2, 6, '#6b4a55', 2.6, 4) + fin(x + 2.5, 51 + (i % 3) * 2, 2, 6, '#6b4a55', 2.6, 4)).join('') +
      P('M0 58h120v3H0z', '#b6a28a') + acqua(61, '#3f88ae') +
      '<g transform="translate(92 62)">' + R(0, 4, 18, 12, '#2b2f3f', 2) + '<circle cx="4" cy="2" r="4" fill="#2b2f3f"/><circle cx="14" cy="1" r="5" fill="#2b2f3f"/><circle cx="4" cy="2" r="1.4" fill="#aeb4c6"/><circle cx="14" cy="1" r="1.8" fill="#aeb4c6"/>' + P('M18 7l7-3v12l-7-3z', '#2b2f3f') + '</g>',
    // Paris: la tour Eiffel, la Senna e il Sacré-Cœur
    () => sky('#a9d6f7') + nube(12, 10, .9) + nube(88, 24, .7) +
      P('M0 52Q14 34 30 36T58 52z', '#8cae6e') + R(18, 30, 14, 8, '#f8f4ea') + P('M20 30c0-7 3-10 5-12c2 2 5 5 5 12z', '#f8f4ea') + R(13, 34, 5, 5, '#f8f4ea') + R(32, 34, 5, 5, '#f8f4ea') +
      P('M44 62Q56 44 57 22L59 6h2l2 16q1 22 13 40h-7q-3-9-9-9t-9 9z', '#9a6a4a') + L('M54 40h12M50 52h20M58 14h4', '#7a4f36', 1.8) +
      [[0, 18], [20, 14], [80, 20], [102, 18]].map(([x, h]) => R(x, 62 - h, 18, h, '#efe2c6') + P(`M${x} ${62 - h}l2-5h14l2 5z`, '#66748f') + fin(x + 3, 65 - h, 3, 5, '#5d6b86', 2, 3.6) + fin(x + 3, 72 - h, 3, 5, '#5d6b86', 2, 3.6)).join('') +
      P('M0 62h120v4H0z', '#cdb994') + acqua(66, '#3f8fbd') + P('M82 66h30v3c-4 0-5-1-5-1c-2 5-8 5-10 0c-2 5-8 5-10 0c0 0-1 1-5 1z', '#d9c59c') +
      P('M16 70h26l-4 5H20z', '#2b3a67') + R(22, 66, 14, 4, '#f4f6fb', 1) + fin(23, 67, 4, 3.2, '#3f6fa0', 2, 2),
  ];

  // Le tredici tappe, una per modulo
  const TAPPE = [
    {nome: 'Nice', dove: 'Provence-Alpes-Côte d’Azur', fr: 'La Promenade des Anglais longe la mer sur sept kilomètres.', it: 'La Promenade des Anglais costeggia il mare per sette chilometri.'},
    {nome: 'Marseille', dove: 'Provence', fr: 'Marseille est la plus ancienne ville de France.', it: 'Marsiglia è la città più antica di Francia.'},
    {nome: 'Avignon', dove: 'Provence', fr: 'Sur le pont d’Avignon, on y danse !', it: 'Sul ponte di Avignone si balla! (la canzoncina che tutti i francesi conoscono)'},
    {nome: 'Carcassonne', dove: 'Occitanie', fr: 'La cité de Carcassonne a plus de cinquante tours.', it: 'La cittadella di Carcassonne ha più di cinquanta torri.'},
    {nome: 'Toulouse', dove: 'Occitanie', fr: 'Toulouse, la « ville rose », est la capitale de l’aéronautique.', it: 'Tolosa, la «città rosa», è la capitale dell’aeronautica.'},
    {nome: 'Bordeaux', dove: 'Nouvelle-Aquitaine', fr: 'La région de Bordeaux est célèbre dans le monde entier pour ses vins.', it: 'La zona di Bordeaux è famosa in tutto il mondo per i suoi vini.'},
    {nome: 'Nantes', dove: 'Pays de la Loire', fr: 'Jules Verne est né à Nantes.', it: 'Jules Verne è nato a Nantes.'},
    {nome: 'Le Mont-Saint-Michel', corto: 'Mont-Saint-Michel', dove: 'Normandie', fr: 'À marée haute, le Mont devient presque une île.', it: 'Con l’alta marea il Mont diventa quasi un’isola.'},
    {nome: 'Rouen', dove: 'Normandie', fr: 'Claude Monet a peint la cathédrale de Rouen plus de trente fois.', it: 'Claude Monet ha dipinto la cattedrale di Rouen più di trenta volte.'},
    {nome: 'Lille', dove: 'Hauts-de-France', fr: 'La Braderie de Lille est l’un des plus grands marchés aux puces d’Europe.', it: 'La Braderie di Lille è uno dei più grandi mercatini delle pulci d’Europa.'},
    {nome: 'Strasbourg', dove: 'Alsace', fr: 'Strasbourg accueille le Parlement européen.', it: 'Strasburgo ospita il Parlamento europeo.'},
    {nome: 'Lyon', dove: 'Auvergne-Rhône-Alpes', fr: 'Les frères Lumière ont inventé le cinématographe à Lyon.', it: 'I fratelli Lumière hanno inventato il cinematografo a Lione.'},
    {nome: 'Paris', dove: 'Île-de-France', fr: 'La tour Eiffel devait être démontée après vingt ans.', it: 'La Tour Eiffel doveva essere smontata dopo vent’anni.'},
  ];

  const vignetta = i => `<svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${VIGNETTE[i]()}</svg>`;

  // La mappa: «fatte» tappe concluse, «ora» la tappa in corso (0…12) e quanto è avanzata (0…1)
  function mappa({ora = 0, avanzamento = 0, fatte = []} = {}) {
    const n = PUNTI.length;
    const da = PUNTI[ora], a = PUNTI[Math.min(n - 1, ora + 1)];
    const bx = da[0] + (a[0] - da[0]) * avanzamento, by = da[1] + (a[1] - da[1]) * avanzamento;
    let o = `<path class="g-terra" d="${MAPPA.d}"/>`;
    o += `<polyline class="g-via" points="${PUNTI.join(' ')}"/>`;
    o += `<polyline class="g-fatta" points="${PUNTI.slice(0, ora + 1).join(' ')} ${bx.toFixed(1)},${by.toFixed(1)}"/>`;
    PUNTI.forEach(([x, y], i) => {
      const cls = fatte.includes(i) ? 'fatta' : i === ora ? 'ora' : i < ora ? 'passata' : '';
      o += `<g class="g-tappa ${cls}" data-tappa="${i}"><circle cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y + 3.8}">${fatte.includes(i) ? '✓' : i + 1}</text></g>`;
    });
    // il ciclista in maglia gialla, col basco
    o += `<g class="g-ciclista" transform="translate(${bx.toFixed(1)} ${(by - 17).toFixed(1)}) scale(1.15)" aria-hidden="true">
      <circle cx="-8" cy="4" r="5.6" fill="none" stroke="#1c2147" stroke-width="1.8"/><circle cx="8" cy="4" r="5.6" fill="none" stroke="#1c2147" stroke-width="1.8"/>
      <path d="M-8 4L-3-4H5L8 4M-3-4L0 4H-8M0 4L5-4M-4-6h3M4-4l2-3h3" fill="none" stroke="#2447c9" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-4-6Q-2-13 4-12L7-5" fill="none" stroke="#f7c515" stroke-width="4.2" stroke-linecap="round"/><circle cx="5" cy="-16" r="3.4" fill="#f0c49c"/><path d="M1.4-17.6q3.4-4 7.8-.8z" fill="#c8102e"/></g>`;
    return `<svg class="giro-mappa" viewBox="0 0 ${MAPPA.w} ${MAPPA.h}" role="img" aria-label="Mappa del Tour de France">${o}</svg>`;
  }

  return {TAPPE, vignetta, mappa};
})();
