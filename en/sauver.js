/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* « Sauvegarder ma tenue » : garde la tenue du studio dans le compte du parent, sans commander. Il la retrouve dans « Mon compte », sur tous ses appareils.
     1. pas connecté : le brouillon est écrit sur l'appareil, on passe par compte.html (connexion Shopify), qui ramène ici
     2. au retour, la tenue part toute seule vers le Worker maax-atelier (tenues.js), qui vérifie la connexion auprès de Shopify
   Ce qui part : la tenue modifiable (HKRefaire.etat, sans photo d'enfant ni adresse) et une petite image.
   sessionStorage « mx_sauver » { at, url, auto, pret } : l'aller-retour en cours (compte.js le lit aussi). « mx_compte » : la connexion, posée par compte.js.
   S.sauve { id, at, sig } : la sauvegarde de cette tenue. Le même id remplace, donc un envoi répété ne crée jamais de doublon.
   Chargé après app.js. Réglage : ACCOUNT dans config.js. */
window.HKSauver=(()=>{
const A=C.ACCOUNT||{},FLAG='mx_sauver',SESS='mx_compte',MAX_ETAT=6e6;
const actif=()=>!!(A.OPEN&&A.CLIENT_ID&&A.STATUS_URL)&&!REF&&HKGen.isReal()&&!S.demoImgs;
const mem={get:k=>{try{return JSON.parse(sessionStorage.getItem(k))}catch(e){return null}},set:(k,v)=>sessionStorage.setItem(k,JSON.stringify(v)),del:k=>{try{sessionStorage.removeItem(k)}catch(e){}}};
const prete=()=>!!(S.gen.prop&&S.img.base);
const neuf=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');
/* empreinte de la tenue, sans l'étape où l'on se trouve : sert à savoir si elle a changé depuis la dernière sauvegarde */
const empreinte=()=>{const t=HKRefaire.etat(Object.assign({},S,{step:0,max:0}));let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return t.length+'.'+h};
const attente=t=>{const o=$('#payov');o.classList.toggle('on',!!t);if(t){$('#payB').style.width='70%';$('#payS').textContent=t}};

/* tenue déjà sauvegardée, puis changée : null = on ne fait rien */
function remplacer(){return new Promise(ok=>{let m=$('#svModal');if(!m){m=document.createElement('div');m.id='svModal';m.className='gmodal ask';document.body.appendChild(m)}
  m.innerHTML=`<div class="gbox pw" role="alertdialog" aria-modal="true" aria-labelledby="svT" aria-describedby="svP"><b class="pwt" id="svT">You changed your gear</b><p id="svP">An earlier version is already saved in your account.</p><button type="button" class="btn full" data-sv="1">Replace the old one</button><button type="button" class="btn g full" data-sv="2">Keep both</button><button type="button" class="lnk" data-sv="0">Cancel</button></div>`;
  const fin=v=>{m.classList.remove('on');removeEventListener('keydown',esc1);ok(v)},esc1=e=>{if(e.key==='Escape')fin(null)};
  m.onclick=e=>{const b=e.target.closest('[data-sv]');if(b)fin(+b.dataset.sv||null);else if(e.target===m)fin(null)};addEventListener('keydown',esc1);
  m.classList.add('on');m.querySelector('[data-sv]').focus()})}

/* écrit le brouillon tout de suite, puis le relit : on ne quitte jamais la page si la tenue n'est pas vraiment gardée sur l'appareil */
async function ecrire(){clearTimeout(heavyT);if(!imgReady)return false;const l=store.set(DK,lite());await DDB.put(heavy());const h=await DDB.get();return l&&!!h&&!!h.img&&h.img.base===S.img.base}
async function partir(){
  if(!await ecrire()){toast('Your browser has no room to keep your gear while you sign in. Free up some space or leave private browsing, then try again.');return}
  mem.set(FLAG,{at:Date.now(),url:location.pathname+location.search+'#studio',auto:true});location.href='compte.html'}

let occupe=false;
async function cliquer(){
  if(occupe||!actif())return;if(busy){toast('Wait until the current design is finished');return}
  if(!prete()){toast('Create your gear first');return}
  occupe=true;try{
    if(!S.sauve)S.sauve={id:neuf()};
    else if(S.sauve.at&&S.sauve.sig&&S.sauve.sig!==empreinte()){const v=await remplacer();if(!v)return;if(v===2)S.sauve={id:neuf()}}
    const s=mem.get(SESS);
    if(s&&s.a&&s.exp-Date.now()>6e4)await envoyer();
    else if(s&&s.r||await ask('Save your gear','It\'s free, no order needed. Enter your email, get a code, and your gear is waiting in “My account” on all your devices. Accounts are for adults only.','Continue','Not now'))await partir()
  }finally{occupe=false}}

async function envoyer(retour){
  attente('Saving your gear');let fini=false,reco=false;
  try{
    const etat=HKRefaire.etat(S);if(etat.length>MAX_ETAT){toast('Your logos are too large to save this gear. Replace the biggest one, then try again.');return}
    const sig=empreinte(),id=(S.sauve=S.sauve||{id:neuf()}).id,img=await HKGen.shrink(await LAY.ready(),480,.8),nom=[S.wantName&&S.name.trim().toUpperCase(),S.wantNum&&S.num.trim()&&'#'+S.num.trim()].filter(Boolean).join(' ');
    const r=await fetch(A.STATUS_URL+'/tenues/garder',{method:'POST',headers:{Authorization:(mem.get(SESS)||{}).a||''},body:JSON.stringify({id,nom,adulte:!!ADU,img,etat})});
    if(r.status===401){mem.del(SESS);if(retour)toast('Sign-in didn\'t work. Your gear is still here: try again.');else reco=true;return}
    if(r.status===409){toast('Your account keeps up to 20 designs. Remove one in “My account”, then try again.');return}
    if(!r.ok)throw new Error('HTTP '+r.status);
    const d=await r.json();S.sauve={id,at:d.at,sig};save();fini=true
  }catch(e){console.error('Sauvegarde',e);toast('Your gear isn\'t saved to your account. It\'s still here: try again in a moment.')}
  finally{attente('');mem.del(FLAG);if(reco)await partir();else if(studioOn())renderStudio()}
  if(fini&&await ask('Your gear is saved','Find it in “My account” on all your devices, to change it or order it whenever you like.','Go to my account','Continue my gear'))location.href='compte.html'}

/* ---------- boutons ---------- */
const mot=()=>S.sauve&&S.sauve.at?'Save changes':'Save my gear';
/* étape Design */
const bouton=()=>actif()&&prete()?`<button type="button" class="btn g full nx" style="margin-top:10px" data-sauver="1">${mot()}</button>`:'';
/* étape Livraison : pour qui ne commande pas aujourd'hui */
const carte=()=>actif()&&prete()?`<div class="box"><div><b>Not ordering today?</b><p class="note" style="margin:4px 0 0">Save your gear for free and find it in “My account” on all your devices.</p></div>${bouton()}</div>`:'';
const haut=()=>{const b=$('#svBtn');if(b)b.hidden=!(actif()&&prete())};
const avant=window.HKAfterRender;window.HKAfterRender=()=>{if(avant)avant();haut()};
document.addEventListener('click',e=>{if(e.target.closest('#svBtn,[data-sauver]'))cliquer()});

/* ---------- au chargement : retour de connexion, ou tenue rouverte depuis « Mon compte » ---------- */
async function debut(){
  const f=mem.get(FLAG),va=f&&f.pret&&Date.now()-f.at<18e5;if(f&&!va)mem.del(FLAG);
  for(let n=0;!imgReady&&n<150;n++)await new Promise(z=>setTimeout(z,100));
  if(!imgReady||!actif()||!prete()){if(va){mem.del(FLAG);toast('Your gear isn\'t saved to your account: we can\'t find it on this device.')}return}
  /* les images viennent d'être relues : on laisse la page se dessiner avant de prendre l'empreinte */
  await new Promise(z=>setTimeout(z,300));
  if(va){occupe=true;try{await envoyer(true)}finally{occupe=false}}
  else if(S.sauve&&S.sauve.at&&!S.sauve.sig){S.sauve.sig=empreinte();save()}}
addEventListener('load',debut);addEventListener('pageshow',e=>{if(e.persisted){mem.del(FLAG);attente('')}});
return{bouton,carte}
})();
