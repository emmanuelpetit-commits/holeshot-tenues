/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* Paiement Shopify : le studio crée un panier Shopify puis envoie le parent sur la page de paiement.
   Réglages dans config.js (SHOPIFY). Tant qu'ils sont incomplets, le paiement reste simulé.
   API utilisée : Storefront API, sans clé ou avec le jeton public du canal Headless, prévu pour être visible : rien de secret dans le navigateur.
   Chargé avant app.js : S, C, total, curImg… (app.js) ne sont lus qu'au moment de payer. */
window.HKCheckout=(()=>{
const K=window.HK_CONFIG.SHOPIFY||{};
const PACK=window.HK_CONFIG.PIECES.filter(p=>p[3]).map(p=>p[0]);
/* tout ou rien : une commande sans design joint ne doit pas pouvoir être payée */
const on=!!((K.OPEN||new URLSearchParams(location.search).get('paiement'))&&K.DOMAIN&&K.DESIGN_URL&&K.PRODUCT&&K.EXTRA_PRODUCT&&K.BAT_PRODUCT);
/* « MAAX-7K3F9QX2 » : tirée au hasard, car deux parents sur deux téléphones ne doivent pas avoir le même numéro */
const newRef=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',b=crypto.getRandomValues(new Uint8Array(8));return window.HK_CONFIG.ORDER_PREFIX+[...b].map(x=>A[x%32]).join('')};

/* pièces d'une tenue → articles : maillot + pantalon + gants ensemble = l'article « pack » (remise déjà dans son prix) */
const units=pieces=>PACK.every(k=>pieces.includes(k))?['pack'].concat(pieces.filter(k=>!PACK.includes(k))):pieces.slice();
const attr=o=>Object.entries(o).filter(([,v])=>v!=null&&String(v).trim()).map(([key,value])=>({key,value:String(value).slice(0,250)}));
/* « Adulte M » : l'atelier ne doit jamais confondre avec les gants enfant, qui vont aussi de XS à L */
const sizes=(k,c)=>{const has=p=>k===p||(k==='pack'&&PACK.includes(p));
  if(ADU)return{'Jersey size':'Adult '+c.size,'Pants size':'Adult '+c.pSize,'Glove size':'Adult '+c.glove};
  return{'Jersey size':has('maillot')?c.size:'','Vest size':hasVest(c)?(c.vSize||c.size):'','Pants size':has('pantalon')?c.pSize:'','Glove size':has('gants')?c.glove:''}};
function lines(c,ref,url,ids){
  const id=sku=>{if(!ids[sku])throw new Error('item missing in Shopify: '+sku);return ids[sku]};
  const out=units(c.pieces).map(k=>({merchandiseId:id('MAAX-'+(ADU?'ADULTE-':'')+k.toUpperCase()),quantity:1,attributes:attr(Object.assign({'First name':c.wantName?c.name.trim().toUpperCase():'','Number':c.wantNum?c.num:''},sizes(k,c),{'_Référence':ref,'_Design':url}))}));
  sibsOf(c).forEach((x,i)=>units(c.pieces).forEach(k=>out.push({merchandiseId:id('MAAX-PLUS-'+k.toUpperCase()),quantity:1,attributes:attr({'Set':i+2,'First name':x.name.trim().toUpperCase(),'Number':x.num,'Size':x.size,'_Référence':ref,'_Design':url})})));
  if(total(c).bat)out.push({merchandiseId:id('MAAX-BAT'),quantity:1,attributes:attr({'_Référence':ref})});
  return out}

async function post(url,body,ms,headers){const a=new AbortController(),t=setTimeout(()=>a.abort(),ms);
  try{const r=await fetch(url,{method:'POST',headers:Object.assign({'Content-Type':'application/json'},headers),body:JSON.stringify(body),signal:a.signal});if(!r.ok)throw new Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(t)}}
const asData=async src=>{if(/^data:/.test(src))return src;const b=await(await fetch(src)).blob();return new Promise((ok,ko)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=ko;f.readAsDataURL(b)})};

/* le visuel validé, les logos et la fiche atelier sont enregistrés avant le paiement : la commande porte le lien */
async function saveDesign(c,ref,sheet){
  const images=[{name:'tenue',data:await asData(await LAY.ready())}];
  for(const s of spOf(c))if(s.src)images.push({name:'logo '+s.name,data:await asData(s.src)});
  images.push(...await HKVeste.files(c));
  /* la tenue modifiable, pour « Changer de design » depuis la commande. Facultative : trop lourde, on s'en passe */
  const etat=HKRefaire.etat(c),r=await post(K.DESIGN_URL,{ref,sheet,images,...(etat.length<6e6?{etat}:{})},60000);
  if(!r.url)throw new Error('design not saved');return r.url}

const api=(query,variables)=>post(`https://${K.DOMAIN}/api/${K.API_VERSION}/graphql.json`,{query,variables},20000,K.PUBLIC_TOKEN?{'X-Shopify-Storefront-Access-Token':K.PUBLIC_TOKEN}:{});
/* SKU → identifiant Shopify : les trois articles, ou le seul article adulte */
async function variantIds(){
  if(ADU){const r=await api('query($a:String!){a:product(handle:$a){variants(first:50){nodes{id sku}}}}',{a:K.ADULT_PRODUCT});
    if(!r.data||!r.data.a)throw new Error('adult item not found: '+JSON.stringify(r.errors||r.data));
    return Object.fromEntries(r.data.a.variants.nodes.map(v=>[v.sku,v.id]))}
  const f='{variants(first:50){nodes{id sku}}}',r=await api(`query($a:String!,$b:String!,$c:String!){a:product(handle:$a)${f} b:product(handle:$b)${f} c:product(handle:$c)${f}}`,{a:K.PRODUCT,b:K.EXTRA_PRODUCT,c:K.BAT_PRODUCT});
  if(!r.data||!r.data.a||!r.data.b||!r.data.c)throw new Error('items not found: '+JSON.stringify(r.errors||r.data));
  return Object.fromEntries([r.data.a,r.data.b,r.data.c].flatMap(p=>p.variants.nodes).map(v=>[v.sku,v.id]))}
const EN=window.HK_LANG==='en';/* page de paiement et e-mails Shopify dans la langue du site */
const Q=`mutation($input:CartInput!)${EN?' @inContext(language:EN)':''}{cartCreate(input:$input){cart{checkoutUrl cost{subtotalAmount{amount currencyCode}}} userErrors{message}}}`;
async function start(){
  if(S.sponsors.some(x=>x.marque||x.demande)&&!S.preuves)S.preuves=HKPreuves.neuf();
  const c=clone(S),t=total(c),ref=newRef(),sheet=orderSheet(c).join('\n');
  await HKPreuves.avant(c);
  const ids=await variantIds(),url=await saveDesign(c,ref,sheet);
  const input={lines:lines(c,ref,url,ids),note:sheet.slice(0,4900),
    attributes:attr({'Référence':ref,'Design':url,'Next race':c.race,'Langue':EN?'en':'','_Preuves':HKPreuves.jeton(c)}),
    buyerIdentity:{countryCode:c.addr.country},
    delivery:{addresses:[{selected:true,address:{deliveryAddress:{countryCode:c.addr.country}}}]}};
  location.href=await cart(input,t.one+t.sib+t.bat)}
/* crée le panier et rend l'adresse de paiement ; garde-fou : le prix Shopify doit être celui affiché par le studio */
async function cart(input,want){
  const r=await api(Q,{input});
  const p=r.data&&r.data.cartCreate;
  if(!p||!p.cart||p.userErrors.length)throw new Error(JSON.stringify(r.errors||(p&&p.userErrors)));
  const got=p.cart.cost.subtotalAmount;
  if(got.currencyCode!=='EUR'||Math.abs(+got.amount-want)>.005)throw new Error(`price mismatch: Shopify ${got.amount} ${got.currencyCode}, studio ${want}`);
  /* sans locale, Shopify affiche la page de paiement en anglais, même à un navigateur français */
  const u=new URL(p.cart.checkoutUrl);u.searchParams.set('locale',EN?'en':'fr');return u.href}

/* pack d'images : payé dans un autre onglet pour garder le studio ouvert. Shopify prévient le relais (worker/packs.js),
   qui crédite le jeton de l'appareil ; ici on relit le solde jusqu'à voir le pack arriver. */
const WAIT='hk1_packwait',waiting=()=>store.get(WAIT,null);let timer=null;
async function solde(){const r=await fetch(new URL('/solde/'+HKGen.token(),K.DESIGN_URL));if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}
async function check(){clearTimeout(timer);const w=waiting();if(!w)return;
  if(Date.now()-w.at>36e5){store.set(WAIT,null);return}
  try{const s=await solde();
    if(s.paid>w.paid){store.set(WAIT,null);HKGen.onImage(s.used,s.paid);toast('Thank you! Your new designs are unlocked. Your discount code is on its way by email.');return}}catch(e){console.warn('Balance',e)}
  timer=setTimeout(check,5000)}
async function buyPack(){
  const tab=window.open('','_blank'); /* tout de suite : après une attente, le navigateur bloque l'ouverture */
  try{
    const before=await solde();
    const q=await api('query($h:String!){product(handle:$h){variants(first:1){nodes{id}}}}',{h:K.PACK_PRODUCT}),v=q.data&&q.data.product&&q.data.product.variants.nodes[0];
    if(!v)throw new Error('pack not found: '+JSON.stringify(q.errors||q.data));
    const url=await cart({lines:[{merchandiseId:v.id,quantity:1,attributes:[{key:'_Pack',value:HKGen.token()}]}],buyerIdentity:{countryCode:Object.keys(window.HK_CONFIG.SHIPPING)[0]}},window.HK_CONFIG.GEN_PACK_PRICE);
    store.set(WAIT,{paid:before.paid,at:Date.now()});
    if(tab){tab.location.href=url;check()}else location.href=url;
  }catch(e){if(tab)tab.close();throw e}}
if(on){addEventListener('load',check);document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()})}
return Object.assign({on,start,saveDesign},on&&K.PACK_PRODUCT?{buyPack}:{})
})();
