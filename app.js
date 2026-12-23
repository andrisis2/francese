"use strict";
/* Français — corso in 365 giorni. Contenuti: corso.json (generato da scripts/build_corso.py). */

// ---------- memoria (tutte le chiavi iniziano con «francese_»: il dominio è condiviso con altre app) ----------
const K = { corso:'francese_corso_v1', srs:'francese_srs_v1', set:'francese_settings_v1', att:'francese_activity_v1' };
const load = (k, d) => { try{ return JSON.parse(localStorage.getItem(k)) || d; }catch(e){ return d; } };
const save = (k, v) => { try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){ toast('Memoria piena: i progressi non si salvano.'); } };

let stato = load(K.corso, {cur:1, g:{}, test:{}});
let srs = load(K.srs, {});
let set = Object.assign({tema:'auto', rate:0.9, voce:'', ripasso:20}, load(K.set, {}));
let att = load(K.att, {});
const salvaStato = () => save(K.corso, stato);
const salvaSrs = () => save(K.srs, srs);

// ---------- utilità ----------
const app = document.getElementById('app');
const $ = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const add = (...n) => { n.forEach(x => app.appendChild(x)); return n[0]; };
const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a => a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
const sample = (a, n) => shuffle(a).slice(0, n);
const uniq = a => [...new Set(a)];
const plur = (n, uno, tanti) => `${n} ${n===1?uno:tanti}`;
const dataStr = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const oggi = () => dataStr(new Date());

function btn(testo, onclick, cls){
  const b = $(`<button type="button" class="btn ${cls||''}">${testo}</button>`);
  b.onclick = onclick;
  return b;
}
function toast(msg){
  document.querySelectorAll('.toast').forEach(t=>t.remove());
  const t = $(`<div class="toast" role="status">${esc(msg)}</div>`);
  document.body.appendChild(t);
  setTimeout(()=>t.remove(), 3200);
}

// ---------- voce ----------
let voci = [];
function caricaVoci(){
  if(!('speechSynthesis' in window)) return;
  voci = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang));
}
if('speechSynthesis' in window){ caricaVoci(); speechSynthesis.onvoiceschanged = caricaVoci; }
function speak(testo, rate){
  if(!('speechSynthesis' in window)) return toast('Questo browser non legge ad alta voce.');
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(String(testo).replace(/[«»…*]/g,' ').replace(/\s*\/\s*/g,', '));
  u.lang = 'fr-FR';
  const v = voci.find(x=>x.name===set.voce) || voci.find(x=>x.lang.replace('_','-')==='fr-FR') || voci[0];
  if(v) u.voice = v;
  u.rate = rate || set.rate;
  speechSynthesis.speak(u);
}
const sayBtn = (testo, lento) => {
  const b = $(`<button type="button" class="icon-btn" aria-label="${lento?'Ascolta lentamente':'Ascolta'}">${lento?'🐢':'🔊'}</button>`);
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

// ---------- confronto delle risposte ----------
function norm(s){
  return String(s).normalize('NFC').toLowerCase().replace(/’/g,"'")
    .replace(/[.,!?;:«»"“”…()]/g,' ').replace(/-/g,' ').replace(/'\s+/g,"'").replace(/\s+/g,' ').trim();
}
const senzaAccenti = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe');
/** 2 = esatta, 1 = giusta ma con accenti sbagliati, 0 = sbagliata */
function confronta(dato, attese){
  const d = norm(dato);
  if(!d) return 0;
  if(attese.some(a => norm(a) === d)) return 2;
  return attese.some(a => senzaAccenti(norm(a)) === senzaAccenti(d)) ? 1 : 0;
}

// ---------- ripetizione dilazionata ----------
const INTERVALLI = [1,3,7,16,35,75,160];
const GIORNO_MS = 86400000;
function fraGiorni(n){ const d = new Date(); d.setHours(0,0,0,0); return d.getTime() + n*GIORNO_MS; }
function vota(id, ok, quasi){
  const s = srs[id] || {box:0};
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
function attivita(){ att[oggi()] = (att[oggi()]||0) + 1; save(K.att, att); }
function serie(){
  const d = new Date();
  if(!att[dataStr(d)]) d.setDate(d.getDate()-1);
  let n = 0;
  while(att[dataStr(d)]){ n++; d.setDate(d.getDate()-1); }
  return n;
}

// ---------- corso ----------
let CORSO = null;
const giorno = n => CORSO.giorni[n-1];
const scritti = () => CORSO.giorni.filter(g => g.pronto);
const PASSI = {
  lezione:['📖','La lezione','La spiegazione, con esempi da ascoltare'],
  parole:['🆕','Parole nuove','Conoscile e fatti interrogare'],
  frasi:['💬','Le frasi del giorno','Ascolta e capisci'],
  esercizi:['✏️','Esercizi','Scegli, scrivi, componi, detta'],
  riepilogo:['🗂️','Riepilogo della settimana','I punti chiave e le parole'],
  lettura:['📰','Lettura','Un testo nuovo con ciò che sai'],
  test:['📝','Test della settimana','Quanto è rimasto?'],
  testmodulo:['🏅','Test del modulo','Quattro settimane insieme'],
  esame:['🎓','Esame finale','Tutto il corso'],
  traduci:['🔁','Traduci tu','Dall’italiano al francese'],
  vivo:['🌍','Francese dal vivo','30 minuti di ascolto, parlato, lettura']
};
function passiDi(g){
  if(!g.pronto) return [];
  const p = [];
  if(g.tipo === 'lezione') p.push('lezione','parole','frasi','esercizi');
  else if(g.tipo === 'esame') p.push('esame');
  else { p.push('riepilogo','lettura','test'); if(g.tipo === 'test') p.push('testmodulo'); }
  if(g.traduci) p.push('traduci');
  if(g.vivo) p.push('vivo');
  return p;
}
const rec = n => stato.g[n] || (stato.g[n] = {p:{}});
const fatto = (n, passo) => !!(stato.g[n] && stato.g[n].p[passo]);
const completo = n => !!(stato.g[n] && stato.g[n].f);
function segna(n, passo){
  const r = rec(n);
  r.p[passo] = 1;
  if(!r.f && passiDi(giorno(n)).every(x => r.p[x])){ r.f = oggi(); toast(`Giorno ${n} completato. Bravo!`); }
  attivita();
  salvaStato();
}
/** il giorno proposto: resta su quello completato oggi, da domani passa al successivo da fare */
function corrente(){
  let n = stato.cur || 1;
  if(completo(n) && stato.g[n].f !== oggi()){
    while(n < 365 && completo(n)) n++;
    stato.cur = n; salvaStato();
  }
  return n;
}
function vaiAlGiorno(n){ stato.cur = n; salvaStato(); }
/** fino a quale giorno il materiale è stato incontrato */
function raggiunto(){
  const toccati = Object.keys(stato.g).map(Number);
  return Math.max(stato.cur||1, ...toccati, 1);
}
const raccogli = (giorni, campo) => giorni.flatMap(g => (g[campo]||[]).map(x => Object.assign({g:g.g}, x)));
const tutte = campo => raccogli(scritti(), campo);

// ---------- navigazione ----------
const pila = [];
let allUscita = [];
function onLeave(f){ allUscita.push(f); }
function disegna(){
  allUscita.splice(0).forEach(f=>{ try{ f(); }catch(e){} });
  if('speechSynthesis' in window) speechSynthesis.cancel();
  app.innerHTML = '';
  const v = pila[pila.length-1];
  document.getElementById('back').hidden = !v;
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

// ---------- home ----------
const EIFFEL = '<svg class="eiffel" viewBox="0 0 100 140" aria-hidden="true"><path d="M47 0h6l1 30 6 36 14 40 22 34H77c-5-18-15-28-27-28s-22 10-27 28H4l22-34 14-40 6-36zM43 66h14l-3-24h-8zM37 92h26l-5-18H42z"/></svg>';

function home(){
  titolo('Français');
  const h = new Date().getHours();
  const saluto = h >= 18 || h < 5 ? 'Bonsoir !' : 'Bonjour !';
  const s = serie();
  const hello = $(`<div class="hello"><button type="button">${saluto}</button>${s ? `<span class="chip">🔥 ${plur(s,'giorno','giorni')} di fila</span>` : ''}</div>`);
  hello.querySelector('button').onclick = () => speak(saluto);
  add(hello);

  const n = corrente(), g = giorno(n), passi = passiDi(g);
  const fatti = passi.filter(p=>fatto(n,p)).length;
  const hero = $(`<button type="button" class="hero">${EIFFEL}
    <div class="kicker">Giorno ${n} di 365 · ${esc(CORSO.moduli[g.m-1].livello)}</div>
    <h2>${esc(g.titolo)}</h2>
    <p>${!g.pronto ? 'Questa giornata non è ancora stata scritta.' : completo(n) ? 'Completato oggi. À demain !' : fatti ? `${fatti} passi su ${passi.length} fatti: continua` : `Inizia: ${passi.length} passi`}</p>
    ${g.pronto ? `<div class="meter"><i style="width:${100*fatti/passi.length}%"></i></div>` : ''}
  </button>`);
  hero.onclick = () => vai(()=>vistaGiorno(n));
  add(hero);

  const due = coda().length;
  const rip = $(`<button type="button" class="item"><span class="mark">${due||'✓'}</span><span class="grow"><b>Ripasso di oggi</b><br><span class="muted small">${due ? plur(due,'cosa','cose')+' da rinfrescare' : 'Niente in scadenza'}</span></span></button>`);
  rip.onclick = () => due ? avviaRipasso() : toast('Niente in scadenza: vai avanti col corso.');
  add(rip);

  const grid = $('<div class="grid"></div>');
  [['🗺️','Il corso','13 moduli, 365 giorni',vistaCorso],
   ['🔁','Traduci tu','Dall’italiano al francese',vistaTraduci],
   ['🔎','Vocabolario','Le parole del corso',vistaVocabolario],
   ['🧩','Coniugazione','I verbi incontrati',vistaVerbi],
   ['👂','I suoni','Come si legge il francese',vistaSuoni],
   ['📈','Progressi','Giorni, parole, test',vistaProgressi]
  ].forEach(([em,t,d,v])=>{
    const b = $(`<button type="button" class="tile"><span class="em">${em}</span><b>${t}</b><span>${d}</span></button>`);
    b.onclick = () => vai(v);
    grid.appendChild(b);
  });
  add(grid);
  add(btn('⚙️ Impostazioni', ()=>vai(vistaImpostazioni), 'wide'));
}

// ---------- panoramica del corso ----------
function vistaCorso(){
  titolo('Il corso');
  const cur = corrente();
  CORSO.moduli.forEach(m => {
    const giorni = CORSO.giorni.filter(g=>g.m===m.n);
    const fatti = giorni.filter(g=>completo(g.g)).length;
    const d = $(`<details${giorno(cur).m===m.n?' open':''}><summary><span class="chip">${m.livello}</span>
      <span style="flex:1"><b>${m.n}. ${esc(m.titolo)}</b><br><span class="muted small">${esc(m.it)} · ${fatti}/${giorni.length}</span></span></summary><div></div></details>`);
    const box = d.querySelector('div');
    m.settimane.forEach(s => {
      box.appendChild($(`<div class="sec">Settimana ${s.s} · ${esc(s.titolo)}</div>`));
      CORSO.giorni.filter(g=>g.s===s.s).forEach(g => box.appendChild(rigaGiorno(g, cur)));
    });
    if(m.n === 13){ box.appendChild($('<div class="sec">Fine del corso</div>')); box.appendChild(rigaGiorno(giorno(365), cur)); }
    add(d);
  });
}
function rigaGiorno(g, cur){
  const b = $(`<button type="button" class="item${completo(g.g)?' done':''}${g.g===cur?' cur':''}${g.pronto?'':' soon'}">
    <span class="mark">${completo(g.g)?'✓':g.g}</span><span class="grow">${esc(g.titolo)}${g.pronto?'':'<br><span class="muted small">in arrivo</span>'}</span></button>`);
  b.onclick = () => vai(()=>vistaGiorno(g.g));
  return b;
}

// ---------- un giorno ----------
function vistaGiorno(n){
  const g = giorno(n);
  titolo(`Giorno ${n}`);
  add($(`<div class="card"><span class="chip">${CORSO.moduli[g.m-1].livello} · settimana ${g.s}</span><h2 style="margin-top:8px">${esc(g.titolo)}</h2>${g.obiettivo?`<p class="muted">${esc(g.obiettivo)}</p>`:''}</div>`));
  if(!g.pronto){
    add($('<div class="card">Questa giornata è nel programma ma non è ancora stata scritta. Arriverà con il suo modulo.</div>'));
  } else {
    const passi = passiDi(g);
    const primo = passi.find(p=>!fatto(n,p));
    passi.forEach((p,i) => {
      const [em,t,d] = PASSI[p];
      const b = $(`<button type="button" class="item${fatto(n,p)?' done':''}${p===primo?' cur':''}"><span class="mark">${fatto(n,p)?'✓':i+1}</span>
        <span class="grow"><b>${em} ${t}</b><br><span class="muted small">${d}</span></span></button>`);
      b.onclick = () => apriPasso(n, p);
      add(b);
    });
    if(g.parole){
      add($('<div class="sec">Le parole di oggi</div>'));
      add(elencoParole(g.parole));
    }
  }
  const r = $('<div class="row"></div>');
  if(n > 1) r.appendChild(btn(`‹ Giorno ${n-1}`, ()=>cambia(()=>vistaGiorno(n-1))));
  if(n < 365) r.appendChild(btn(`Giorno ${n+1} ›`, ()=>cambia(()=>vistaGiorno(n+1))));
  add(r);
  if(g.pronto && !completo(n)) add(btn('Lo so già: segnalo come fatto', ()=>{
    if(!confirm('Segno il giorno come fatto? Le sue parole entreranno nel ripasso, così verifichi di saperle davvero.')) return;
    (g.parole||[]).concat(g.frasi||[]).forEach(x=>semina(x.id, 2));
    const s = rec(n); passiDi(g).forEach(p=>s.p[p]=1); s.f = oggi(); salvaStato(); disegna();
  }, 'wide'));
  if(n !== stato.cur) add(btn('Riparti da questo giorno', ()=>{ vaiAlGiorno(n); toast(`Il corso riprende dal giorno ${n}.`); disegna(); }, 'wide'));
}

function apriPasso(n, p){
  const g = giorno(n);
  // lavorare su un giorno vicino sposta il «giorno di oggi»; uno lontano no
  if(n > (stato.cur||1) && n <= (stato.cur||1) + 1) vaiAlGiorno(n);
  const fine = () => segna(n, p);
  const viste = {
    lezione: ()=>vistaLezione(g, 0),
    parole: ()=>sessione(passoParole(g), {titolo:'Parole nuove', fine}),
    frasi: ()=>vistaFrasi(g),
    esercizi: ()=>sessione(g.esercizi.map(daEsercizio), {titolo:'Esercizi', fine}),
    riepilogo: ()=>vistaRiepilogo(g),
    lettura: ()=>vistaLettura(g),
    test: ()=>sessione(componiTest(g.s*7-6, g.s*7, 20), {titolo:`Test settimana ${g.s}`, test:'s'+g.s, fine}),
    testmodulo: ()=>sessione(componiTest(g.m*28-27, g.m*28, 30), {titolo:`Test modulo ${g.m}`, test:'m'+g.m, fine}),
    esame: ()=>sessione(componiTest(1, 364, 50), {titolo:'Esame finale', test:'esame', fine}),
    traduci: ()=>sessione(g.traduci.map(itemTraduci), {titolo:'Traduci tu', fine}),
    vivo: ()=>vistaVivo(g)
  };
  vai(viste[p]);
}

// ---------- lezione ----------
function inline(s){
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, (m,x)=> /^[-+]/.test(x) ? `<b>${x}</b>` : `<span class="say" role="button" tabindex="0">${x}</span>`)
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
}
function mdHtml(testo){
  const out = [], righe = testo.split('\n');
  for(let i=0; i<righe.length; i++){
    const r = righe[i];
    if(!r.trim()) continue;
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
function vistaLezione(g, i){
  titolo('Lezione');
  const pagine = g.lezione.split(/\n---\n/);
  add(barra((i+1)/pagine.length));
  const c = $(`<div class="card md">${mdHtml(pagine[i])}</div>`);
  c.addEventListener('click', e => { const s = e.target.closest('.say'); if(s) speak(s.textContent); });
  c.addEventListener('keydown', e => { const s = e.target.closest('.say'); if(s && e.key==='Enter') speak(s.textContent); });
  add(c);
  const r = $('<div class="row"></div>');
  if(i>0) r.appendChild(btn('‹ Indietro', ()=>cambia(()=>vistaLezione(g, i-1))));
  r.appendChild(btn(i<pagine.length-1 ? 'Avanti ›' : 'Ho finito la lezione ✓', ()=>{
    if(i<pagine.length-1) cambia(()=>vistaLezione(g, i+1));
    else { segna(g.g, 'lezione'); indietro(); }
  }, 'primary'));
  add(r);
}
const barra = f => $(`<div class="progress"><i style="width:${Math.round(f*100)}%"></i></div>`);

// ---------- parole e frasi ----------
const genere = t => t==='m'||t==='f' ? `<span class="gender ${t}">${t}</span>` : '';
function elencoParole(parole){
  const c = $('<div class="card"></div>');
  parole.forEach(w => {
    const l = $(`<div class="line"><div class="grow"><b lang="fr">${esc(w.fr)}</b> ${genere(w.t)} ${w.pr?`<span class="muted small">/${esc(w.pr)}/</span>`:''}<br><span class="muted">${esc(w.it)}${w.nota?` · ${esc(w.nota)}`:''}</span></div></div>`);
    l.appendChild(sayBtn(w.fr));
    c.appendChild(l);
  });
  return c;
}
function vistaFrasi(g){
  titolo('Le frasi del giorno');
  const c = $('<div class="card"></div>');
  g.frasi.forEach(f => {
    const l = $(`<div class="line"><div class="grow"><b lang="fr">${esc(f.fr)}</b><br><span class="muted it">${esc(f.it)}</span>${f.nota?`<br><span class="small muted">${esc(f.nota)}</span>`:''}</div></div>`);
    l.appendChild(sayBtn(f.fr));
    l.appendChild(sayBtn(f.fr, true));
    c.appendChild(l);
  });
  const copri = btn('Nascondi le traduzioni', ()=>{
    const h = c.classList.toggle('hide-it');
    copri.textContent = h ? 'Mostra le traduzioni' : 'Nascondi le traduzioni';
  }, 'wide');
  add($('<p class="muted small">Ascolta ogni frase e ripetila ad alta voce. Poi mettiti alla prova.</p>'), c, copri);
  add(btn('Mettimi alla prova ›', ()=>cambia(()=>sessione(passoFrasi(g), {titolo:'Le frasi', fine:()=>segna(g.g,'frasi')})), 'wide primary'));
}

// ---------- costruzione degli esercizi ----------
/** tre alternative diverse da quella giusta */
function distrattori(giusta, pool){
  return sample(uniq(pool).filter(x => x !== giusta), 3);
}
function scelta(q, giusta, pool, extra){
  return Object.assign({k:'mc', q, o:[giusta, ...distrattori(giusta, pool)]}, extra);
}
const poolParole = () => tutte('parole');
function parolaItFr(w, pool){
  return scelta(esc(w.it), w.fr, pool.map(x=>x.fr), {sub:'Come si dice in francese?', srs:w.id, dopo:w.fr, pr:w.pr});
}
function parolaFrIt(w, pool){
  return scelta(esc(w.fr), w.it, pool.map(x=>x.it), {sub:'Che cosa vuol dire?', srs:w.id, ascolta:w.fr});
}
function parolaScrivi(w){
  return {k:'type', q:esc(w.it), sub:'Scrivilo in francese (con l’articolo, se c’è)', a:[w.fr], srs:w.id, dopo:w.fr};
}
function passoParole(g){
  const pool = poolParole().filter(w => w.g <= Math.max(g.g, 7));
  return [
    ...g.parole.map(w => ({k:'pres', w})),
    ...shuffle(g.parole.map((w,i) => i%2 ? parolaFrIt(w, pool) : parolaItFr(w, pool)))
  ];
}
function fraseAscolta(f, pool){
  return scelta('🔊 Che cosa hai sentito?', f.it, pool.map(x=>x.it), {srs:f.id, ascolta:f.fr, nascosta:true, dopo:f.fr});
}
function fraseComponi(f){ return {k:'order', fr:f.fr, it:f.it, srs:f.id}; }
function passoFrasi(g){
  const pool = tutte('frasi').filter(f => f.g <= Math.max(g.g, 7));
  return shuffle(g.frasi).map((f,i) => i%2 && f.fr.split(' ').length > 2 ? fraseComponi(f) : fraseAscolta(f, pool));
}
/** «ne … pas», «J' ___»: l'elisione non vuole lo spazio */
const riempi = (q, r) => q.replace(/___/, r).replace(/' /g, "'");
function daEsercizio(e){
  if(e.k==='s'){
    const francese = /___/.test(e.q);
    return {k:'mc', q:esc(e.q), o:e.o, it:e.it, sp:e.sp, dopo: francese ? riempi(e.q, e.o[0]).replace(/\s*\(.*?\)/g,'') : ''};
  }
  if(e.k==='w') return {k:'type', q:esc(e.q), a:e.a, it:e.it, sp:e.sp};
  if(e.k==='c') return {k:'order', fr:e.fr, it:e.it, sp:e.sp};
  if(e.k==='d') return {k:'dict', fr:e.fr, it:e.it};
  return {k:'mc', q:esc(e.q), o:e.o, ascolta:e.fr, nascosta:true, dopo:e.fr, it:e.it, sp:e.sp};
}
const itemTraduci = t => ({k:'tr', t, srs:t.id});

function componiTest(da, a, n){
  const giorni = scritti().filter(g => g.g>=da && g.g<=a);
  const parole = shuffle(raccogli(giorni,'parole'));
  const frasi = shuffle(raccogli(giorni,'frasi'));
  const esercizi = shuffle(raccogli(giorni,'esercizi'));
  const pool = parole.length > 8 ? parole : poolParole();
  const quota = f => Math.max(1, Math.round(n*f));
  const items = [
    ...parole.slice(0, quota(.2)).map(w=>parolaItFr(w, pool)),
    ...parole.slice(quota(.2), quota(.2)+quota(.15)).map(w=>parolaFrIt(w, pool)),
    ...parole.slice(quota(.35), quota(.35)+quota(.15)).map(parolaScrivi),
    ...frasi.slice(0, quota(.15)).map(f=>fraseAscolta(f, frasi)),
    ...esercizi.slice(0, quota(.35)).map(daEsercizio)
  ];
  return shuffle(items);
}

// ---------- ripasso ----------
function coda(){
  const voci = [
    ...tutte('parole').map(x=>({tipo:'w', x})),
    ...tutte('frasi').map(x=>({tipo:'f', x})),
    ...tutte('traduci').map(x=>({tipo:'t', x}))
  ].filter(v => inScadenza(v.x.id));
  return voci.sort((p,q) => srs[p.x.id].due - srs[q.x.id].due);
}
function avviaRipasso(){
  const pool = poolParole().filter(w=>w.g <= raggiunto()+7);
  const frasi = tutte('frasi').filter(f=>f.g <= raggiunto()+7);
  const items = shuffle(coda().slice(0, set.ripasso)).map(({tipo,x}) => {
    const box = srs[x.id].box;
    if(tipo==='t') return itemTraduci(x);
    if(tipo==='f') return box >= 3 && x.fr.split(' ').length > 2 ? fraseComponi(x) : fraseAscolta(x, frasi);
    if(box <= 1) return parolaFrIt(x, pool);
    if(box === 2) return parolaItFr(x, pool);
    return box % 2 ? parolaScrivi(x) : {k:'card', front:x.it, back:x.fr, pr:x.pr, srs:x.id};
  });
  vai(()=>sessione(items, {titolo:'Ripasso'}));
}

// ---------- motore delle sessioni ----------
function sessione(items, opt){
  const s = {coda:items.slice(), i:0, ok:0, tot:0, sbagli:[], ripetuti:new Set()};
  titolo(opt.titolo);
  mostra();

  function mostra(){
    app.innerHTML = '';
    if('speechSynthesis' in window) speechSynthesis.cancel();
    if(s.i >= s.coda.length) return chiudi();
    const it = s.coda[s.i];
    add(barra(s.i / s.coda.length));
    RENDER[it.k](it, rispondi);
  }
  function avanti(){ s.i++; mostra(); window.scrollTo(0,0); }

  /** registra la risposta e mostra il riscontro */
  function rispondi(esito){
    if(esito === null) return avanti();                       // schede di presentazione
    const {ok, quasi, sola} = esito, it = s.coda[s.i];
    const prima = !s.ripetuti.has(it);
    if(prima){
      s.tot++;
      if(ok && !quasi) s.ok++;
      else if(quasi) s.ok += .5;
      if(it.srs) vota(it.srs, ok, quasi);
      attivita();
    }
    if(!ok){
      s.sbagli.push(it);
      // nelle esercitazioni ciò che sbagli torna in fondo, una volta
      if(!opt.test && prima){ const copia = Object.assign({}, it); s.ripetuti.add(copia); s.coda.push(copia); }
    }
    if(navigator.vibrate) navigator.vibrate(ok ? 18 : [0,35,30,35]);
    if(sola) return avanti();                                 // voto dato da chi studia
    const giusta = it.k==='mc' ? it.o[0] : it.k==='type' ? it.a[0] : it.fr;
    const righe = [
      `<b class="head">${ok ? (quasi ? '≈ Quasi: attento agli accenti' : '✓ Giusto') : '✗ Non proprio'}</b>`,
      !ok || quasi ? `<div>Risposta: <b>${esc(giusta)}</b></div>` : '',
      it.dopo && it.dopo !== giusta ? `<div lang="fr">${esc(it.dopo)}</div>` : '',
      it.pr ? `<div class="muted small">/${esc(it.pr)}/</div>` : '',
      it.it && it.k!=='order' ? `<div class="muted">${esc(it.it)}</div>` : '',
      it.sp ? `<div class="small">${esc(it.sp)}</div>` : ''
    ].join('');
    const f = $(`<div class="feedback ${ok?'ok':'ko'}" role="status">${righe}</div>`);
    const audio = it.dopo || it.ascolta || it.fr || (it.k==='type' && it.srs ? it.a[0] : '');
    if(audio){ const t = $('<div class="tools"></div>'); t.append(sayBtn(audio), sayBtn(audio,true)); f.appendChild(t); speak(audio); }
    const b = btn('Avanti ›', avanti, 'wide primary');
    add(f, b);
    b.focus({preventScroll:true});
    b.scrollIntoView({block:'nearest'});
  }

  function chiudi(){
    const pct = s.tot ? Math.round(100*s.ok/s.tot) : 100;
    if(opt.test){
      stato.test[opt.test] = Math.max(stato.test[opt.test]||0, pct);
      salvaStato();
    }
    if(opt.fine) opt.fine(pct);
    const passato = pct >= 60;
    add($(`<div class="card center"><div class="big-num">${s.tot ? pct+'%' : '✓'}</div>
      <h2>${!s.tot ? 'Fatto' : passato ? (pct>=90?'Excellent !':'Très bien !') : 'Encore un effort !'}</h2>
      <p class="muted">${s.tot ? `${String(s.ok).replace('.',',')} su ${s.tot} al primo colpo` : 'Sessione finita'}${opt.test && !passato ? ' · per superare il test serve il 60%' : ''}</p></div>`));
    const sbagli = uniq(s.sbagli.map(x => x.k==='tr' ? x.t.fr : x.k==='mc' ? x.o[0] : x.k==='type' ? x.a[0] : x.k==='card' ? x.back : x.fr));
    if(sbagli.length){
      add($('<div class="sec">Da rivedere</div>'));
      const c = $('<div class="card"></div>');
      sbagli.forEach(x => { const l = $(`<div class="line"><div class="grow">${esc(x)}</div></div>`); l.appendChild(sayBtn(x)); c.appendChild(l); });
      add(c);
    }
    add(btn('Fine', indietro, 'wide primary'));
  }
}

// ---------- tipi di esercizio ----------
function ascoltoTesta(testo){
  const t = $('<div class="tools"></div>');
  t.append(sayBtn(testo), sayBtn(testo, true));
  add(t);
  setTimeout(()=>speak(testo), 250);
}
function campo(invia){
  const inp = $('<input class="input" lang="fr" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Écris ici…" aria-label="La tua risposta">');
  const tasti = $('<div class="keys"></div>');
  ['é','è','ê','à','â','ç','î','ï','ô','ù','û','œ',"'"].forEach(c => {
    const b = $(`<button type="button">${c}</button>`);
    b.onpointerdown = e => e.preventDefault();
    b.onclick = () => {
      if(inp.readOnly) return;
      const a = inp.selectionStart ?? inp.value.length, z = inp.selectionEnd ?? a;
      inp.value = inp.value.slice(0,a) + c + inp.value.slice(z);
      inp.focus(); inp.setSelectionRange(a+1, a+1);
    };
    tasti.appendChild(b);
  });
  const ok = btn('Controlla', ()=>{
    if(inp.readOnly || !inp.value.trim()) return;
    inp.readOnly = true; ok.remove(); tasti.remove();
    invia(inp.value);
  }, 'wide primary');
  inp.addEventListener('keydown', e => { if(e.key==='Enter'){ e.preventDefault(); ok.click(); } });
  add(inp, tasti, ok);
  return inp;
}

const RENDER = {
  pres(it, rispondi){
    const w = it.w;
    const c = $(`<div class="card center"><div class="muted small">Parola nuova</div><div class="word" lang="fr">${esc(w.fr)}</div>
      ${w.pr?`<div class="pron">/${esc(w.pr)}/</div>`:''}<h2 style="margin-top:12px">${esc(w.it)} ${genere(w.t)}</h2>${w.nota?`<p class="muted">${esc(w.nota)}</p>`:''}</div>`);
    const t = $('<div class="tools"></div>');
    t.append(sayBtn(w.fr), sayBtn(w.fr, true));
    const m = micBtn(w.fr, esitoMic); if(m) t.appendChild(m);
    c.appendChild(t);
    add(c, btn('Avanti ›', ()=>rispondi(null), 'wide primary'));
    speak(w.fr);
  },
  mc(it, rispondi){
    if(it.sub) add($(`<p class="muted small">${it.sub}</p>`));
    add($(`<div class="q">${it.q}</div>`));
    if(it.ascolta) ascoltoTesta(it.ascolta);
    let detto = false;
    const giusta = it.o[0];
    shuffle(it.o).forEach(o => {
      const b = btn(esc(o), ()=>{
        if(detto) return;
        detto = true;
        const ok = o === giusta;
        b.classList.add(ok?'ok':'ko');
        if(!ok) [...app.querySelectorAll('.opt')].find(x=>x.dataset.v===giusta).classList.add('ok');
        rispondi({ok});
      }, 'opt');
      b.dataset.v = o;
      add(b);
    });
  },
  type(it, rispondi){
    if(it.sub) add($(`<p class="muted small">${it.sub}</p>`));
    add($(`<div class="q">${it.q}</div>`));
    campo(v => {
      let dato = v;
      if(it.verbo) dato = dato.replace(/^\s*(je |j'|j’|tu |il |elle |on |nous |vous |ils |elles )/i, '');
      const r = confronta(dato, it.a);
      rispondi({ok:r>0, quasi:r===1});
    });
  },
  dict(it, rispondi){
    add($('<p class="muted small">Dettato</p>'), $('<div class="q">Scrivi quello che senti</div>'));
    ascoltoTesta(it.fr);
    campo(v => { const r = confronta(v, [it.fr]); rispondi({ok:r>0, quasi:r===1}); });
  },
  order(it, rispondi){
    add($('<p class="muted small">Componi la frase</p>'), $(`<div class="q">${esc(it.it)}</div>`));
    // la punteggiatura staccata (« ? », « ! ») resta attaccata alla parola prima
    const parole = it.fr.replace(/ ([?!;:])/g,'\u00a0$1').split(' ');
    const scelte = $('<div class="built" aria-label="La tua frase"></div>');
    const pool = $('<div class="pool"></div>');
    let finito = false;
    shuffle(parole.map((p,i)=>({p,i}))).forEach(({p}) => {
      const b = $(`<button type="button" class="chipw">${esc(p)}</button>`);
      b.onclick = () => {
        if(finito) return;
        b.disabled = true;
        const u = $(`<button type="button" class="chipw">${esc(p)}</button>`);
        u.onclick = () => { if(!finito){ u.remove(); b.disabled = false; } };
        scelte.appendChild(u);
        if(scelte.children.length === parole.length){
          finito = true;
          const ok = norm([...scelte.children].map(x=>x.textContent).join(' ')) === norm(it.fr);
          rispondi({ok});
        }
      };
      pool.appendChild(b);
    });
    add(scelte, pool);
  },
  card(it, rispondi){
    const c = $(`<div class="card center"><div class="muted small">Ti ricordi come si dice?</div><div class="word">${esc(it.front)}</div></div>`);
    add(c);
    const gira = btn('Gira la carta', ()=>{
      gira.remove();
      c.appendChild($(`<div class="word" lang="fr" style="margin-top:14px;color:var(--blu)">${esc(it.back)}</div>`));
      if(it.pr) c.appendChild($(`<div class="pron">/${esc(it.pr)}/</div>`));
      const t = $('<div class="tools"></div>'); t.appendChild(sayBtn(it.back)); c.appendChild(t);
      speak(it.back);
      add(voto(rispondi));
    }, 'wide primary');
    add(gira);
  },
  tr(it, rispondi){
    const t = it.t, attese = [t.fr, ...(t.alt||[])];
    add($('<p class="muted small">Dillo in francese</p>'), $(`<div class="q">${esc(t.it)}</div>`));
    if(t.nota) add($(`<p class="muted small">${esc(t.nota)}</p>`));
    const zona = $('<div class="card" hidden></div>');
    let scopri;
    const soluzione = messaggio => {
      zona.hidden = false;
      zona.innerHTML = `${messaggio||''}<div class="word" lang="fr" style="font-size:1.4rem">${esc(t.fr)}</div>${(t.alt||[]).map(a=>`<div class="muted" lang="fr">oppure: ${esc(a)}</div>`).join('')}`;
      const tl = $('<div class="tools"></div>'); tl.append(sayBtn(t.fr), sayBtn(t.fr,true)); zona.appendChild(tl);
      speak(t.fr);
      scopri.remove();
      const v = voto(rispondi); add(v); v.scrollIntoView({block:'nearest'});
    };
    const scrivi = btn('✍️ Preferisco scrivere', ()=>{
      scrivi.remove(); strumenti.remove();
      const inp = campo(v => {
        const r = confronta(v, attese);
        soluzione(`<p><b>${r===2?'✓ Perfetto':r===1?'≈ Giusto, ma controlla gli accenti':'Confronta con la tua risposta'}</b></p>`);
      });
      inp.focus();
    }, 'wide');
    const strumenti = $('<div class="tools"></div>');
    const m = micBtn(t.fr, (ok, sentito) => {
      if(!scopri.isConnected) return;
      const giusta = ok || confronta(sentito, attese) > 0;
      strumenti.remove(); scrivi.remove();
      soluzione(`<p><b>${giusta?'✓ Ben detto':'Ho sentito:'}</b> <span lang="fr">${esc(sentito)}</span></p>`);
    });
    if(m) strumenti.appendChild(m);
    scopri = btn('La so: controlla', ()=>{ scrivi.remove(); strumenti.remove(); soluzione(); }, 'wide primary');
    add(strumenti, scopri, scrivi, zona);
  }
};
/** «com'è andata?»: il voto lo dà chi studia */
function voto(rispondi){
  const r = $('<div class="row"></div>');
  r.append(
    btn('✗ Sbagliata', ()=>rispondi({ok:false, sola:true})),
    btn('≈ Quasi', ()=>rispondi({ok:true, quasi:true, sola:true})),
    btn('✓ Giusta', ()=>rispondi({ok:true, sola:true}), 'primary')
  );
  return r;
}

// ---------- giorni di ripasso ----------
function vistaRiepilogo(g){
  titolo('Riepilogo');
  const giorni = scritti().filter(x => x.s===g.s);
  const punti = giorni.flatMap(x=>x.breve||[]);
  add($(`<div class="card md"><h4>I punti della settimana</h4><ul>${punti.map(p=>`<li>${inline(p)}</li>`).join('')}</ul></div>`));
  add($('<div class="sec">Le parole della settimana</div>'), elencoParole(raccogli(giorni,'parole')));
  add(btn('Ho ripassato ✓', ()=>{ segna(g.g,'riepilogo'); indietro(); }, 'wide primary'));
}
function vistaLettura(g){
  const l = g.lettura;
  titolo('Lettura');
  add($(`<div><h2 lang="fr">${esc(l.fr)}</h2><p class="muted">${esc(l.it)} · leggi prima senza traduzione</p></div>`));
  const c = $('<div class="card hide-it"></div>');
  l.righe.forEach(r => {
    const x = $(`<div class="line"><div class="grow"><span lang="fr">${esc(r.fr)}</span><br><span class="muted small it">${esc(r.it)}</span></div></div>`);
    x.appendChild(sayBtn(r.fr));
    c.appendChild(x);
  });
  const copri = btn('Mostra la traduzione', ()=>{
    copri.textContent = c.classList.toggle('hide-it') ? 'Mostra la traduzione' : 'Nascondi la traduzione';
  });
  const r = $('<div class="row"></div>');
  r.append(btn('▶️ Ascolta tutto', ()=>speak(l.righe.map(x=>x.fr).join(' '))), copri);
  add(c, r);
  const fine = () => segna(g.g,'lettura');
  add(btn(g.domande ? 'Domande sul testo ›' : 'Ho letto ✓', ()=>{
    if(g.domande) cambia(()=>sessione(g.domande.map(daEsercizio), {titolo:'Comprensione', fine}));
    else { fine(); indietro(); }
  }, 'wide primary'));
}
function vistaVivo(g){
  titolo('Francese dal vivo');
  add($('<p class="muted">È la mezz’ora che fa la differenza fino al B2: francese vero, fuori dagli esercizi.</p>'));
  g.vivo.forEach(v => add($(`<div class="card">${esc(v)}</div>`)));
  add(btn('Fatto ✓', ()=>{ segna(g.g,'vivo'); indietro(); }, 'wide primary'));
}

// ---------- traduci tu (libero) ----------
function vistaTraduci(){
  titolo('Traduci tu');
  const tutteT = tutte('traduci').filter(t => t.g <= raggiunto());
  const nuove = tutteT.filter(t => !srs[t.id]);
  const viste = tutteT.filter(t => srs[t.id]);
  add($(`<div class="card">Frasi in italiano da dire in francese, solo con le parole e la grammatica viste fino al giorno ${raggiunto()}.<p class="muted small">${plur(tutteT.length,'frase disponibile','frasi disponibili')}, ${nuove.length} mai provate.</p></div>`));
  const giro = lista => () => vai(()=>sessione(lista().map(itemTraduci), {titolo:'Traduci tu'}));
  const b1 = btn('🎲 Dieci frasi miste', giro(()=>sample(tutteT,10)), 'wide primary');
  const b2 = btn('🆕 Frasi mai provate', giro(()=>nuove.slice(0,10)), 'wide');
  const b3 = btn('🔁 Le più deboli', giro(()=>viste.slice().sort((a,b)=>srs[a.id].box-srs[b.id].box || srs[a.id].due-srs[b.id].due).slice(0,10)), 'wide');
  b1.disabled = !tutteT.length; b2.disabled = !nuove.length; b3.disabled = !viste.length;
  add(b1, b2, b3);
}

// ---------- vocabolario ----------
let ricerca = '';
function vistaVocabolario(){
  titolo('Vocabolario');
  const inp = $('<input class="input" type="search" placeholder="Cerca in italiano o francese…" aria-label="Cerca">');
  inp.value = ricerca;
  const ris = $('<div></div>');
  const nota = $('<p class="muted small"></p>');
  const tutteP = poolParole();
  function cerca(){
    ricerca = inp.value;
    const q = senzaAccenti(norm(ricerca));
    const trovate = q
      ? tutteP.filter(w => senzaAccenti(norm(w.fr+' '+w.it)).includes(q))
      : tutteP.filter(w => w.g <= raggiunto());
    nota.textContent = q ? plur(trovate.length,'risultato','risultati') : `${trovate.length} parole incontrate fino al giorno ${raggiunto()}`;
    ris.innerHTML = '';
    if(trovate.length) ris.appendChild(elencoParole(trovate.slice(0,120)));
    if(trovate.length > 120) ris.appendChild($('<p class="muted small center">Scrivi qualcosa per restringere l’elenco.</p>'));
  }
  inp.oninput = cerca;
  add(inp, nota, ris);
  cerca();
}

// ---------- coniugazione ----------
const PERSONE = ['je','tu','il / elle','nous','vous','ils / elles'];
const conPronome = (i, f) => i===0 && /^[aeiouéèêh]/i.test(f) ? "j'"+f : ['je','tu','il','nous','vous','ils'][i]+' '+f;
function verbiNoti(){
  const v = tutte('verbi').filter(x => x.g <= raggiunto());
  return v.length ? v : tutte('verbi');
}
function domandeVerbo(v){
  return Object.entries(v.tempi).flatMap(([tempo, forme]) => forme.map((f,i) =>
    ({k:'type', q:`<span class="muted">${PERSONE[i]}</span> · ${esc(v.inf)}`, sub:`${esc(v.it)} · ${esc(tempo)}`, a:[f], verbo:true, srs:`v:${v.inf}:${tempo}:${i}`, dopo:conPronome(i,f)})));
}
function vistaVerbi(){
  titolo('Coniugazione');
  const verbi = verbiNoti();
  if(tutte('verbi').filter(x => x.g <= raggiunto()).length === 0)
    add($('<p class="muted small">I primi verbi arrivano al giorno 9: intanto puoi dare un’occhiata.</p>'));
  add(btn('🎲 Allenami su 12 forme a caso', ()=>vai(()=>sessione(sample(verbi.flatMap(domandeVerbo),12), {titolo:'Coniugazione'})), 'wide primary'));
  verbi.forEach(v => {
    const d = $(`<details><summary><span style="flex:1"><b lang="fr">${esc(v.inf)}</b> <span class="muted">${esc(v.it)}</span></span></summary><div></div></details>`);
    const box = d.querySelector('div');
    Object.entries(v.tempi).forEach(([tempo, forme]) => {
      const t = $(`<div class="tbl"><table><tr><th colspan="2">${esc(tempo)}</th></tr>${forme.map((f,i)=>`<tr><td class="muted">${PERSONE[i]}</td><td><span class="say" role="button" tabindex="0" data-say="${esc(conPronome(i,f))}">${esc(f)}</span></td></tr>`).join('')}</table></div>`);
      t.addEventListener('click', e => { const s = e.target.closest('.say'); if(s) speak(s.dataset.say); });
      box.appendChild(t);
    });
    box.appendChild(btn('Allenami su questo verbo', ()=>vai(()=>sessione(shuffle(domandeVerbo(v)), {titolo:v.inf})), 'wide'));
    add(d);
  });
}

// ---------- i suoni ----------
const SUONI = [
  ['Vocali', [['é','e chiusa','été'],['è, ê, ai','e aperta','mère'],['ou','u italiana','vous'],['u','ü','tu'],['eu, œu','ö','deux'],['oi','ua','moi'],['au, eau','o','beau']]],
  ['Vocali nasali', [['on, om','õ','bon'],['an, en','ã','enfant'],['in, ain, ein','ẽ','pain'],['un','ẽ','lundi']]],
  ['Consonanti', [['ch','sc di scena','chat'],['j, ge, gi','g di garage','rouge'],['gn','gn di bagno','montagne'],['ç','s','français'],['h','muta','homme'],['r','in gola','Paris'],['ill','spesso «ii»','fille']]],
  ['Regole', [['-s, -t, -d, -x finali','mute','petit'],['-e finale','muta','table'],['-ent dei verbi','muto','ils parlent'],['liaison','la consonante si risveglia','les amis']]]
];
function vistaSuoni(){
  titolo('I suoni');
  add($('<p class="muted small">Tocca un esempio per ascoltarlo.</p>'));
  SUONI.forEach(([t, righe]) => {
    add($(`<div class="sec">${t}</div>`));
    const c = $(`<div class="card md"><div class="tbl"><table>${righe.map(([g,s,e])=>`<tr><td><b>${esc(g)}</b></td><td class="muted">${esc(s)}</td><td><span class="say" role="button" tabindex="0">${esc(e)}</span></td></tr>`).join('')}</table></div></div>`);
    c.addEventListener('click', e => { const s = e.target.closest('.say'); if(s) speak(s.textContent); });
    add(c);
  });
}

// ---------- progressi ----------
function vistaProgressi(){
  titolo('Progressi');
  const fatti = CORSO.giorni.filter(g=>completo(g.g)).length;
  const salde = poolParole().filter(w => srs[w.id] && srs[w.id].box >= 3).length;
  const viste = poolParole().filter(w => srs[w.id]).length;
  add($(`<div class="stats"><div class="card"><b>${fatti}</b><span class="muted small">giorni su 365</span></div>
    <div class="card"><b>${viste}</b><span class="muted small">parole viste</span></div>
    <div class="card"><b>${salde}</b><span class="muted small">parole salde</span></div></div>`));
  const d = new Date(); d.setDate(d.getDate() - (d.getDay()+6)%7 - 7*15);
  let celle = '';
  for(let i=0; i<16*7; i++){
    const k = dataStr(d), n = att[k]||0;
    celle += `<i class="${n>60?'l3':n>20?'l2':n?'l1':''}" title="${k}: ${n}"></i>`;
    d.setDate(d.getDate()+1);
  }
  add($(`<div class="card"><h3>Ultime 16 settimane</h3><p class="muted small">${plur(serie(),'giorno','giorni')} di fila</p><div class="heat">${celle}</div></div>`));
  add($('<div class="sec">I moduli</div>'));
  const c = $('<div class="card"></div>');
  CORSO.moduli.forEach(m => {
    const n = CORSO.giorni.filter(g=>g.m===m.n && completo(g.g)).length;
    const t = stato.test['m'+m.n];
    const tot = CORSO.giorni.filter(g=>g.m===m.n).length;
    c.appendChild($(`<div class="line"><div class="grow"><b>${m.n}. ${esc(m.titolo)}</b> <span class="chip">${m.livello}</span>${t!=null?` <span class="chip">test ${t}%</span>`:''}<div class="progress" style="margin-top:6px"><i style="width:${100*n/tot}%"></i></div></div></div>`));
  });
  add(c);
}

// ---------- impostazioni ----------
function applicaTema(){
  const scuro = set.tema==='dark' || (set.tema==='auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = scuro ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]').content = scuro ? '#1a1f38' : '#ffffff';
}
function vistaImpostazioni(){
  titolo('Impostazioni');
  caricaVoci();
  const c = $('<div class="card"></div>');
  const scegli = (nome, chiave, opzioni, dopo) => {
    const f = $(`<label class="field"><span>${nome}</span><select>${opzioni.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select></label>`);
    const s = f.querySelector('select');
    s.value = String(set[chiave]);
    s.onchange = () => { set[chiave] = typeof set[chiave]==='number' ? Number(s.value) : s.value; save(K.set, set); if(dopo) dopo(); };
    c.appendChild(f);
  };
  scegli('Tema', 'tema', [['auto','Automatico'],['light','Chiaro'],['dark','Scuro']], applicaTema);
  scegli('Velocità della voce', 'rate', [['0.7','Lenta'],['0.9','Normale'],['1','Naturale']], ()=>speak('Bonjour, comment ça va ?'));
  if(voci.length) scegli('Voce francese', 'voce', [['','Automatica'], ...voci.map(v=>[v.name, `${v.name} (${v.lang})`])], ()=>speak('Bonjour, comment ça va ?'));
  else c.appendChild($('<p class="muted small">Nessuna voce francese trovata. Nelle impostazioni del telefono installa la voce «Français» della sintesi vocale.</p>'));
  scegli('Cose per ripasso', 'ripasso', [['10','10'],['20','20'],['30','30']]);
  add(c);

  add($('<div class="sec">I tuoi progressi</div>'), $('<p class="muted small">Restano solo su questo dispositivo. Ogni tanto salva una copia.</p>'));
  add(btn('⬇️ Salva una copia', ()=>{
    const dati = {};
    Object.values(K).forEach(k => { const v = localStorage.getItem(k); if(v) dati[k] = v; });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(dati)], {type:'application/json'}));
    a.download = `francese-progressi-${oggi()}.json`;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href), 1000);
  }, 'wide'));
  const file = $('<input type="file" accept="application/json" hidden>');
  file.onchange = async () => {
    try{
      const dati = JSON.parse(await file.files[0].text());
      const chiavi = Object.values(K).filter(k => typeof dati[k]==='string');
      if(!chiavi.length) throw new Error('vuoto');
      chiavi.forEach(k => { JSON.parse(dati[k]); });
      if(!confirm('Sostituisco i progressi di questo dispositivo con quelli del file?')) return;
      chiavi.forEach(k => localStorage.setItem(k, dati[k]));
      location.reload();
    }catch(e){ toast('Questo file non è una copia dei progressi.'); }
  };
  add(file, btn('⬆️ Carica una copia', ()=>file.click(), 'wide'));
  add(btn('🗑️ Azzera tutto', ()=>{
    if(!confirm('Cancello tutti i progressi di francese da questo dispositivo? Non si può annullare.')) return;
    Object.values(K).forEach(k => localStorage.removeItem(k));
    location.reload();
  }, 'wide'));
  add($('<div class="sec">App</div>'));
  add(btn('🔄 Aggiorna l’app', async ()=>{
    try{
      if(!navigator.onLine) return toast('Serve la rete per aggiornare.');
      const chiavi = await caches.keys();
      await Promise.all(chiavi.filter(k=>k.startsWith('francese-')).map(k=>caches.delete(k)));
      const r = await navigator.serviceWorker?.getRegistration();
      if(r) await r.update();
    }catch(e){}
    location.reload();
  }, 'wide'));
  add($(`<p class="muted small center">Versione contenuti ${esc(CORSO.versione)}</p>`));
}

// ---------- avvio ----------
document.getElementById('back').onclick = indietro;
applicaTema();
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applicaTema);
history.replaceState({d:0}, '');
fetch('corso.json')
  .then(r => { if(!r.ok) throw new Error(r.status); return r.json(); })
  .then(c => { CORSO = c; disegna(); })
  .catch(() => {
    app.innerHTML = '';
    add($('<div class="card">Non riesco a caricare il corso. Controlla la rete e riprova.</div>'), btn('Riprova', ()=>location.reload(), 'wide primary'));
  });
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
