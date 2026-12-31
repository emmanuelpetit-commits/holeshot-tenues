/* Compte du parent : connexion par les comptes clients Shopify (code reçu par e-mail, sans mot de passe chez nous).
   - Shopify garde le compte, les commandes et l'accord newsletter. Rien n'est recopié ici.
   - L'avancement de l'atelier vient du Worker maax-atelier (ACCOUNT.STATUS_URL), qui vérifie lui-même la connexion auprès de Shopify.
   - La connexion reste dans l'onglet (sessionStorage) et disparaît quand on le ferme.
   Réglages : ACCOUNT dans config.js. Client « Public » du canal Headless : aucun secret dans le navigateur. */
(()=>{
const C=window.HK_CONFIG,A=C.ACCOUNT||{},box=document.getElementById('compte');
const AUTH=`https://shopify.com/authentication/${A.SHOP_ID}`,API=`https://shopify.com/${A.SHOP_ID}/account/customer/api/${C.SHOPIFY.API_VERSION}/graphql`,BACK=location.origin+location.pathname,EN=document.documentElement.lang==='en';
/* Shopify ne connaît que l'adresse française : la page anglaise y passe, puis revient chez elle (LANG, même onglet) */
const HUB=EN?BACK.replace(/\/en\/([^/]*)$/,'/$1'):BACK,LANG='mx_langue';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const mem={get:k=>{try{return JSON.parse(sessionStorage.getItem(k))}catch(e){return null}},set:(k,v)=>{sessionStorage.setItem(k,JSON.stringify(v))},del:k=>sessionStorage.removeItem(k)};
const KEY='mx_compte',PEND='mx_connexion',NEWS='mx_newsletter',CMD='mx_commande',SAUVE='mx_sauver';
/* venu du studio pour sauvegarder sa tenue (sauver.js) : une fois connecté, il y retourne et elle part toute seule */
const sauve=()=>{const f=mem.get(SAUVE);if(f&&Date.now()-f.at<18e5&&/^\/(?!\/)/.test(f.url))return f;mem.del(SAUVE);return null};
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const rnd=()=>b64(crypto.getRandomValues(new Uint8Array(32)));
class Out extends Error{}                       // plus connecté : on repropose la connexion
class Bug extends Error{constructor(code){super(code);this.code=code}}   // code court montré au parent, sans donnée personnelle

/* ---------- connexion ---------- */
async function login(news){
  const p={state:rnd(),nonce:rnd(),verifier:rnd(),at:Date.now()};
  mem.set(PEND,p);EN?mem.set(LANG,'en'):mem.del(LANG);if(news)mem.set(NEWS,true);else mem.del(NEWS);
  const u=new URL(AUTH+'/oauth/authorize');
  Object.entries({client_id:A.CLIENT_ID,scope:'openid email customer-account-api:full',response_type:'code',redirect_uri:HUB,state:p.state,nonce:p.nonce,
    code_challenge:b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p.verifier))),code_challenge_method:'S256',locale:EN?'en':'fr',region_country:'FR'}).forEach(([k,v])=>u.searchParams.set(k,v));
  location.assign(u)}
async function token(params){
  const r=await fetch(AUTH+'/oauth/token',{method:'POST',body:new URLSearchParams({client_id:A.CLIENT_ID,...params})});
  if(r.status===400||r.status===401)throw new Out('connexion refusée');
  if(!r.ok)throw new Bug('CONNEXION-'+r.status);
  const t=await r.json();if(!t.access_token)throw new Bug('CONNEXION-VIDE');return t}
const keep=(t,old={})=>mem.set(KEY,{a:t.access_token,r:t.refresh_token||old.r,id:t.id_token||old.id,exp:Date.now()+t.expires_in*1000});
/* retour de Shopify : l'adresse porte un code à usage unique, retiré tout de suite de la barre d'adresse */
async function callback(q){
  const p=mem.get(PEND);mem.del(PEND);history.replaceState(null,'',BACK);
  if(q.get('error'))throw new Out('connexion annulée');
  if(!p||p.state!==q.get('state')||Date.now()-p.at>6e5)throw new Out('connexion expirée');
  const t=await token({grant_type:'authorization_code',redirect_uri:HUB,code:q.get('code'),code_verifier:p.verifier});
  let id={};try{id=JSON.parse(atob(t.id_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')))}catch(e){}
  if(id.nonce!==p.nonce)throw new Out('connexion non vérifiée');
  keep(t)}
let flight=null;
async function access(){
  const s=mem.get(KEY);if(!s)throw new Out('non connecté');
  if(s.exp-Date.now()>12e4)return s.a;
  if(!s.r)throw new Out('session terminée');
  flight=flight||token({grant_type:'refresh_token',refresh_token:s.r}).then(t=>keep(t,s)).finally(()=>{flight=null});
  await flight;return mem.get(KEY).a}
function logout(){
  const s=mem.get(KEY);[KEY,PEND,NEWS,CMD].forEach(mem.del);
  if(!s||!s.id){signin();return}
  if(EN)mem.set(LANG,'en');const u=new URL(AUTH+'/logout');u.searchParams.set('id_token_hint',s.id);u.searchParams.set('post_logout_redirect_uri',HUB);location.assign(u)}

/* ---------- données ---------- */
async function gql(query){
  const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json',Authorization:await access()},body:JSON.stringify({query})});
  if(r.status===401)throw new Out('session terminée');
  /* Shopify explique aussi ses refus 400 dans la réponse */
  const d=await r.json().catch(()=>({})),e=Array.isArray(d.errors)?d.errors[0]:d.errors;
  if(e||!r.ok){console.warn('Compte',r.status,d.errors);const x=e&&e.extensions||{},b=new Bug([r.ok?'':'SHOPIFY-'+r.status,x.code,(e&&e.path||[]).join('.'),(/customer_\w+/.exec(e&&e.message)||[])[0]].filter(Boolean).join(' · ')||'ERREUR');b.said=[...new Set([].concat(d.errors||[]).map(y=>String(y&&y.message||y)))].join(' ; ').slice(0,600);throw b}
  if(!d.data)throw new Bug('SHOPIFY-VIDE');return d.data}
/* deux lectures séparées : si l'une est refusée, l'autre s'affiche quand même. Tailles réduites, Shopify limite le coût d'une lecture */
const WHO='{customer{emailAddress{emailAddress marketingState}}}';
const ORDERS=f=>`{customer{orders(first:20,sortKey:PROCESSED_AT,reverse:true){nodes{id name processedAt ${f}}}}}`;
/* pas de customAttributes sur la commande : le schéma publié l'annonce, mais Shopify le refuse en vrai (22/12). On lit ceux des articles */
const BASE='cancelledAt fulfillmentStatus totalPrice{amount currencyCode}',LINES='lineItems(first:10){nodes{name quantity customAttributes{key value}}}',NAMED='lineItems(first:10){nodes{name quantity}}',SHIP='fulfillments(first:3){nodes{trackingInformation{company number url}}}';
/* du plus complet au plus simple : si Shopify refuse un détail, le parent voit quand même ses commandes */
const ASKS=[`${BASE} statusPageUrl ${LINES} ${SHIP}`,`${BASE} ${LINES}`,LINES,`${BASE} ${NAMED}`,BASE,''];
let tried=[];
async function orders(){
  let first;tried=[];
  for(const f of ASKS)try{const o=(await gql(ORDERS(f))).customer.orders;tried.push('ok');
    o.nodes=o.nodes.map(n=>({cancelledAt:null,fulfillmentStatus:'',statusPageUrl:'',totalPrice:null,...n,lineItems:{nodes:((n.lineItems||{}).nodes||[]).map(l=>({...l,customAttributes:l.customAttributes||[]}))},fulfillments:n.fulfillments||{nodes:[]}}));return o}
  catch(e){if(!(e instanceof Bug))throw e;first=first||e;tried.push(e.code+(e.said?' '+e.said:''))}
  throw first}
async function atelier(path='',d){
  const r=await fetch(A.STATUS_URL+path,{method:'POST',headers:{Authorization:await access()},...(d?{body:JSON.stringify(d)}:{})});
  if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}
async function setNews(on){
  const f=on?'customerEmailMarketingSubscribe':'customerEmailMarketingUnsubscribe',d=(await gql(`mutation{${f}{emailAddress{marketingState} userErrors{code message}}}`))[f];
  if(d.userErrors.length&&!d.userErrors.some(e=>e.code==='CUSTOMER_ALREADY_SUBSCRIBED'))throw new Error(d.userErrors[0].message);
  me.emailAddress=me.emailAddress||{};me.emailAddress.marketingState=d.emailAddress?d.emailAddress.marketingState:on?'SUBSCRIBED':'UNSUBSCRIBED'}

/* ---------- pages ---------- */
let me=null,steps=null,busy=false,msg='',asked=false;
const flash=()=>{const m=msg;msg='';return m?`<p class="ko" role="alert">${esc(m)}</p>`:''};
function signin(){
  me=null;
  const sv=sauve();box.innerHTML=`<h1>${sv?'Sauvegarde ta tenue':'Mon compte'}</h1>${flash()}<p class="sub">${sv?'Connecte-toi : on te ramène à ta tenue et elle est sauvegardée. Elle est toujours sur cet appareil.':mem.get(CMD)?`Connecte-toi avec l’e-mail utilisé pour la commande ${esc(mem.get(CMD))}.`:'Retrouve tes tenues sauvegardées et suis tes commandes, de la maquette finale à la livraison.'}</p>
  <div class="box"><p>Tu entres ton e-mail, tu reçois un code, c’est tout. Pas de mot de passe. Ton compte se crée à la première connexion.</p>
  <label class="ck"><input type="checkbox" id="news"><span>Je veux aussi recevoir la newsletter : nouveautés et offres. <small class="note">Facultatif, désinscription à tout moment.</small></span></label>
  <button type="button" class="btn full" id="go">Me connecter</button>
  <p class="note">Compte réservé aux adultes, parents ou responsables du pilote. Déjà commandé sans compte ? Utilise le même e-mail : ta commande sera là.</p></div>
  <p class="note">La connexion est gérée par Shopify, notre prestataire de vente. <a href="./#mentions">Tes données</a></p>
  ${sv?`<a class="btn g full" href="${esc(sv.url)}">Revenir à ma tenue</a>`:'<a class="btn g full" href="./#studio">Créer une tenue sans compte</a>'}`}
const why=e=>e.code?`<p class="note">Le problème vient de chez nous, pas de toi. Code : ${esc(e.code)}</p>`:'<p class="note">Vérifie ton réseau, puis réessaie.</p>';
function broken(e){box.innerHTML=`<h1>Mon compte</h1><p class="sub">Ton compte ne s’affiche pas pour l’instant.</p>${why(e)}<button type="button" class="btn" id="again">Réessayer</button><button type="button" class="lk" id="out">Me déconnecter</button>`}

const STEP={a_envoyer:0,envoyee:1,bat_recu:1,correction:1,correction_envoyee:1,design:1,bat_client:2,echantillon:3,ech_client:3,ech_correction:3,bat_valide:3,fabrication:3,expediee:4,recue:4,envoyee_client:5,livree:6,probleme:6};
const NAMES=['Commande payée','Maquette finale en préparation','Maquette finale à valider','Fabrication','Voyage jusqu’à nous','En route vers toi','Livrée'];
const day=t=>t>0?new Date(t).toLocaleDateString('fr-FR',{day:'numeric',month:'long'}):'',web=u=>/^https:\/\//.test(u||'')?u:'';
/* clés posées par checkout.js, en français ou en anglais selon le site utilisé pour commander */
const REF=/^_?R[ée]f[ée]rence$/,FIRST=/^(Prénom|First name)$/,NUM=/^(Numéro|Number)$/,PIC=/^_?Design$/;
const val=(l,k)=>(l.find(a=>k.test(a.key))||{}).value||'';
/* « _Référence » et « _Design » sont posés par checkout.js sur les articles d'une tenue, jamais sur un pack de générations.
   L'atelier les connaît aussi : il complète si Shopify ne les montre pas */
const stage=o=>steps&&steps[o.id.split('/').pop()],inLines=(o,k)=>o.lineItems.nodes.map(l=>val(l.customAttributes,k)).find(Boolean)||'';
const refOf=o=>inLines(o,REF)||(stage(o)||{}).ref||'';
const isKit=o=>!!(refOf(o)||stage(o)||inLines(o,FIRST)||inLines(o,NUM));
function order(o){
  const s=stage(o),lines=o.lineItems.nodes,ref=refOf(o),kit=isKit(o),dead=o.cancelledAt||(s&&s.status==='annulee');
  const names=[...new Set(lines.map(l=>[val(l.customAttributes,FIRST),val(l.customAttributes,NUM)&&'#'+val(l.customAttributes,NUM)].filter(Boolean).join(' ')).filter(Boolean))];
  const url=web(inLines(o,PIC)||(s&&s.design?C.SHOPIFY.DESIGN_URL+'/'+s.design:'')),img=url&&C.SHOPIFY.DESIGN_URL&&url.startsWith(C.SHOPIFY.DESIGN_URL+'/')?`<img src="${esc(url)}/0" alt="" loading="lazy" referrerpolicy="no-referrer">`:'';
  /* tout ce qu'il a commandé, en grand, dès le paiement et à chaque étape : tenue, vestes, images portées (liste de l'atelier, visuels.js).
     Sans réponse de l'atelier, au moins sa tenue, gardée par le studio */
  const vis=!kit||dead?[]:(s&&s.visuels||[]).map(v=>({url:web(v.url),nom:(v.titre||{})[EN?'en':'fr']||''})).filter(v=>v.url),seen=vis.length?vis:kit&&!dead&&img?[{url:url+'/0',nom:'Ta tenue, devant et dos'}]:[];
  /* sans réponse de l'atelier, on s'en tient à ce que Shopify sait */
  const step=s?STEP[s.status]:o.fulfillmentStatus==='FULFILLED'?5:0,label=dead?'Annulée':s?(/^ech/.test(s.status)?'':s.label)||NAMES[step]:kit?NAMES[step]:'Payée';
  const track=o.fulfillments.nodes.flatMap(f=>f.trackingInformation).find(t=>t.number),eta=+new Date(o.processedAt||NaN),D=C.DELAYS;
  /* le délai part de la validation de la maquette (s.valide, donnée par l'atelier), jamais de la commande */
  const ok=s&&+s.valide,max=ok+D.afterMax*864e5,when=!kit||dead||step>=6?'':ok?max>Date.now()?`<p class="note">Réception estimée entre le ${day(ok+D.afterMin*864e5)} et le ${day(max)}.</p>`:'':!step||step<3?`<p class="note">Ta tenue arrive ${D.afterMin} à ${D.afterMax} jours après ta validation.</p>`:'';
  /* sa page de commande : maquette en grand, validation, correction, suivi */
  const page=s&&!dead&&web(s.page||s.bat),bat=page&&s.status==='bat_client',photo=s&&web(s.photo);
  return `<section class="od${bat?' me':''}" data-ref="${esc(ref)}" tabindex="-1"><div class="oh">${seen.length?'':img}<div><h2>${esc(names.join(' + ')||(kit?'Ta tenue':lines[0]?lines[0].name:'Commande'))}</h2><p class="note">${esc([/ essai$/.test(o.name)?o.name:ref||o.name,day(eta),o.totalPrice&&Number(o.totalPrice.amount).toLocaleString('fr-FR',{style:'currency',currency:o.totalPrice.currencyCode})].filter(Boolean).join(' · '))}</p></div></div>
  ${kit&&!dead&&step!==undefined?`<ol class="fr" aria-hidden="true">${NAMES.map((_,i)=>`<li class="${i<step||step===6?'ok':i===step?'cur':''}"></li>`).join('')}</ol>`:''}
  <h3>${esc(label)}</h3>${kit&&!steps&&!dead?'<p class="note">Le détail de l’avancement est indisponible pour l’instant. Ta commande est bien enregistrée.</p>':''}
  ${photo&&page&&step>=2?`<a class="mq" href="${esc(page)}"><img src="${esc(photo)}" alt="Ta maquette finale" loading="lazy" referrerpolicy="no-referrer"></a>`:''}
  ${bat?`<p>Regarde-la bien, puis valide-la ou demande une correction. Rien n’est fabriqué avant.</p><a class="btn full" href="${esc(page)}">Voir et valider ma maquette finale</a>`:page?`<a class="btn g full" href="${esc(page)}">Suivre ma commande</a>`:''}
  ${seen.length?`<div class="cv"><h3>Ce que tu as commandé</h3><div class="vs">${seen.map(v=>{const i=`<img src="${esc(v.url)}" alt="" loading="lazy" referrerpolicy="no-referrer">`;return`<figure>${page?`<a href="${esc(page)}" tabindex="-1" aria-hidden="true">${i}</a>`:i}<figcaption>${esc(v.nom)}</figcaption></figure>`}).join('')}</div></div>`:''}
  ${track?`<p>Suivi du colis : ${web(track.url)?`<a href="${esc(track.url)}" rel="noopener noreferrer">${esc(track.number)}</a>`:`<b>${esc(track.number)}</b>`}${track.company?' · '+esc(track.company):''}</p>`:s&&s.tracking&&!dead?`<p>Suivi du colis : <b>${esc(s.tracking)}</b></p>`:''}
  ${when}${web(o.statusPageUrl)?`<a class="note" href="${esc(o.statusPageUrl)}" rel="noopener noreferrer">Détail de la commande</a>`:''}</section>`}
/* ---------- tenues sauvegardées sans commander (Worker maax-atelier, tenues.js) ---------- */
let choix=null;/* { id, quoi } : retirer ou remplacer, en attente de son accord */
const local=ad=>{try{return JSON.parse(localStorage.getItem(ad?'hk1_draft_adulte':'hk1_draft'))||{}}catch(e){return {}}};
function garde(t){const q=choix&&choix.id===t.id?choix.quoi:'',dis=busy?' disabled':'',nom=esc(t.nom||'Ma tenue');
  return `<section class="od"><div class="oh"><img src="${esc(t.img)}" alt=""><div><h2>${nom}</h2><p class="note">${t.adulte?'Tenue adulte':'Tenue enfant'} · sauvegardée le ${day(t.at)}</p><p class="note">Gardée jusqu’au ${day(t.exp)}</p></div></div>
  ${q==='retirer'?`<p>Retirer cette tenue de ton compte ? Elle sera effacée.</p><button type="button" class="btn full" data-t="${t.id}" data-do="retirer"${dis}>Oui, la retirer</button><button type="button" class="lk" data-do="non">Non, je la garde</button>`
  :q==='ouvrir'?`<p>Tu as une autre tenue en cours sur cet appareil. Elle sera remplacée dans le studio par celle-ci. Ses dessins restent dans ta galerie.</p><button type="button" class="btn full" data-t="${t.id}" data-do="ouvrir"${dis}>Ouvrir cette tenue</button><button type="button" class="lk" data-do="non">Garder ma tenue en cours</button>`
  :`<button type="button" class="btn full" data-t="${t.id}" data-do="voir"${dis}>Reprendre cette tenue</button><button type="button" class="lk" data-t="${t.id}" data-do="demande"${dis}>Retirer</button>`}</section>`}
const gardees=()=>me.tenues?me.tenues.length?`<h2>Mes tenues sauvegardées</h2>${me.tenues.map(garde).join('')}`:'':'<h2>Mes tenues sauvegardées</h2><p class="note">Elles ne s’affichent pas pour l’instant. Réessaie dans un moment.</p>';
const studio=ad=>{try{sessionStorage.removeItem('mx_refaire')}catch(e){}location.href=`./?pour=${ad?'adulte':'enfant'}#studio`};
const ranger=(cle,v)=>new Promise((ok,ko)=>{const r=indexedDB.open('hk1_draftimg',1);r.onupgradeneeded=()=>r.result.createObjectStore('d');r.onerror=()=>ko(r.error);
  r.onsuccess=()=>{const t=r.result.transaction('d','readwrite');t.objectStore('d').put(v,cle);t.oncomplete=()=>{r.result.close();ok()};t.onerror=t.onabort=()=>ko(t.error)}});
async function tenue(quoi,id){
  if(quoi==='non'){choix=null;paint();return}
  const t=me.tenues.find(x=>x.id===id);if(!t)return;
  if(quoi==='demande'){choix={id,quoi:'retirer'};paint();return}
  if(quoi==='voir'){const l=local(t.adulte),s=l.sauve||{};
    /* cette tenue est déjà ouverte ici, à jour ou plus récente : rien à recharger */
    if(l.gen&&l.gen.prop){if(s.id===id&&s.at>=t.at){studio(t.adulte);return}choix={id,quoi:'ouvrir'};paint();return}}
  act(async()=>{
    if(quoi==='retirer'){await atelier('/tenues/retirer',{id});me.tenues=me.tenues.filter(x=>x!==t);choix=null;return}
    const d=await atelier('/tenues/lire',{id}),e=JSON.parse(d.etat);
    await ranger(d.adulte?'adulte':'cur',e.heavy);
    localStorage.setItem(d.adulte?'hk1_draft_adulte':'hk1_draft',JSON.stringify({engine:2,...e.s,sauve:{id,at:d.at}}));
    studio(d.adulte)})}
function paint(){
  const e=me.emailAddress||{},st=e.marketingState,on=st==='SUBSCRIBED'||st==='PENDING',list=me.orders?me.orders.nodes:[];
  box.innerHTML=`<h1>Mon compte</h1><p class="sub">${e.emailAddress?`Connecté avec ${esc(e.emailAddress)}`:'Tu es connecté.'}</p>${flash()}
  ${list.length?'':gardees()}<h2>Mes commandes</h2>${me.bug?`<div class="box"><p>Tes commandes ne s’affichent pas pour l’instant. Elles sont bien enregistrées.</p>${why(me.bug)}<button type="button" class="btn full" id="again">Réessayer</button></div>`:list.length?list.map(order).join(''):`<div class="box"><p>Aucune commande avec cet e-mail pour l’instant.</p><p class="note">Tu as commandé avec une autre adresse ? Déconnecte-toi, puis reconnecte-toi avec celle-là.</p><a class="btn full" href="./#studio">Créer une tenue</a></div>`}
  ${list.length?gardees():''}${!A.OPEN&&tried.length>1?`<p class="note">${esc(tried.map((t,i)=>i+1+' '+t).join(' | '))}</p>`:''}
  <h2>Mes e-mails</h2><div class="box"><p class="note">Les e-mails de suivi de tes commandes arrivent toujours, avec ou sans newsletter.</p>
  <label class="ck"><input type="checkbox" id="sub"${on?' checked':''}${busy?' disabled':''}><span>Recevoir la newsletter : nouveautés et offres${st==='PENDING'?'<small class="note"> · confirme ton inscription dans l’e-mail reçu</small>':''}</span></label></div>
  <div><button type="button" class="btn g" id="out">Me déconnecter</button></div>
  ${asked==='done'?'<p class="ok" role="status">Ta demande de suppression est enregistrée. On s’en occupe sous un mois au plus.</p>':asked?`<div class="box"><b>Supprimer ton compte ?</b><p>On efface tes tenues sauvegardées tout de suite, puis ton compte et tes données personnelles sous un mois au plus. Une commande en cours est d’abord terminée. Les factures sont gardées le temps exigé par la loi.</p><button type="button" class="btn" id="delOk"${busy?' disabled':''}>Oui, supprimer mon compte</button><button type="button" class="lk" id="delNo">Non, je le garde</button></div>`:A.STATUS_URL?'<button type="button" class="lk" id="del">Supprimer mon compte</button>':'<p class="note">Pour supprimer ton compte, <a href="./#contact">écris-nous</a>.</p>'}`}

async function start(q){
  try{
    if(q)await callback(q);
    const sv=sauve();
    if(!mem.get(KEY)){if(sv&&sv.auto){mem.set(SAUVE,{...sv,auto:false});await login(false);return}signin();return}
    if(sv){await access();mem.set(SAUVE,{...sv,at:Date.now(),pret:true});location.replace(sv.url);return}
    const [who,ord,ten]=await Promise.allSettled([gql(WHO),orders(),A.STATUS_URL?atelier('/tenues'):{tenues:[]}]),no=[who,ord].filter(x=>x.reason).map(x=>x.reason);
    if(no.length===2||no.some(e=>e instanceof Out))throw no.find(e=>e instanceof Out)||no[1];
    me={emailAddress:who.value?who.value.customer.emailAddress:null,orders:ord.value||null,bug:ord.reason,tenues:ten.value?ten.value.tenues:null};if(ten.reason)console.warn('Tenues sauvegardées',ten.reason);
    if(mem.get(NEWS)){mem.del(NEWS);try{await setNews(true)}catch(e){console.warn('Newsletter',e);msg='L’inscription à la newsletter n’a pas marché. Coche la case ci-dessous pour réessayer.'}}
    steps=null;if(A.STATUS_URL&&me.orders)try{const d=await atelier();steps=d.orders;
      /* commandes d'essai : l'atelier ne les donne qu'au responsable */
      (d.essais||[]).forEach(x=>{steps[x.ref]=x;me.orders.nodes.unshift({id:x.ref,name:x.ref+' · essai',processedAt:x.date,fulfillmentStatus:'',totalPrice:null,lineItems:{nodes:x.names.map(n=>({name:n,customAttributes:[{key:'Prénom',value:n}]}))},fulfillments:{nodes:[]}})})
    }catch(e){console.warn('Avancement',e)}
    if(!A.STATUS_URL)steps={};
    /* venu de la page de sa maquette : on l'amène sur cette commande, si elle est bien à lui */
    const want=mem.get(CMD);mem.del(CMD);
    if(want&&me.orders&&!me.orders.nodes.some(o=>refOf(o)===want||(isKit(o)&&!refOf(o))))msg=`La commande ${want} n’est pas liée à cet e-mail. Déconnecte-toi, puis reconnecte-toi avec l’adresse utilisée pour la commander.`;
    paint();
    const at=want&&[...box.querySelectorAll('.od')].find(x=>x.dataset.ref===want);if(at){at.scrollIntoView({block:'start'});at.focus({preventScroll:true})}
  }catch(e){fail(e)}}
function fail(e){console.warn('Compte',e);
  if(e instanceof Out){mem.del(KEY);msg='Ta connexion n’a pas abouti ou s’est terminée. Reconnecte-toi.';signin()}else if(me){msg='Ça n’a pas marché. Vérifie ton réseau et réessaie.';paint()}else broken(e)}
async function act(f){if(busy)return;busy=true;paint();try{await f();busy=false;paint()}catch(e){busy=false;fail(e)}}
box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.do){if(!busy)tenue(b.dataset.do,b.dataset.t);return}
  if(b.id==='go'){b.disabled=true;login(document.getElementById('news').checked)}
  else if(b.id==='again')start();
  else if(b.id==='out')logout();
  else if(b.id==='del'||b.id==='delNo'){asked=b.id==='del';paint()}
  else if(b.id==='delOk')act(async()=>{await atelier('/suppression');me.tenues=[];asked='done'})});
/* une image effacée ou injoignable disparaît, sans trou ni image cassée */
box.addEventListener('error',e=>{const f=e.target.closest&&e.target.closest('.vs figure');if(!f)return;const c=f.closest('.cv');f.remove();if(!c.querySelector('figure'))c.remove()},true);
box.addEventListener('change',e=>{if(e.target.id==='sub'){const on=e.target.checked;act(()=>setNews(on))}});
addEventListener('pageshow',e=>{if(e.persisted)start()});        // retour arrière depuis Shopify ou la maquette

if(!A.CLIENT_ID)box.innerHTML='<h1>Mon compte</h1><p class="sub">Les comptes ouvrent bientôt.</p><a class="btn full" href="./#studio">Créer une tenue</a>';
else if(!EN&&mem.get(LANG)==='en'){mem.del(LANG);location.replace('en/'+BACK.split('/').pop()+location.search)}
else{mem.del(LANG);const q=new URLSearchParams(location.search),c=q.get('commande');
  if(/^MAAX-[A-Z0-9]{4,12}$/.test(c||'')){mem.set(CMD,c);history.replaceState(null,'',BACK)}
  start(q.has('state')&&(q.has('code')||q.has('error'))?q:null)}
})();
