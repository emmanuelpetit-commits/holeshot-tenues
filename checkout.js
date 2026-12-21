/* Paiement Shopify : le studio crée un panier Shopify puis envoie le parent sur la page de paiement.
   Réglages dans config.js (SHOPIFY). Tant qu'ils sont incomplets, le paiement reste simulé.
   API utilisée : Storefront API sans clé (création de panier), donc rien de secret dans le navigateur.
   Chargé avant app.js : S, C, total, curImg… (app.js) ne sont lus qu'au moment de payer. */
window.HKCheckout=(()=>{
const K=window.HK_CONFIG.SHOPIFY||{},V=K.VARIANTS||{},X=K.EXTRA_VARIANTS||{};
const PACK=window.HK_CONFIG.PIECES.filter(p=>p[3]).map(p=>p[0]);
const keys=window.HK_CONFIG.PIECES.map(p=>p[0]).concat('pack');
/* tout ou rien : une commande sans design joint ou sans article vendu ne doit pas pouvoir être payée */
const on=!!(K.DOMAIN&&K.DESIGN_URL&&keys.every(k=>V[k]&&X[k]));
const gid=id=>'gid://shopify/ProductVariant/'+id;
/* « MAAX-7K3F9QX2 » : tirée au hasard, car deux parents sur deux téléphones ne doivent pas avoir le même numéro */
const newRef=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',b=crypto.getRandomValues(new Uint8Array(8));return window.HK_CONFIG.ORDER_PREFIX+[...b].map(x=>A[x%32]).join('')};

/* pièces d'une tenue → articles : maillot + pantalon + gants ensemble = l'article « pack » (remise déjà dans son prix) */
const units=pieces=>PACK.every(k=>pieces.includes(k))?['pack'].concat(pieces.filter(k=>!PACK.includes(k))):pieces.slice();
const attr=o=>Object.entries(o).filter(([,v])=>v!=null&&String(v).trim()).map(([key,value])=>({key,value:String(value).slice(0,250)}));
const sizes=(k,c)=>{const has=p=>k===p||(k==='pack'&&PACK.includes(p));
  return{'Taille haut':['maillot','veste','coupevent'].some(has)?c.size:'','Taille pantalon':has('pantalon')?c.pSize:'','Taille gants':has('gants')?c.glove:''}};
function lines(c,ref,url){
  const out=units(c.pieces).map(k=>({merchandiseId:gid(V[k]),quantity:1,attributes:attr(Object.assign({'Prénom':c.wantName?c.name.trim().toUpperCase():'','Numéro':c.wantNum?c.num:''},sizes(k,c),{'_Référence':ref,'_Design':url}))}));
  sibsOf(c).forEach((x,i)=>units(c.pieces).forEach(k=>out.push({merchandiseId:gid(X[k]),quantity:1,attributes:attr({'Tenue':i+2,'Prénom':x.name.trim().toUpperCase(),'Numéro':x.num,'Taille':x.size,'_Référence':ref,'_Design':url})})));
  return out}

async function post(url,body,ms){const a=new AbortController(),t=setTimeout(()=>a.abort(),ms);
  try{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:a.signal});if(!r.ok)throw new Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(t)}}
const asData=async src=>{if(/^data:/.test(src))return src;const b=await(await fetch(src)).blob();return new Promise((ok,ko)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=ko;f.readAsDataURL(b)})};

/* le visuel validé, les logos et la fiche atelier sont enregistrés avant le paiement : la commande porte le lien */
async function saveDesign(c,ref,sheet){
  const images=[{name:'tenue',data:await asData(curImg(3))}];
  for(const s of spOf(c))if(s.src)images.push({name:'logo '+s.name,data:await asData(s.src)});
  const r=await post(K.DESIGN_URL,{ref,sheet,images},60000);
  if(!r.url)throw new Error('design non enregistré');return r.url}

const Q=`mutation($input:CartInput!){cartCreate(input:$input){cart{checkoutUrl cost{subtotalAmount{amount currencyCode}}} userErrors{message}}}`;
async function start(){
  const c=clone(S),t=total(c),ref=newRef(),sheet=orderSheet(c).join('\n');
  const url=await saveDesign(c,ref,sheet);
  const input={lines:lines(c,ref,url),note:sheet.slice(0,4900),
    attributes:attr({'Référence':ref,'Design':url,'Prochaine course':c.race}),
    buyerIdentity:{countryCode:c.addr.country},
    delivery:{addresses:[{selected:true,address:{deliveryAddress:{countryCode:c.addr.country}}}]}};
  const r=await post(`https://${K.DOMAIN}/api/${K.API_VERSION}/graphql.json`,{query:Q,variables:{input}},20000);
  const p=r.data&&r.data.cartCreate;
  if(!p||!p.cart||p.userErrors.length)throw new Error(JSON.stringify(r.errors||(p&&p.userErrors)));
  /* garde-fou : le prix Shopify doit être celui affiché par le studio */
  const got=p.cart.cost.subtotalAmount,want=t.one+t.sib;
  if(got.currencyCode!=='EUR'||Math.abs(+got.amount-want)>.005)throw new Error(`prix différent : Shopify ${got.amount} ${got.currencyCode}, studio ${want}`);
  location.href=p.cart.checkoutUrl}
return{on,start}
})();
