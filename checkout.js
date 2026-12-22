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
const sizes=(k,c)=>{const has=p=>k===p||(k==='pack'&&PACK.includes(p));
  return{'Taille maillot':has('maillot')?c.size:'','Taille veste':hasVest(c)?(c.vSize||c.size):'','Taille pantalon':has('pantalon')?c.pSize:'','Taille gants':has('gants')?c.glove:''}};
function lines(c,ref,url,ids){
  const id=sku=>{if(!ids[sku])throw new Error('article absent de Shopify : '+sku);return ids[sku]};
  const out=units(c.pieces).map(k=>({merchandiseId:id('MAAX-'+k.toUpperCase()),quantity:1,attributes:attr(Object.assign({'Prénom':c.wantName?c.name.trim().toUpperCase():'','Numéro':c.wantNum?c.num:''},sizes(k,c),{'_Référence':ref,'_Design':url}))}));
  sibsOf(c).forEach((x,i)=>units(c.pieces).forEach(k=>out.push({merchandiseId:id('MAAX-PLUS-'+k.toUpperCase()),quantity:1,attributes:attr({'Tenue':i+2,'Prénom':x.name.trim().toUpperCase(),'Numéro':x.num,'Taille':x.size,'_Référence':ref,'_Design':url})})));
  if(total(c).bat)out.push({merchandiseId:id('MAAX-BAT'),quantity:1,attributes:attr({'_Référence':ref})});
  return out}

async function post(url,body,ms,headers){const a=new AbortController(),t=setTimeout(()=>a.abort(),ms);
  try{const r=await fetch(url,{method:'POST',headers:Object.assign({'Content-Type':'application/json'},headers),body:JSON.stringify(body),signal:a.signal});if(!r.ok)throw new Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(t)}}
const asData=async src=>{if(/^data:/.test(src))return src;const b=await(await fetch(src)).blob();return new Promise((ok,ko)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=ko;f.readAsDataURL(b)})};

/* le visuel validé, les logos et la fiche atelier sont enregistrés avant le paiement : la commande porte le lien */
async function saveDesign(c,ref,sheet){
  const images=[{name:'tenue',data:await asData(await LAY.ready())}];
  for(const s of spOf(c))if(s.src)images.push({name:'logo '+s.name,data:await asData(s.src)});
  const r=await post(K.DESIGN_URL,{ref,sheet,images},60000);
  if(!r.url)throw new Error('design non enregistré');return r.url}

const api=(query,variables)=>post(`https://${K.DOMAIN}/api/${K.API_VERSION}/graphql.json`,{query,variables},20000,K.PUBLIC_TOKEN?{'X-Shopify-Storefront-Access-Token':K.PUBLIC_TOKEN}:{});
/* SKU → identifiant Shopify, pour les trois articles */
async function variantIds(){const f='{variants(first:50){nodes{id sku}}}',r=await api(`query($a:String!,$b:String!,$c:String!){a:product(handle:$a)${f} b:product(handle:$b)${f} c:product(handle:$c)${f}}`,{a:K.PRODUCT,b:K.EXTRA_PRODUCT,c:K.BAT_PRODUCT});
  if(!r.data||!r.data.a||!r.data.b||!r.data.c)throw new Error('articles introuvables : '+JSON.stringify(r.errors||r.data));
  return Object.fromEntries([r.data.a,r.data.b,r.data.c].flatMap(p=>p.variants.nodes).map(v=>[v.sku,v.id]))}
const Q=`mutation($input:CartInput!){cartCreate(input:$input){cart{checkoutUrl cost{subtotalAmount{amount currencyCode}}} userErrors{message}}}`;
async function start(){
  const c=clone(S),t=total(c),ref=newRef(),sheet=orderSheet(c).join('\n');
  const ids=await variantIds(),url=await saveDesign(c,ref,sheet);
  const input={lines:lines(c,ref,url,ids),note:sheet.slice(0,4900),
    attributes:attr({'Référence':ref,'Design':url,'Prochaine course':c.race}),
    buyerIdentity:{countryCode:c.addr.country},
    delivery:{addresses:[{selected:true,address:{deliveryAddress:{countryCode:c.addr.country}}}]}};
  const r=await api(Q,{input});
  const p=r.data&&r.data.cartCreate;
  if(!p||!p.cart||p.userErrors.length)throw new Error(JSON.stringify(r.errors||(p&&p.userErrors)));
  /* garde-fou : le prix Shopify doit être celui affiché par le studio */
  const got=p.cart.cost.subtotalAmount,want=t.one+t.sib+t.bat;
  if(got.currencyCode!=='EUR'||Math.abs(+got.amount-want)>.005)throw new Error(`prix différent : Shopify ${got.amount} ${got.currencyCode}, studio ${want}`);
  location.href=p.cart.checkoutUrl}
return{on,start}
})();
