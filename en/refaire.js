/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* « Changer de design » depuis la page de commande (commande.html) : le client revient au studio avec la tenue de sa commande,
   la modifie ou repart de zéro, puis renvoie le nouveau design dans la même commande, sans payer.
     HKRefaire.etat(c)   à la commande : la tenue modifiable, gardée avec le design (checkout.js), sans photo de l'enfant ni adresse
     HKRefaire.open(d)   page de commande : relit cette tenue, la range dans un brouillon à part, ouvre le studio
     HKRefaire.on        au studio : la commande en cours de changement, ou null. Limité à cet onglet.
   Le brouillon « hk1_refaire » ne touche jamais à la tenue que le client est peut-être en train de créer (« hk1_draft »).
   Chargé avant app.js, qui l'appelle : S, $, esc… (app.js) ne sont lus qu'à l'usage. */
window.HKRefaire=(()=>{
const C=window.HK_CONFIG,KEY='mx_refaire',DRAFT='hk1_refaire',HEAVY='refaire';
const SIZE={Jersey:'size',Pants:'pSize',Gloves:'glove','Sleeveless jacket':'vSize',Windbreaker:'vSize'},PIECE={Jersey:'maillot',Pants:'pantalon',Gloves:'gants','Sleeveless jacket':'veste',Windbreaker:'coupevent'};
const API=()=>new URL(C.ACCOUNT.STATUS_URL).origin+'/commande/';
let on=null;try{on=JSON.parse(sessionStorage.getItem(KEY))}catch(e){}
/* tenue adulte : la commande porte « Adulte M », le studio affiche « M » */
const AD='Adult ',nu=z=>String(z||'').replace(/^Adulte? /,''),adulte=!!on&&on.kits.some(k=>k.items.some(([,z])=>/^Adulte? /.test(z)));
const close=()=>{try{sessionStorage.removeItem(KEY);localStorage.removeItem(DRAFT)}catch(e){}};
const back=()=>{const u='commande.html#'+on.tok;close();location.href=u};

/* ---------- à la commande ---------- */
function etat(c){
  const img={props:[],base:c.img.base,txt:null,sp:null,kid:null,vst:c.img.vst};img.props[c.choice]=c.img.base;for(let i=0;i<3;i++)img.props[i]=img.props[i]||null;
  const s={...c,photos:[],rPhotos:[],vers:{},vcur:{},img:{props:[],base:null,txt:null,sp:null,kid:null},sponsors:[],gen:{...c.gen,kid:false},cgv:false,mail:''};
  /* « preuves » : jeton du dossier des marques, à ne pas donner à qui a le lien du design (l'atelier) */
  for(const k of['addr','inv','gift','man','kidConsent','preuves','pv','sauve'])delete s[k];
  return JSON.stringify({s,heavy:{engine:2,photos:[],rPhotos:[],img,vers:{[c.choice]:[c.img.base]},vcur:{[c.choice]:0},sponsors:c.sponsors}})}

/* ---------- depuis la page de commande ---------- */
const idb=v=>new Promise((ok,ko)=>{const r=indexedDB.open('hk1_draftimg',1);r.onupgradeneeded=()=>r.result.createObjectStore('d');r.onerror=()=>ko(r.error);
  r.onsuccess=()=>{const t=r.result.transaction('d','readwrite');t.objectStore('d').put(v,HEAVY);t.oncomplete=ok;t.onerror=()=>ko(t.error)}});
async function open(d){
  let e=null;
  if(d.design)try{const r=await fetch(C.SHOPIFY.DESIGN_URL+'/'+d.design+'/etat');if(r.ok)e=await r.json()}catch(x){console.warn('Set to reload',x)}
  const s=Object.assign({engine:2,vSize:''},e&&e.s),k=d.kits[0]||{items:[]};
  /* ce qui est dans la commande fait foi : pièces payées, prénoms, numéros et tailles, même changés depuis */
  Object.assign(s,{pieces:k.items.map(([w])=>PIECE[w]).filter(Boolean),name:k.name||'',num:k.num||'',wantName:!!k.name||!e,wantNum:!!k.num||!e,step:e?1:0,max:e?6:0});
  k.items.forEach(([w,z])=>{if(SIZE[w])s[SIZE[w]]=nu(z)});if(!s.size)s.size=s.vSize||s.pSize||'';
  if(d.preuves&&d.preuves.jeton)s.preuves=d.preuves.jeton;
  s.sibs=d.kits.slice(1).map(x=>({name:x.name||'',num:x.num||'',size:nu((x.items.find(([w])=>w!=='Gloves')||[])[1])}));
  localStorage.setItem(DRAFT,JSON.stringify(s));
  await idb(e?e.heavy:null);
  sessionStorage.setItem(KEY,JSON.stringify({...d,blank:!e}));
  location.href='./#studio'}

/* ---------- au studio ---------- */
const bar=()=>`<div class="resume"><div><b>You're changing the design of order ${esc(on.ref)}</b><small>${on.blank?'Create your new set, then send it.':'Your set is loaded. Edit it, or tap “New gear set” to start from scratch.'} Nothing to pay.</small></div><button type="button" class="btn g sm" id="rfBack">Keep my old design</button></div>`;
const step=()=>`<h2>Send your new design</h2><p class="sub">It replaces the old one in your order. The workshop makes a new proof, and you approve it before anything is made.</p>
  ${HKVeste.todo()}${HKPreuves.recap()}<div class="box recap"><div class="rhead"><img src="${thumbOf(S)}" alt=""><div><b>${esc(S.wantName&&S.name.trim()?S.name:'No first name')} ${S.wantNum&&S.num.trim()?'#'+esc(S.num):''}</b><small>Order ${esc(on.ref)}</small></div></div>${S.pieces.map(k=>`<div><span>${piece(k)[1]}</span><span>${esc(k==='gants'?S.glove:szOf(S,k))}</span></div>`).join('')}${sibsOf(S).map((x,i)=>`<div><span>Set ${i+2}</span><span>${esc([x.name,x.num&&'#'+x.num,x.size].filter(Boolean).join(' · '))}</span></div>`).join('')}<div class="tt"><span>To pay</span><span>${eur(0)}</span></div></div>
  <label class="consent"><input type="checkbox" id="rfOk"> <span>I've checked the spelling of the name, the number and the sizes. This design replaces the old one.</span></label>
  <div class="nav2"><button class="btn g nx" type="button" data-go="5">Back</button><button class="btn" type="button" id="rfSend">Send my new design</button></div>`;
/* prénom, numéro et tailles, tenue par tenue, tels qu'au studio */
const infos=()=>on.kits.map((k,i)=>{const x=i?sibsOf(S)[i-1]:null;
  return{kit:k.kit,name:x?x.name.trim():S.wantName?S.name.trim():'',num:x?x.num:S.wantNum?S.num:'',sizes:Object.fromEntries(k.items.map(([w,z])=>[w,x?(adulte?AD+x.size:w==='Gloves'?z:x.size):S[SIZE[w]]?(adulte?AD:'')+S[SIZE[w]]:z]))}});
let sending=false;
async function send(){
  if(sending)return;if(!HKVeste.ready()||!HKPreuves.signee())return;
  if(!S.gen.prop||!S.img.base){toast('Create your gear first');go(0);return}
  if(!$('#rfOk').checked){toast('Tick the check box before sending');$('#rfOk').focus();return}
  sending=true;const b=$('#rfSend');b.disabled=true;b.textContent='Sending…';
  try{
    if(S.sponsors.some(x=>x.marque||x.demande)&&!S.preuves)S.preuves=HKPreuves.neuf();
    const c=clone(S),sheet=orderSheet(c).join('\n'),_=await HKPreuves.avant(c),url=(await HKCheckout.saveDesign(c,on.ref,sheet)).url,f=new FormData();
    Object.entries({do:'design',v:on.v,design:url.split('/').pop(),sheet,remplace:on.remplace||'',infos:JSON.stringify(infos()),preuves:HKPreuves.jeton(c)}).forEach(([k,v])=>f.set(k,v));
    const r=await fetch(API()+on.tok,{method:'POST',body:f});
    if(r.status===409){toast('Your order changed in the meantime: taking you back to it');setTimeout(back,1800);return}
    if(!r.ok)throw new Error('HTTP '+r.status);
    back()
  }catch(e){console.error('New design',e);sending=false;b.disabled=false;b.textContent='Send my new design';toast('Your design wasn\'t sent. It\'s saved here: try again in a moment.')}}
if(on)document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='rfBack')back();else if(b.id==='rfSend')send()});
return{on,adulte,DRAFT,HEAVY,etat,open,bar,step}
})();
