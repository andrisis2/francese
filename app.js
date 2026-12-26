"use strict";
/* Il corso, la pagina principale, le tappe del Tour de France, i progressi,
   le impostazioni e l'avvio. */

// ---------- corso ----------
const giorno = n => CORSO.giorni[n-1];
let _scritti = null;
const scritti = () => _scritti || (_scritti = CORSO.giorni.filter(g => g.pronto));
const _raccolte = {};
const raccogli = (giorni, campo) => giorni.flatMap(g => (g[campo]||[]).map(x => Object.assign({g:g.g}, x)));
const tutte = campo => _raccolte[campo] || (_raccolte[campo] = raccogli(scritti(), campo));
const poolParole = () => tutte('parole');

// passo: [icona, colore, motivo, titolo, descrizione]
const PASSI = {
  lezione:['libro','g5','libro','La lezione','La spiegazione, con esempi da ascoltare'],
  parole:['stella','g3','fumetto','Parole nuove','Conoscile e fatti interrogare'],
  frasi:['parla','g4','telefono','Le frasi del giorno','Ascolta e capisci'],
  esercizi:['penna','g2','piuma','Esercizi','Scegli, scrivi, componi, detta'],
  riepilogo:['carte','g8','valigia','Riepilogo della settimana','I punti chiave e le parole'],
  lettura:['giornale','g9','giornale','Lettura','Un testo nuovo con ciò che sai'],
  test:['casella','g1','orologio','Test della settimana','Quanto è rimasto?'],
  testmodulo:['medaglia','g7','coppa','Test del modulo','Quattro settimane insieme'],
  esame:['tocco','g9','tocco','Esame finale','Tutto il corso'],
  traduci:['traduci','g6','globo','Traduci tu','Dall’italiano al francese'],
  vivo:['mondo','g8','torre','Francese dal vivo','30 minuti di ascolto, parlato, lettura']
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

// ---------- le tappe del Tour de France (una per modulo) ----------
const tappaDi = n => Math.min(GIRO.TAPPE.length, giorno(n).m) - 1;
const giorniModulo = m => CORSO.giorni.filter(g => g.m===m).map(g => g.g);
const nomeTappa = i => GIRO.TAPPE[i].corto || GIRO.TAPPE[i].nome;
const tappaFatta = i => giorniModulo(i+1).every(completo);
function statoGiro(){
  const ora = tappaDi(corrente());
  const g = giorniModulo(ora+1);
  const fatti = g.filter(completo).length;
  return {ora, fatte: GIRO.TAPPE.map((_,i)=>i).filter(tappaFatta), fatti, totale:g.length, avanzamento: fatti/g.length};
}
function cartolina(i){
  const c = $(`<button type="button" class="cartolina" aria-label="La tappa: ${esc(nomeTappa(i))}">${GIRO.vignetta(i)}<span>${esc(nomeTappa(i))}</span></button>`);
  c.onclick = e => { e.stopPropagation(); vai(()=>vistaTappa(i)); };
  return c;
}

// ---------- home: la scena di Parigi ----------
let battuteMetro = 0, battuteAmici = 0;
function scenaHome(){
  const box = document.getElementById('scena');
  const ora = new Date();
  const quando = buio() ? 'notte' : DIS.momento(ora);
  const tempo = DIS.meteo(ora);
  const [emoji, fr, it] = DIS.METEO_FRASE[tempo === 'sunny' && quando === 'notte' ? 'night' : tempo];
  const s = serie();
  box.innerHTML = `<div class="quadro">${DIS.scena({quando, tempo, ora})}
    <button type="button" class="scena-meteo" lang="fr"><b>${emoji} ${esc(fr)}</b><span lang="it">${esc(it.toLowerCase())}</span></button>
    <div class="scena-tasti">${s ? `<button type="button" class="tasto fuoco" aria-label="${plur(s,'giorno','giorni')} di fila">${ic('fiamma')} ${s}</button>` : ''}<button type="button" class="tasto impostazioni" aria-label="Impostazioni">${ic('ingranaggio')}</button></div></div>`;
  const svg = box.querySelector('svg');
  const cielo = svg.querySelector('#par-cielo stop').getAttribute('stop-color');
  box.querySelector('.quadro').style.background = cielo;
  tinta(cielo);
  const fuoco = box.querySelector('.fuoco');
  if(fuoco) fuoco.onclick = () => vai(vistaProgressi);
  box.querySelector('.impostazioni').onclick = () => vai(vistaImpostazioni);
  box.querySelector('.scena-meteo').onclick = () => speak(fr);
  svg.addEventListener('click', tocco);
}
/** gli oggetti della scena parlano francese */
function tocco(e){
  const el = e.target.closest('[data-tocco]');
  if(!el) return;
  const frase = (f, i) => { speak(f); toast(`${f} · ${i}`); };
  const che = el.dataset.tocco;
  const riavvia = cls => { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); };
  if(che === 'tour'){ riavvia('festa'); setTimeout(()=>el.classList.remove('festa'), 3000); frase('La tour Eiffel brille !', 'la Tour Eiffel brilla!'); }
  else if(che === 'mongolfiera'){ riavvia('su'); setTimeout(()=>el.classList.remove('su'), 6000); frase('Au revoir, la montgolfière !', 'arrivederci, mongolfiera!'); }
  else if(che === 'bateau') frase('Le bateau-mouche passe sous les ponts.', 'il battello passa sotto i ponti');
  else if(che === 'metro'){
    const t = nomeTappa(Math.min(GIRO.TAPPE.length-1, tappaDi(corrente())+1));
    const L = [['Attention à la marche !', 'attenti al gradino'], [`Prochaine étape : ${t} !`, `prossima tappa: ${t}`],
      ['Un ticket, s’il vous plaît.', 'un biglietto, per favore'], ['Vous descendez à la prochaine ?', 'scende alla prossima?']];
    frase(...L[battuteMetro++ % L.length]);
  }
  else if(che === 'gatto') frase('Miaou ! Je m’appelle Moustache.', 'miao! mi chiamo Moustache, «baffi»');
  else if(che === 'baguette') frase('Une baguette, s’il vous plaît !', 'una baguette, per favore!');
  else if(che === 'caffe') frase('Un café et un croissant, s’il vous plaît.', 'un caffè e un cornetto, per favore');
  else if(che === 'colonna') frase('Qu’est-ce qu’il y a ce soir au théâtre ?', 'che cosa danno stasera a teatro?');
  else if(che === 'bici') frase('Je vais au travail à vélo.', 'vado al lavoro in bici');
  else if(che === 'orologio'){
    const n = new Date();
    frase(oraParlata(n.getHours(), n.getMinutes()) + '.', `sono le ${n.getHours()}:${String(n.getMinutes()).padStart(2,'0')}`);
  }
}

// ---------- home: i blocchi ----------
const SEZIONI = {
  pratica: [
    ['carte','g1','Flashcard',()=>`${incontrate('parole').length} parole incontrate`, 'vistaFlash','croissant'],
    ['penna','g2','Scrittura',()=>'Scrivi parole e frasi', 'vistaScrittura','piuma'],
    ['coniuga','g3','Coniugazione',()=>'Allena le forme dei verbi', 'vistaConiugazione','mongolfiera'],
    ['cuffie','g4','Frasi',()=>'Completa, componi, dettato', 'vistaFrasiHub','fumetto'],
    ['numeri','g5','Numeri e ore',()=>'Contare, l’ora, i prezzi', 'vistaNumeri','orologio'],
    ['peso','g6','Palestra di grammatica',()=>'Esercizi per argomento', 'vistaPalestra','bici'],
    ['gioco','g7','Giochi',()=>'Sfida lampo e Memory', 'vistaGiochi','dado'],
    ['grafico','g8','Progressi',()=>'Mappa dello studio e traguardi', 'vistaProgressi','coppa']
  ],
  teoria: [
    ['libro','g8','Vocabolario',()=>`${poolParole().length} parole · ricerca online`, 'vistaVocabolario','libro'],
    ['lampo','g2','Verbi',()=>`${CORSO.verbi.length} verbi in tutti i tempi`, 'vistaVerbi','arco'],
    ['parla','g4','Dialoghi',()=>`${DATI.dialoghi.length} scene da ascoltare e recitare`, 'vistaDialoghi','tazza'],
    ['virgolette','g3','Frasario',()=>'Frasi pronte per ogni situazione', 'vistaFrasario','valigia'],
    ['giornale','g6','Letture e cultura',()=>`${DATI.letture.length} racconti, modi di dire, proverbi`, 'vistaCultura','torre'],
    ['orecchio','g5','I suoni',()=>'Pronuncia e quiz', 'vistaSuoni','fisarmonica'],
    ['regole','g1','Regole grammaticali',()=>`${DATI.regole.length} schede da consultare`, 'vistaRegole','castello'],
    ['puzzle','g7','Frasi spiegate',()=>`${DATI.spiegate.length} frasi parola per parola`, 'vistaSpiegate','gallo']
  ]
};

function salutoHome(){
  const ora = new Date().getHours();
  const sera = ora >= 18 || ora < 5;
  const saluto = sera ? 'Bonsoir !' : 'Bonjour !';
  const italiano = sera ? 'Buonasera' : ora >= 13 ? 'Buon pomeriggio' : 'Buongiorno';
  const l = livelloDi(extra.xp);
  const data = new Date().toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'});
  const el = $(`<div class="ciao"><button type="button" class="ciao-h" lang="fr">${saluto}${ic('vol')}</button><p>${italiano} · ${data}</p>
    <button type="button" class="grado"><span class="n">${l.n}</span><b lang="fr">${l.nome}</b><span>· ${extra.xp} punti</span><span class="progress"><i style="width:${Math.round(l.f*100)}%"></i></span></button></div>`);
  el.querySelector('.ciao-h').onclick = () => speak(saluto);
  el.querySelector('.grado').onclick = () => vai(vistaProgressi);
  return el;
}

function heroCard(){
  const n = corrente(), g = giorno(n), passi = passiDi(g);
  const fatti = passi.filter(p=>fatto(n,p)).length;
  const iniziato = Object.keys(stato.g).length > 0;
  const domani = completo(n) && n < 365;
  const hero = $(`<section class="hero"><div class="eyebrow"></div><div class="hero-top"><h2></h2></div><p></p>
    <div class="dots">${passi.map(p=>`<i class="${fatto(n,p)?'on':''}"></i>`).join('')}</div><div class="row"></div></section>`);
  const q = s => hero.querySelector(s);
  q('.hero-top').appendChild(cartolina(tappaDi(n)));
  const bottone = (html, fn, ghost) => q('.row').appendChild(btn(html, e => { e.stopPropagation(); fn(); }, ghost ? 'ghost' : ''));
  if(domani){
    q('.eyebrow').innerHTML = `${ic('spunta')} Giorno ${n} fatto`;
    q('h2').textContent = `Domani: ${giorno(n+1).titolo}`;
    q('p').textContent = 'À demain ! Se vuoi, ripassa oppure porta avanti il corso.';
    q('.dots').remove();
    bottone(`${ic('giro')} Ripassa`, avviaRipasso);
    bottone('Vai avanti', ()=>vai(()=>vistaGiorno(n+1)), true);
    hero.onclick = () => vai(()=>vistaGiorno(n));
    return hero;
  }
  q('.eyebrow').textContent = `Oggi · giorno ${n} di 365 · ${CORSO.moduli[g.m-1].livello}`;
  q('h2').textContent = iniziato ? g.titolo : 'Impara il francese in un anno';
  q('p').textContent = !g.pronto ? 'Questa giornata non è ancora stata scritta.' : completo(n) ? 'Completato. Félicitations !'
    : !iniziato ? 'Ogni giorno una lezione pronta, dal primo «bonjour» al B2.' : (g.obiettivo || `${passi.length} passi ti aspettano`);
  if(!passi.length) q('.dots').remove();
  bottone(`${ic('play')} ${fatti ? 'Continua' : 'Comincia'}`, ()=>vai(()=>vistaGiorno(n)));
  const prossimo = passi.find(p=>!fatto(n,p));
  if(fatti && prossimo) bottone(PASSI[prossimo][3], ()=>apriPasso(n, prossimo), true);
  hero.onclick = () => vai(()=>vistaGiorno(n));
  return hero;
}

function giroCard(){
  const s = statoGiro();
  const prossima = s.ora + 1 < GIRO.TAPPE.length ? nomeTappa(s.ora+1) : '';
  const livello = CORSO.moduli[giorno(corrente()).m-1].livello;
  const card = $(`<button type="button" class="giro-card"><span class="giro-cart">${GIRO.mappa(s)}</span>
    <span class="giro-txt"><span class="eyebrow">Il Tour de France</span><b>Tappa ${s.ora+1} di 13: ${esc(nomeTappa(s.ora))}</b>
    <small>${prossima ? `Poi si pedala verso ${esc(prossima)}` : 'L’ultima tappa: si arriva a Parigi'}</small>
    <span class="progress"><i style="width:${Math.round(s.avanzamento*100)}%"></i></span><small>${s.fatti} di ${s.totale} giorni in questa tappa</small>
    <span class="giro-livelli">${['A1','A2','B1','B2'].map(l=>`<i class="${l===livello?'on':''}">${l}</i>`).join('')}</span></span></button>`);
  card.onclick = () => vai(vistaCorso);
  return card;
}

function azioniHome(){
  const c = $('<div class="azioni"></div>');
  const due = coda().length;
  const nm = miei.parole.length + miei.frasi.length + miei.verbi.length;
  const chloe = $(`<button type="button" class="item g2"><img class="av" src="chloe.jpg" alt=""><span class="grow"><b>Conversa con Chloé</b><small>Parla o scrivi in francese con la tutor IA</small></span>${DIS.motivo('fumetto')}</button>`);
  chloe.onclick = () => vai(vistaTutor);
  c.append(
    voceMenu('giro','g2','Ripasso di oggi', due ? `${plur(due,'cosa','cose')} da rinfrescare` : 'Niente in scadenza: ripasso libero', ()=>avviaRipasso(), 'tazza'),
    voceMenu('salva','g4','I miei esercizi', nm ? `${plur(nm,'cosa salvata','cose salvate')}${errori.length?` · ${plur(errori.length,'errore','errori')}`:''}` : 'Salva parole, frasi e verbi e allenali qui', ()=>vai(vistaMiei), 'cuore'),
    voceMenu('traduci','g3','Traduci tu','Dall’italiano al francese con ciò che sai', ()=>vai(vistaTraduci), 'globo'),
    chloe
  );
  return c;
}

function parolaDelGiorno(){
  const pool = tutte('parole').filter(w => w.g <= Math.max(28, raggiunto()));
  return pool[giornoN()*7 % pool.length];
}
function makeOggi(){
  const box = $('<div class="oggi"></div>');
  const scheda = (classe, occhiello, motivo, dentro) => {
    const c = $(`<div class="${classe}">${DIS.motivo(motivo)}<span class="eyebrow">${occhiello}</span>${dentro}</div>`);
    box.appendChild(c);
    return c;
  };
  const strumenti = (c, ...b) => { const t = $('<div class="tools"></div>'); t.append(...b); c.appendChild(t); };
  const w = parolaDelGiorno();
  strumenti(scheda('parola', 'Parola del giorno', 'libro', `<b lang="fr">${esc(w.fr)}</b><small>${esc(w.it)}${w.pr?` · /${esc(w.pr)}/`:''}</small>`),
    sayBtn(w.fr, false, true), spiegaBtn(w.fr, w.it), saveBtn(w.fr, w.it));
  if(DATI.modi && DATI.modi.length){
    const m = DATI.modi[giornoN()*3 % DATI.modi.length];
    strumenti(scheda('modo', 'Modo di dire', 'fumetto', `<b lang="fr">${esc(m.fr)}</b><small>alla lettera: «${esc(m.lett)}»<br>≈ ${esc(m.it)}</small>`),
      sayBtn(m.fr, false, true), spiegaBtn(m.fr, m.it), saveBtn(m.fr, m.it));
  }
  const p = DATI.proverbi[giornoN() % DATI.proverbi.length];
  strumenti(scheda('proverbio', 'Proverbio', 'gallo', `<b lang="fr">${esc(p.fr)}</b><small>«${esc(p.lett)}»<br>≈ ${esc(p.it)}</small>`),
    sayBtn(p.fr, false, true), spiegaBtn(p.fr, p.it), saveBtn(p.fr, p.it));
  const k = DATI.pillole[giornoN() % DATI.pillole.length];
  const c = scheda('curiosita', 'Curiosità', nomeEmblema(k.icona) || 'torre', `<b>${esc(k.titolo)}</b><small>Tocca per leggere</small>`);
  c.setAttribute('role','button'); c.tabIndex = 0;
  c.onclick = () => vai(()=>vistaPillola(k));
  c.onkeydown = e => { if(e.key==='Enter') c.click(); };
  return box;
}

function schede(){
  let tab = sessionStorage.getItem('francese_tab') === 'teoria' ? 'teoria' : 'pratica';
  const tabs = $(`<div class="tabs" role="tablist"><button type="button" data-t="pratica">${ic('bersaglio')} Pratica</button><button type="button" data-t="teoria">${ic('libro')} Teoria</button></div>`);
  const grid = $('<div class="grid"></div>');
  function riempiTab(){
    tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('on', b.dataset.t===tab));
    grid.innerHTML = '';
    SEZIONI[tab].forEach(([icona, colore, nome, desc, vista, mot])=>{
      const b = $(`<button type="button" class="tile ${colore}" data-mode="${vista}"><span class="ico ${colore}">${ic(icona)}</span><b>${nome}</b><span class="d">${desc()}</span>${DIS.motivo(mot)}</button>`);
      b.onclick = () => vai(window[vista]);
      grid.appendChild(b);
    });
  }
  tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>{ tab = b.dataset.t; sessionStorage.setItem('francese_tab', tab); riempiTab(); });
  riempiTab();
  return [tabs, grid];
}

/** il gatto col basco, le baguette, i macaron, il caffè e il galletto */
function figureCard(){
  const el = $(`<button type="button" class="figure" aria-label="Gli amici dell’app"><span class="fig-riga">${DIS.figure()}</span><span class="fig-mensola"></span></button>`);
  el.onclick = () => {
    const F = [['Salut ! On commence ?', 'ciao! si comincia?'], ['Bon courage !', 'coraggio!'], ['Tu vas y arriver.', 'ce la farai'], ['Un petit macaron ?', 'un piccolo macaron?'], ['À bientôt !', 'a presto!']];
    const [f, i] = F[battuteAmici++ % F.length];
    el.classList.remove('saluta'); void el.offsetWidth; el.classList.add('saluta');
    speak(f); toast(`${f} · ${i}`);
  };
  return el;
}

function home(){
  titolo('Français');
  scenaHome();
  add(salutoHome(), heroCard(), giroCard(), azioniHome());
  add($('<div class="sec">Oggi per te</div>'), makeOggi());
  add(...schede());
  add(figureCard(), makeFoot());
}
function makeFoot(){
  const f = $(`<div class="foot">
    <div>Da A1 a B2 · contenuti ${esc(CORSO.versione)}</div>
    <div>Dal menu del browser scegli <b>«Aggiungi a schermata Home»</b> per usarla come app.</div></div>`);
  const r = $('<div class="row"></div>');
  r.append(btn(`${ic('ingranaggio')} Impostazioni`, ()=>vai(vistaImpostazioni)), btn(`${ic('aggiorna')} Aggiorna app`, aggiornaApp));
  f.appendChild(r);
  return f;
}

// ---------- panoramica del corso ----------
function vistaCorso(){
  titolo('Il corso');
  const cur = corrente();
  const mappa = $(`<div class="card mappa-card">${GIRO.mappa(statoGiro())}<p>Il tuo Tour de France: una tappa per modulo. Tocca una città per scoprirla.</p></div>`);
  mappa.addEventListener('click', e => { const t = e.target.closest('[data-tappa]'); if(t) vai(()=>vistaTappa(+t.dataset.tappa)); });
  add(mappa, btn(`${ic('play')} Vai al giorno ${cur}`, ()=>vai(()=>vistaGiorno(cur)), 'wide primary'));
  CORSO.moduli.forEach(m => {
    const giorni = CORSO.giorni.filter(g=>g.m===m.n);
    const fatti = giorni.filter(g=>completo(g.g)).length;
    const d = $(`<details${giorno(cur).m===m.n?' open':''}><summary><span class="mini-cart${fatti===giorni.length?' full':''}">${GIRO.vignetta(m.n-1)}<b>${m.n}</b></span>
      <span class="grow"><b lang="fr">${esc(m.titolo)}</b><span class="muted small">${m.livello} · ${esc(m.it)} · ${fatti}/${giorni.length}</span><span class="progress"><i style="width:${100*fatti/giorni.length}%"></i></span></span></summary><div></div></details>`);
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
    <span class="mark">${completo(g.g)?ic('spunta'):g.g}</span><span class="grow">${esc(g.titolo)}${g.pronto?'':'<small>in arrivo</small>'}</span></button>`);
  b.onclick = () => vai(()=>vistaGiorno(g.g));
  return b;
}
function soGia(n){
  const g = giorno(n);
  (g.parole||[]).concat(g.frasi||[]).forEach(x=>{ if(!srs[x.id]) srs[x.id] = {box:2, due:fraGiorni(1 + Math.floor(Math.random()*14))}; });
  salvaSrs();
  const r = rec(n); passiDi(g).forEach(p=>r.p[p]=1); r.f = r.f || oggi(); salvaStato();
}

// ---------- una tappa del Tour ----------
function vistaTappa(i){
  const T = GIRO.TAPPE[i], m = CORSO.moduli[i];
  titolo(`Tappa ${i+1} di ${GIRO.TAPPE.length}`);
  const scheda = $(`<div class="card tappa-h">${GIRO.vignetta(i)}<h2 lang="fr">${esc(T.nome)}</h2><div class="dove">${esc(T.dove)}</div>
    <div class="fatto-t" lang="fr">${esc(T.fr)}</div><div class="muted">${esc(T.it)}</div></div>`);
  const t = $('<div class="tools"></div>');
  t.append(sayBtn(T.fr), sayBtn(T.fr, true), spiegaBtn(T.fr, T.it), saveBtn(T.fr, T.it));
  scheda.appendChild(t);
  const g = giorniModulo(i+1), fatti = g.filter(completo).length;
  add(scheda, $(`<div class="card"><span class="chip">${m.livello} · modulo ${m.n}</span><h2 style="margin-top:8px" lang="fr">${esc(m.titolo)}</h2><p class="muted">${esc(m.it)}</p>
    <div class="progress" style="margin-top:10px"><i style="width:${100*fatti/g.length}%"></i></div><p class="muted small" style="margin-top:6px">${fatti} di ${g.length} giorni fatti</p></div>`));
  const prossimo = g.find(n=>!completo(n)) || g[0];
  add(btn(`${ic('play')} Vai al giorno ${prossimo}`, ()=>vai(()=>vistaGiorno(prossimo)), 'wide primary'));
  const r = $('<div class="row"></div>');
  if(i > 0) r.appendChild(btn(`‹ ${esc(nomeTappa(i-1))}`, ()=>cambia(()=>vistaTappa(i-1))));
  if(i < GIRO.TAPPE.length-1) r.appendChild(btn(`${esc(nomeTappa(i+1))} ›`, ()=>cambia(()=>vistaTappa(i+1))));
  add(r);
}

// ---------- un giorno ----------
function vistaGiorno(n){
  const g = giorno(n);
  titolo(`Giorno ${n}`);
  const testa = $(`<div class="day-head"><div class="grow"><span class="chip">${CORSO.moduli[g.m-1].livello} · settimana ${g.s}</span><h2>${esc(g.titolo)}</h2>${g.obiettivo?`<p>${esc(g.obiettivo)}</p>`:''}</div></div>`);
  testa.appendChild(cartolina(tappaDi(n)));
  add(testa);
  if(!g.pronto){
    add($('<div class="card">Questa giornata è nel programma ma non è ancora stata scritta. Arriverà con il suo modulo.</div>'));
  } else {
    const passi = passiDi(g);
    const primo = passi.find(p=>!fatto(n,p));
    passi.forEach(p => {
      const [icona, colore, mot, tit, desc] = PASSI[p];
      const b = $(`<button type="button" class="step ${colore}${fatto(n,p)?' done':''}${p===primo?' next':''}"><span class="ico ${colore}">${ic(icona)}</span>
        <span class="txt"><b>${tit}</b><small>${desc}</small></span>${fatto(n,p)?`<span class="chk" aria-label="fatto">${ic('spunta')}</span>`:ic('avanti')}${DIS.motivo(mot)}</button>`);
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
  r.appendChild(btn(i<pagine.length-1 ? 'Avanti ›' : `Ho finito la lezione ${ic('spunta')}`, ()=>{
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
  add(btn(`Ho ripassato ${ic('spunta')}`, ()=>{ segna(g.g,'riepilogo'); indietro(); }, 'wide primary'));
}
function vistaLetturaCorso(g){
  const l = g.lettura;
  titolo('Lettura');
  testoConTraduzione(l.fr, l.it, l.righe);
  const fine = () => segna(g.g,'lettura');
  add(btn(g.domande ? 'Domande sul testo ›' : `Ho letto ${ic('spunta')}`, ()=>{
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
  const ascolta = `${ic('play')} Ascolta tutto`;
  const tutto = btn(ascolta, ()=>{
    if(ferma){ ferma(); ferma = null; tutto.innerHTML = ascolta; return; }
    tutto.innerHTML = `${ic('stop')} Ferma`;
    ferma = speakSequenza(righe.map(r=>({testo:r.fr})), i=>{
      elementi.forEach((x,j)=>x.style.background = i===j ? 'var(--tint)' : '');
      if(i<0){ ferma = null; tutto.innerHTML = ascolta; }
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
  add(testata('mondo','g8','È la mezz’ora che fa la differenza fino al B2: francese vero, fuori dagli esercizi.'));
  g.vivo.forEach(v => add($(`<div class="card">${inline(v)}</div>`)));
  add(voceMenu('parla','g4','Parlane con Chloé','Racconta alla tutor quello che hai ascoltato o letto', ()=>vai(vistaTutor), 'fumetto'));
  add(btn(`Fatto ${ic('spunta')}`, ()=>{ segna(g.g,'vivo'); indietro(); }, 'wide primary'));
}

// ---------- traduci tu (libero) ----------
function vistaTraduci(){
  titolo('Traduci tu');
  const tutteT = incontrate('traduci');
  const nuove = tutteT.filter(t => !srs[t.id]);
  const viste = tutteT.filter(t => srs[t.id]);
  add(testata('traduci','g3',`Frasi in italiano da dire in francese, solo con le parole e la grammatica viste fino al giorno ${raggiunto()}.`));
  add($(`<p class="muted small">${plur(tutteT.length,'frase disponibile','frasi disponibili')}, ${nuove.length} mai provate.</p>`));
  const giro = lista => () => vai(()=>sessione(lista().map(itemTraduci), {titolo:'Traduci tu'}));
  const b1 = btn(`${ic('dado')} Dieci frasi miste`, giro(()=>sample(tutteT,10)), 'wide primary');
  const b2 = btn(`${ic('nuovo')} Frasi mai provate`, giro(()=>nuove.slice(0,10)), 'wide');
  const b3 = btn(`${ic('aggiorna')} Le più deboli`, giro(()=>viste.slice().sort((a,b)=>srs[a.id].box-srs[b.id].box || srs[a.id].due-srs[b.id].due).slice(0,10)), 'wide');
  b1.disabled = !tutteT.length; b2.disabled = !nuove.length; b3.disabled = !viste.length;
  add(b1, b2, b3);
}

// ---------- progressi ----------
function traguardi(){
  const fatti = CORSO.giorni.filter(g=>completo(g.g)).length;
  const salde = poolParole().filter(w => srs[w.id] && srs[w.id].box >= 3).length;
  const s = serie(), t = stato.test;
  const moduli = [1,2,5,9,13].map(m=>(t['m'+m]||0) >= 60);
  const d = Object.keys(extra.dialoghi).length, l = Object.keys(extra.letture).length;
  return [
    ['baguette','g3','Primo giorno',fatti>=1], ['valigia','g4','Una settimana',fatti>=7], ['lavanda','g1','Un mese',fatti>=28], ['bici','g8','100 giorni',fatti>=100],
    ['torre','g9','Un anno',fatti>=365], ['fuochi','g2','Serie di 7',s>=7], ['girasole','g7','Serie di 30',s>=30], ['foglia','g8','100 parole salde',salde>=100],
    ['libro','g5','500 parole salde',salde>=500], ['castello','g9','2000 parole salde',salde>=2000], ['basco','g2','Modulo 1',moduli[0]], ['tazza','g3','Modulo 2',moduli[1]],
    ['tavolozza','g6','Fine A2',moduli[2]], ['arco','g5','Fine B1',moduli[3]], ['tocco','g9','Fine B2',moduli[4]], ['fumetto','g4','Primo dialogo',d>=1],
    ['maschera','g6','10 dialoghi',d>=10], ['giornale','g5','10 letture',l>=10], ['mongolfiera','g7','Lampo 20',extra.lampo>=20], ['gallo','g2','10.000 punti',extra.xp>=10000]
  ];
}
function vistaProgressi(){
  titolo('Progressi');
  const l = livelloDi(extra.xp);
  add($(`<div class="card grado-card"><span class="grado-n">${l.n}</span><div class="grow"><h2 lang="fr">${l.nome}</h2><p class="muted small">${extra.xp} punti${l.mancano?` · ${l.mancano} al prossimo grado`:''}</p><div class="progress" style="margin-top:6px"><i style="width:${l.f*100}%"></i></div></div></div>`));
  const fatti = CORSO.giorni.filter(g=>completo(g.g)).length;
  const salde = poolParole().filter(w => srs[w.id] && srs[w.id].box >= 3).length;
  const viste = poolParole().filter(w => srs[w.id]).length;
  add($(`<div class="stats"><div class="card"><b>${fatti}</b><span class="muted small">giorni su 365</span></div>
    <div class="card"><b>${viste}</b><span class="muted small">parole viste</span></div>
    <div class="card"><b>${salde}</b><span class="muted small">parole salde</span></div></div>`));

  // il carnet di viaggio: un timbro per ogni tappa conclusa
  const inchiostri = ['#c81f38','#1f3a8a','#0f805c','#6247d0','#b06c00'];
  const carnet = $(`<div class="card carnet"><h3>Carnet de voyage</h3><div class="timbri">${GIRO.TAPPE.map((T,i)=>{
    const ok = tappaFatta(i);
    return `<button type="button" class="timbro${ok?' ok':''}" data-tappa="${i}" style="--c:${inchiostri[i%inchiostri.length]}"><i>${ok ? GIRO.vignetta(i) : i+1}</i>${esc(nomeTappa(i))}</button>`;
  }).join('')}</div></div>`);
  carnet.addEventListener('click', e => { const t = e.target.closest('[data-tappa]'); if(t) vai(()=>vistaTappa(+t.dataset.tappa)); });
  add(carnet);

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
  add($('<div class="sec">Traguardi</div>'), $(`<div class="card medaglie">${traguardi().map(([m,colore,n,ok])=>`<div class="medaglia ${colore}${ok?' on':''}"><i>${DIS.motivo(m)}</i>${n}</div>`).join('')}</div>`));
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
    c.appendChild($(`<div class="line"><div class="grow"><b>${m.n}. ${esc(m.titolo)}</b> <span class="chip">${m.livello}</span>${t!=null?` <span class="chip ok">test ${t}%</span>`:''}<div class="progress" style="margin-top:6px"><i style="width:${100*n/tot}%"></i></div></div></div>`));
  });
  add(c);
}

// ---------- impostazioni ----------
const buio = () => document.documentElement.dataset.theme === 'dark';
function disegnaSfondo(){
  const el = document.getElementById('provenza');
  if(el) el.innerHTML = DIS.provenza({buio: buio()});
}
function applicaTema(){
  const scuro = set.tema==='dark' || (set.tema==='auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = scuro ? 'dark' : 'light';
  disegnaSfondo();
  if(CORSO && !pila.length) disegna();
  else tinta(scuro ? '#1a1f3a' : '#ffffff');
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
  p.appendChild(btn(`${ic('calendario')} Aggiungi al calendario`, ()=>promemoria(p.querySelector('input').value || '19:30'), 'wide'));
  add(p);

  add($('<div class="sec">I tuoi progressi</div>'), $('<p class="muted small">Restano solo su questo dispositivo. Ogni tanto salva una copia.</p>'));
  add(btn(`${ic('scarica')} Salva una copia`, ()=>{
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
  add(file, btn(`${ic('carica')} Carica una copia`, ()=>file.click(), 'wide'));
  add(btn(`${ic('cestino')} Azzera tutto`, ()=>{
    if(!confirm('Cancello tutti i progressi di francese da questo dispositivo? Non si può annullare.')) return;
    Object.values(K).forEach(k => localStorage.removeItem(k));
    location.reload();
  }, 'wide'));
  add($('<div class="sec">App</div>'), btn(`${ic('aggiorna')} Aggiorna l’app`, aggiornaApp, 'wide'));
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
