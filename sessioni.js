"use strict";
/* Il motore degli esercizi: ogni attività dell'app è una lista di «item» che
   passa da sessione(). */

// ---------- costruzione ----------
/** tre alternative diverse da quella giusta */
function distrattori(giusta, pool){
  return sample(uniq(pool).filter(x => x !== giusta), 3);
}
function scelta(q, giusta, pool, altro){
  return Object.assign({k:'mc', q, o:[giusta, ...distrattori(giusta, pool)]}, altro);
}
function parolaItFr(w, pool){
  return scelta(esc(w.it), w.fr, pool.map(x=>x.fr), {sub:'Come si dice in francese?', srs:w.id, dopo:w.fr, pr:w.pr, err:[w.it, w.fr]});
}
function parolaFrIt(w, pool){
  return scelta(esc(w.fr), w.it, pool.map(x=>x.it), {sub:'Che cosa vuol dire?', srs:w.id, ascolta:w.fr, err:[w.it, w.fr]});
}
function parolaScrivi(w){
  return {k:'type', q:esc(w.it), sub:'Scrivilo in francese (con l’articolo, se c’è)', a:[w.fr], srs:w.id, dopo:w.fr, err:[w.it, w.fr]};
}
function parolaDetta(w){ return {k:'dict', fr:w.fr, it:w.it, srs:w.id, err:[w.it, w.fr]}; }
function parolaCarta(w, rovescia){
  return rovescia
    ? {k:'card', front:w.fr, back:w.it, sub:'Che cosa vuol dire?', audio:w.fr, srs:w.id, pr:w.pr, err:[w.it, w.fr]}
    : {k:'card', front:w.it, back:w.fr, sub:'Ti ricordi come si dice?', audio:w.fr, parlaRetro:true, srs:w.id, pr:w.pr, err:[w.it, w.fr]};
}
function fraseAscolta(f, pool){
  return scelta(`${ic('vol')} Che cosa hai sentito?`, f.it, pool.map(x=>x.it), {srs:f.id, ascolta:f.fr, nascosta:true, dopo:f.fr, err:[f.it, f.fr]});
}
function fraseComponi(f){ return {k:'order', fr:f.fr, it:f.it, srs:f.id, err:[f.it, f.fr]}; }
function fraseDetta(f){ return {k:'dict', fr:f.fr, it:f.it, srs:f.id, err:[f.it, f.fr]}; }
/** frase con una parola da completare, scelta tra quattro */
function fraseCompleta(f, pool){
  const parole = f.fr.split(' ');
  const adatte = parole.map((p,i)=>({p,i})).filter(x => /^[\p{L}-]{3,}[.,]?$/u.test(x.p));
  if(!adatte.length) return fraseAscolta(f, pool);
  const {p, i} = sample(adatte, 1)[0];
  const giusta = p.replace(/[.,]$/,'');
  const altre = pool.flatMap(x=>x.fr.split(' ')).map(x=>x.replace(/[.,!?]$/,'')).filter(x=>/^[\p{L}-]{3,}$/u.test(x) && x.toLowerCase()!==giusta.toLowerCase());
  const buco = parole.map((x,j)=> j===i ? '___' + x.slice(giusta.length) : x).join(' ');
  return scelta(esc(buco), giusta, altre, {sub:esc(f.it), srs:f.id, ascolta:f.fr, nascosta:true, dopo:f.fr, err:[f.it, f.fr]});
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
const itemTraduci = t => ({k:'tr', t, srs:t.id, err:[t.it, t.fr]});

// ---------- motore ----------
const risposta = it => it.k==='mc' ? it.o[0] : it.k==='type' ? it.a[0] : it.k==='tr' ? it.t.fr : it.k==='card' ? it.back : it.fr;

/** vai(()=>sessione(items, {titolo, fine, test, voto})) */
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
      attivita(ok);
    }
    if(it.err){ if(!ok) annotaErrore(it.err[0], it.err[1]); else if(!quasi && prima) togliErrore(it.err[1]); }
    if(!ok){
      s.sbagli.push(it);
      // nelle esercitazioni ciò che sbagli torna in fondo, una volta
      if(!opt.test && prima){ const copia = Object.assign({}, it); s.ripetuti.add(copia); s.coda.push(copia); }
    }
    haptic(ok);
    if(sola) return avanti();                                 // voto dato da chi studia
    const giusta = risposta(it);
    const righe = [
      `<b class="head">${ok ? (quasi ? '≈ Quasi: attento agli accenti' : `${ic('spunta')} Giusto`) : `${ic('x')} Non proprio`}</b>`,
      !ok || quasi ? `<div>Risposta: <b>${esc(giusta)}</b></div>` : '',
      it.dopo && it.dopo !== giusta ? `<div lang="fr">${esc(it.dopo)}</div>` : '',
      it.pr ? `<div class="muted small">/${esc(it.pr)}/</div>` : '',
      it.it && it.k!=='order' ? `<div class="muted">${esc(it.it)}</div>` : '',
      it.sp ? `<div class="small">${esc(it.sp)}</div>` : ''
    ].join('');
    const f = $(`<div class="feedback ${!ok?'ko':quasi?'mid':'ok'}" role="status">${righe}</div>`);
    const audio = it.dopo || it.ascolta || it.fr || (it.k==='type' ? it.parla || (it.srs ? it.a[0] : '') : '');
    if(audio){
      const t = $('<div class="tools"></div>');
      t.append(sayBtn(audio), sayBtn(audio,true), spiegaBtn(audio, it.it || ''));
      f.appendChild(t);
      speak(audio);
    }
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
    const lode = !s.tot ? 'Fatto !' : pct >= 90 ? 'Excellent !' : passato ? 'Très bien !' : 'Encore un effort !';
    const box = $(`<div class="card done-box"><div class="coccarda"><b>${s.tot ? pct+'%' : ic('spunta')}</b></div>
      <h2><button type="button" lang="fr">${lode} ${ic('vol')}</button></h2>
      <p>${s.tot ? `${String(s.ok).replace('.',',')} su ${s.tot} al primo colpo` : 'Sessione finita'}${opt.test && !passato ? ' · per superare il test serve il 60%' : ''}</p></div>`);
    box.querySelector('h2 button').onclick = () => speak(lode);
    if(passato){
      box.insertAdjacentHTML('afterbegin', DIS.fuochi());
      if(opt.test || pct >= 90) lancia(opt.test ? 90 : 60);
    }
    add(box);
    if(opt.diploma && passato) add($(`<div class="card center diploma"><span class="ico g9" style="margin:0 auto 8px;width:60px;height:60px">${DIS.motivo('tocco')}</span><h2>Diplôme</h2><p>Hai superato l’esame finale del corso con ${pct}%.</p><p class="muted small">${new Date().toLocaleDateString('it-IT')}</p></div>`));
    const sbagli = uniq(s.sbagli.map(risposta));
    if(sbagli.length){
      add($('<div class="sec">Da rivedere</div>'));
      const c = $('<div class="card"></div>');
      sbagli.forEach(x => { const l = $(`<div class="line"><div class="grow">${esc(x)}</div></div>`); l.appendChild(sayBtn(x, false, true)); c.appendChild(l); });
      add(c);
    }
    add(btn('Fine', indietro, 'wide primary'));
  }
}

// ---------- tipi di esercizio ----------
function ascoltoTesta(testo, dentro){
  const t = $('<div class="tools"></div>');
  t.append(sayBtn(testo), sayBtn(testo, true));
  if(dentro) dentro.appendChild(t); else add(t);
  setTimeout(()=>{ if(t.isConnected) speak(testo); }, 250);
}
/** la domanda su una carta, con sopra il tipo di esercizio */
function domanda(sotto, html){
  if(sotto) add($(`<p class="kick">${sotto}</p>`));
  const c = $(`<div class="qcard"><div class="q">${html}</div></div>`);
  if(c.textContent.trim().length > 70) c.firstChild.classList.add('long');
  add(c);
  return c;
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
/** «com'è andata?»: il voto lo dà chi studia */
function voto(rispondi){
  const r = $('<div class="row"></div>');
  r.append(
    btn(`${ic('x')} Sbagliata`, ()=>rispondi({ok:false, sola:true})),
    btn('≈ Quasi', ()=>rispondi({ok:true, quasi:true, sola:true})),
    btn(`${ic('spunta')} Giusta`, ()=>rispondi({ok:true, sola:true}), 'primary')
  );
  return r;
}
const genere = t => t==='m'||t==='f' ? `<span class="gender ${t}">${t}</span>` : '';

const RENDER = {
  pres(it, rispondi){
    const w = it.w;
    const c = $(`<div class="card center presenta">${DIS.motivo('fumetto')}<span class="eyebrow">Parola nuova</span><div class="word" lang="fr">${esc(w.fr)}</div>
      ${w.pr?`<div class="pron">/${esc(w.pr)}/</div>`:''}<h2 style="margin-top:12px">${esc(w.it)} ${genere(w.t)}</h2>${w.nota?`<p class="muted">${esc(w.nota)}</p>`:''}</div>`);
    const t = $('<div class="tools"></div>');
    t.append(sayBtn(w.fr), sayBtn(w.fr, true), spiegaBtn(w.fr, w.it), saveBtn(w.fr, w.it));
    const m = micBtn(w.fr, esitoMic); if(m) t.appendChild(m);
    c.appendChild(t);
    add(c, btn('Avanti ›', ()=>rispondi(null), 'wide primary'));
    speak(w.fr);
  },
  mc(it, rispondi){
    const carta = domanda(it.sub, it.q);
    if(it.ascolta) ascoltoTesta(it.ascolta, carta);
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
    const carta = domanda(it.sub, it.q);
    if(it.orologio) carta.appendChild($(it.orologio));
    campo(v => {
      let dato = v;
      // nella coniugazione si può scrivere anche il pronome soggetto
      if(it.verbo) dato = dato.replace(/^\s*(je |j'|j’|tu |il |elle |on |ils |elles )/i, '')
        .replace(/^\s*(nous |vous )(?=(nous|vous) )/i, '');
      if(it.verbo && !it.a.some(a=>/^(nous|vous) /.test(a))) dato = dato.replace(/^\s*(nous |vous )/i, '');
      const r = confronta(dato, it.a);
      rispondi({ok:r>0, quasi:r===1});
    });
  },
  dict(it, rispondi){
    ascoltoTesta(it.fr, domanda('Dettato', 'Scrivi quello che senti'));
    campo(v => { const r = confronta(v, [it.fr]); rispondi({ok:r>0, quasi:r===1}); });
  },
  order(it, rispondi){
    domanda('Componi la frase', esc(it.it));
    // la punteggiatura staccata (« ? », « ! ») resta attaccata alla parola prima
    const parole = it.fr.replace(/ ([?!;:»])/g,'\u00a0$1').replace(/« /g,'«\u00a0').split(' ');
    const scelte = $('<div class="built" aria-label="La tua frase"></div>');
    const pool = $('<div class="pool"></div>');
    let finito = false;
    shuffle(parole).forEach(p => {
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
    const flip = $(`<div class="flip"><div class="flip-in"><div class="lato davanti">${DIS.motivo('torre')}<span class="kick">${esc(it.sub||'Ti ricordi?')}</span><div class="word">${esc(it.front)}</div></div>
      <div class="lato dietro" aria-hidden="true">${DIS.motivo('croissant')}</div></div></div>`);
    if(!it.parlaRetro && it.audio){ const t = $('<div class="tools"></div>'); t.appendChild(sayBtn(it.audio)); flip.querySelector('.davanti').appendChild(t); speak(it.audio); }
    add(flip);
    const gira = btn('Gira la carta', ()=>{
      gira.remove();
      const retro = flip.querySelector('.dietro');
      retro.removeAttribute('aria-hidden');
      retro.appendChild($(`<div class="word" lang="${it.parlaRetro?'fr':'it'}" style="color:var(--blu)">${esc(it.back)}</div>`));
      if(it.pr) retro.appendChild($(`<div class="pron">/${esc(it.pr)}/</div>`));
      const fr = it.audio || it.back;
      const t = $('<div class="tools"></div>');
      t.append(sayBtn(fr), spiegaBtn(fr, it.parlaRetro ? it.front : it.back), saveBtn(fr, it.parlaRetro ? it.front : it.back));
      const m = micBtn(fr, esitoMic); if(m) t.appendChild(m);
      retro.appendChild(t);
      flip.classList.add('girata');
      if(it.parlaRetro) speak(fr);
      add(voto(rispondi));
    }, 'wide primary');
    flip.querySelector('.davanti').onclick = e => { if(!e.target.closest('button')) gira.click(); };
    add(gira);
  },
  tr(it, rispondi){
    const t = it.t, attese = [t.fr, ...(t.alt||[])];
    const carta = domanda('Dillo in francese', esc(t.it));
    if(t.nota) carta.appendChild($(`<p class="muted small" style="margin-top:8px">${esc(t.nota)}</p>`));
    const zona = $('<div class="card" hidden></div>');
    let scopri;
    const soluzione = messaggio => {
      zona.hidden = false;
      zona.innerHTML = `${messaggio||''}<div class="word" lang="fr" style="font-size:1.4rem">${esc(t.fr)}</div>${(t.alt||[]).map(a=>`<div class="muted" lang="fr">oppure: ${esc(a)}</div>`).join('')}`;
      const tl = $('<div class="tools"></div>'); tl.append(sayBtn(t.fr), sayBtn(t.fr,true), spiegaBtn(t.fr, t.it), saveBtn(t.fr, t.it)); zona.appendChild(tl);
      speak(t.fr);
      scopri.remove();
      const v = voto(rispondi); add(v); v.scrollIntoView({block:'nearest'});
    };
    const scrivi = btn(`${ic('penna')} Preferisco scrivere`, ()=>{
      scrivi.remove(); strumenti.remove(); scopri.hidden = true;
      const inp = campo(v => {
        const r = confronta(v, attese);
        soluzione(`<p><b>${r===2?`${ic('spunta')} Perfetto`:r===1?'≈ Giusto, ma controlla gli accenti':'Confronta con la tua risposta'}</b></p>`);
      });
      inp.focus();
    }, 'wide');
    const strumenti = $('<div class="tools"></div>');
    const m = micBtn(t.fr, (ok, sentito) => {
      if(!scopri.isConnected) return;
      const giusta = ok || confronta(sentito, attese) > 0;
      strumenti.remove(); scrivi.remove();
      soluzione(`<p><b>${giusta?`${ic('spunta')} Ben detto`:'Ho sentito:'}</b> <span lang="fr">${esc(sentito)}</span></p>`);
    });
    if(m) strumenti.appendChild(m);
    scopri = btn('La so: controlla', ()=>{ scrivi.remove(); strumenti.remove(); soluzione(); }, 'wide primary');
    add(strumenti, scopri, scrivi, zona);
  }
};
