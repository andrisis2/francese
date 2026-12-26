"use strict";
/* Chloé, la tutor di francese: conversazione con Gemini (chiave personale
   dell'utente, salvata solo su questo dispositivo e fuori dai backup). */

const CHIAVE_IA = 'francese_gemini_key';
const MEMORIA_IA = 'francese_tutor_memoria';
// si provano in ordine: Google cambia spesso i nomi dei modelli
const MODELLI = ['gemini-flash-lite-latest', 'gemini-2.5-flash-lite', 'gemini-flash-latest'];
let modelloBuono = 0;

async function gemini(corpo){
  const chiave = localStorage.getItem(CHIAVE_IA);
  for(let i = modelloBuono; i < MODELLI.length; i++){
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELLI[i]}:generateContent`,
      {method:'POST', headers:{'Content-Type':'application/json', 'x-goog-api-key':chiave}, body:JSON.stringify(corpo)});
    if(r.status === 404 && i < MODELLI.length-1) continue;
    const d = await r.json().catch(()=>({}));
    if(!r.ok) throw new Error((d.error && d.error.message) || `errore ${r.status}`);
    modelloBuono = i;
    return (d.candidates?.[0]?.content?.parts || []).map(p=>p.text||'').join('').trim();
  }
  throw new Error('nessun modello disponibile');
}

const SCENE = [['bar','Al bar'],['boulangerie','In panetteria'],['gare','In stazione'],['hotel','In albergo'],['medecin','Dal medico'],['magasin','In un negozio di vestiti'],['travail','Colloquio di lavoro'],['appart','Affittare un appartamento'],['amis','Organizzare una serata'],['debat','Un dibattito di attualità']];

function istruzioni(o){
  const m = CORSO.moduli[giorno(stato.cur||1).m - 1];
  const parole = incontrate('parole').slice(-80).map(w=>w.fr).join(', ');
  const temi = scritti().filter(g=>g.g <= (stato.cur||1)).slice(-6).map(g=>g.titolo).join('; ');
  const scena = (SCENE.find(s=>s[0]===o.scena)||[])[1];
  return [
    'Sei Chloé, una tutor di francese di Parigi: paziente, allegra, incoraggiante.',
    `Lo studente è italiano; livello ${m.livello} (modulo «${m.titolo}», giorno ${stato.cur||1} di 365 del corso).`,
    o.lingua === 'fr+it'
      ? 'Rispondi in francese adatto al livello e aggiungi subito sotto, su una riga a parte che comincia con «IT:», un breve aiuto in italiano. Se lo studente parla italiano, capiscilo e mostragli come dirlo in francese.'
      : 'Parla SOLO in francese adatto al livello, anche per le correzioni.',
    o.modo === 'correzioni' ? 'Dopo ogni frase dello studente correggi gli errori di grammatica e lessico e spiega in breve il perché, poi continua la conversazione.' : '',
    o.modo === 'scena' ? `Gioco di ruolo: «${scena}». Tu fai l'altro personaggio, lo studente il cliente o il protagonista. Resta nel ruolo.` : '',
    temi ? `Argomenti studiati di recente: ${temi}.` : '',
    parole ? `Parole già studiate (usale di preferenza): ${parole}.` : '',
    o.memoria ? `Dalla conversazione precedente:\n${o.memoria}` : '',
    'Risposte brevi: 1-3 frasi, e chiudi con una domanda.',
    'Rispondi SEMPRE con un oggetto JSON: "trascrizione" (le parole esatte del messaggio vocale dello studente, stringa vuota se il messaggio è scritto), "pronuncia" (solo se senti errori evidenti nell’audio: una nota di una frase in italiano, altrimenti stringa vuota), "risposta" (quello che dici tu).'
  ].filter(Boolean).join('\n');
}

// ---------- registrazione audio → WAV ----------
function wav(pezzi, freq){
  const n = pezzi.reduce((s,c)=>s+c.length, 0);
  const buf = new ArrayBuffer(44+n*2), v = new DataView(buf);
  const scrivi = (o,s) => { for(let i=0;i<s.length;i++) v.setUint8(o+i, s.charCodeAt(i)); };
  scrivi(0,'RIFF'); v.setUint32(4,36+n*2,true); scrivi(8,'WAVE'); scrivi(12,'fmt ');
  v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,freq,true);
  v.setUint32(28,freq*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true); scrivi(36,'data'); v.setUint32(40,n*2,true);
  let o = 44;
  for(const c of pezzi) for(let i=0;i<c.length;i++){ v.setInt16(o, Math.max(-1,Math.min(1,c[i]))*32767, true); o+=2; }
  const u8 = new Uint8Array(buf); let s = '';
  for(let i=0;i<u8.length;i+=32768) s += String.fromCharCode.apply(null, u8.subarray(i,i+32768));
  return btoa(s);
}
/** tocca per parlare, tocca di nuovo per inviare */
async function registratore(){
  const flusso = await navigator.mediaDevices.getUserMedia({audio:true});
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  if(ctx.state === 'suspended') await ctx.resume();
  const codice = "registerProcessor('francese-rec',class extends AudioWorkletProcessor{process(i){if(i[0]&&i[0][0])this.port.postMessage(i[0][0].slice());return true}})";
  const url = URL.createObjectURL(new Blob([codice], {type:'application/javascript'}));
  await ctx.audioWorklet.addModule(url);
  URL.revokeObjectURL(url);
  const nodo = new AudioWorkletNode(ctx, 'francese-rec');
  const pezzi = [];
  nodo.port.onmessage = e => { if(pezzi.length < 4000) pezzi.push(e.data); };
  ctx.createMediaStreamSource(flusso).connect(nodo);
  return () => {
    flusso.getTracks().forEach(t=>t.stop());
    nodo.disconnect(); ctx.close();
    const durata = pezzi.reduce((s,c)=>s+c.length,0) / ctx.sampleRate;
    return durata > 0.5 ? wav(pezzi, ctx.sampleRate) : null;
  };
}

function chiediChiave(dopo){
  foglio('La tua chiave di Google', (corpo, chiudi) => {
    corpo.append($('<p>Chloé usa l’intelligenza artificiale Gemini di Google. La chiave è gratuita: vai su <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a>, premi «Create API key» e incollala qui.</p>'),
      $('<p class="muted small">Resta solo su questo dispositivo e non finisce nelle copie dei progressi. Ciò che dici a Chloé viene inviato a Google.</p>'));
    const inp = $('<input class="input" type="password" placeholder="Incolla la chiave…" autocomplete="off">');
    inp.value = localStorage.getItem(CHIAVE_IA) || '';
    const salva = () => {
      const v = inp.value.trim();
      if(v) localStorage.setItem(CHIAVE_IA, v); else localStorage.removeItem(CHIAVE_IA);
      modelloBuono = 0; chiudi(); if(v && dopo) dopo();
    };
    inp.onkeydown = e => { if(e.key === 'Enter') salva(); };
    corpo.append(inp, btn('Salva', salva, 'primary wide'));
  });
}

function vistaTutor(){
  titolo('Chloé');
  const conf = Object.assign({lingua:'fr+it', modo:'chiacchiera', scena:'bar'}, load('francese_tutor_conf', {}));
  const storia = [];
  let occupata = false, ferma = null, viva = true;
  onLeave(()=>{
    viva = false;
    if(ferma){ ferma(); ferma = null; }
    const m = storia.slice(-8).map(x=>`${x.role==='user'?'Studente':'Chloé'}: ${x.parts[0].text.slice(0,160)}`).join('\n');
    if(m) localStorage.setItem(MEMORIA_IA, m);
  });
  const memoria = localStorage.getItem(MEMORIA_IA) || '';
  const salvaConf = () => save('francese_tutor_conf', conf);

  add($('<div class="tutor-testa"><img src="chloe.jpg" alt="Chloé, la tutor"><h2 lang="fr">Salut, moi c’est Chloé !</h2><p>Parla o scrivi. Tocca una parola francese per sapere cosa vuol dire.</p></div>'));
  const lingua = scelte([['fr+it','Francese + aiuto italiano'],['fr','Solo francese']], [conf.lingua], false, ()=>{ conf.lingua = lingua.valore(); salvaConf(); });
  const modo = scelte([['chiacchiera','Chiacchiera'],['correzioni','Con correzioni'],['scena','Gioco di ruolo']], [conf.modo], false, ()=>{ conf.modo = modo.valore(); scena.hidden = conf.modo!=='scena'; salvaConf(); });
  const scena = $(`<select aria-label="Scena">${SCENE.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select>`);
  scena.value = conf.scena; scena.hidden = conf.modo !== 'scena';
  scena.onchange = () => { conf.scena = scena.value; salvaConf(); };
  const chat = $('<div class="chat" aria-live="polite"></div>');
  const stato_ = $('<p class="muted small center" role="status"></p>');
  add(lingua, modo, scena, chat);

  function bolla(mia, testo){
    const b = $(`<div class="bubble${mia?' me':''}"></div>`);
    if(mia) b.textContent = testo;
    else {
      const riga = $('<div class="msg-row"><img src="chloe.jpg" alt=""></div>');
      riga.appendChild(b); chat.appendChild(riga);
      const fr = [];
      testo.split('\n').filter(x=>x.trim()).forEach(r => {
        const it = r.match(/^\s*IT:\s*(.*)$/);
        if(it) b.appendChild($(`<div class="muted small">${esc(it[1])}</div>`));
        else { fr.push(r); const d = $('<div lang="fr"></div>'); testoToccabile(d, r); b.appendChild(d); }
      });
      const francese = fr.join(' ');
      const t = $('<div class="tools" style="justify-content:flex-start;margin-top:6px"></div>');
      const tr = $('<button type="button" class="icon-btn mini" aria-label="Traduci in italiano">IT</button>');
      tr.onclick = async () => {
        tr.disabled = true;
        try{
          const it = await gemini({contents:[{role:'user', parts:[{text:'Traduci in italiano, solo la traduzione: ' + francese}]}]});
          b.appendChild($(`<div class="muted small">${esc(it)}</div>`));
        }catch(e){ toast('Traduzione non riuscita.'); tr.disabled = false; }
      };
      t.append(sayBtn(francese,false,true), sayBtn(francese,true,true), spiegaBtn(francese,''), tr);
      b.appendChild(t);
      riga.scrollIntoView({block:'nearest'});
      return francese;
    }
    chat.appendChild(b);
    b.scrollIntoView({block:'nearest'});
    return testo;
  }

  async function manda({testo, audio}){
    if(occupata) return;
    if(!localStorage.getItem(CHIAVE_IA)) return chiediChiave(()=>manda({testo, audio}));
    if(!navigator.onLine) return toast('Chloé ha bisogno della rete.');
    occupata = true;
    stato_.textContent = 'Chloé sta pensando…';
    if(testo) bolla(true, testo);
    const turno = {role:'user', parts: audio
      ? [{inlineData:{mimeType:'audio/wav', data:audio}}, {text:'Messaggio vocale dello studente: trascrivilo, valuta la pronuncia e rispondi.'}]
      : [{text: testo || 'Saluta lo studente in francese e chiedigli di che cosa vuole parlare.'}]};
    try{
      const grezzo = await gemini({
        system_instruction:{parts:[{text:istruzioni(Object.assign({memoria}, conf))}]},
        contents:[...storia, turno],
        generationConfig:{temperature:0.8, maxOutputTokens:600, responseMimeType:'application/json',
          responseSchema:{type:'OBJECT', properties:{trascrizione:{type:'STRING'}, pronuncia:{type:'STRING'}, risposta:{type:'STRING'}}, required:['risposta']}}
      });
      if(!viva) return;
      let out; try{ out = JSON.parse(grezzo); }catch(e){ out = {risposta:grezzo}; }
      const sentito = (out.trascrizione||'').trim();
      if(audio) bolla(true, sentito || '(audio non chiaro)');
      storia.push({role:'user', parts:[{text: testo || sentito || 'Salut !'}]});
      if(out.pronuncia) chat.appendChild($(`<div class="feedback mid small">${ic('parla')} ${esc(out.pronuncia)}</div>`));
      const risposta = (out.risposta||'').trim();
      if(risposta){
        storia.push({role:'model', parts:[{text:risposta}]});
        speak(bolla(false, risposta));
        attivita(true);
      }
      stato_.textContent = '';
    }catch(e){
      stato_.textContent = 'Non ha funzionato: ' + (/key|permission|403|400/i.test(e.message) ? 'controlla la chiave di Google.' : e.message);
    }finally{ occupata = false; }
  }

  const mic = $(`<button type="button" class="mic-big" aria-label="Parla con Chloé">${ic('mic')}</button>`);
  mic.onclick = async () => {
    if(ferma){
      const audio = ferma(); ferma = null;
      mic.classList.remove('on'); mic.innerHTML = ic('mic'); stato_.textContent = '';
      if(audio) manda({audio}); else toast('Troppo breve: tieni premuto il tempo di dire la frase.');
      return;
    }
    if(!localStorage.getItem(CHIAVE_IA)) return chiediChiave();
    if(occupata) return;
    if('speechSynthesis' in window) speechSynthesis.cancel();
    try{
      ferma = await registratore();
      mic.classList.add('on'); mic.innerHTML = ic('stop'); stato_.textContent = 'Ti ascolto… tocca di nuovo per inviare.';
    }catch(e){ toast('Microfono non disponibile: scrivi qui sotto.'); }
  };
  const riga = $('<div class="row" style="flex-wrap:nowrap"><input class="input" lang="fr" placeholder="…oppure scrivi qui" enterkeyhint="send" aria-label="Messaggio"></div>');
  const inp = riga.querySelector('input');
  const invia = () => { const t = inp.value.trim(); if(t && !occupata){ inp.value = ''; manda({testo:t}); } };
  inp.onkeydown = e => { if(e.key === 'Enter'){ e.preventDefault(); invia(); } };
  const manda_ = btn(ic('invia'), invia, 'primary'); manda_.setAttribute('aria-label', 'Invia'); manda_.style.flex = '0 0 auto';
  riga.appendChild(manda_);
  add(stato_, mic, riga);
  add(btn(`${ic('mano')} Comincia tu, Chloé`, ()=>manda({}), 'wide'));
  add($(`<button type="button" class="linkbtn">${ic('chiave')} ${localStorage.getItem(CHIAVE_IA)?'Cambia la chiave di Google':'Configura la chiave di Google'}</button>`));
  app.lastElementChild.onclick = () => chiediChiave();
}
