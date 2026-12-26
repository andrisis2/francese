"use strict";
/* La parte «Pratica»: flashcard, scrittura, coniugazione, frasi, numeri e ore,
   palestra di grammatica, giochi, i miei esercizi. */

/** riga di pulsanti a scelta; `multi` = se ne possono accendere più d'uno */
function scelte(opzioni, iniziali, multi, cambiato){
  const c = $(`<div class="chips wrap${multi?' multi':''}"></div>`);
  let accese = new Set(iniziali);
  opzioni.forEach(([v,t]) => {
    const b = $(`<button type="button">${t}</button>`);
    b.classList.toggle('on', accese.has(v));
    b.onclick = () => {
      if(!multi) accese = new Set([v]);
      else if(accese.has(v)){ if(accese.size > 1) accese.delete(v); }
      else accese.add(v);
      [...c.children].forEach((x,i)=>x.classList.toggle('on', accese.has(opzioni[i][0])));
      if(cambiato) cambiato();
    };
    c.appendChild(b);
  });
  c.valori = () => opzioni.map(o=>o[0]).filter(v=>accese.has(v));
  c.valore = () => c.valori()[0];
  return c;
}
const avvia = (items, t, extra_) => {
  if(!items.length) return toast('Non c’è ancora nulla da allenare qui.');
  vai(()=>sessione(items, Object.assign({titolo:t}, extra_)));
};

// ---------- da dove pescare le parole ----------
function paroleDa(fonte){
  const viste = pescabili('parole');
  const modulo = giorno(stato.cur||1).m, sett = giorno(stato.cur||1).s;
  if(fonte === 'settimana') return tutte('parole').filter(w => giorno(w.g).s === sett && giorno(w.g).m === modulo);
  if(fonte === 'modulo') return tutte('parole').filter(w => giorno(w.g).m === modulo);
  if(fonte === 'salvate') return miei.parole.map(x => tutte('parole').find(w=>w.fr===x.fr) || {id:'u:'+x.fr, fr:x.fr, it:x.it, g:1});
  if(fonte === 'deboli') return viste.filter(w=>srs[w.id]).sort((a,b)=>srs[a.id].box - srs[b.id].box || srs[a.id].due - srs[b.id].due).slice(0,40);
  if(fonte === 'mano') return tutte('parole').filter(w => extra.scelte.includes(w.id));
  return viste;
}
const FONTI = [['tutte','Tutte'],['settimana','Questa settimana'],['modulo','Questo modulo'],['deboli','Le più deboli'],['salvate','Salvate'],['mano','Scelte a mano']];

// ---------- flashcard ----------
function vistaFlash(){
  titolo('Flashcard');
  add(testata('carte','g1','Guardi la carta, provi a ricordare, la giri e ti dai il voto. Il ripasso ti ripropone le carte al momento giusto.'));
  const verso = scelte([['itfr','Italiano → francese'],['frit','Francese → italiano'],['misto','Misto']], ['itfr']);
  const fonte = scelte(FONTI, ['tutte'], false, conta);
  const quante = scelte([[10,'10'],[20,'20'],[40,'40'],[999,'Tutte']], [20]);
  const info = $('<p class="muted small"></p>');
  function conta(){ info.textContent = plur(paroleDa(fonte.valore()).length, 'carta disponibile', 'carte disponibili'); }
  add($('<div class="sec">Verso</div>'), verso, $('<div class="sec">Parole</div>'), fonte, $('<div class="sec">Quante</div>'), quante, info);
  conta();
  add(btn('Comincia ›', ()=>{
    const lista = sample(paroleDa(fonte.valore()), quante.valore());
    const v = verso.valore();
    avvia(lista.map((w,i)=>parolaCarta(w, v==='frit' || (v==='misto' && i%2))), 'Flashcard');
  }, 'wide primary'));
  add(btn(`${ic('casella')} Scegli tu le parole`, ()=>vai(vistaScegli), 'wide'));
}
function vistaScegli(){
  titolo('Scegli le parole');
  const scelteSet = new Set(extra.scelte);
  const inp = $('<input class="input" type="search" placeholder="Cerca…" aria-label="Cerca">');
  const lista = $('<div class="card"></div>');
  const conto = $('<div class="bottom-bar"></div>');
  const parole = pescabili('parole');
  const salva = () => { extra.scelte = [...scelteSet]; salvaExtra(); };
  function barraSotto(){
    conto.innerHTML = '';
    conto.append(
      btn('Svuota', ()=>{ scelteSet.clear(); salva(); riempi(); }),
      btn(`Allena le ${scelteSet.size} scelte ›`, ()=>avvia(shuffle(parole.filter(w=>scelteSet.has(w.id))).map(w=>parolaCarta(w)), 'Flashcard'), 'primary')
    );
  }
  function riempi(){
    const q = senzaAccenti(norm(inp.value));
    lista.innerHTML = '';
    parole.filter(w => !q || senzaAccenti(norm(w.fr+' '+w.it)).includes(q)).slice().reverse().slice(0,150).forEach(w => {
      const r = $(`<label class="check"><input type="checkbox"${scelteSet.has(w.id)?' checked':''}><span><b lang="fr">${esc(w.fr)}</b> <span class="muted">${esc(w.it)}</span></span></label>`);
      r.querySelector('input').onchange = e => { e.target.checked ? scelteSet.add(w.id) : scelteSet.delete(w.id); salva(); barraSotto(); };
      lista.appendChild(r);
    });
    barraSotto();
  }
  inp.oninput = riempi;
  add(inp, lista, conto);
  riempi();
}

// ---------- scrittura ----------
function vistaScrittura(){
  titolo('Scrittura');
  add(testata('penna','g2','Scrivere fissa ortografia e accenti: è la parte più difficile del francese.'));
  const parole = () => sample(pescabili('parole'), 12);
  const frasi = () => sample(pescabili('frasi'), 8);
  add(voceMenu('penna','g2','Scrivi le parole','Vedi l’italiano, scrivi il francese', ()=>avvia(parole().map(parolaScrivi), 'Scrivi le parole'), 'piuma'));
  add(voceMenu('cuffie','g4','Dettato di parole','Ascolta e scrivi', ()=>avvia(parole().map(parolaDetta), 'Dettato di parole'), 'telefono'));
  add(voceMenu('cuffie','g5','Dettato di frasi','Ascolta la frase intera e scrivila', ()=>avvia(frasi().map(fraseDetta), 'Dettato di frasi'), 'fisarmonica'));
  add(voceMenu('traduci','g3','Scrivi le frasi','Traduci in francese per iscritto', ()=>avvia(sample(pescabili('traduci'),8).map(t=>({k:'type', q:esc(t.it), sub:'Scrivi in francese', a:[t.fr, ...(t.alt||[])], it:'', srs:t.id, parla:t.fr, dopo:t.fr, err:[t.it, t.fr]})), 'Scrivi le frasi'), 'globo'));
}

// ---------- coniugazione ----------
const TEMPI = [['présent',1],['impératif',53],['passé composé',85],['imparfait',99],['futur',113],['conditionnel',120],['subjonctif',141],['plus-que-parfait',169],['passé simple',218]];
const tempiStudiati = () => { const t = TEMPI.filter(x=>x[1] <= Math.max(raggiunto(), 1)).map(x=>x[0]); return t.length ? t : ['présent']; };
const conPronome = (i, f, tempo) => {
  if(tempo === 'impératif') return f;
  const nuda = f.replace(/\((e|s)\)/g,'');
  const p = i===0 && /^[aeiouéèêhœ]/i.test(nuda) ? "j'" : ['je ','tu ','il ','nous ','vous ','ils '][i];
  if(tempo === 'subjonctif') return (/^(il|ils)/.test(p) ? 'qu’' : 'que ') + p + f;
  return p + f;
};
function verbiNoti(){
  const v = CORSO.verbi.filter(x => x.g <= raggiunto());
  return v.length >= 4 ? v : CORSO.verbi.filter(x => x.g <= 28);
}
/** una domanda per ogni forma dei tempi richiesti */
function domandeVerbo(v, tempi){
  return (tempi || tempiStudiati()).flatMap(tempo => (v.tempi[tempo]||[]).map((f,i) => f && ({
    k:'type', verbo:true, a:[f], srs:`v:${v.inf}:${tempo}:${i}`, dopo:conPronome(i,f,tempo),
    q:`<span class="muted">${tempo==='impératif' ? ['','(tu)','','(nous)','(vous)'][i] : PERSONE[i]}</span> · ${esc(v.inf)}`,
    sub:`${esc(v.it)} · ${esc(tempo)}`, err:[`${v.inf} (${tempo}, ${PERSONE[i]})`, conPronome(i,f,tempo)]
  })).filter(Boolean));
}
function tabelleVerbo(v){
  return Object.entries(v.tempi).map(([tempo, forme]) => {
    const righe = forme.map((f,i)=> f ? `<tr><td class="muted">${PERSONE[i]}</td><td><span class="say" role="button" tabindex="0" data-say="${esc(conPronome(i,f,tempo))}">${esc(f)}</span></td></tr>` : '').join('');
    const t = $(`<div class="tbl"><table><tr><th colspan="2">${esc(tempo)}</th></tr>${righe}</table></div>`);
    t.addEventListener('click', e => { const s = e.target.closest('.say'); if(s) speak(s.dataset.say); });
    return t;
  });
}
function vistaConiugazione(){
  titolo('Coniugazione');
  const tutti = verbiNoti();
  add(testata('coniuga','g3','Scegli i tempi e quante domande. Puoi scrivere la forma con o senza il pronome.'));
  const studiati = tempiStudiati();
  const tempi = scelte(TEMPI.map(([t,g])=>[t, t + (studiati.includes(t)?'':` ${ic('lucchetto')}`)]), ['présent'], true);
  const quali = scelte([['tutti',`Tutti (${tutti.length})`],['recenti','Ultimi imparati'],['salvati','Salvati'],['irregolari','Irregolari']], ['tutti']);
  const quante = scelte([[10,'10'],[20,'20'],[30,'30']], [10]);
  add($('<div class="sec">Tempi</div>'), tempi, $('<div class="sec">Verbi</div>'), quali, $('<div class="sec">Domande</div>'), quante);
  add(btn('Comincia ›', ()=>{
    const q = quali.valore();
    let lista = tutti;
    if(q==='recenti') lista = tutti.slice().sort((a,b)=>b.g-a.g).slice(0,8);
    if(q==='salvati') lista = CORSO.verbi.filter(v=>miei.verbi.includes(v.inf));
    if(q==='irregolari') lista = tutti.filter(v=>!/er$/.test(v.inf) || ['aller','envoyer'].includes(v.inf));
    avvia(sample(lista.flatMap(v=>domandeVerbo(v, tempi.valori())), quante.valore()), 'Coniugazione');
  }, 'wide primary'));
  add(voceMenu('lampo','g2','Le tabelle dei verbi','Consulta e ascolta tutte le forme', ()=>vai(vistaVerbi), 'arco'));
}

// ---------- frasi ----------
function vistaFrasiHub(){
  titolo('Frasi');
  const frasi = n => sample(pescabili('frasi'), n);
  const pool = () => pescabili('frasi');
  add(testata('cuffie','g4','Allena l’orecchio e l’ordine delle parole con le frasi che hai già incontrato.'));
  add(voceMenu('puzzle','g4','Completa e ascolta','Manca una parola: quale?', ()=>avvia(frasi(10).map(f=>fraseCompleta(f, pool())), 'Completa'), 'croissant'));
  add(voceMenu('puzzle','g7','Componi la frase','Rimetti le parole in ordine', ()=>avvia(sample(pool().filter(f=>f.fr.split(' ').length>2), 10).map(fraseComponi), 'Componi'), 'mongolfiera'));
  add(voceMenu('cuffie','g5','Ascolta e scegli','Capisci la frase detta', ()=>avvia(frasi(10).map(f=>fraseAscolta(f, pool())), 'Ascolto'), 'telefono'));
  add(voceMenu('cuffie','g1','Dettato','Scrivi quello che senti', ()=>avvia(frasi(8).map(fraseDetta), 'Dettato'), 'piuma'));
  add(voceMenu('traduci','g3','Traduci tu','Dillo in francese', ()=>vai(vistaTraduci), 'globo'));
}

// ---------- numeri e ore ----------
const UNITA = ['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf'];
const DECINE = {2:'vingt',3:'trente',4:'quarante',5:'cinquante',6:'soixante'};
function numero(n, finale=true){
  if(n < 20) return UNITA[n];
  if(n < 70){ const d = Math.floor(n/10), u = n%10; return DECINE[d] + (u===0 ? '' : u===1 ? ' et un' : '-'+UNITA[u]); }
  if(n < 80) return 'soixante' + (n===71 ? ' et onze' : '-'+UNITA[n-60]);
  if(n < 100) return n===80 ? 'quatre-vingt' + (finale?'s':'') : 'quatre-vingt-' + UNITA[n-80];
  if(n < 1000){
    const c = Math.floor(n/100), r = n%100;
    const cento = c===1 ? 'cent' : UNITA[c] + ' cent' + (r===0 && finale ? 's' : '');
    return r ? cento + ' ' + numero(r, finale) : cento;
  }
  if(n < 1000000){
    const m = Math.floor(n/1000), r = n%1000;
    const mila = m===1 ? 'mille' : numero(m, false) + ' mille';
    return r ? mila + ' ' + numero(r, finale) : mila;
  }
  const mm = Math.floor(n/1000000), r = n%1000000;
  return numero(mm) + ' million' + (mm>1?'s':'') + (r ? ' ' + numero(r, finale) : '');
}
const oraFem = h => h===1 ? 'une heure' : (h===21 ? 'vingt et une' : numero(h)) + ' heures';
/** «l'ora parlata»: trois heures et quart, midi moins dix… */
function oraParlata(h, m){
  let oraH = h, minuti = m, meno = false;
  if(m > 30 && m % 5 === 0){ meno = true; minuti = 60 - m; oraH = (h+1) % 24; }
  const h12 = oraH % 12;
  const base = oraH===0 ? 'minuit' : oraH===12 ? 'midi' : oraFem(h12);
  const demi = base==='midi' || base==='minuit' ? ' et demi' : ' et demie';
  let coda_ = '';
  if(minuti === 15) coda_ = meno ? ' moins le quart' : ' et quart';
  else if(minuti === 30) coda_ = demi;
  else if(minuti) coda_ = meno ? ' moins ' + numero(minuti) : ' ' + (minuti===1 ? 'une' : numero(minuti));
  return 'Il est ' + base + coda_;
}
const oraCifre = (h,m) => `${h}:${String(m).padStart(2,'0')}`;
function orologio(h, m){
  const ang = (a, r) => [100 + r*Math.sin(a*Math.PI/180), 100 - r*Math.cos(a*Math.PI/180)];
  const tacche = Array.from({length:12}, (_,i)=>{ const [a,b] = ang(i*30, 84), [c,d] = ang(i*30, 90); return `<line class="tick" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`; }).join('');
  const cifre = Array.from({length:12}, (_,i)=>{ const [x,y] = ang((i+1)*30, 70); return `<text x="${x}" y="${y+4}">${i+1}</text>`; }).join('');
  const [hx,hy] = ang((h%12)*30 + m/2, 46), [mx,my] = ang(m*6, 66);
  return `<svg class="clock" viewBox="0 0 200 200" role="img" aria-label="orologio"><circle class="face" cx="100" cy="100" r="95"/>${tacche}${cifre}<line class="hh" x1="100" y1="100" x2="${hx}" y2="${hy}"/><line class="mm" x1="100" y1="100" x2="${mx}" y2="${my}"/><circle cx="100" cy="100" r="5" fill="currentColor"/></svg>`;
}
const INTERVALLI_NUM = [[20,'0–20'],[100,'0–100'],[1000,'0–1000'],[100000,'fino a 100.000']];
const casuale = max => max <= 100 ? Math.floor(Math.random()*(max+1)) : Math.random()<.3 ? Math.floor(Math.random()*100) : Math.floor(Math.random()*max);
const distinti = (n, f) => { const s = new Set(); let giri = 0; while(s.size < n && giri++ < 500) s.add(f()); return [...s]; };
function vistaNumeri(){
  titolo('Numeri e ore');
  add(testata('numeri','g5','In Francia 70 è «sessanta-dieci», 80 «quattro-venti», 90 «quattro-venti-dieci»: serve tanto orecchio.'));
  const max = scelte(INTERVALLI_NUM, [100]);
  add(max);
  const lista = () => distinti(10, ()=>casuale(max.valore()));
  add(voceMenu('cuffie','g4','Dettato di numeri','Ascolta e scrivi le cifre', ()=>avvia(lista().map(n=>({k:'dictnum', fr:numero(n), a:[String(n)]})), 'Dettato di numeri'), 'telefono'));
  add(voceMenu('numeri','g5','Leggi il numero','Come si dice?', ()=>avvia(lista().map(n=>{
    const vicini = distinti(3, ()=>{ const d = [10,-10,1,-1,20,-20][Math.floor(Math.random()*6)]; return n+d>=0 && n+d!==n ? n+d : n+2; });
    return {k:'mc', q:`<span class="big-num">${n.toLocaleString('it-IT')}</span>`, sub:'Come si dice?', o:[numero(n), ...vicini.map(x=>numero(x))], dopo:numero(n)};
  }), 'Leggi il numero'), 'zero'));
  add(voceMenu('penna','g2','Scrivi il numero in lettere','Ortografia dei numeri', ()=>avvia(distinti(8, ()=>casuale(Math.min(max.valore(),100))).map(n=>({k:'type', q:`<span class="big-num">${n}</span>`, sub:'Scrivilo in francese', a:[numero(n)], parla:numero(n), dopo:numero(n)})), 'Numeri in lettere'), 'piuma'));
  add($('<div class="sec">L’ora</div>'));
  const orari = () => distinti(10, ()=>`${Math.floor(Math.random()*24)}:${5*Math.floor(Math.random()*12)}`).map(x=>x.split(':').map(Number));
  add(voceMenu('gioco','g3','Che ora è?','Guarda l’orologio e scegli', ()=>avvia(orari().map(([h,m])=>{
    const giusta = oraParlata(h%12||12, m);
    const altre = uniq([oraParlata((h%12||12)%12+1, m), oraParlata(h%12||12, (m+15)%60), oraParlata(h%12||12, (60-m)%60), oraParlata((h+10)%12+1, (m+30)%60)]).filter(x=>x!==giusta);
    return {k:'mc', q:orologio(h,m), sub:'Che ora è?', o:[giusta, ...altre.slice(0,3)], dopo:giusta};
  }), 'Che ora è?'), 'orologio'));
  add(voceMenu('cuffie','g6','Ascolta l’ora','Scrivi l’orario che senti (es. 14:30)', ()=>avvia(orari().map(([h,m])=>{
    const h12 = h%12 || 12;
    return {k:'dictnum', fr:oraParlata(h12, m), a:[oraCifre(h12,m), oraCifre((h12+12)%24,m), `${h12}.${String(m).padStart(2,'0')}`, `${h12}h${String(m).padStart(2,'0')}`], sub:'Scrivi l’orario in cifre (es. 3:15)'};
  }), 'Ascolta l’ora'), 'telefono'));
  add($('<div class="sec">I prezzi</div>'));
  add(voceMenu('numeri','g8','Quanto costa?','Ascolta il prezzo e scrivilo', ()=>avvia(distinti(8, ()=>(1+Math.floor(Math.random()*80))+':'+[0,20,50,90,95,99,75][Math.floor(Math.random()*7)]).map(x=>{
    const [e,c] = x.split(':').map(Number);
    const fr = `${numero(e)} euro${e>1?'s':''}${c?' '+numero(c):''}`;
    const cifre = c ? `${e},${String(c).padStart(2,'0')}` : String(e);
    return {k:'dictnum', fr, a:[cifre, cifre.replace(',','.'), cifre+'€', cifre+' €', `${e},${String(c).padStart(2,'0')}`], sub:'Scrivi il prezzo in cifre (es. 12,50)'};
  }), 'I prezzi'), 'moneta'));
}
/** ascolti e scrivi le cifre */
RENDER.dictnum = (it, rispondi) => {
  add($(`<p class="muted small">Ascolta</p>`), $(`<div class="q">${esc(it.sub || 'Scrivi il numero in cifre')}</div>`));
  ascoltoTesta(it.fr);
  const inp = campo(v => {
    const d = v.replace(/[\s€]/g,'');
    rispondi({ok: it.a.some(a=>a.replace(/[\s€]/g,'')===d)});
  });
  inp.inputMode = 'decimal';
  inp.placeholder = 'In cifre…';
};

// ---------- palestra di grammatica ----------
function itemGenere(w){
  const m = w.fr.match(/^(le|la|un|une) (.+)$/i);
  if(!m) return null;
  const nome = m[2], un = /^un/i.test(m[1]);
  return {k:'mc', q:`___ <span lang="fr">${esc(nome)}</span>`, sub:`${esc(w.it)} · maschile o femminile?`, o: w.t==='f' ? (un?['une','un']:['la','le']) : (un?['un','une']:['le','la']), dopo:w.fr, srs:w.id};
}
const generi = () => sample(tutte('parole').filter(w => w.g <= Math.max(21, raggiunto()) && (w.t==='m'||w.t==='f') && /^(le|la|un|une) /i.test(w.fr)), 12).map(itemGenere);
function itemRegola(r){ return sample(r.drill||[], 10).map(d => daEsercizio(Object.assign({k:'s'}, d))); }
function vistaPalestra(){
  titolo('Palestra di grammatica');
  add(testata('peso','g6','Allenamento mirato su un argomento alla volta.'));
  const aperte = DATI.regole.filter(r => r.g <= Math.max(raggiunto(), 14));
  add(voceMenu('lampo','g2','Quiz delle regole','Domande miste dagli argomenti già studiati', ()=>avvia(sample(aperte.flatMap(r=>(r.drill||[]).map(d=>daEsercizio(Object.assign({k:'s'}, d)))), 15), 'Quiz delle regole'), 'castello'));
  add(voceMenu('giro','g6','Maschile o femminile?','Il genere delle parole, l’errore più comune', ()=>avvia(generi(), 'Genere'), 'basco'));
  add($('<div class="sec">Per argomento</div>'));
  DATI.regole.forEach(r => {
    const presto = r.g > Math.max(raggiunto(), 14);
    const b = voceMenu('peso', presto?'g8':'g6', esc(r.titolo), `${r.livello} · ${(r.drill||[]).length} esercizi${presto?` · si studia al giorno ${r.g}`:''}`, ()=>avvia(itemRegola(r), r.titolo));
    add(b);
  });
  add($('<div class="sec">Gli esercizi delle settimane fatte</div>'));
  const fino = Math.max(raggiunto(), 7);
  CORSO.moduli.forEach(m => m.settimane.forEach(s => {
    const giorni = scritti().filter(g => g.s===s.s && g.m===m.n && g.g <= fino);
    if(!giorni.length) return;
    add(voceMenu('penna','g1', esc(s.titolo), `Settimana ${s.s} · ${m.livello}`, ()=>avvia(sample(raccogli(giorni,'esercizi'), 15).map(daEsercizio), s.titolo)));
  }));
}

// ---------- giochi ----------
function vistaGiochi(){
  titolo('Giochi');
  add(testata('gioco','g7','Impara giocando: una sfida contro il tempo e il Memory delle parole.'));
  add(voceMenu('lampo','g2','Sfida lampo',`60 secondi, più parole che puoi · record ${extra.lampo}`, ()=>vai(vistaLampo), 'fuochi'));
  add(voceMenu('puzzle','g5','Memory',`Abbina francese e italiano${extra.memory?` · record ${extra.memory} mosse`:''}`, ()=>vai(vistaMemory), 'puzzle'));
}
function vistaLampo(){
  titolo('Sfida lampo');
  const parole = pescabili('parole');
  let punteggio = 0, resta = 60, timer = null;
  onLeave(()=>clearInterval(timer));
  add($(`<div class="card center presenta">${DIS.motivo('fuochi')}<span class="ico g7" style="margin:0 auto 10px;width:66px;height:66px;border-radius:20px">${ic('lampo')}</span><h2>Sfida lampo</h2><p class="muted">Hai 60 secondi. Una risposta giusta vale 1, una sbagliata toglie 3 secondi.</p><p>Record: <b>${extra.lampo}</b></p></div>`));
  add(btn('Via!', parti, 'wide primary'));
  function parti(){
    app.innerHTML = '';
    const testa = $(`<div class="row"><span class="chip">${ic('gioco')} <span></span></span><span class="chip oro">${ic('stella')} <span></span></span></div>`);
    const zona = $('<div style="display:flex;flex-direction:column;gap:10px"></div>');
    add(testa, zona);
    const [t, p] = testa.querySelectorAll('.chip > span');
    const aggiorna = () => { t.textContent = Math.max(0,resta)+' s'; p.textContent = punteggio; };
    function domanda(){
      const w = sample(parole,1)[0];
      const fr = Math.random() < .5;
      const giusta = fr ? w.it : w.fr;
      zona.innerHTML = '';
      zona.appendChild($(`<div class="qcard"><div class="word" lang="${fr?'fr':'it'}">${esc(fr ? w.fr : w.it)}</div></div>`));
      shuffle([giusta, ...distrattori(giusta, parole.map(x=>fr?x.it:x.fr))]).forEach(o => {
        const b = btn(esc(o), ()=>{
          if(o === giusta){ punteggio++; haptic(true); attivita(true); }
          else { resta -= 3; haptic(false); }
          aggiorna(); if(resta > 0) domanda();
        }, 'opt');
        zona.appendChild(b);
      });
    }
    aggiorna(); domanda();
    timer = setInterval(()=>{
      resta--; aggiorna();
      if(resta <= 0){
        clearInterval(timer);
        const record = punteggio > extra.lampo;
        if(record){ extra.lampo = punteggio; salvaExtra(); }
        zona.innerHTML = '';
        zona.appendChild($(`<div class="card done-box">${record ? DIS.fuochi() : ''}<div class="coccarda"><b>${punteggio}</b></div><h2>${record?'Nouveau record !':'Temps écoulé !'}</h2><p>${record?'Nuovo record':'Tempo scaduto'} · record: ${extra.lampo}</p></div>`));
        if(record) lancia();
        zona.appendChild(btn('Ancora', ()=>cambia(vistaLampo), 'wide primary'));
      }
    }, 1000);
  }
}
function vistaMemory(){
  titolo('Memory');
  const coppie = sample(pescabili('parole').filter(w=>w.fr.length <= 18 && w.it.length <= 18), 6);
  const carte = shuffle(coppie.flatMap((w,i)=>[{i, t:w.fr, fr:true},{i, t:w.it}]));
  let aperte = [], mosse = 0, prese = 0;
  const conto = $('<p class="muted center">Mosse: 0</p>');
  const griglia = $('<div class="memory"></div>');
  carte.forEach((c, n) => {
    const b = $(`<button type="button" class="mem" aria-label="Carta coperta"><span class="retro">${DIS.motivo(n%2 ? 'torre' : 'giglio')}</span><span class="fronte"${c.fr?' lang="fr"':''}></span></button>`);
    b.onclick = () => {
      if(b.classList.contains('su') || aperte.length === 2) return;
      b.classList.add('su'); b.querySelector('.fronte').textContent = c.t; b.removeAttribute('aria-label');
      if(c.fr) speak(c.t);
      aperte.push({b, c});
      if(aperte.length < 2) return;
      mosse++; conto.textContent = `Mosse: ${mosse}`;
      const [x,y] = aperte;
      if(x.c.i === y.c.i){
        [x,y].forEach(k=>k.b.classList.add('presa'));
        aperte = []; haptic(true); prese++;
        if(prese === coppie.length){
          punti(40);
          const record = !extra.memory || mosse < extra.memory;
          if(record){ extra.memory = mosse; salvaExtra(); }
          const fine = $(`<div class="card done-box">${DIS.fuochi()}<div class="coccarda"><b>${mosse}</b></div><h2>${record?'Nouveau record !':'Bien joué !'}</h2><p>${mosse} mosse${record?' · il tuo record':''}</p></div>`);
          const ancora = btn('Un’altra partita', ()=>cambia(vistaMemory), 'wide primary');
          add(fine, ancora);
          lancia();
          setTimeout(()=>{ if(ancora.isConnected) ancora.scrollIntoView({block:'end', behavior:'smooth'}); }, 500);
        }
      } else {
        const t = setTimeout(()=>{ [x,y].forEach(k=>{ k.b.classList.remove('su'); k.b.setAttribute('aria-label','Carta coperta'); }); aperte = []; }, 1100);
        onLeave(()=>clearTimeout(t));
      }
    };
    griglia.appendChild(b);
  });
  add(conto, griglia);
}

// ---------- i miei esercizi ----------
function vistaMiei(){
  titolo('I miei esercizi');
  const parole = miei.parole.map(x => tutte('parole').find(w=>w.fr===x.fr) || {id:'u:'+x.fr, fr:x.fr, it:x.it, g:1});
  const frasi = miei.frasi.map(x => ({id:'u:'+x.fr, fr:x.fr, it:x.it}));
  const verbi = CORSO.verbi.filter(v => miei.verbi.includes(v.inf));
  add(testata('salva','g4',`Qui finisce ciò che salvi tu con il pulsante ${ic('piu')} (parole, frasi, verbi) e ciò che sbagli. Puoi allenarlo quando vuoi.`));

  const aggiungi = $(`<details><summary><span class="ico g4">${ic('piu')}</span><span class="grow"><b>Aggiungi una parola tua</b></span></summary><div></div></details>`);
  const box = aggiungi.querySelector('div');
  const fr = $('<input class="input" placeholder="In francese" lang="fr" autocapitalize="off">');
  const it = $('<input class="input" placeholder="In italiano">');
  box.append(fr, it, btn('Salva', ()=>{
    if(!fr.value.trim() || !it.value.trim()) return toast('Scrivi la parola e la traduzione.');
    salvaVoce(fr.value.trim().split(/\s+/).length > 3 ? 'frasi':'parole', {fr:fr.value.trim(), it:it.value.trim()});
    disegna();
  }, 'primary wide'));
  add(aggiungi);

  if(parole.length){
    add($(`<div class="sec">Parole salvate · ${parole.length}</div>`));
    const r = $('<div class="row"></div>');
    r.append(btn('Flashcard', ()=>avvia(shuffle(parole).slice(0,20).map(w=>parolaCarta(w)), 'Le mie parole'), 'primary'), btn('Scrivile', ()=>avvia(shuffle(parole).slice(0,15).map(parolaScrivi), 'Le mie parole')));
    add(r, elencoParole(parole));
  }
  if(frasi.length){
    add($(`<div class="sec">Frasi salvate · ${frasi.length}</div>`));
    const r = $('<div class="row"></div>');
    r.append(btn('Componile', ()=>avvia(shuffle(frasi).slice(0,12).map(fraseComponi), 'Le mie frasi'), 'primary'), btn('Dettato', ()=>avvia(shuffle(frasi).slice(0,10).map(fraseDetta), 'Le mie frasi')));
    add(r, elencoFrasi(frasi));
  }
  if(verbi.length){
    add($(`<div class="sec">Verbi salvati · ${verbi.length}</div>`));
    add(btn('Coniugali', ()=>avvia(sample(verbi.flatMap(v=>domandeVerbo(v)), 15), 'I miei verbi'), 'primary wide'));
    const c = $('<div class="card"></div>');
    verbi.forEach(v => {
      const l = $(`<div class="line"><div class="grow"><b lang="fr">${esc(v.inf)}</b> <span class="muted">${esc(v.it)}</span></div></div>`);
      const t = $(`<button type="button" class="icon-btn mini" aria-label="Togli">${ic('x')}</button>`);
      t.onclick = () => { togliVoce('verbi', v.inf); disegna(); };
      const apri = $(`<button type="button" class="icon-btn mini" aria-label="Coniugazione">${ic('avanti')}</button>`);
      apri.onclick = () => spiegaVerbo(v);
      l.append(apri, t); c.appendChild(l);
    });
    add(c);
  }
  if(errori.length){
    add($(`<div class="sec">I tuoi errori · ${errori.length}</div>`));
    add(btn('Rifai gli errori', ()=>avvia(shuffle(errori.slice(0,40)).slice(0,12).map(e=>({k:'card', front:e.front, back:e.back, sub:'Qual è la risposta?', err:[e.front, e.back]})), 'I miei errori'), 'wide'));
    const c = $('<div class="card"></div>');
    errori.slice(0,30).forEach(e => {
      const l = $(`<div class="line"><div class="grow"><b lang="fr">${esc(e.back)}</b><br><span class="muted small">${esc(e.front)}${e.n>1?` · sbagliato ${e.n} volte`:''}</span></div></div>`);
      const x = $(`<button type="button" class="icon-btn mini" aria-label="Togli">${ic('x')}</button>`);
      x.onclick = () => { togliErrore(e.back); disegna(); };
      l.append(sayBtn(e.back, false, true), x); c.appendChild(l);
    });
    add(c);
  }
}
