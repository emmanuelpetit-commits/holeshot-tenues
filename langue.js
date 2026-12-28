/* Langue du site : français à la racine, anglais dans en/ (fabriqué par i18n/build.js). Commun aux deux, chargé en premier.
   - retient la langue choisie, et propose l'autre quand le navigateur n'est pas dans la langue de la page (jamais imposée) ;
   - traduit les choix d'un brouillon commencé dans l'autre langue (tailles, emplacements, couleurs…) ;
   - tailles en pieds et pouces sur la version anglaise. */
window.HK_LANG=document.documentElement.lang==='en'?'en':'fr';
window.HKLang=(()=>{
const EN=window.HK_LANG==='en',KEY='hk1_lang';
const mem={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const page=location.pathname.split('/').pop(),AD=/\/adulte?\/[^/]*$/.test(location.pathname),other=()=>(AD?EN?'../../adulte/':'../en/adult/':EN?'../'+page:'en/'+page)+location.search+location.hash;/* la page adulte a son dossier */

/* l'anglais a été choisi avant : l'accueil français s'ouvre en anglais. Sans choix enregistré (moteurs de recherche compris), rien ne bouge. */
if(!EN&&mem.get(KEY)==='en')location.replace(other());

/* ---------- brouillon ---------- */
const MAP=Object.fromEntries((window.HK_PAIRES||[]).map(([f,e])=>EN?[f,e]:[e,f]));
const one=v=>typeof v==='string'&&Object.prototype.hasOwnProperty.call(MAP,v)?MAP[v]:v;
const deep=v=>Array.isArray(v)?v.map(deep):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,deep(x)])):one(v);
/* images d'exemple du site : le chemin dépend du dossier de la page */
const path=v=>Array.isArray(v)?v.map(path):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,path(x)])):typeof v==='string'&&/^(\.\.\/)?img\//.test(v)?(EN?'../':'')+v.replace(/^\.\.\//,''):v;
/* seulement les champs à choix : jamais un prénom, une team ou une phrase tapée par le parent */
const FIELDS=['size','pSize','vSize','glove','cols','rCols','themes','pos','man','selZ','spots','spot'];
function conv(c){if(!c||typeof c!=='object')return c;
  FIELDS.forEach(k=>{if(c[k])c[k]=deep(c[k])});
  if(c.adj)c.adj=Object.fromEntries(Object.entries(c.adj).map(([k,v])=>{const i=k.indexOf('|');return[i<0?k:k.slice(0,i+1)+one(k.slice(i+1)),v]}));
  if(c.qa){const idea=c.qa.idea;c.qa=deep(c.qa);if(idea)c.qa.idea=idea}
  [c.sib].concat(c.sibs,c.sponsors).forEach(x=>{if(x&&typeof x==='object')['size','spots','spot'].forEach(k=>{if(x[k])x[k]=deep(x[k])})});
  ['img','vers','photos'].forEach(k=>{if(c[k])c[k]=path(c[k])});
  if(c.cfg)conv(c.cfg);
  return c}
for(const k of['hk1_draft','hk1_draft_adulte','hk1_refaire','hk1_orders']){try{const t=mem.get(k);if(!t)continue;const v=JSON.parse(t);[].concat(v).forEach(conv);const n=JSON.stringify(v);if(n!==t)mem.set(k,n)}catch(e){}}

/* ---------- pieds et pouces ---------- */
const feet=cm=>{const i=Math.round(cm/2.54);return `${Math.floor(i/12)}'${i%12}"`};
/* fin de cellule du guide des tailles */
const range=(a,b)=>EN?`<br><small>${a?feet(a)+' to ':'up to '}${feet(b)}</small>`:'';
const height=cm=>{if(!EN)return'';const i=+cm?Math.round(cm/2.54):0;
  return `<div class="two"><label class="f">Or in feet <input type="number" inputmode="numeric" id="hFt" min="2" max="6" value="${i?Math.floor(i/12):''}" placeholder="e.g. 4"></label><label class="f">and inches <input type="number" inputmode="numeric" id="hIn" min="0" max="11" value="${i?i%12:''}" placeholder="e.g. 6"></label></div>`};
document.addEventListener('change',e=>{if(e.target.id!=='hFt'&&e.target.id!=='hIn')return;
  const f=document.getElementById('hFt'),n=document.getElementById('hIn'),h=document.getElementById('height');if(!h||f.value===''||(e.target===f&&n.value===''))return;
  h.value=Math.round((+f.value*12+ +n.value)*2.54);['input','change'].forEach(t=>h.dispatchEvent(new Event(t,{bubbles:true})))});

/* pays du navigateur, pour le drapeau proposé sur la version anglaise */
const region=()=>{for(const l of navigator.languages||[navigator.language||'']){const m=/^en-([A-Z]{2})$/i.exec(l);if(m)return m[1].toUpperCase()}return'US'};

/* ---------- sélecteur et proposition ---------- */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[data-lang]');if(!a)return;mem.set(KEY,a.dataset.lang);
  if(a.dataset.lang===window.HK_LANG){e.preventDefault();return}a.href=other()});
addEventListener('DOMContentLoaded',()=>{
  const want=mem.get(KEY)||(/^fr/i.test(navigator.language||'fr')?'fr':'en');if(want===window.HK_LANG)return;
  const b=document.createElement('div');b.className='lgp';b.lang=want;b.setAttribute('role','region');b.setAttribute('aria-label',want==='en'?'Language':'Langue');
  b.innerHTML=want==='en'?'<a href="#" data-lang="en">See this page in English</a><button type="button" aria-label="Stay in French">✕</button>':'<a href="#" data-lang="fr">Voir cette page en français</a><button type="button" aria-label="Rester en anglais">✕</button>';
  b.firstChild.href=other();b.lastChild.addEventListener('click',()=>{mem.set(KEY,window.HK_LANG);b.remove()});document.body.appendChild(b)});
return{conv,range,height,region}})();
