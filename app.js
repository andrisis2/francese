"use strict";
/* Il corso, la pagina principale, progressi, impostazioni e avvio. */

// ---------- corso ----------
const giorno = n => CORSO.giorni[n-1];
let _scritti = null;
const scritti = () => _scritti || (_scritti = CORSO.giorni.filter(g => g.pronto));
const _raccolte = {};
const raccogli = (giorni, campo) => giorni.flatMap(g => (g[campo]||[]).map(x => Object.assign({g:g.g}, x)));
const tutte = campo => _raccolte[campo] || (_raccolte[campo] = raccogli(scritti(), campo));
const poolParole = () => tutte('parole');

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
  const nuovo = !r.p[passo];
  r.p[passo] = 1;
  if(!r.f && passiDi(giorno(n)).every(x => r.p[x])){ r.f = oggi(); toast(`Giorno ${n} completato. Bravo!`); punti(100); }
  if(nuovo){ attivita(); punti(30); }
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
  return Math.max(stato.cur||1, ...Object.keys(stato.g).map(Number), 1);
}
const incontrate = campo => tutte(campo).filter(x => x.g <= raggiunto());
/** come incontrate, ma mai un elenco troppo povero: all'inizio si pesca dalla prima settimana */
const pescabili = campo => { const a = incontrate(campo); return a.length >= 12 ? a : tutte(campo).filter(x => x.g <= Math.max(14, raggiunto())); };

// ---------- home ----------
const EIFFEL = '<svg class="eiffel" viewBox="0 0 100 140" aria-hidden="true"><path d="M47 0h6l1 30 6 36 14 40 22 34H77c-5-18-15-28-27-28s-22 10-27 28H4l22-34 14-40 6-36zM43 66h14l-3-24h-8zM37 92h26l-5-18H42z"/></svg>';
const MOTIVI = {
  torre:'M47 0h6l1 30 6 36 14 40 22 34H77c-5-18-15-28-27-28s-22 10-27 28H4l22-34 14-40 6-36z',
  croissant:'M10 80C8 40 30 20 50 20s42 20 40 60C78 62 66 62 60 74 54 64 46 64 40 74 34 62 22 62 10 80z',
  giglio:'M50 4c14 14 14 34 4 48 10-10 34-18 40 0 4 14-12 22-22 12 2 8-6 12-12 10l6 14H34l6-14c-6 2-14-2-12-10-10 10-26 2-22-12 6-18 30-10 40 0C36 38 36 18 50 4z',
  mulino:'M50 50L14 14l12-10 28 40zm0 0L86 14l10 12-40 28zm0 0l36 36-12 10-28-40zm0 0L14 86 4 74l40-28z',
  cuore:'M50 90C10 60 2 40 8 26c8-18 34-18 42 4 8-22 34-22 42-4 6 14-2 34-42 64z',
  stella:'M50 4l13 30 33 3-25 22 8 33-29-18-29 18 8-33L4 37l33-3z',
  nota:'M36 14l50-10v62a14 12 0 1 1-10-12V26L46 32v46a14 12 0 1 1-10-12z',
  tazza:'M14 30h60v30a26 26 0 0 1-26 26h-8a26 26 0 0 1-26-26zm60 8h6a14 14 0 0 1 0 28h-8zM28 4h6v18h-6zm18 0h6v18h-6z'
};
const motivo = n => `--motivo:url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 ${n==='torre'?140:100}"><path d="${MOTIVI[n]}"/></svg>')`;

const SEZIONI = {
  pratica: [
    ['carte','g1','Flashcard',()=>`${incontrate('parole').length} parole incontrate`, 'vistaFlash','tazza'],
    ['penna','g2','Scrittura',()=>'Scrivi parole e frasi', 'vistaScrittura','giglio'],
    ['coniuga','g3','Coniugazione',()=>'Allena le forme dei verbi', 'vistaConiugazione','mulino'],
    ['cuffie','g4','Frasi',()=>'Completa, componi, dettato', 'vistaFrasiHub','nota'],
    ['numeri','g5','Numeri e ore',()=>'Contare, l’ora, i prezzi', 'vistaNumeri','stella'],
    ['peso','g6','Palestra di grammatica',()=>'Esercizi per argomento', 'vistaPalestra','torre'],
    ['gioco','g7','Giochi',()=>'Sfida lampo e Memory', 'vistaGiochi','cuore'],
    ['grafico','g8','Progressi',()=>'Mappa dello studio e traguardi', 'vistaProgressi','croissant']
  ],
  teoria: [
    ['libro','g8','Vocabolario',()=>`${poolParole().length} parole · ricerca online`, 'vistaVocabolario','giglio'],
    ['lampo','g2','Verbi',()=>`${CORSO.verbi.length} verbi in tutti i tempi`, 'vistaVerbi','mulino'],
    ['parla','g4','Dialoghi',()=>`${DATI.dialoghi.length} scene da ascoltare e recitare`, 'vistaDialoghi','tazza'],
    ['virgolette','g3','Frasario',()=>'Frasi pronte per ogni situazione', 'vistaFrasario','cuore'],
    ['libro','g6','Letture e cultura',()=>`${DATI.letture.length} racconti, proverbi, curiosità`, 'vistaCultura','croissant'],
    ['orecchio','g5','I suoni',()=>'Pronuncia e quiz', 'vistaSuoni','nota'],
    ['regole','g1','Regole grammaticali',()=>`${DATI.regole.length} schede da consultare`, 'vistaRegole','torre'],
    ['puzzle','g7','Frasi spiegate',()=>`${DATI.spiegate.length} frasi parola per parola`, 'vistaSpiegate','stella']
  ]
};

function parolaDelGiorno(){
  const pool = tutte('parole').filter(w => w.g <= Math.max(28, raggiunto()));
  return pool[giornoN()*7 % pool.length];
}
function makeOggi(){
  const box = $('<div class="oggi"></div>');
  const w = parolaDelGiorno();
  const a = $(`<div class="card"><div class="sec">Parola del giorno</div><div class="word" style="font-size:1.4rem" lang="fr">${esc(w.fr)}</div><div class="muted">${esc(w.it)}${w.pr?` · /${esc(w.pr)}/`:''}</div></div>`);
  const t = $('<div class="tools" style="justify-content:flex-start"></div>');
  t.append(sayBtn(w.fr, false, true), spiegaBtn(w.fr, w.it), saveBtn(w.fr, w.it));
  a.appendChild(t);
  const p = DATI.proverbi[giornoN() % DATI.proverbi.length];
  const b = $(`<div class="card"><div class="sec">Proverbio</div><b lang="fr">${esc(p.fr)}</b><div class="muted small">«${esc(p.lett)}»</div><div class="muted">≈ ${esc(p.it)}</div></div>`);
  const tb = $('<div class="tools" style="justify-content:flex-start"></div>'); tb.append(sayBtn(p.fr, false, true)); b.appendChild(tb);
  const k = DATI.pillole[giornoN() % DATI.pillole.length];
  const c = $(`<div class="card" role="button" tabindex="0"><div class="sec">Curiosità</div><b>${k.icona} ${esc(k.titolo)}</b><div class="muted small">Tocca per leggere</div></div>`);
  c.onclick = () => vai(()=>vistaPillola(k));
  box.append(a, b, c);
  return box;
}

function home(){
  titolo('Français');
  const ora = new Date().getHours();
  const saluto = ora >= 18 || ora < 5 ? 'Bonsoir !' : 'Bonjour !';
  const italiano = ora >= 18 || ora < 5 ? 'Buonasera' : ora >= 13 ? 'Buon pomeriggio' : 'Buongiorno';
  const l = livelloDi(extra.xp), s = serie();
  const hello = $(`<div class="hello"><div><button type="button" class="saluto">${saluto} 🔊</button>
    <div class="muted small">${italiano} · ${new Date().toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'})}</div>
    <span class="livello"><b class="n">${l.n}</b> ${l.nome} · ${extra.xp} punti <span class="progress"><i style="width:${Math.round(l.f*100)}%"></i></span></span>
    ${s ? `<span class="chip">🔥 ${plur(s,'giorno','giorni')} di fila</span>` : ''}</div>
    <button type="button" class="tondo" aria-label="Impostazioni">${ic('ingranaggio')}</button></div>`);
  hello.querySelector('.saluto').onclick = () => speak(saluto);
  hello.querySelector('.tondo').onclick = () => vai(vistaImpostazioni);
  add(hello);

  const n = corrente(), g = giorno(n), passi = passiDi(g);
  const fatti = passi.filter(p=>fatto(n,p)).length;
  const iniziato = Object.keys(stato.g).length > 0;
  const hero = $(`<button type="button" class="hero">${EIFFEL}
    <div class="kicker">Corso di francese · giorno ${n} di 365 · ${esc(CORSO.moduli[g.m-1].livello)}</div>
    <h2>${iniziato ? esc(g.titolo) : 'Impara il francese in un anno'}</h2>
    <p>${!g.pronto ? 'Questa giornata non è ancora stata scritta.' : completo(n) ? 'Completato oggi. À demain !' : !iniziato ? 'Ogni giorno una lezione pronta, dal primo «bonjour» al B2.' : fatti ? `${fatti} passi su ${passi.length} fatti: continua` : `${passi.length} passi ti aspettano`}</p>
    ${iniziato && g.pronto ? `<div class="meter"><i style="width:${100*fatti/passi.length}%"></i></div>` : '<span class="go">▷ Comincia</span>'}
  </button>`);
  hero.onclick = () => vai(()=>vistaGiorno(n));
  add(hero);
  add(voceMenu('mappa','g5','Tutto il corso','13 moduli, 365 giorni: salta dove vuoi', ()=>vai(vistaCorso)));
  const due = coda().length;
  add(voceMenu('giro','g2','Ripasso di oggi', due ? `${plur(due,'cosa','cose')} da rinfrescare` : 'Niente in scadenza: ripasso libero', ()=>avviaRipasso()));
  const nm = miei.parole.length + miei.frasi.length + miei.verbi.length;
  add(voceMenu('salva','g4','I miei esercizi', nm ? `${plur(nm,'cosa salvata','cose salvate')}${errori.length?` · ${plur(errori.length,'errore','errori')}`:''}` : 'Salva parole, frasi e verbi e allenali qui', ()=>vai(vistaMiei)));
  add(voceMenu('traduci','g3','Traduci tu','Dall’italiano al francese con ciò che sai', ()=>vai(vistaTraduci)));
  add($('<div class="sec">Oggi per te</div>'), makeOggi());

  let tab = sessionStorage.getItem('francese_tab') === 'teoria' ? 'teoria' : 'pratica';
  const tabs = $(`<div class="tabs" role="tablist"><button type="button" data-t="pratica">${ic('bersaglio')} Pratica</button><button type="button" data-t="teoria">${ic('libro')} Teoria</button></div>`);
  const grid = $('<div class="grid"></div>');
  function riempiTab(){
    tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('on', b.dataset.t===tab));
    grid.innerHTML = '';
    SEZIONI[tab].forEach(([icona, colore, nome, desc, vista, mot])=>{
      const b = $(`<button type="button" class="tile" data-mode="${vista}"><span class="ico ${colore}">${ic(icona)}</span><b>${nome}</b><span class="d">${desc()}</span></button>`);
      b.style.cssText = motivo(mot);
      b.onclick = () => vai(window[vista]);
      grid.appendChild(b);
    });
  }
  tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>{ tab = b.dataset.t; sessionStorage.setItem('francese_tab', tab); riempiTab(); });
  riempiTab();
  add(tabs, grid);
  const chloe = $(`<button type="button" class="item"><img class="av" src="chloe.jpg" alt=""><span class="grow"><b>Conversa con Chloé</b><br><span class="muted small">Parla o scrivi in francese con la tutor IA</span></span></button>`);
  chloe.onclick = () => vai(vistaTutor);
  add(chloe);
  add(makeFoot());
}
function makeFoot(){
  const colori = [['#2447c9','#c9d6ff',54],['#f6f1e4','#e6dcc2',46],['#d9364a','#ffc9d0',54],['#f2b134','#ffe4a8',40],['#3fae7a','#bdeccf',34]];
  const f = $(`<div class="foot"><div class="macarons" aria-hidden="true">${colori.map(([c,r,s])=>`<button type="button" tabindex="-1"><svg width="${s}" height="${Math.round(s*.82)}" viewBox="0 0 60 50"><path d="M4 22C4 8 16 3 30 3s26 5 26 19z" fill="${c}"/><rect x="7" y="21" width="46" height="9" rx="4" fill="${r}"/><path d="M4 29h52c0 12-12 18-26 18S4 41 4 29z" fill="${c}"/></svg></button>`).join('')}</div>
    <div>Da A1 a B2 · contenuti ${esc(CORSO.versione)}</div>
    <div>Dal menu del browser scegli <b>«Aggiungi a schermata Home»</b> per usarla come app.</div></div>`);
  f.querySelectorAll('.macarons button').forEach(b=>b.onclick=()=>{ b.classList.remove('balla'); void b.offsetWidth; b.classList.add('balla'); speak('macaron'); });
  const r = $('<div class="row"></div>');
  r.append(btn(`${ic('ingranaggio')} Impostazioni`, ()=>vai(vistaImpostazioni)), btn(`${ic('giro')} Aggiorna app`, aggiornaApp));
  f.appendChild(r);
  return f;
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
    const riempi = () => {
      if(box.children.length) return;
      m.settimane.forEach(s => {
        box.appendChild($(`<div class="sec">Settimana ${s.s} · ${esc(s.titolo)}</div>`));
        CORSO.giorni.filter(g=>g.s===s.s && g.m===m.n).forEach(g => box.appendChild(rigaGiorno(g, cur)));
      });
      if(m.n === 13){ box.appendChild($('<div class="sec">Fine del corso</div>')); box.appendChild(rigaGiorno(giorno(365), cur)); }
      box.appendChild(btn('Lo so già: segna tutto il modulo', ()=>{
        if(!confirm(`Segno il modulo ${m.n} come fatto? Le sue parole entreranno nel ripasso.`)) return;
        giorni.filter(g=>g.pronto).forEach(g=>soGia(g.g));
        disegna();
      }, 'wide'));
    };
    if(d.open) riempi();
    d.addEventListener('toggle', ()=>{ if(d.open) riempi(); });
    add(d);
  });
}
function rigaGiorno(g, cur){
  const b = $(`<button type="button" class="item${completo(g.g)?' done':''}${g.g===cur?' cur':''}${g.pronto?'':' soon'}">
    <span class="mark">${completo(g.g)?'✓':g.g}</span><span class="grow">${esc(g.titolo)}${g.pronto?'':'<br><span class="muted small">in arrivo</span>'}</span></button>`);
  b.onclick = () => vai(()=>vistaGiorno(g.g));
  return b;
}
function soGia(n){
  const g = giorno(n);
  (g.parole||[]).concat(g.frasi||[]).forEach(x=>{ if(!srs[x.id]) srs[x.id] = {box:2, due:fraGiorni(1 + Math.floor(Math.random()*14))}; });
  salvaSrs();
  const r = rec(n); passiDi(g).forEach(p=>r.p[p]=1); r.f = r.f || oggi(); salvaStato();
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
    if(g.parole) add($('<div class="sec">Le parole di oggi</div>'), elencoParole(raccogli([g],'parole')));
  }
  const r = $('<div class="row"></div>');
  if(n > 1) r.appendChild(btn(`‹ Giorno ${n-1}`, ()=>cambia(()=>vistaGiorno(n-1))));
  if(n < 365) r.appendChild(btn(`Giorno ${n+1} ›`, ()=>cambia(()=>vistaGiorno(n+1))));
  add(r);
  if(g.pronto && !completo(n)) add(btn('Lo so già: segnalo come fatto', ()=>{
    if(!confirm('Segno il giorno come fatto? Le sue parole entreranno nel ripasso, così verifichi di saperle davvero.')) return;
    soGia(n); disegna();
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
    lettura: ()=>vistaLetturaCorso(g),
    test: ()=>sessione(componiTest(g.s*7-6, g.s*7, 20), {titolo:`Test settimana ${g.s}`, test:'s'+g.s, fine}),
    testmodulo: ()=>sessione(componiTest(g.m*28-27, g.m*28, 30), {titolo:`Test modulo ${g.m}`, test:'m'+g.m, fine}),
    esame: ()=>sessione(componiTest(1, 364, 60), {titolo:'Esame finale', test:'esame', fine, diploma:true}),
    traduci: ()=>sessione(g.traduci.map(itemTraduci), {titolo:'Traduci tu', fine}),
    vivo: ()=>vistaVivo(g)
  };
  vai(viste[p]);
}

function vistaLezione(g, i){
  titolo('Lezione');
  const pagine = g.lezione.split(/\n---\n/);
  add(barra((i+1)/pagine.length), schedaMd(pagine[i]));
  const r = $('<div class="row"></div>');
  if(i>0) r.appendChild(btn('‹ Indietro', ()=>cambia(()=>vistaLezione(g, i-1))));
  r.appendChild(btn(i<pagine.length-1 ? 'Avanti ›' : 'Ho finito la lezione ✓', ()=>{
    if(i<pagine.length-1) cambia(()=>vistaLezione(g, i+1));
    else { segna(g.g, 'lezione'); indietro(); }
  }, 'primary'));
  add(r);
}
function passoParole(g){
  const pool = poolParole().filter(w => w.g <= Math.max(g.g, 7));
  return [
    ...g.parole.map(w => ({k:'pres', w})),
    ...shuffle(g.parole.map((w,i) => i%2 ? parolaFrIt(w, pool) : parolaItFr(w, pool)))
  ];
}
function passoFrasi(g){
  const pool = tutte('frasi').filter(f => f.g <= Math.max(g.g, 7));
  return shuffle(g.frasi).map((f,i) => i%2 && f.fr.split(' ').length > 2 ? fraseComponi(f) : fraseAscolta(f, pool));
}
function vistaFrasi(g){
  titolo('Le frasi del giorno');
  const c = elencoFrasi(g.frasi);
  const copri = btn('Nascondi le traduzioni', ()=>{
    copri.textContent = c.classList.toggle('hide-it') ? 'Mostra le traduzioni' : 'Nascondi le traduzioni';
  }, 'wide');
  add($('<p class="muted small">Ascolta ogni frase e ripetila ad alta voce. Poi mettiti alla prova.</p>'), c, copri);
  add(btn('Mettimi alla prova ›', ()=>cambia(()=>sessione(passoFrasi(g), {titolo:'Le frasi', fine:()=>segna(g.g,'frasi')})), 'wide primary'));
}

function componiTest(da, a, n){
  const giorni = scritti().filter(g => g.g>=da && g.g<=a);
  const parole = shuffle(raccogli(giorni,'parole'));
  const frasi = shuffle(raccogli(giorni,'frasi'));
  const esercizi = shuffle(raccogli(giorni,'esercizi'));
  const pool = parole.length > 8 ? parole : poolParole();
  const quota = f => Math.max(1, Math.round(n*f));
  return shuffle([
    ...parole.slice(0, quota(.2)).map(w=>parolaItFr(w, pool)),
    ...parole.slice(quota(.2), quota(.2)+quota(.15)).map(w=>parolaFrIt(w, pool)),
    ...parole.slice(quota(.35), quota(.35)+quota(.15)).map(parolaScrivi),
    ...frasi.slice(0, quota(.15)).map(f=>fraseAscolta(f, frasi)),
    ...esercizi.slice(0, quota(.35)).map(daEsercizio)
  ]);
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
function itemRipasso({tipo, x}, pool, frasi){
  const box = (srs[x.id]||{}).box || 1;
  if(tipo==='t') return itemTraduci(x);
  if(tipo==='f') return box >= 4 ? fraseDetta(x) : box >= 3 && x.fr.split(' ').length > 2 ? fraseComponi(x) : box === 2 ? fraseCompleta(x, frasi) : fraseAscolta(x, frasi);
  if(box <= 1) return parolaFrIt(x, pool);
  if(box === 2) return parolaItFr(x, pool);
  return box % 2 ? parolaScrivi(x) : parolaCarta(x);
}
function avviaRipasso(){
  const pool = pescabili('parole'), frasi = pescabili('frasi');
  let scelte = coda().slice(0, set.ripasso);
  if(!scelte.length){
    // niente in scadenza: ripasso libero di cose già viste (o della prima settimana)
    const viste = [...tutte('parole').map(x=>({tipo:'w',x})), ...tutte('frasi').map(x=>({tipo:'f',x}))].filter(v=>srs[v.x.id]);
    scelte = sample(viste, set.ripasso);
    if(!scelte.length) return toast('Comincia il primo giorno: poi qui troverai il ripasso.');
  }
  const items = shuffle(scelte).map(v => itemRipasso(v, pool, frasi));
  const verbi = verbiNoti();
  if(verbi.length) items.push(...sample(verbi.flatMap(v=>domandeVerbo(v, ['présent'])), 2));
  vai(()=>sessione(items, {titolo:'Ripasso', fine:()=>punti(50)}));
}

// ---------- giorni di ripasso ----------
function vistaRiepilogo(g){
  titolo('Riepilogo');
  const giorni = scritti().filter(x => x.s===g.s);
  const punti_ = giorni.flatMap(x=>x.breve||[]);
  add($(`<div class="card md"><h4>I punti della settimana</h4><ul>${punti_.map(p=>`<li>${inline(p)}</li>`).join('')}</ul></div>`));
  add($('<div class="sec">Le parole della settimana</div>'), elencoParole(raccogli(giorni,'parole')));
  add(btn('Ho ripassato ✓', ()=>{ segna(g.g,'riepilogo'); indietro(); }, 'wide primary'));
}
function vistaLetturaCorso(g){
  const l = g.lettura;
  titolo('Lettura');
  testoConTraduzione(l.fr, l.it, l.righe);
  const fine = () => segna(g.g,'lettura');
  add(btn(g.domande ? 'Domande sul testo ›' : 'Ho letto ✓', ()=>{
    if(g.domande) cambia(()=>sessione(g.domande.map(daEsercizio), {titolo:'Comprensione', fine}));
    else { fine(); indietro(); }
  }, 'wide primary'));
}
/** testo da leggere: parole toccabili, traduzione nascosta, ascolto continuo */
function testoConTraduzione(fr, it, righe){
  add($(`<div><h2 lang="fr">${esc(fr)}</h2><p class="muted">${esc(it)} · tocca una parola per la traduzione</p></div>`));
  const c = $('<div class="card hide-it"></div>');
  const elementi = righe.map(r => {
    const x = $('<div class="line"><div class="grow"><span lang="fr"></span><br><span class="muted small it"></span></div></div>');
    testoToccabile(x.querySelector('[lang="fr"]'), r.fr);
    x.querySelector('.it').textContent = r.it;
    x.append(sayBtn(r.fr, false, true), spiegaBtn(r.fr, r.it));
    c.appendChild(x);
    return x;
  });
  let ferma = null;
  const tutto = btn('▶️ Ascolta tutto', ()=>{
    if(ferma){ ferma(); ferma = null; tutto.textContent = '▶️ Ascolta tutto'; return; }
    tutto.textContent = '⏹️ Ferma';
    ferma = speakSequenza(righe.map(r=>({testo:r.fr})), i=>{
      elementi.forEach((x,j)=>x.style.background = i===j ? 'var(--tint)' : '');
      if(i<0){ ferma = null; tutto.textContent = '▶️ Ascolta tutto'; }
    });
  });
  onLeave(()=>{ if(ferma) ferma(); });
  const copri = btn('Mostra la traduzione', ()=>{
    copri.textContent = c.classList.toggle('hide-it') ? 'Mostra la traduzione' : 'Nascondi la traduzione';
  });
  const r = $('<div class="row"></div>');
  r.append(tutto, copri);
  add(c, r);
}
function vistaVivo(g){
  titolo('Francese dal vivo');
  add($('<p class="muted">È la mezz’ora che fa la differenza fino al B2: francese vero, fuori dagli esercizi.</p>'));
  g.vivo.forEach(v => add($(`<div class="card">${inline(v)}</div>`)));
  add(voceMenu('parla','g4','Parlane con Chloé','Racconta alla tutor quello che hai ascoltato o letto', ()=>vai(vistaTutor)));
  add(btn('Fatto ✓', ()=>{ segna(g.g,'vivo'); indietro(); }, 'wide primary'));
}

// ---------- traduci tu (libero) ----------
function vistaTraduci(){
  titolo('Traduci tu');
  const tutteT = incontrate('traduci');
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

// ---------- progressi ----------
function traguardi(){
  const fatti = CORSO.giorni.filter(g=>completo(g.g)).length;
  const salde = poolParole().filter(w => srs[w.id] && srs[w.id].box >= 3).length;
  const s = serie(), t = stato.test;
  const moduli = [1,2,5,9,13].map(m=>(t['m'+m]||0) >= 60);
  return [
    ['🥖','Primo giorno',fatti>=1], ['📅','Una settimana',fatti>=7], ['🌙','Un mese',fatti>=28], ['🚲','100 giorni',fatti>=100],
    ['🗼','Un anno',fatti>=365], ['🔥','Serie di 7',s>=7], ['🌋','Serie di 30',s>=30], ['🌱','100 parole salde',salde>=100],
    ['🌳','500 parole salde',salde>=500], ['📚','2000 parole salde',salde>=2000], ['🅰️','Modulo 1',moduli[0]], ['☕','Modulo 2',moduli[1]],
    ['🎨','Fine A2',moduli[2]], ['🏛️','Fine B1',moduli[3]], ['🎓','Fine B2',moduli[4]], ['💬','Primo dialogo',Object.keys(extra.dialoghi).length>=1],
    ['🎭','10 dialoghi',Object.keys(extra.dialoghi).length>=10], ['📖','10 letture',Object.keys(extra.letture).length>=10], ['⚡','Lampo 20',extra.lampo>=20], ['⭐','10.000 punti',extra.xp>=10000]
  ];
}
function vistaProgressi(){
  titolo('Progressi');
  const l = livelloDi(extra.xp);
  add($(`<div class="card"><div class="sec">Livello ${l.n}</div><h2>${l.nome}</h2><p class="muted small">${extra.xp} punti${l.mancano?` · ${l.mancano} al prossimo livello`:''}</p><div class="progress"><i style="width:${l.f*100}%"></i></div></div>`));
  const fatti = CORSO.giorni.filter(g=>completo(g.g)).length;
  const salde = poolParole().filter(w => srs[w.id] && srs[w.id].box >= 3).length;
  const viste = poolParole().filter(w => srs[w.id]).length;
  add($(`<div class="stats"><div class="card"><b>${fatti}</b><span class="muted small">giorni su 365</span></div>
    <div class="card"><b>${viste}</b><span class="muted small">parole viste</span></div>
    <div class="card"><b>${salde}</b><span class="muted small">parole salde</span></div></div>`));
  const d = new Date(); d.setDate(d.getDate() - (d.getDay()+6)%7 - 7*17);
  let celle = '';
  for(let i=0; i<18*7; i++){
    const k = dataStr(d), n = att[k]||0;
    celle += `<i class="${n>60?'l3':n>20?'l2':n?'l1':''}" title="${k}: ${n}"></i>`;
    d.setDate(d.getDate()+1);
  }
  add($(`<div class="card"><h3>Ultime 18 settimane</h3><p class="muted small">${plur(serie(),'giorno','giorni')} di fila</p><div class="heat">${celle}</div></div>`));
  const previsione = Array.from({length:7}, (_,i)=>{
    const da = fraGiorni(i), a = fraGiorni(i+1);
    return Object.values(srs).filter(x=>x.due && (i===0 ? x.due < a : x.due >= da && x.due < a)).length;
  });
  const max = Math.max(1, ...previsione);
  add($(`<div class="card"><h3>Ripassi in arrivo</h3><div class="bars">${previsione.map((n,i)=>{ const x = new Date(fraGiorni(i)); return `<div><span>${n}</span><i style="height:${70*n/max}%"></i>${i===0?'oggi':x.toLocaleDateString('it-IT',{weekday:'short'})}</div>`; }).join('')}</div></div>`));
  add($('<div class="sec">Traguardi</div>'), $(`<div class="card badges">${traguardi().map(([e,n,ok])=>`<div class="badge${ok?' on':''}"><span>${e}</span>${n}</div>`).join('')}</div>`));
  const ostiche = poolParole().filter(w=>{ const s = srs[w.id]; return s && s.visti>=4 && (s.giusti||0)/s.visti < .6; }).slice(0,15);
  if(ostiche.length){
    add($('<div class="sec">Parole ostiche</div>'), elencoParole(ostiche));
    add(btn('Allenale', ()=>vai(()=>sessione(shuffle(ostiche).map(parolaScrivi), {titolo:'Parole ostiche'})), 'wide'));
  }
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
  const ora = new Date().getHours(), mese = new Date().getMonth();
  document.body.classList.toggle('sera', ora >= 19 || ora < 6);
  document.body.classList.toggle('inverno', mese === 11 || mese <= 1);
}
function promemoria(ora){
  const [h, m] = ora.split(':');
  const d = new Date();
  const giornoIcs = `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
  const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//francese//IT','BEGIN:VEVENT',`UID:francese-studio@andrisis2.github.io`,
    `DTSTAMP:${giornoIcs}T000000Z`,`DTSTART:${giornoIcs}T${h}${m}00`,'DURATION:PT1H','RRULE:FREQ=DAILY','SUMMARY:Francese: la lezione di oggi',
    `DESCRIPTION:${location.origin+location.pathname}`,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Francese','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
  scarica('promemoria-francese.ics', ics, 'text/calendar');
}
function scarica(nome, testo, tipo){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([testo], {type:tipo}));
  a.download = nome;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 1000);
}
async function aggiornaApp(){
  try{
    if(!navigator.onLine) return toast('Serve la rete per aggiornare.');
    const chiavi = await caches.keys();
    await Promise.all(chiavi.filter(k=>k.startsWith('francese-v')).map(k=>caches.delete(k)));
    const r = await navigator.serviceWorker?.getRegistration();
    if(r) await r.update();
  }catch(e){}
  location.reload();
}
function vistaImpostazioni(){
  titolo('Impostazioni');
  caricaVoci();
  const c = $('<div class="card"></div>');
  const scegli = (nome, chiave, opzioni, dopo) => {
    const f = $(`<label class="field"><span>${nome}</span><select>${opzioni.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select></label>`);
    const s = f.querySelector('select');
    s.value = String(set[chiave]);
    s.onchange = () => { set[chiave] = typeof set[chiave]==='number' ? Number(s.value) : s.value; salvaSet(); if(dopo) dopo(); };
    c.appendChild(f);
  };
  const prova = () => speak('Bonjour, je m’appelle Chloé. Comment ça va ?');
  scegli('Tema', 'tema', [['auto','Automatico'],['light','Chiaro'],['dark','Scuro']], applicaTema);
  scegli('Velocità della voce', 'rate', [['0.7','Lenta'],['0.9','Normale'],['1','Naturale']], prova);
  if(voci.length) scegli('Voce francese', 'voce', [['','Automatica'], ...voci.map(v=>[v.name, `${v.name} (${v.lang})`])], prova);
  else c.appendChild($('<p class="muted small">Nessuna voce francese trovata. Nelle impostazioni del telefono installa la voce «Français» della sintesi vocale.</p>'));
  scegli('Cose per ripasso', 'ripasso', [['10','10'],['20','20'],['30','30']]);
  add(c);

  add($('<div class="sec">Promemoria</div>'));
  const p = $('<div class="card"><label class="field"><span>Ogni giorno alle</span><input type="time" value="19:30" class="input" style="width:auto"></label></div>');
  p.appendChild(btn('📅 Aggiungi al calendario', ()=>promemoria(p.querySelector('input').value || '19:30'), 'wide'));
  add(p);

  add($('<div class="sec">I tuoi progressi</div>'), $('<p class="muted small">Restano solo su questo dispositivo. Ogni tanto salva una copia.</p>'));
  add(btn('⬇️ Salva una copia', ()=>{
    const dati = {};
    Object.values(K).forEach(k => { const v = localStorage.getItem(k); if(v) dati[k] = v; });
    scarica(`francese-progressi-${oggi()}.json`, JSON.stringify(dati), 'application/json');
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
  add($('<div class="sec">App</div>'), btn('🔄 Aggiorna l’app', aggiornaApp, 'wide'));
  add($(`<p class="muted small center">Versione contenuti ${esc(CORSO.versione)}</p>`));
}

// ---------- avvio ----------
function chiudiSplash(){
  const s = document.getElementById('splash');
  if(!s) return;
  s.classList.add('via');
  setTimeout(()=>s.remove(), 500);
}
document.getElementById('back').onclick = indietro;
applicaTema();
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applicaTema);
const inizio = Date.now();
history.replaceState({d:0}, '');
const carica = nome => fetch(nome).then(r => { if(!r.ok) throw new Error(r.status); return r.json(); });
Promise.all([carica('corso.json'), carica('dati.json')])
  .then(([c, d]) => {
    CORSO = c; DATI = d; disegna();
    const s = document.getElementById('splash');
    if(s){ s.onclick = chiudiSplash; setTimeout(chiudiSplash, Math.max(0, 1600 - (Date.now()-inizio))); }
  })
  .catch(() => {
    chiudiSplash();
    app.innerHTML = '';
    add($('<div class="card">Non riesco a caricare il corso. Controlla la rete e riprova.</div>'), btn('Riprova', ()=>location.reload(), 'wide primary'));
  });
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
