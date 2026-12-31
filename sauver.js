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
  m.innerHTML=`<div class="gbox pw" role="alertdialog" aria-modal="true" aria-labelledby="svT" aria-describedby="svP"><b class="pwt" id="svT">Tu as changé ta tenue</b><p id="svP">Une version d’avant est déjà sauvegardée dans ton compte.</p><button type="button" class="btn full" data-sv="1">Remplacer l’ancienne</button><button type="button" class="btn g full" data-sv="2">Garder les deux</button><button type="button" class="lnk" data-sv="0">Annuler</button></div>`;
  const fin=v=>{m.classList.remove('on');removeEventListener('keydown',esc1);ok(v)},esc1=e=>{if(e.key==='Escape')fin(null)};
  m.onclick=e=>{const b=e.target.closest('[data-sv]');if(b)fin(+b.dataset.sv||null);else if(e.target===m)fin(null)};addEventListener('keydown',esc1);
  m.classList.add('on');m.querySelector('[data-sv]').focus()})}

/* écrit le brouillon tout de suite, puis le relit : on ne quitte jamais la page si la tenue n'est pas vraiment gardée sur l'appareil */
async function ecrire(){clearTimeout(heavyT);if(!imgReady)return false;const l=store.set(DK,lite());await DDB.put(heavy());const h=await DDB.get();return l&&!!h&&!!h.img&&h.img.base===S.img.base}
async function partir(){
  if(!await ecrire()){toast('Ton navigateur n’a pas la place de garder ta tenue pendant la connexion. Libère de l’espace ou quitte la navigation privée, puis réessaie.');return}
  mem.set(FLAG,{at:Date.now(),url:location.pathname+location.search+'#studio',auto:true});location.href='compte.html'}

let occupe=false;
async function cliquer(){
  if(occupe||!actif())return;if(busy){toast('Attends la fin du dessin en cours');return}
  if(!prete()){toast('Crée d’abord ta tenue');return}
  occupe=true;try{
    if(!S.sauve)S.sauve={id:neuf()};
    else if(S.sauve.at&&S.sauve.sig&&S.sauve.sig!==empreinte()){const v=await remplacer();if(!v)return;if(v===2)S.sauve={id:neuf()}}
    const s=mem.get(SESS);
    if(s&&s.a&&s.exp-Date.now()>6e4)await envoyer();
    else if(s&&s.r||await ask('Sauvegarde ta tenue','C’est gratuit, sans commander. Tu entres ton e-mail, tu reçois un code, et ta tenue t’attend dans « Mon compte », sur tous tes appareils. Compte réservé aux adultes.','Continuer','Pas maintenant'))await partir()
  }finally{occupe=false}}

async function envoyer(retour){
  attente('On sauvegarde ta tenue');let fini=false,reco=false;
  try{
    const etat=HKRefaire.etat(S);if(etat.length>MAX_ETAT){toast('Tes logos sont trop lourds pour sauvegarder cette tenue. Remplace le plus gros, puis réessaie.');return}
    const sig=empreinte(),id=(S.sauve=S.sauve||{id:neuf()}).id,img=await HKGen.shrink(await LAY.ready(),480,.8),nom=[S.wantName&&S.name.trim().toUpperCase(),S.wantNum&&S.num.trim()&&'#'+S.num.trim()].filter(Boolean).join(' ');
    const r=await fetch(A.STATUS_URL+'/tenues/garder',{method:'POST',headers:{Authorization:(mem.get(SESS)||{}).a||''},body:JSON.stringify({id,nom,adulte:!!ADU,img,etat})});
    if(r.status===401){mem.del(SESS);if(retour)toast('Ta connexion n’a pas abouti. Ta tenue est toujours là : réessaie.');else reco=true;return}
    if(r.status===409){toast('Ton compte garde 20 tenues au plus. Retires-en une dans « Mon compte », puis réessaie.');return}
    if(!r.ok)throw new Error('HTTP '+r.status);
    const d=await r.json();S.sauve={id,at:d.at,sig};save();fini=true
  }catch(e){console.error('Sauvegarde',e);toast('Ta tenue n’est pas sauvegardée dans ton compte. Elle est toujours ici : réessaie dans un instant.')}
  finally{attente('');mem.del(FLAG);if(reco)await partir();else if(studioOn())renderStudio()}
  if(fini&&await ask('Ta tenue est sauvegardée','Tu la retrouves dans « Mon compte », sur tous tes appareils, pour la modifier ou la commander quand tu veux.','Voir mon compte','Continuer ma tenue'))location.href='compte.html'}

/* ---------- boutons ---------- */
const mot=()=>S.sauve&&S.sauve.at?'Sauvegarder les changements':'Sauvegarder ma tenue';
/* étape Design */
const bouton=()=>actif()&&prete()?`<button type="button" class="btn g full nx" style="margin-top:10px" data-sauver="1">${mot()}</button>`:'';
/* étape Livraison : pour qui ne commande pas aujourd'hui */
const carte=()=>actif()&&prete()?`<div class="box"><div><b>Tu ne commandes pas aujourd’hui ?</b><p class="note" style="margin:4px 0 0">Sauvegarde ta tenue gratuitement et retrouve-la dans « Mon compte », sur tous tes appareils.</p></div>${bouton()}</div>`:'';
const haut=()=>{const b=$('#svBtn');if(b)b.hidden=!(actif()&&prete())};
const avant=window.HKAfterRender;window.HKAfterRender=()=>{if(avant)avant();haut()};
document.addEventListener('click',e=>{if(e.target.closest('#svBtn,[data-sauver]'))cliquer()});

/* ---------- au chargement : retour de connexion, ou tenue rouverte depuis « Mon compte » ---------- */
async function debut(){
  const f=mem.get(FLAG),va=f&&f.pret&&Date.now()-f.at<18e5;if(f&&!va)mem.del(FLAG);
  for(let n=0;!imgReady&&n<150;n++)await new Promise(z=>setTimeout(z,100));
  if(!imgReady||!actif()||!prete()){if(va){mem.del(FLAG);toast('Ta tenue n’est pas sauvegardée dans ton compte : on ne la retrouve pas sur cet appareil.')}return}
  /* les images viennent d'être relues : on laisse la page se dessiner avant de prendre l'empreinte */
  await new Promise(z=>setTimeout(z,300));
  if(va){occupe=true;try{await envoyer(true)}finally{occupe=false}}
  else if(S.sauve&&S.sauve.at&&!S.sauve.sig){S.sauve.sig=empreinte();save()}}
addEventListener('load',debut);addEventListener('pageshow',e=>{if(e.persisted){mem.del(FLAG);attente('')}});
return{bouton,carte}
})();
