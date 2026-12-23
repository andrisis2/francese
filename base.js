"use strict";
/* Fondamenta dell'app: memoria, voce, confronto delle risposte, SRS, punti,
   navigazione e componenti comuni. Tutte le chiavi di localStorage iniziano con
   «francese_» perché il dominio è condiviso con altre app. */

const K = {
  corso:'francese_corso_v1', srs:'francese_srs_v1', set:'francese_settings_v1', att:'francese_activity_v1',
  extra:'francese_extra_v1', miei:'francese_miei_v1', errori:'francese_errori_v1'
};
const load = (k, d) => { try{ return JSON.parse(localStorage.getItem(k)) || d; }catch(e){ return d; } };
const save = (k, v) => { try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){ toast('Memoria piena: i progressi non si salvano.'); } };

let stato = load(K.corso, {cur:1, g:{}, test:{}});
let srs = load(K.srs, {});
const set = Object.assign({tema:'auto', rate:0.9, voce:'', ripasso:20}, load(K.set, {}));
const att = load(K.att, {});
const extra = Object.assign({xp:0, lampo:0, memory:0, scelte:[], dialoghi:{}, letture:{}, viste:{}}, load(K.extra, {}));
const miei = Object.assign({parole:[], frasi:[], verbi:[]}, load(K.miei, {}));
let errori = load(K.errori, []);
const salvaStato = () => save(K.corso, stato);
const salvaSrs = () => save(K.srs, srs);
const salvaExtra = () => save(K.extra, extra);
const salvaMiei = () => save(K.miei, miei);
const salvaSet = () => save(K.set, set);

let CORSO = null;   // corso.json
let DATI = null;    // dati.json (dialoghi, letture, cultura, grammatica…)

// ---------- utilità ----------
const app = document.getElementById('app');
const $ = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const add = (...n) => { n.forEach(x => x && app.appendChild(x)); return n[0]; };
const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a => a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
const sample = (a, n) => shuffle(a).slice(0, n);
const uniq = a => [...new Set(a)];
const plur = (n, uno, tanti) => `${n} ${n===1?uno:tanti}`;
const dataStr = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const oggi = () => dataStr(new Date());
const giornoN = () => Math.floor((Date.now() - new Date().getTimezoneOffset()*60000) / 86400000);

// ---------- icone ----------
const ICONE = {
  carte:'<rect x="7" y="3" width="13" height="16" rx="2"/><path d="M4 7v12a2 2 0 0 0 2 2h9"/>',
  penna:'<path d="M4 20l4-1L19 8a2.1 2.1 0 0 0-3-3L5 16z"/><path d="M14 7l3 3"/>',
  coniuga:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 5.5l1-.5v5M3.5 16.5c2-1.5 3 .5 0 3h3"/>',
  cuffie:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="5" height="6" rx="2"/><rect x="16" y="14" width="5" height="6" rx="2"/>',
  numeri:'<path d="M9 4L7 20M17 4l-2 16M4 9h17M3 15h17"/>',
  peso:'<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>',
  gioco:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  grafico:'<path d="M4 4v16h16"/><path d="M8 15l3-4 3 2 4-6"/>',
  libro:'<path d="M12 6c-2-2-5-2-8-1v13c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1z"/><path d="M12 6v13"/>',
  lampo:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  parla:'<path d="M4 5h11v9H9l-4 3v-3H4z"/><path d="M15 9h5v8h-1v3l-4-3h-4v-3"/>',
  virgolette:'<path d="M10 7H5v6h4c0 2-1 3-3 4M19 7h-5v6h4c0 2-1 3-3 4"/>',
  orecchio:'<path d="M6 9a6 6 0 0 1 12 0c0 4-4 5-4 8a3.5 3.5 0 0 1-6 2"/><path d="M9 9a3 3 0 0 1 6 0c0 2-2 2-2 4"/>',
  regole:'<path d="M6 3h12v18l-6-4-6 4z"/>',
  puzzle:'<path d="M9 4h4a2 2 0 1 0 4 0h3v5a2 2 0 1 0 0 4v7h-6a2 2 0 1 0-4 0H4v-6a2 2 0 1 0 0-4V4z"/>',
  salva:'<path d="M6 3h12v18l-6-4-6 4z"/>',
  giro:'<path d="M20 11a8 8 0 0 0-14-5L4 8M4 4v4h4M4 13a8 8 0 0 0 14 5l2-2M20 20v-4h-4"/>',
  ingranaggio:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  mappa:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  traduci:'<path d="M4 7h11l-3-3M20 17H9l3 3"/>',
  bersaglio:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONE[n]||''}</svg>`;

function btn(testo, onclick, cls){
  const b = $(`<button type="button" class="btn ${cls||''}">${testo}</button>`);
  b.onclick = onclick;
  return b;
}
/** riga cliccabile con icona, titolo e descrizione */
function voceMenu(icona, colore, titolo, sotto, onclick){
  const b = $(`<button type="button" class="item"><span class="ico ${colore}">${ic(icona)}</span><span class="grow"><b>${titolo}</b><br><span class="muted small">${sotto}</span></span></button>`);
  b.onclick = onclick;
  return b;
}
const barra = f => $(`<div class="progress"><i style="width:${Math.round(Math.max(0,Math.min(1,f))*100)}%"></i></div>`);
function toast(msg){
  document.querySelectorAll('.toast').forEach(t=>t.remove());
  const t = $(`<div class="toast" role="status">${esc(msg)}</div>`);
  document.body.appendChild(t);
  setTimeout(()=>t.remove(), 3200);
}

// ---------- voce ----------
let voci = [], vociIt = [];
function caricaVoci(){
  if(!('speechSynthesis' in window)) return;
  const tutte = speechSynthesis.getVoices();
  voci = tutte.filter(v => /^fr/i.test(v.lang));
  vociIt = tutte.filter(v => /^it/i.test(v.lang));
}
if('speechSynthesis' in window){ caricaVoci(); speechSynthesis.onvoiceschanged = caricaVoci; }
const vocePreferita = () => voci.find(x=>x.name===set.voce) || voci.find(x=>x.lang.replace('_','-')==='fr-FR') || voci[0];
const pulisci = testo => String(testo).replace(/\((e|s)\)/g,'').replace(/→/g,', ').replace(/[«»…*()]/g,' ').replace(/\s*\/\s*/g,', ');
function enunciato(testo, opt){
  const u = new SpeechSynthesisUtterance(pulisci(testo));
  u.lang = 'fr-FR';
  const v = vocePreferita(); if(v) u.voice = v;
  u.rate = (opt && opt.rate) || set.rate;
  if(opt && opt.pitch) u.pitch = opt.pitch;
  return u;
}
function speak(testo, rate){
  if(!('speechSynthesis' in window)) return toast('Questo browser non legge ad alta voce.');
  speechSynthesis.cancel();
  speechSynthesis.speak(enunciato(testo, {rate}));
}
/** legge più battute una dopo l'altra; restituisce la funzione per fermarsi */
function speakSequenza(righe, avviso){
  if(!('speechSynthesis' in window)){ toast('Questo browser non legge ad alta voce.'); return ()=>{}; }
  speechSynthesis.cancel();
  let fermo = false, i = 0;
  const due = voci.filter(v=>v !== vocePreferita());
  const passo = () => {
    if(fermo || i >= righe.length){ if(avviso) avviso(-1); return; }
    const r = righe[i], u = enunciato(r.testo);
    if(r.altra){ if(due[0]) u.voice = due[0]; u.pitch = .75; }
    if(avviso) avviso(i);
    i++;
    u.onend = passo; u.onerror = passo;
    speechSynthesis.speak(u);
  };
  passo();
  return () => { fermo = true; speechSynthesis.cancel(); };
}
const sayBtn = (testo, lento, mini) => {
  const b = $(`<button type="button" class="icon-btn${mini?' mini':''}" aria-label="${lento?'Ascolta lentamente':'Ascolta'}">${lento?'🐢':'🔊'}</button>`);
  b.onclick = e => { e.stopPropagation(); speak(testo, lento ? 0.6 : 0); };
  return b;
};
const Riconoscimento = window.SpeechRecognition || window.webkitSpeechRecognition;
function micBtn(atteso, esito){
  if(!Riconoscimento) return null;
  const b = $(`<button type="button" class="icon-btn" aria-label="Pronuncia">🎤</button>`);
  let r = null;
  b.onclick = () => {
    if(r){ r.stop(); return; }
    r = new Riconoscimento();
    r.lang = 'fr-FR'; r.maxAlternatives = 5;
    b.classList.add('on');
    r.onresult = e => {
      const alt = [...e.results[0]].map(a=>a.transcript);
      const giusta = alt.some(a => senzaAccenti(norm(a)) === senzaAccenti(norm(atteso)));
      esito(giusta, alt[0]);
    };
    r.onerror = () => toast('Non ho sentito bene (serve il microfono e la rete).');
    r.onend = () => { b.classList.remove('on'); r = null; };
    onLeave(()=>{ if(r) r.abort(); });
    try{ r.start(); }catch(e){ b.classList.remove('on'); r = null; }
  };
  return b;
}
const esitoMic = (ok, sentito) => toast(ok ? `Ben detto: «${sentito}»` : `Ho sentito «${sentito}». Riprova.`);
function haptic(ok){ if(navigator.vibrate) try{ navigator.vibrate(ok ? 18 : [0,35,30,35]); }catch(e){} }

// ---------- confronto delle risposte ----------
function norm(s){
  return String(s).normalize('NFC').toLowerCase().replace(/’/g,"'")
    .replace(/[.,!?;:«»"“”…]/g,' ').replace(/-/g,' ').replace(/'\s+/g,"'").replace(/\s+/g,' ').trim();
}
const senzaAccenti = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/æ/g,'ae');
/** «je suis allé(e)» accetta allé e allée, «(s)» con e senza */
function varianti(a){
  const m = a.match(/\((e|s)\)/);
  if(!m) return [a];
  return [a.replace(m[0], ''), a.replace(m[0], m[1])].flatMap(varianti);
}
/** 2 = esatta, 1 = giusta ma con accenti sbagliati, 0 = sbagliata */
function confronta(dato, attese){
  const d = norm(dato);
  if(!d) return 0;
  const tutte = attese.flatMap(varianti);
  if(tutte.some(a => norm(a) === d)) return 2;
  return tutte.some(a => senzaAccenti(norm(a)) === senzaAccenti(d)) ? 1 : 0;
}

// ---------- ripetizione dilazionata ----------
const INTERVALLI = [1,3,7,16,35,75,160];
const GIORNO_MS = 86400000;
function fraGiorni(n){ const d = new Date(); d.setHours(0,0,0,0); return d.getTime() + n*GIORNO_MS; }
function vota(id, ok, quasi){
  const s = srs[id] || {box:0, visti:0, giusti:0};
  s.visti = (s.visti||0) + 1;
  if(ok && !quasi) s.giusti = (s.giusti||0) + 1;
  if(quasi){ s.box = Math.max(1, (s.box||1) - 1); s.due = fraGiorni(1); }
  else if(ok){ s.box = Math.min(INTERVALLI.length, (s.box||0) + 1); s.due = fraGiorni(INTERVALLI[s.box-1]); }
  else { s.box = 1; s.due = Date.now(); }
  srs[id] = s;
  salvaSrs();
}
const inScadenza = id => srs[id] && srs[id].due <= Date.now();
function semina(id, box){
  if(!srs[id]){ srs[id] = {box, due:fraGiorni(INTERVALLI[box-1])}; salvaSrs(); }
}

// ---------- punti, serie, errori ----------
const LIVELLI = [[0,'Débutant'],[300,'Curieux'],[1000,'Apprenti'],[2500,'Voyageur'],[5000,'Bavard'],[9000,'Flâneur'],[15000,'Parisien'],[24000,'Lettré'],[36000,'Académicien'],[52000,'Légende']];
function livelloDi(xp){
  let i = 0;
  while(i+1 < LIVELLI.length && xp >= LIVELLI[i+1][0]) i++;
  const da = LIVELLI[i][0], a = LIVELLI[i+1] ? LIVELLI[i+1][0] : da;
  return {n:i+1, nome:LIVELLI[i][1], f: a>da ? (xp-da)/(a-da) : 1, mancano: Math.max(0, a-xp)};
}
function punti(n){
  const prima = livelloDi(extra.xp).n;
  extra.xp += n;
  salvaExtra();
  const dopo = livelloDi(extra.xp);
  if(dopo.n > prima) toast(`Nuovo livello: ${dopo.nome}!`);
}
function attivita(ok){
  att[oggi()] = (att[oggi()]||0) + 1;
  save(K.att, att);
  punti(ok === false ? 2 : 10);
}
function serie(){
  const d = new Date();
  if(!att[dataStr(d)]) d.setDate(d.getDate()-1);
  let n = 0;
  while(att[dataStr(d)]){ n++; d.setDate(d.getDate()-1); }
  return n;
}
function annotaErrore(front, back){
  const i = errori.findIndex(e=>e.back===back);
  const e = i>=0 ? errori.splice(i,1)[0] : {front, back, n:0};
  e.n++;
  errori.unshift(e);
  errori = errori.slice(0, 150);
  save(K.errori, errori);
}
function togliErrore(back){
  const n = errori.length;
  errori = errori.filter(e=>e.back!==back);
  if(errori.length !== n) save(K.errori, errori);
}

// ---------- i miei esercizi ----------
const salvata = (tipo, fr) => miei[tipo].some(x => (x.fr||x) === fr);
function salvaVoce(tipo, voce){
  const fr = voce.fr || voce;
  if(salvata(tipo, fr)) return false;
  miei[tipo].unshift(voce);
  salvaMiei();
  return true;
}
function togliVoce(tipo, fr){ miei[tipo] = miei[tipo].filter(x => (x.fr||x) !== fr); salvaMiei(); }
/** pulsante ＋ che salva una parola (breve) o una frase */
function saveBtn(fr, it){
  const tipo = fr.trim().split(/\s+/).length > 3 ? 'frasi' : 'parole';
  const b = $(`<button type="button" class="icon-btn mini" aria-label="Salva nei miei esercizi"></button>`);
  const disegna = () => { b.textContent = salvata(tipo, fr) ? '✓' : '＋'; };
  disegna();
  b.onclick = e => {
    e.stopPropagation();
    if(salvata(tipo, fr)){ togliVoce(tipo, fr); toast('Tolta dai miei esercizi.'); }
    else { salvaVoce(tipo, {fr, it}); toast('Salvata nei miei esercizi.'); }
    disegna();
  };
  return b;
}

// ---------- navigazione ----------
const pila = [];
let allUscita = [];
function onLeave(f){ allUscita.push(f); }
function disegna(){
  allUscita.splice(0).forEach(f=>{ try{ f(); }catch(e){} });
  if('speechSynthesis' in window) speechSynthesis.cancel();
  document.querySelectorAll('.ov').forEach(x=>x.remove());
  app.innerHTML = '';
  const v = pila[pila.length-1];
  document.getElementById('back').hidden = !v;
  document.body.classList.toggle('home', !v);
  if(v) v(); else home();
}
function vai(vista){ pila.push(vista); history.pushState({d:pila.length}, ''); disegna(); window.scrollTo(0,0); }
/** sostituisce la schermata in cima (stessa voce di cronologia) */
function cambia(vista){ pila[pila.length-1] = vista; disegna(); window.scrollTo(0,0); }
function indietro(){ history.back(); }
window.addEventListener('popstate', e => {
  pila.length = Math.min(pila.length, (e.state && e.state.d) || 0);
  disegna();
});
const titolo = t => { document.getElementById('titolo').textContent = t; };

/** foglio che sale dal basso */
function foglio(testa, riempi){
  document.querySelectorAll('.ov').forEach(x=>x.remove());
  const ov = $(`<div class="ov"><div class="sheet" role="dialog" aria-modal="true"><div class="head"><h2>${esc(testa)}</h2><button type="button" class="icon-btn mini" aria-label="Chiudi">✕</button></div></div></div>`);
  const corpo = ov.querySelector('.sheet');
  const chiudi = () => { ov.remove(); document.removeEventListener('keydown', esci); };
  const esci = e => { if(e.key === 'Escape') chiudi(); };
  ov.onclick = e => { if(e.target === ov) chiudi(); };
  ov.querySelector('.head button').onclick = chiudi;
  document.addEventListener('keydown', esci);
  riempi(corpo, chiudi);
  document.body.appendChild(ov);
}

// ---------- testo markdown delle lezioni ----------
function inline(s){
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, (m,x)=> /^[-+]/.test(x) ? `<b>${x}</b>` : `<span class="say" role="button" tabindex="0">${x}</span>`)
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
}
function mdHtml(testo){
  const out = [], righe = testo.split('\n');
  for(let i=0; i<righe.length; i++){
    const r = righe[i];
    if(!r.trim() || r.trim()==='---') continue;
    if(r.startsWith('#### ')) out.push(`<h4>${inline(r.slice(5))}</h4>`);
    else if(r.startsWith('|')){
      const t = [];
      while(i<righe.length && righe[i].startsWith('|')) t.push(righe[i++].split('|').slice(1,-1).map(c=>c.trim()));
      i--;
      const corpo = t.slice(1).filter(c=>!c.every(x=>/^-+$/.test(x)));
      out.push(`<div class="tbl"><table><tr>${t[0].map(c=>`<th>${inline(c)}</th>`).join('')}</tr>${corpo.map(c=>`<tr>${c.map(x=>`<td>${inline(x)}</td>`).join('')}</tr>`).join('')}</table></div>`);
    }
    else if(r.startsWith('- ')){
      const l = [];
      while(i<righe.length && righe[i].startsWith('- ')) l.push(`<li>${inline(righe[i++].slice(2))}</li>`);
      i--;
      out.push(`<ul>${l.join('')}</ul>`);
    }
    else if(r.startsWith('> ')) out.push(`<blockquote>${inline(r.slice(2))}</blockquote>`);
    else out.push(`<p>${inline(r)}</p>`);
  }
  return out.join('');
}
/** scheda con testo in markdown: il francese in grassetto si tocca per ascoltarlo */
function schedaMd(testo){
  const c = $(`<div class="card md">${mdHtml(testo)}</div>`);
  const di = e => { const s = e.target.closest('.say'); if(s && (!e.key || e.key==='Enter')) speak(s.textContent); };
  c.addEventListener('click', di);
  c.addEventListener('keydown', di);
  return c;
}
