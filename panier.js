/* Plusieurs tenues dans une commande : enfant et adulte, chacune avec son dessin, sa taille, son prénom et son numéro.
     « Ajouter une autre tenue » (étape Livraison) enregistre la tenue finie au studio, comme juste avant un paiement, et la range ici.
     Le client en crée alors une autre. Au paiement, checkout.js envoie à Shopify toutes les tenues d'ici plus celle en cours.
     « Même tenue pour un frère… » (étape Tailles) reste à part : plusieurs tailles d'un seul dessin, dans une seule entrée d'ici.
   localStorage « mx_panier », léger : les images et la tenue modifiable restent sur le serveur (180 jours).
     { ref, preuves, envoi:{cart,at}, items:[{ id, adulte, url, etat, img, race, sheet, marques:[{id,nom}], tenues:[{ qui, taille, lignes:[{sku,attrs}] }] }] }
   Les prix ne sont jamais rangés : relus dans config.js à chaque affichage. Aucune remise inventée : une tenue d'un autre dessin est à son prix normal.
   Chargé avant app.js : S, $, esc… (app.js) ne sont lus qu'à l'usage. */
window.HKPanier=(()=>{
const C=window.HK_CONFIG,KEY='mx_panier',MAX=20,VIDE={ref:'',preuves:'',items:[]};
/* prix d'avant app.js, qui les remplace par ceux de l'adulte dans le studio adulte */
const PX={pack:C.PACK_PRICE,pieces:C.PIECES.concat(C.PIECES_PLUS||[])};
const prix=sku=>{if(sku==='MAAX-ADULTE-PACK')return C.LAUNCH?C.ADULT.LAUNCH_PRICE:C.ADULT.PACK_PRICE;if(sku==='MAAX-PACK')return PX.pack;if(sku==='MAAX-PLUS-PACK')return C.SECOND_PACK_PRICE;
  const p=PX.pieces.find(x=>x[0].toUpperCase()===sku.replace(/^MAAX-(PLUS-)?/,''));if(!p)throw new Error('prix inconnu '+sku);return p[2]};
const actif=()=>!!(window.HKCheckout&&HKCheckout.on)&&!HKRefaire.on;
const lire=()=>{try{const p=JSON.parse(localStorage.getItem(KEY));if(p&&Array.isArray(p.items))return p}catch(e){}return JSON.parse(JSON.stringify(VIDE))};
const ecrire=p=>{if(p.items.length)localStorage.setItem(KEY,JSON.stringify(p));else localStorage.removeItem(KEY)};
const items=()=>actif()?lire().items:[];
const pack=l=>l.some(i=>i.tenues.some(t=>t.lignes.some(x=>/PACK$/.test(x.sku))));
const somme=l=>l.reduce((a,i)=>a+i.tenues.reduce((b,t)=>b+t.lignes.reduce((c,x)=>c+prix(x.sku),0),0),0);
const nb=l=>l.reduce((a,i)=>a+i.tenues.length,0);
/* maquette : comprise dès qu'une tenue complète est dans la commande, sinon payée une fois */
const bat=l=>pack(l)?0:C.BAT_PRICE;
const rond=n=>Math.round(n*100)/100;

/* même dossier de marques pour toute la commande : une seule déclaration, qui nomme toutes les marques */
function accorde(){const p=lire();if(!p.items.length||HKRefaire.on||!p.preuves||S.preuves===p.preuves)return;S.preuves=p.preuves;Object.values(S.pv||{}).forEach(x=>{x.signe=false})}
const marques=()=>{const o=new Map();items().forEach(i=>i.marques.forEach(m=>o.set(m.id,m)));return[...o.values()]};

/* ---------- affichage ---------- */
const ligne=(i,n)=>`<div class="pnr"><img src="${i.img}" alt=""><div>${i.tenues.map((t,k)=>`<p><b>${esc(t.qui||'Sans prénom')}</b><small>${i.adulte?'Tenue adulte':'Tenue enfant'} · ${esc(t.taille)}</small></p>`).join('')}<div class="pnb">${i.etat?`<button type="button" class="lnk" data-pnm="${n}">Modifier</button>`:''}<button type="button" class="lnk" data-pnr="${n}">Retirer</button></div></div><span>${eur(rond(somme([i])))}</span></div>`;
const liste=()=>items().map(ligne).join('');
/* étape Livraison : ce qui est déjà dans la commande, puis de quoi en ajouter */
const deja=()=>items().length?`<div class="box" id="panier"><b>Déjà dans ta commande</b>${liste()}<p class="note" style="margin:0">Tu paies tout en une fois, avec la tenue ci-dessous.</p></div>`:'';
function plus(){if(!actif())return '';const full=nb(items())+1+sibsOf(S).length>=MAX,ad=ADU_ON;
  return full?`<div class="box"><p class="note" style="margin:0">Une commande va jusqu’à ${MAX} tenues. Pour en faire plus, demande un <a href="#clubs">devis club</a>.</p></div>`:`<div class="box" id="panPlus"><b>Une autre tenue dans la même commande&nbsp;?</b><p class="note" style="margin:0">Enfant ou adulte, chacun son design, sa taille, son prénom et son numéro. La tenue que tu viens de finir reste dans ta commande.</p>
    <div class="pna"><button type="button" class="btn g nx" data-pna="enfant">+ Tenue enfant · ${eur(prix('MAAX-PACK'))}</button>${ad?`<button type="button" class="btn g nx" data-pna="adulte">+ Tenue adulte · ${eur(prix('MAAX-ADULTE-PACK'))}</button>`:''}</div>
    ${ad?`<button type="button" class="lnk" data-pna="copie">${ADU?'Reprendre ce design pour un enfant':'Reprendre ce design pour un adulte'}</button>`:''}</div>`}
/* en haut du studio, à chaque étape avant la livraison */
function bandeau(){let b=$('#panBar');const l=items(),r=$('#resume');if(!r)return;if(!b){b=document.createElement('div');b.id='panBar';r.before(b)}
  b.innerHTML=l.length&&S.step<6?`<div class="resume"><div><b>${nb(l)>1?`${nb(l)} tenues dans ta commande`:'1 tenue dans ta commande'}</b><small>${esc(l.flatMap(i=>i.tenues.map(t=>t.qui)).filter(Boolean).join(' · ').slice(0,80))}</small></div><button type="button" class="btn g sm" id="panVoir">Voir ma commande</button></div>`:''}
function voir(){const l=items();let m=$('#panModal');if(!m){m=document.createElement('div');m.id='panModal';m.className='gmodal';document.body.appendChild(m)}
  if(!l.length){m.classList.remove('on');return}
  const n=nb(l),b=bat(l);
  m.innerHTML=`<div class="gbox pw" role="dialog" aria-modal="true" aria-labelledby="panT"><b class="pwt" id="panT">Ta commande</b>${liste()}${b?`<div class="pnr"><div>Maquette finale à valider</div><span>${eur(b)}</span></div>`:''}
    <div class="pnr tt"><div>Total TTC</div><span>${eur(rond(somme(l)+b))}</span></div>
    <p class="note">La tenue que tu es en train de créer n’est pas comptée ici.</p>
    <label class="consent"><input type="checkbox" id="panCgv"> <span>J’ai vérifié l’orthographe des prénoms, les numéros et les tailles. J’accepte les <a href="#cgv" target="_blank" rel="noopener">conditions de vente</a> (pièces personnalisées, sans droit de rétractation).</span></label>
    <button type="button" class="btn full" id="panPay">${n>1?`Payer ces ${n} tenues`:'Payer cette tenue'}</button><button type="button" class="btn g full" id="panFin">Continuer ma création</button></div>`;
  m.classList.add('on')}

/* ---------- ajouter, reprendre, modifier ---------- */
const attente=t=>{const o=$('#payov');if(!t){o.classList.remove('on');return}o.classList.add('on');$('#payB').style.width='70%';$('#payS').textContent=t};
const brouillon=ad=>ad?['hk1_draft_adulte','adulte']:['hk1_draft','cur'];
const idb=(cle,v)=>new Promise((ok,ko)=>{const r=indexedDB.open('hk1_draftimg',1);r.onupgradeneeded=()=>r.result.createObjectStore('d');r.onerror=()=>ko(r.error);
  r.onsuccess=()=>{const t=r.result.transaction('d','readwrite');t.objectStore('d').put(v,cle);t.oncomplete=()=>{r.result.close();ok()};t.onerror=()=>ko(t.error)}});
const aller=ad=>{const u=new URL('./',location.href),p=new URLSearchParams(location.search).get('paiement');u.searchParams.set('pour',ad?'adulte':'enfant');if(p)u.searchParams.set('paiement',p);u.hash='studio';
  if(u.pathname===location.pathname&&u.search===location.search){location.hash='studio';location.reload()}else location.href=u.href};
/* range la tenue en cours dans la commande ; faux s'il manque quelque chose */
async function range(){
  if(busy){toast('Attends la fin du dessin en cours');return false}
  const w=sizeIssue();if(w){toast(w.msg);go(5);return false}
  if(!HKVeste.ready()||!HKPreuves.signee())return false;
  attente('On garde ta tenue dans ta commande');
  const p=lire(),neuf=await (S.preuves=S.preuves||HKPreuves.neuf(),HKCheckout.tenue(p.ref=p.ref||HKCheckout.newRef())),q=lire();
  q.ref=q.ref||p.ref;q.preuves=S.preuves;q.items.push(neuf);delete q.envoi;ecrire(q);return true}
/* le brouillon de ce côté repart de zéro : sa tenue est dans la commande */
async function vide(){clearTimeout(heavyT);S=Object.assign(clone(DEF),{addr:S.addr,mail:S.mail});accorde();store.set(DK,lite());await idb(DI,null)}
/* charge une tenue enregistrée dans le brouillon enfant ou adulte */
async function charge(i,ad,change){
  const r=await fetch(i.url+'/etat');if(!r.ok)throw new Error('HTTP '+r.status);const e=await r.json(),[dk,di]=brouillon(ad),s=Object.assign({engine:2},e.s,change);
  clearTimeout(heavyT);localStorage.setItem(dk,JSON.stringify(s));await idb(di,e.heavy)}
const enCours=ad=>ad===ADU?!!(S.gen&&S.gen.prop):!!((store.get(brouillon(ad)[0],{})||{}).gen||{}).prop;
const rate=e=>{console.error('Commande',e);attente('');toast('Ça n’a pas marché. Ta tenue est gardée ici : réessaie dans un instant.')};
let occupe=false;
async function ajouter(ou){if(occupe)return;occupe=true;
  try{
    const ad=ou==='copie'?!ADU:ou==='adulte';
    if(ou==='copie'&&enCours(ad)&&!await ask('Remplacer ta tenue en cours ?',ad?'Tu as déjà commencé une tenue adulte. Elle sera remplacée par ce design.':'Tu as déjà commencé une tenue enfant. Elle sera remplacée par ce design.','Reprendre ce design'))return;
    if(!await range())return;
    if(ou==='copie'){const i=lire().items.at(-1);
      if(!i.etat){attente('');toast('Ce design est trop lourd pour être repris. Il est bien dans ta commande.');await vide();aller(ADU);return}
      await charge(i,ad,{pieces:PACK.slice(),size:'',pSize:'',vSize:'',glove:'',height:'',meas:{},sibs:[],name:'',num:'',step:2,max:2,race:S.race})}
    await vide();aller(ad)
  }catch(e){rate(e)}finally{occupe=false}}
async function modifier(n){if(occupe)return;occupe=true;
  try{const i=lire().items[n];if(!i)return;
    /* la tenue en cours est finie : elle rejoint la commande au lieu d'être perdue */
    if(S.step===6&&S.gen.prop){if(!await range())return;await vide()}
    if(enCours(i.adulte)&&!await ask('Modifier cette tenue ?','Tu as une autre tenue en cours. Elle sera remplacée par celle-ci.','Modifier cette tenue','Garder ma tenue en cours'))return;
    attente('On ouvre ta tenue');await charge(i,i.adulte,{step:5,max:6});
    const p=lire(),k=p.items.findIndex(x=>x.id===i.id);if(k>=0)p.items.splice(k,1);delete p.envoi;ecrire(p);aller(i.adulte)
  }catch(e){rate(e)}finally{occupe=false}}
async function retirer(n){const i=lire().items[n];if(!i||!await ask('Retirer cette tenue ?','Elle ne sera plus dans ta commande, et son design sera perdu.','Oui, la retirer','La garder'))return;
  const p=lire(),k=p.items.findIndex(x=>x.id===i.id);if(k>=0)p.items.splice(k,1);delete p.envoi;ecrire(p);if($('#panModal.on'))voir();renderStudio()}
async function payer(){if(occupe)return;if(!$('#panCgv').checked){toast('Coche la vérification avant de payer');$('#panCgv').focus();return}
  occupe=true;attente('On ouvre le paiement');try{await HKCheckout.start(false)}catch(e){console.error('Paiement Shopify',e);if(window.MX)MX.geste('bloque','paiement-pas-ouvert');attente('');toast('Le paiement n’a pas pu s’ouvrir. Rien n’a été débité, tes tenues sont gardées : réessaie dans un instant.')}finally{occupe=false}}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(e.target.id==='panModal'){e.target.classList.remove('on');return}if(!t)return;const D=t.dataset;
  if(D.pna)ajouter(D.pna);else if(D.pnm!==undefined)modifier(+D.pnm);else if(D.pnr!==undefined)retirer(+D.pnr);
  else if(t.id==='panVoir')voir();else if(t.id==='panFin')$('#panModal').classList.remove('on');else if(t.id==='panPay')payer()});
addEventListener('keydown',e=>{const m=$('#panModal');if(e.key==='Escape'&&m&&!$('#askModal.on'))m.classList.remove('on')});

/* commande payée : Shopify ne rend plus le panier. On ne vide que dans les 3 jours du paiement ouvert : après, un panier peut simplement avoir expiré */
const PAYE='mx_paye',marque=()=>{const b=S.img.base||'';return JSON.stringify([b.length+b.slice(-60),S.name,S.num,S.size,S.sibs])};
const envoye=(cart,courante)=>{if(courante&&!HKRefaire.on)store.set(PAYE,{cart,at:Date.now(),dk:DK,im:marque()});const p=lire();if(!p.items.length)return;p.envoi={cart,at:Date.now()};ecrire(p)};
/* la tenue du studio vient d'être payée : on ne propose plus de la payer une 2e fois. Seulement si c'est toujours la même tenue */
async function payee(){const e=store.get(PAYE,null);if(!e||!actif()||e.dk!==DK)return;const fin=()=>localStorage.removeItem(PAYE);if(Date.now()-e.at>2592e5)return fin();
  try{if(!await HKCheckout.paye(e.cart))return;if(window.MX)MX.etape('payee');for(let n=0;!imgReady&&n<50;n++)await new Promise(z=>setTimeout(z,100));
    fin();if(!S.gen.prop||marque()!==e.im)return;await vide();kids=[];bikes=[];modOn=false;resumeAsked=true;if(studioOn())renderStudio();toast('Ta commande est payée. Tu peux créer une autre tenue.')}catch(x){console.warn('Panier',x)}}
async function verifie(){const p=lire();
  if(actif()&&p.envoi&&Date.now()-p.envoi.at<=2592e5)try{if(await HKCheckout.paye(p.envoi.cart)){if(window.MX)MX.etape('payee');const q=lire();if(q.envoi&&q.envoi.cart===p.envoi.cart){localStorage.removeItem(KEY);if(studioOn())renderStudio()}}}catch(e){console.warn('Panier',e)}
  await payee()}
addEventListener('load',()=>{accorde();verifie()});addEventListener('pageshow',e=>{if(e.persisted)verifie()});
return{actif,items,lire,somme:()=>rond(somme(items())),nb:()=>nb(items()),pack:()=>pack(items()),marques,accorde,liste:deja,plus,bandeau,envoye,prix}
})();
