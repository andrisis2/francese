"use strict";
/* «Spiega»: smonta una frase parola per parola e mostra la scheda di una parola,
   usando il vocabolario del corso, le forme dei verbi e le parole grammaticali. */

const FUNZIONE = {
  le:'il, lo (articolo maschile) · lo (pronome)', la:'la (articolo o pronome)', "l'":'il, lo, la davanti a vocale', les:'i, gli, le · li, le (pronome)',
  un:'un, uno', une:'una', des:'dei, degli, delle (plurale di un/une)', du:'del, della (partitivo) · de + le', au:'al, allo (à + le)', aux:'ai, alle (à + les)',
  de:'di, da', "d'":'di, da (davanti a vocale)', à:'a, in', en:'in · ne (pronome) · + participio: gerundio', dans:'dentro, in; fra (tempo)', sur:'su', sous:'sotto',
  avec:'con', sans:'senza', pour:'per', par:'da, per mezzo di', chez:'da, a casa di', vers:'verso', depuis:'da (tempo)', pendant:'durante, per', entre:'tra', contre:'contro',
  et:'e', ou:'o', où:'dove, in cui', mais:'ma', donc:'quindi', car:'perché, poiché', si:'se · così · sì (dopo una negazione)', que:'che · che cosa', "qu'":'che (davanti a vocale)',
  qui:'che, chi', quoi:'che cosa', dont:'di cui', quand:'quando', comme:'come, siccome', parce:'«parce que»: perché', lorsque:'quando', puisque:'dato che',
  je:'io', "j'":'io (davanti a vocale)', tu:'tu', il:'lui, egli · soggetto impersonale', elle:'lei', on:'noi (parlato), si', nous:'noi · ci', vous:'voi, Lei · vi', ils:'essi', elles:'esse',
  me:'mi', "m'":'mi (davanti a vocale)', te:'ti', "t'":'ti · tu (parlato)', se:'si', "s'":'si · se (davanti a «il»)', lui:'gli, le · lui', leur:'a loro · il loro', y:'ci, vi',
  moi:'io, me', toi:'tu, te', eux:'loro', ce:'questo, ciò', "c'":'questo, ciò (davanti a vocale)', ça:'questo, ciò', cela:'ciò', cet:'questo (davanti a vocale)', cette:'questa', ces:'questi, queste',
  ne:'primo pezzo della negazione', "n'":'negazione (davanti a vocale)', pas:'non (secondo pezzo)', plus:'più · non… più', jamais:'mai', rien:'niente', personne:'nessuno · persona',
  mon:'mio', ma:'mia', mes:'miei, mie', ton:'tuo', ta:'tua', tes:'tuoi, tue', son:'suo (di lui o lei)', sa:'sua', ses:'suoi, sue', notre:'nostro', nos:'nostri', votre:'vostro, Suo', vos:'vostri, Suoi', leurs:'i loro',
  est:'è (être)', "est-ce":'«est-ce que»: forma la domanda', très:'molto', trop:'troppo', assez:'abbastanza', aussi:'anche · così', encore:'ancora', déjà:'già', toujours:'sempre · ancora',
  "aujourd'hui":'oggi', bientôt:'presto', puis:'poi', alors:'allora', ici:'qui', là:'lì, là', oui:'sì', non:'no', merci:'grazie', bonjour:'buongiorno', salut:'ciao',
  bien:'bene · molto', même:'stesso · perfino', tout:'tutto', toute:'tutta', tous:'tutti', toutes:'tutte', quel:'quale, che', quelle:'quale, che', chaque:'ogni', quelques:'alcuni'
};

let _indice = null;
/** forma → {parole:[voci del corso], verbi:[{v, tempo, persona}]} */
function indice(){
  if(_indice) return _indice;
  const parole = new Map(), forme = new Map();
  const metti = (m, k, x) => { if(!m.has(k)) m.set(k, []); m.get(k).push(x); };
  for(const w of tutte('parole')){
    const chiave = w.fr.toLowerCase().replace(/’/g,"'");
    metti(parole, chiave, w);
    const senza = chiave.replace(/^(le |la |les |l'|un |une |des )/, '');
    if(senza !== chiave) metti(parole, senza, w);
  }
  for(const v of CORSO.verbi){
    for(const [tempo, ff] of Object.entries(v.tempi)){
      ff.forEach((f, persona) => {
        if(!f) return;
        for(const x of varianti(f)){
          const nuda = x.replace(/^(me |te |se |nous |vous |m'|t'|s')+/, '');
          metti(forme, nuda, {v, tempo, persona});
          if(nuda.includes(' ')){                       // tempi composti: anche il solo participio
            const pp = nuda.split(' ').pop();
            if(!(forme.get(pp)||[]).some(y=>y.v===v)) metti(forme, pp, {v, tempo:'participe passé', persona:-1});
          }
        }
      });
    }
  }
  _indice = {parole, forme};
  return _indice;
}
const PERSONE = ['je','tu','il / elle','nous','vous','ils / elles'];

// femminili e plurali: desinenza flessa → desinenza della voce nel vocabolario
const REGOLE_FORME = [['s',''],['x',''],['e',''],['es',''],['euse','eur'],['euse','eux'],['ive','if'],['ère','er'],['enne','en'],['elle','el'],
  ['onne','on'],['che','c'],['aux','al'],['rice','eur'],['ette','et'],['lle','l'],['sse','s'],['ète','et'],['lles','l'],['nnes','n'],['euses','eux'],['ives','if'],['ères','er']];
const IRREGOLARI_FORME = {yeux:'œil', messieurs:'monsieur', mesdames:'madame', belle:'beau', bel:'beau', belles:'beau', nouvelle:'nouveau', nouvel:'nouveau', nouvelles:'nouveau',
  vieille:'vieux', vieil:'vieux', vieilles:'vieux', blanche:'blanc', blanches:'blanc', longue:'long', longues:'long', chère:'cher', douce:'doux', fraîche:'frais',
  sèche:'sec', folle:'fou', molle:'mou', grecque:'grec', turque:'turc', gentille:'gentil', gentilles:'gentil', travaux:'travail', vitraux:'vitrail', bonne:'bon'};
const NOMI_PROPRI = new Set(('julie marc marie paul camille luca marco léa emma karim léo sophie henri lenoir roux moustache olivier marta hugo sara clément elena manon giulia inès paolo ' +
  'paris rome lyon nice naples turin milan genève bruxelles bologne florence venise marseille nantes lille bordeaux toulouse strasbourg québec montréal dakar ' +
  'france italie espagne belgique suisse angleterre allemagne japon canada portugal corse bretagne provence alsace europe afrique seine loire').split(' '));
function cercaVoce(parole, t){
  if(parole.has(t)) return parole.get(t);
  if(IRREGOLARI_FORME[t] && parole.has(IRREGOLARI_FORME[t])) return parole.get(IRREGOLARI_FORME[t]);
  for(const [fine, base] of REGOLE_FORME){
    if(!t.endsWith(fine) || t.length - fine.length < 2) continue;
    const k = t.slice(0, -fine.length) + base;
    if(parole.has(k)) return parole.get(k);
  }
  return [];
}
/** che cosa è questa parola? restituisce righe di spiegazione */
function analizza(tok){
  const {parole, forme} = indice();
  const t = tok.toLowerCase().replace(/’/g,"'");
  const out = [];
  if(FUNZIONE[t]) out.push({testo:FUNZIONE[t]});
  if(NOMI_PROPRI.has(t)) return [{testo:'nome proprio'}];
  const voci = cercaVoce(parole, t);
  if(voci.length) out.push({testo:voci[0].it, voce:voci[0]});
  const fv = forme.get(t) || [];
  const visti = new Set();
  for(const x of fv){
    if(visti.has(x.v.inf) || visti.size >= 2) continue;
    visti.add(x.v.inf);
    const stessi = fv.filter(y=>y.v===x.v && y.tempo===x.tempo && y.persona>=0).map(y=>PERSONE[y.persona]);
    out.push({testo:`${x.v.inf} «${x.v.it}» · ${x.tempo}${stessi.length ? ' · ' + stessi.join(', ') : ''}`, verbo:x.v});
  }
  // forme che il vocabolario non ricava: nomi, plurali, parole di passaggio
  if(!out.length && DATI.glossario[t]) out.push({testo:DATI.glossario[t]});
  return out;
}
const gettoni = frase => String(frase).replace(/’/g,"'").match(/aujourd'hui|est-ce|[cdjlmnst]'|qu'|[\p{L}]+(?:-[\p{L}]+)*/giu) || [];

function spiegaFrase(fr, it){
  foglio('Spiega', corpo => {
    corpo.appendChild($(`<div class="card"><div class="q" lang="fr">${esc(fr)}</div>${it?`<div class="muted">${esc(it)}</div>`:''}</div>`));
    const azioni = $('<div class="tools"></div>');
    azioni.append(sayBtn(fr), sayBtn(fr, true), saveBtn(fr, it||''));
    corpo.appendChild(azioni);
    const righe = $('<div class="card"></div>');
    let parole = gettoni(fr);
    if(parole.length > 1){ const intera = indice().parole.get(fr.toLowerCase().replace(/’/g,"'").replace(/[ .!?]+$/,'')); if(intera) righe.appendChild($(`<div class="line"><div class="grow"><b lang="fr">${esc(intera[0].fr)}</b><br><span class="muted">${esc(intera[0].it)}</span></div></div>`)); }
    for(const p of parole){
      let a = analizza(p);
      if(!a.length && p.includes('-')) a = p.split('-').filter(x=>x!=='t').flatMap(analizza);
      const l = $(`<div class="line"><div class="grow"><b lang="fr">${esc(p)}</b><br><span class="muted small">${a.length ? [...new Set(a.map(x=>esc(x.testo)))].join('<br>') : 'non è nel vocabolario del corso (forse un nome proprio)'}</span></div></div>`);
      const voce = a.find(x=>x.voce), verbo = a.find(x=>x.verbo);
      if(voce || verbo){
        const b = $(`<button type="button" class="icon-btn mini" aria-label="Scheda della parola">${ic('avanti')}</button>`);
        b.onclick = () => voce ? spiegaParola(voce.voce) : spiegaVerbo(verbo.verbo);
        l.appendChild(b);
      }
      l.appendChild(sayBtn(p, false, true));
      righe.appendChild(l);
    }
    corpo.appendChild(righe);
  });
}
function spiegaParola(w){
  foglio(w.fr, corpo => {
    corpo.appendChild($(`<div class="card center presenta">${DIS.motivo('fumetto')}<div class="word" lang="fr">${esc(w.fr)}</div>${w.pr?`<div class="pron">/${esc(w.pr)}/</div>`:''}<h2>${esc(w.it)} ${genere(w.t)}</h2>${w.nota?`<p class="muted">${esc(w.nota)}</p>`:''}<p class="muted small">Introdotta al giorno ${w.g}</p></div>`));
    const azioni = $('<div class="tools"></div>');
    azioni.append(sayBtn(w.fr), sayBtn(w.fr, true), saveBtn(w.fr, w.it));
    const m = micBtn(w.fr, esitoMic); if(m) azioni.appendChild(m);
    corpo.appendChild(azioni);
    const verbo = CORSO.verbi.find(v=>v.inf===w.fr);
    if(verbo) corpo.appendChild(btn('Tutta la coniugazione', ()=>spiegaVerbo(verbo), 'wide'));
    const nuda = w.fr.toLowerCase().replace(/^(le |la |les |l'|un |une |des )/,'');
    const re = new RegExp(`(^|[^\\p{L}])${nuda.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}s?([^\\p{L}]|$)`, 'iu');
    const esempi = tutte('frasi').filter(f=>re.test(f.fr)).slice(0,4);
    if(esempi.length){
      corpo.appendChild($('<div class="sec">Esempi dal corso</div>'));
      corpo.appendChild(elencoFrasi(esempi));
    }
  });
}
function spiegaVerbo(v){
  foglio(v.inf, corpo => {
    corpo.appendChild($(`<p class="muted">${esc(v.it)} · ausiliare ${esc(v.aux)}</p>`));
    tabelleVerbo(v).forEach(t=>corpo.appendChild(t));
  });
}
/** pulsante 🔎: parola sola → scheda, più parole → analisi */
function spiega(fr, it){
  const voci = indice().parole.get(fr.toLowerCase().replace(/’/g,"'"));
  if(voci) return spiegaParola(voci[0]);
  spiegaFrase(fr, it);
}
function spiegaBtn(fr, it){
  const b = $(`<button type="button" class="icon-btn mini" aria-label="Spiega">${ic('cerca')}</button>`);
  b.onclick = e => { e.stopPropagation(); spiega(fr, it); };
  return b;
}
/** elenco di frasi con ascolto, spiegazione e salvataggio */
function elencoFrasi(frasi){
  const c = $('<div class="card"></div>');
  frasi.forEach(f => {
    const l = $(`<div class="line"><div class="grow"><b lang="fr">${esc(f.fr)}</b><br><span class="muted it">${esc(f.it)}</span>${f.nota?`<br><span class="small muted">${esc(f.nota)}</span>`:''}</div></div>`);
    l.append(sayBtn(f.fr, false, true), spiegaBtn(f.fr, f.it), saveBtn(f.fr, f.it));
    c.appendChild(l);
  });
  return c;
}
function elencoParole(parole){
  const c = $('<div class="card"></div>');
  parole.forEach(w => {
    const l = $(`<div class="line"><div class="grow"><b lang="fr">${esc(w.fr)}</b> ${genere(w.t)} ${w.pr?`<span class="muted small">/${esc(w.pr)}/</span>`:''}<br><span class="muted">${esc(w.it)}${w.nota?` · ${esc(w.nota)}`:''}</span></div></div>`);
    l.append(sayBtn(w.fr, false, true), spiegaBtn(w.fr, w.it), saveBtn(w.fr, w.it));
    c.appendChild(l);
  });
  return c;
}
/** testo francese in cui ogni parola si può toccare */
function testoToccabile(el, fr){
  for(const pezzo of fr.split(/(\s+|(?<=[’'])|(?=[.,!?;:«»])|(?<=«))/u)){
    if(pezzo === undefined || pezzo === '') continue;
    if(!/\p{L}/u.test(pezzo)){ el.appendChild(document.createTextNode(pezzo)); continue; }
    const s = $(`<span class="tap" role="button" tabindex="0">${esc(pezzo)}</span>`);
    s.onclick = e => { e.stopPropagation(); popParola(pezzo); };
    el.appendChild(s);
  }
  return el;
}
function popParola(tok){
  const a = analizza(tok.replace(/’/g,"'"));
  foglio(tok, corpo => {
    corpo.appendChild($(`<div class="card">${a.length ? a.map(x=>`<p>${esc(x.testo)}</p>`).join('') : '<p class="muted">Non è nel vocabolario del corso.</p>'}</div>`));
    const t = $('<div class="tools"></div>');
    const voce = a.find(x=>x.voce), verbo = a.find(x=>x.verbo);
    t.append(sayBtn(tok), saveBtn(voce ? voce.voce.fr : tok.toLowerCase(), voce ? voce.voce.it : (a[0]?a[0].testo:'')));
    corpo.appendChild(t);
    if(verbo) corpo.appendChild(btn(`Coniugazione di ${esc(verbo.verbo.inf)}`, ()=>spiegaVerbo(verbo.verbo), 'wide'));
  });
  speak(tok);
}
