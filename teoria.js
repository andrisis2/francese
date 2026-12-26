"use strict";
/* La parte «Teoria»: vocabolario, verbi, dialoghi, frasario, letture e cultura,
   suoni, regole, frasi spiegate. */

const COLORE_LIVELLO = {A1:'g8', A2:'g4', B1:'g3', B2:'g2'};
/** la riga di un dialogo o di un racconto */
function rigaScena(x, fatto_, sotto){
  const col = COLORE_LIVELLO[x.livello] || 'g5';
  return $(`<button type="button" class="item ${col}${fatto_?' done':''}"><span class="ico ${col}">${emblema(x.icona)}</span><span class="grow"><b lang="fr">${esc(x.titolo)}</b><small>${sotto}</small></span>${fatto_?`<span class="chk" aria-label="fatto">${ic('spunta')}</span>`:ic('avanti')}</button>`);
}

// ---------- vocabolario ----------
let ricerca = '';
function vistaVocabolario(){
  titolo('Vocabolario');
  const inp = $('<input class="input" type="search" placeholder="Cerca in italiano o francese…" aria-label="Cerca">');
  inp.value = ricerca;
  const ris = $('<div></div>'), nota = $('<p class="muted small"></p>'), fuori = $('<div style="display:flex;flex-direction:column;gap:8px"></div>');
  const tutteP = poolParole();
  function cerca(){
    ricerca = inp.value;
    fuori.innerHTML = '';
    const q = senzaAccenti(norm(ricerca));
    const trovate = q
      ? tutteP.filter(w => senzaAccenti(norm(w.fr+' '+w.it)).includes(q))
          .sort((a,b)=> (senzaAccenti(norm(b.fr)).startsWith(q)||senzaAccenti(norm(b.it)).startsWith(q)) - (senzaAccenti(norm(a.fr)).startsWith(q)||senzaAccenti(norm(a.it)).startsWith(q)))
      : tutteP.filter(w => w.g <= raggiunto()).slice().reverse();
    nota.textContent = q ? plur(trovate.length,'risultato nel corso','risultati nel corso') : `${trovate.length} parole incontrate fino al giorno ${raggiunto()} (le più recenti in alto)`;
    ris.innerHTML = '';
    if(trovate.length) ris.appendChild(elencoParole(trovate.slice(0,80)));
    if(trovate.length > 80) ris.appendChild($('<p class="muted small center">Scrivi qualcosa per restringere l’elenco.</p>'));
    if(q.length > 1){
      const forme = indice().forme.get(ricerca.trim().toLowerCase().replace(/’/g,"'")) || [];
      uniq(forme.map(x=>x.v)).slice(0,3).forEach(v => fuori.appendChild(voceMenu('coniuga','g3',`${esc(ricerca.trim())} è una forma di ${esc(v.inf)}`, esc(v.it), ()=>spiegaVerbo(v))));
      fuori.appendChild(btn(`${ic('mondo')} Traduci online`, ()=>online(ricerca.trim()), 'wide'));
    }
  }
  async function online(testo){
    if(!navigator.onLine) return toast('Per la traduzione online serve la rete.');
    const c = $('<div class="card">Cerco…</div>');
    fuori.appendChild(c);
    try{
      const chiedi = async coppia => {
        const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(testo)}&langpair=${coppia}`);
        const d = await r.json();
        const t = d.responseData && d.responseData.translatedText;
        return t && !/MYMEMORY|INVALID/i.test(t) && t.toLowerCase() !== testo.toLowerCase() ? t : '';
      };
      const [it, fr] = await Promise.all([chiedi('fr|it'), chiedi('it|fr')]);
      c.innerHTML = '<div class="muted small">Traduzione automatica (MyMemory): controllala</div>';
      const riga = (etichetta, francese, italiano, mostra) => {
        const l = $(`<div class="line"><div class="grow"><span class="muted small">${etichetta}</span><br><b>${esc(mostra)}</b></div></div>`);
        l.append(sayBtn(francese,false,true), saveBtn(francese, italiano));
        c.appendChild(l);
      };
      if(it) riga('Dal francese', testo, it, it);
      if(fr) riga('In francese', fr, testo, fr);
      if(!it && !fr) c.appendChild($('<p>Nessuna traduzione trovata.</p>'));
    }catch(e){ c.textContent = 'La traduzione online non risponde.'; }
  }
  inp.oninput = cerca;
  add(testata('libro','g8','Tutte le parole del corso, con pronuncia e genere. Cerca in italiano o in francese.'), inp, nota, ris, fuori);
  cerca();
}

// ---------- verbi ----------
let ricercaVerbo = '';
function vistaVerbi(){
  titolo('Verbi');
  const inp = $('<input class="input" type="search" placeholder="Cerca un verbo (o una sua forma)…" aria-label="Cerca un verbo">');
  inp.value = ricercaVerbo;
  const lista = $('<div style="display:flex;flex-direction:column;gap:8px"></div>');
  const ordinati = CORSO.verbi.slice().sort((a,b)=>a.inf.replace(/^s[e'] ?/,'').localeCompare(b.inf.replace(/^s[e'] ?/,''),'fr'));
  function riempi(){
    ricercaVerbo = inp.value;
    const q = senzaAccenti(norm(ricercaVerbo));
    const conForma = new Set((indice().forme.get(ricercaVerbo.trim().toLowerCase())||[]).map(x=>x.v));
    const trovati = q ? ordinati.filter(v => conForma.has(v) || senzaAccenti(norm(v.inf+' '+v.it)).includes(q)) : ordinati;
    lista.innerHTML = '';
    trovati.slice(0,60).forEach(v => {
      const d = $(`<details><summary><span style="flex:1"><b lang="fr">${esc(v.inf)}</b> <span class="muted">${esc(v.it)}</span></span><span class="chip">g. ${v.g}</span></summary><div></div></details>`);
      d.addEventListener('toggle', ()=>{
        const box = d.querySelector('div');
        if(!d.open || box.children.length) return;
        const r = $('<div class="row"></div>');
        const stato_ = () => miei.verbi.includes(v.inf) ? `${ic('spunta')} Salvato` : `${ic('piu')} Salva`;
        const salva = btn(stato_(), ()=>{
          if(miei.verbi.includes(v.inf)) togliVoce('verbi', v.inf); else salvaVoce('verbi', v.inf);
          salva.innerHTML = stato_();
        });
        r.append(salva, btn('Allenami', ()=>vai(()=>sessione(sample(domandeVerbo(v),12), {titolo:v.inf})), 'primary'));
        box.append($(`<p class="muted small">Ausiliare: ${esc(v.aux)}</p>`), r, ...tabelleVerbo(v));
      });
      lista.appendChild(d);
    });
    if(trovati.length > 60) lista.appendChild($(`<p class="muted small center">Altri ${trovati.length-60}: scrivi per restringere.</p>`));
    if(!trovati.length) lista.appendChild($('<p class="muted center">Nessun verbo del corso corrisponde.</p>'));
  }
  inp.oninput = riempi;
  add(testata('lampo','g2','Tutti i tempi di ogni verbo. Tocca una forma per ascoltarla; puoi cercare anche una forma coniugata.'), inp, lista);
  riempi();
}

// ---------- dialoghi ----------
function vistaDialoghi(){
  titolo('Dialoghi');
  add(testata('parla','g4','Scene di vita vera: ascoltale, recita una parte, scegli la risposta giusta.'));
  let livello = '';
  DATI.dialoghi.forEach(d => {
    if(d.livello !== livello){ livello = d.livello; add($(`<div class="sec">Livello ${livello}</div>`)); }
    const fatto_ = extra.dialoghi[d.id];
    const b = rigaScena(d, fatto_, `${esc(d.it)}${fatto_?' · fatto':''}`);
    b.onclick = () => vai(()=>vistaDialogo(d));
    add(b);
  });
}
function vistaDialogo(d){
  titolo(d.titolo);
  const col = COLORE_LIVELLO[d.livello] || 'g5';
  add($(`<div class="card"><div class="testata ${col}"><span class="ico ${col}">${emblema(d.icona)}</span><div><h2 lang="fr">${esc(d.titolo)}</h2><p>${esc(d.scena)}</p></div></div><p class="small muted" style="margin-top:8px">A = ${esc(d.ruoli.A)} · B = ${esc(d.ruoli.B)}</p></div>`));
  const chat = $('<div class="chat"></div>');
  const bolle = d.battute.map(x => {
    const b = $(`<div class="bubble${x.s==='B'?' me':''}"><div class="who">${esc(d.ruoli[x.s])}</div><div lang="fr"></div><div class="muted small it"></div></div>`);
    testoToccabile(b.querySelector('[lang="fr"]'), x.fr);
    b.querySelector('.it').textContent = x.it;
    const t = $('<div class="tools" style="justify-content:flex-start;margin-top:6px"></div>');
    t.append(sayBtn(x.fr,false,true), spiegaBtn(x.fr, x.it), saveBtn(x.fr, x.it));
    b.appendChild(t);
    chat.appendChild(b);
    return b;
  });
  let ferma = null;
  const ascolta = `${ic('play')} Ascolta tutto`;
  const tutto = btn(ascolta, ()=>{
    if(ferma){ ferma(); ferma = null; tutto.innerHTML = ascolta; return; }
    tutto.innerHTML = `${ic('stop')} Ferma`;
    ferma = speakSequenza(d.battute.map(x=>({testo:x.fr, altra:x.s==='B'})), i=>{
      bolle.forEach((b,j)=>b.classList.toggle('active', i===j));
      if(i>=0) bolle[i].scrollIntoView({block:'nearest', behavior:'smooth'});
      else { ferma = null; tutto.innerHTML = ascolta; }
    });
  });
  onLeave(()=>{ if(ferma) ferma(); });
  const copri = btn('Nascondi le traduzioni', ()=>{ copri.textContent = chat.classList.toggle('hide-it') ? 'Mostra le traduzioni' : 'Nascondi le traduzioni'; });
  const r = $('<div class="row"></div>'); r.append(tutto, copri);
  add(r, chat);
  if(d.parole && d.parole.length){
    add($('<div class="sec">Parole della scena</div>'));
    add(elencoFrasi(d.parole));
  }
  if(d.nota) add($(`<div class="card md"><blockquote>${inline(d.nota)}</blockquote></div>`));
  add($('<div class="sec">Mettiti alla prova</div>'));
  add(voceMenu('mic','g4','Recita la parte B','Ascolti A e rispondi tu', ()=>vai(()=>vistaRecita(d,'B')), 'maschera'));
  add(voceMenu('mic','g2','Recita la parte A','Cominci tu', ()=>vai(()=>vistaRecita(d,'A')), 'fumetto'));
  add(voceMenu('bersaglio','g3','Cosa rispondi?','Scegli la battuta giusta', ()=>vai(()=>sessione(domandeDialogo(d), {titolo:'Cosa rispondi?', fine:()=>segnaDialogo(d)})), 'puzzle'));
}
function segnaDialogo(d){ if(!extra.dialoghi[d.id]){ extra.dialoghi[d.id] = oggi(); salvaExtra(); punti(30); } }
function domandeDialogo(d){
  const tutte_ = d.battute.map(x=>x.fr);
  return d.battute.slice(1).map((x,i)=>{
    const prima = d.battute[i];
    return {k:'mc', sub:`${esc(d.ruoli[prima.s])} dice:`, q:`<span lang="fr">${esc(prima.fr)}</span>`, o:[x.fr, ...distrattori(x.fr, tutte_.filter(t=>t!==prima.fr))], ascolta:prima.fr, dopo:x.fr, it:x.it};
  }).filter((_,i)=> d.battute[i].s !== d.battute[i+1].s).slice(0,6);
}
function vistaRecita(d, parte){
  titolo('Recita');
  let i = 0;
  const chat = $('<div class="chat"></div>'), zona = $('<div style="display:flex;flex-direction:column;gap:10px"></div>');
  add($(`<p class="muted small">Sei <b>${esc(d.ruoli[parte])}</b>. Quando tocca a te, di’ la battuta ad alta voce.</p>`), chat, zona);
  function mostra(x, visibile){
    const b = $(`<div class="bubble${x.s===parte?' me':''}"><div class="who">${esc(d.ruoli[x.s])}</div><div lang="fr">${esc(visibile)}</div><div class="muted small">${esc(x.it)}</div></div>`);
    chat.appendChild(b);
    return b;
  }
  function avanti(){
    zona.innerHTML = '';
    if(i >= d.battute.length){
      segnaDialogo(d);
      zona.appendChild($(`<div class="card done-box">${DIS.fuochi()}<div class="coccarda"><b>${ic('spunta')}</b></div><h2 lang="fr">Très bien !</h2><p>Scena completata.</p></div>`));
      lancia(40);
      zona.appendChild(btn('Fine', indietro, 'primary wide'));
      return zona.scrollIntoView({block:'end'});
    }
    const x = d.battute[i++];
    if(x.s !== parte){
      mostra(x, x.fr);
      speak(x.fr);
      zona.appendChild(btn(`${ic('vol')} Riascolta`, ()=>speak(x.fr), 'wide'));
      zona.appendChild(btn('Avanti ›', avanti, 'wide primary'));
    } else {
      const b = mostra(x, '…');
      const t = $('<div class="tools"></div>');
      const scopri = () => {
        b.querySelector('[lang="fr"]').textContent = x.fr;
        zona.innerHTML = '';
        speak(x.fr);
        zona.appendChild(btn('Avanti ›', avanti, 'wide primary'));
      };
      const m = micBtn(x.fr, (ok, sentito) => { toast(ok ? 'Perfetto!' : `Ho sentito «${sentito}»`); attivita(ok); scopri(); });
      if(m) t.appendChild(m);
      zona.appendChild(t);
      zona.appendChild(btn('L’ho detta: controlla', scopri, 'wide primary'));
    }
    zona.scrollIntoView({block:'end'});
  }
  avanti();
}

// ---------- frasario ----------
function vistaFrasario(){
  titolo('Frasario');
  add(testata('virgolette','g3','Frasi pronte da usare, divise per situazione.'));
  DATI.frasario.forEach((c, i) => {
    const col = 'g' + (i % 8 + 1);
    const d = $(`<details class="${col}"><summary><span class="ico ${col}">${emblema(c.icona)}</span><span class="grow"><b>${esc(c.titolo)}</b><span class="muted small">${c.frasi.length} frasi</span></span></summary><div></div></details>`);
    d.addEventListener('toggle', ()=>{
      const box = d.querySelector('div');
      if(!d.open || box.children.length) return;
      box.append(elencoFrasi(c.frasi), btn('Allenami', ()=>vai(()=>sessione(shuffle(c.frasi).slice(0,10).map(f=>({k:'card', front:f.it, back:f.fr, sub:'Come lo dici?', audio:f.fr, parlaRetro:true})), {titolo:c.titolo})), 'primary wide'));
    });
    add(d);
  });
}

// ---------- letture e cultura ----------
function vistaCultura(){
  titolo('Letture e cultura');
  add($('<div class="sec">Racconti di livello</div>'));
  DATI.letture.forEach(l => {
    const fatta = extra.letture[l.id];
    const b = rigaScena(l, fatta, `${esc(l.it)} · ${l.livello}${fatta?' · letto':''}`);
    b.onclick = () => vai(()=>vistaRacconto(l));
    add(b);
  });
  add($('<div class="sec">Cultura e lingua viva</div>'));
  add(voceMenu('parla','g6','Modi di dire',`${DATI.modi.length} espressioni con un esempio`, ()=>vai(vistaModi), 'fumetto'));
  add(voceMenu('virgolette','g3','Proverbi',`${DATI.proverbi.length} proverbi e il loro gemello italiano`, ()=>vai(vistaProverbi), 'gallo'));
  add(voceMenu('mappa','g5','Pillole di cultura',`${DATI.pillole.length} curiosità sulla Francia e la francofonia`, ()=>vai(vistaPillole), 'torre'));
  add(voceMenu('lampo','g2','Falsi amici',`${DATI.falsiAmici.length} parole che ingannano gli italiani`, ()=>vai(vistaFalsiAmici), 'maschera'));
  add(voceMenu('libro','g8','Parole gemelle',`${DATI.gemelle.length} regole, centinaia di parole che già capisci`, ()=>vai(vistaGemelle), 'libro'));
}
function vistaRacconto(l){
  titolo('Lettura');
  testoConTraduzione(l.titolo, l.it, l.frasi);
  if(l.glossario && l.glossario.length){ add($('<div class="sec">Glossario</div>'), elencoFrasi(l.glossario)); }
  const fine = () => { if(!extra.letture[l.id]){ extra.letture[l.id] = oggi(); salvaExtra(); punti(30); } };
  add(btn('Domande sul racconto ›', ()=>vai(()=>sessione(l.domande.map(daEsercizio), {titolo:'Comprensione', fine})), 'wide primary'));
}
function vistaProverbi(){
  titolo('Proverbi');
  add(testata('virgolette','g3','La saggezza popolare francese, con il proverbio italiano che le corrisponde.'));
  const c = $('<div class="card"></div>');
  DATI.proverbi.forEach(p => {
    const x = $(`<div class="line"><div class="grow"><b lang="fr">${esc(p.fr)}</b><br><span class="muted small">alla lettera: ${esc(p.lett)}</span><br><span>≈ ${esc(p.it)}</span></div></div>`);
    x.append(sayBtn(p.fr,false,true), spiegaBtn(p.fr, p.it));
    c.appendChild(x);
  });
  add(c, btn('Quiz dei proverbi', ()=>vai(()=>sessione(sample(DATI.proverbi,10).map(p=>scelta(`<span lang="fr">${esc(p.fr)}</span>`, p.it, DATI.proverbi.map(x=>x.it), {sub:'Qual è il proverbio italiano corrispondente?', ascolta:p.fr})), {titolo:'Proverbi'})), 'wide primary'));
}
function vistaPillole(){
  titolo('Pillole di cultura');
  DATI.pillole.forEach((p, i) => add(voceMenu(emblema(p.icona), 'g' + (i % 8 + 1), esc(p.titolo), esc(p.testo.replace(/\*/g,'').split('. ')[0].slice(0,70))+'…', ()=>vai(()=>vistaPillola(p)))));
}
function vistaPillola(p){
  titolo('Curiosità');
  add($(`<div class="testata g5"><span class="ico g5">${emblema(p.icona)}</span><h2>${esc(p.titolo)}</h2></div>`), schedaMd(p.testo));
  if(p.parole && p.parole.length) add($('<div class="sec">Le parole</div>'), elencoFrasi(p.parole));
}
function vistaFalsiAmici(){
  titolo('Falsi amici');
  add(testata('lampo','g2','Sembrano parole italiane, ma vogliono dire altro.'));
  const c = $('<div class="card"></div>');
  DATI.falsiAmici.forEach(f => {
    const x = $(`<div class="line"><div class="grow"><b lang="fr">${esc(f.fr)}</b> = ${esc(f.it)}<br><span class="muted small">non «${esc(f.sembra)}», che si dice <i lang="fr">${esc(f.invece)}</i></span></div></div>`);
    x.append(sayBtn(f.fr,false,true), saveBtn(f.fr, f.it));
    c.appendChild(x);
  });
  add(c, btn('Non farti ingannare: quiz', ()=>vai(()=>sessione(sample(DATI.falsiAmici,12).map(f=>({k:'mc', q:`<span lang="fr">${esc(f.fr)}</span>`, sub:'Che cosa vuol dire?', o:uniq([f.it, f.sembra, ...distrattori(f.it, DATI.falsiAmici.map(x=>x.it))]).slice(0,4), ascolta:f.fr, it:`«${f.sembra}» si dice ${f.invece}`, err:[f.fr, f.it]})), {titolo:'Falsi amici'})), 'wide primary'));
}
function vistaGemelle(){
  titolo('Parole gemelle');
  add(testata('libro','g8','Regole di passaggio dall’italiano al francese: con queste conosci già centinaia di parole.'));
  DATI.gemelle.forEach(g => {
    add($(`<div class="sec">${esc(g.regola)}</div>`), elencoFrasi(g.parole));
  });
}

// ---------- modi di dire ----------
function vistaModi(){
  titolo('Modi di dire');
  add(testata('parla','g6','Alla lettera fanno sorridere, il senso è un altro: sono le espressioni di tutti i giorni.'));
  let tema = '', scheda = null;
  DATI.modi.forEach(m => {
    if(m.tema !== tema){
      tema = m.tema;
      scheda = $('<div class="card"></div>');
      add($(`<div class="sec">${esc(tema)}</div>`), scheda);
    }
    const x = $(`<div class="line"><div class="grow"><b lang="fr">${esc(m.fr)}</b><br><span class="muted small">alla lettera: ${esc(m.lett)}</span><br><span>≈ ${esc(m.it)}</span>
      <div class="small" style="margin-top:3px"><span class="say" lang="fr" role="button" tabindex="0">${esc(m.es.fr)}</span><br><span class="muted">${esc(m.es.it)}</span></div></div></div>`);
    const di = () => speak(m.es.fr);
    x.querySelector('.say').onclick = di;
    x.querySelector('.say').onkeydown = e => { if(e.key === 'Enter') di(); };
    x.append(sayBtn(m.fr, false, true), saveBtn(m.fr, m.it));
    scheda.appendChild(x);
  });
  add(btn('Quiz: che cosa vuol dire?', ()=>vai(()=>sessione(sample(DATI.modi,10).map(m=>scelta(`<span lang="fr">${esc(m.fr)}</span><br><span class="muted small">alla lettera: ${esc(m.lett)}</span>`, m.it, DATI.modi.map(x=>x.it),
    {sub:'Che cosa vuol dire?', ascolta:m.fr, dopo:m.es.fr, it:m.es.it, err:[m.it, m.fr]})), {titolo:'Modi di dire'})), 'wide primary'));
}

// ---------- i suoni ----------
const SUONI = [
  ['Vocali', [['é','e chiusa (perché)','été'],['è, ê, ai, ei','e aperta (caffè)','mère'],['e senza accento','debole, quasi muta','petit'],['ou','u italiana','vous'],['u','ü: labbra da «u», voce da «i»','tu'],['eu, œu','ö: labbra da «o», voce da «e»','deux'],['oi','ua','moi'],['au, eau','o','beau']]],
  ['Vocali nasali', [['on, om','õ: «o» nel naso','bon'],['an, am, en, em','ã: «a» nel naso','enfant'],['in, ain, ein','ẽ: «e» nel naso','pain'],['un, um','oggi come ẽ','lundi'],['ien','iẽ','bien'],['oin','uẽ','loin']]],
  ['Consonanti', [['ch','sc di «scena»','chat'],['j, ge, gi','g di «garage»','rouge'],['gn','gn di «bagno»','montagne'],['ç, c + e/i','s di «sole»','français'],['ss','s di «sole»','poisson'],['s tra vocali','s di «rosa»','maison'],['h','sempre muta','homme'],['r','in gola, leggera','Paris'],['ill','spesso «i-i»','fille'],['qu','k (la u non si sente)','quatre']]],
  ['Regole d’oro', [['-s, -t, -d, -x, -p finali','di solito mute','petit'],['-e finale','muta','table'],['-ent dei verbi','muto','ils parlent'],['-er, -ez','é','parler'],['liaison','la consonante si risveglia','les amis'],['enchaînement','le parole si legano','une amie']]]
];
const COPPIE = [['tu','tout'],['dessus','dessous'],['poisson','poison'],['bon','banc'],['vin','vent'],['le','les'],['cou','cul'],['rue','roue'],['pur','pour'],['beau','bon'],['désert','dessert'],['frais','frit'],['feu','fou'],['chose','choc'],['gens','Jean'],['deux','des'],['peur','père'],['sœur','sort'],['coin','quand'],['bain','bon']];
function vistaSuoni(){
  titolo('I suoni');
  add(testata('orecchio','g5','Tocca un esempio per ascoltarlo, poi allena l’orecchio.'));
  const r = $('<div class="row"></div>');
  r.append(
    btn(`${ic('orecchio')} Quale senti?`, ()=>vai(()=>sessione(sample(COPPIE.filter(([a,b])=>a!=='cou' && b!=='Jean'),10).map(c=>{ const g = c[Math.random()<.5?0:1]; return {k:'mc', q:`${ic('vol')} Quale parola hai sentito?`, o:[g, c[0]===g?c[1]:c[0]], ascolta:g, nascosta:true, dopo:g}; }), {titolo:'Quale senti?'})), 'primary'),
    btn(`${ic('mic')} Ripeti i suoni`, ()=>vai(()=>sessione(sample(SUONI.flatMap(x=>x[1]),10).map(([g,s,e])=>({k:'card', front:g, back:e, sub:`Come si pronuncia? (${s})`, audio:e, parlaRetro:true})), {titolo:'Ripeti'})))
  );
  add(r);
  SUONI.forEach(([t, righe]) => {
    add($(`<div class="sec">${t}</div>`));
    const c = $(`<div class="card md"><div class="tbl"><table>${righe.map(([g,s,e])=>`<tr><td><b>${esc(g)}</b></td><td class="muted">${esc(s)}</td><td><span class="say" role="button" tabindex="0">${esc(e)}</span></td></tr>`).join('')}</table></div></div>`);
    c.addEventListener('click', e => { const s = e.target.closest('.say'); if(s) speak(s.textContent); });
    add(c);
  });
  add($('<div class="sec">Il corsivo francese</div>'), $('<div class="card md"><p>In Francia si scrive <b>in corsivo</b>. Due differenze che confondono gli italiani: l’<b>1</b> scritto a mano ha una lunga stanghetta e sembra un 7 italiano; il <b>7</b> si taglia con un trattino.</p></div>'));
}

// ---------- regole ----------
function vistaRegole(){
  titolo('Regole grammaticali');
  add(testata('regole','g1','Schede di grammatica da consultare quando ti serve, con gli esercizi.'));
  let livello = '';
  DATI.regole.forEach(r => {
    if(r.livello !== livello){ livello = r.livello; add($(`<div class="sec">Livello ${livello}</div>`)); }
    add(voceMenu('regole', COLORE_LIVELLO[r.livello] || 'g1', esc(r.titolo), `Si studia al giorno ${r.g}`, ()=>vai(()=>vistaRegola(r))));
  });
}
function vistaRegola(r){
  titolo(r.titolo);
  add($(`<div><span class="chip">${r.livello}</span><h2 style="margin-top:6px">${esc(r.titolo)}</h2></div>`), schedaMd(r.testo));
  if(r.drill && r.drill.length) add(btn('Fai gli esercizi ›', ()=>avvia(itemRegola(r), r.titolo), 'primary wide'));
}

// ---------- frasi spiegate ----------
let livelloSpiegate = '';
function vistaSpiegate(){
  titolo('Frasi spiegate');
  add(testata('puzzle','g7','Ogni frase smontata pezzo per pezzo, con la grammatica che c’è sotto.'));
  if(!livelloSpiegate) livelloSpiegate = CORSO.moduli[giorno(corrente()).m-1].livello;
  const filtro = scelte(['A1','A2','B1','B2'].map(l=>[l, `${l} · ${DATI.spiegate.filter(s=>s.livello===l).length}`]), [livelloSpiegate], false, ()=>{ livelloSpiegate = filtro.valore(); riempi(); });
  const lista = $('<div style="display:flex;flex-direction:column;gap:10px"></div>');
  add(filtro, lista);
  function riempi(){
    lista.innerHTML = '';
    DATI.spiegate.filter(s=>s.livello===livelloSpiegate).forEach(s => {
      const d = $(`<details><summary><span class="grow"><b lang="fr">${esc(s.fr)}</b><span class="muted small">${esc(s.it)}</span></span></summary><div></div></details>`);
      d.addEventListener('toggle', ()=>{
        const box = d.querySelector('div');
        if(!d.open || box.children.length) return;
        const c = $('<div class="card"></div>');
        s.pezzi.forEach(([fr, spieg]) => {
          const l = $(`<div class="line"><div class="grow"><b lang="fr">${esc(fr)}</b><br><span class="muted small">${esc(spieg)}</span></div></div>`);
          l.appendChild(sayBtn(fr,false,true));
          c.appendChild(l);
        });
        const t = $('<div class="tools"></div>'); t.append(sayBtn(s.fr), sayBtn(s.fr,true), saveBtn(s.fr, s.it));
        box.append(c, $(`<div class="card md"><blockquote>${inline(s.nota)}</blockquote></div>`), t);
      });
      lista.appendChild(d);
    });
  }
  riempi();
}
