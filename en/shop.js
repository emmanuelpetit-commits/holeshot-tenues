/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* Leçons du test Impulse (15 parents, 21/12) : tout ce qui rassure et fait commander.
   Chargé après app.js et extras.js : utilise leurs données (C, S, D, total, etaMax, go…).
   - barre « Commander » toujours visible dans le studio, total port compris + délai après validation
   - délais, frais de port et remises lus dans config.js, jamais écrits en dur
   - pages CGV, mentions légales, contact ; moyens de paiement affichés
   - carte cadeau, partage de la tenue, zoom par vue, liste de pilotes pour les clubs
   - avis, photos portées et fiche matière : affichés seulement quand config.js en contient */
(()=>{
const day=d=>new Date(d).toLocaleDateString('en-US',{day:'numeric',month:'long'});

/* ---------- 1. délais et frais de port : une seule source, config.js ---------- */
const fill=(sel,txt)=>$$(sel).forEach(e=>e.textContent=txt);
fill('.dAfter',afterTxt());if(D.bat)fill('.dBat',`${D.bat} days`);
const fp=$('#footPay');if(fp)fp.innerHTML=(C.PAY_METHODS||[]).map(m=>`<span>${esc(m)}</span>`).join('');
fill('.dBatPx',eur(C.BAT_PRICE));fill('.dRev',String(C.MAX_BAT_REVISIONS));fill('.dSib',eur(C.SECOND_PACK_PRICE));fill('.dAdu',eur(HKPanier.prix('MAAX-ADULTE-PACK')));
const SH=Object.entries(C.SHIPPING);
const shipLine=([k,v])=>`<li><span>Shipping ${esc(v[0])}</span><b>${v[1]?eur(v[1]):'free'}</b></li>`;
const so=$('#shipOpts');if(so)so.innerHTML=SH.map(shipLine).join('')+(EXP?`<li><span>Express (${EXP.days} days sooner)</span><b>+${eur(EXP.price)}</b></li>`:'');
const fr=C.SHIPPING.FR;fill('.dShipFR',fr&&!fr[1]?'Free shipping in France. US and UK shipping not open yet':fr?'Shipping, France '+eur(fr[1]):'');

/* ---------- 2. barre fixe : le bouton principal de l'étape et le total, toujours à portée ---------- */
const bar=$('#obar');let barOpen=false;
/* le bouton principal est celui de l'étape : la barre recopie son libellé et clique dessus */
const mainBtn=()=>S.step===0?$('#doProp,#doCopy'):$$('#stepBox .nav2 .btn').find(b=>!b.classList.contains('g')&&!b.disabled)||$$('#stepBox .nav2 .btn:not(.g)').pop();
function lines(){const t=total(),sh=C.SHIPPING[S.addr.country]||C.SHIPPING.FR,sb=sibsOf(S),L=(a,b,c)=>`<div class="${c||''}"><span>${a}</span><span>${b}</span></div>`;
  return(t.pack?L('Full set',eur(C.PACK_PRICE)):'')+S.pieces.map(k=>L(piece(k)[1]+(szOf(S,k)?' · '+esc(szOf(S,k).split(' (')[0]):''),piecePx(k,t.pack))).join('')
   +(sb.length?L(`${sb.length} extra set${sb.length>1?'s':''}`,eur(t.sib)):'')+(t.deja?L(`Already in your order · ${t.deja}`,eur(t.pan)):'')+L('Final proof to approve',t.bat?eur(t.bat):'included')+(t.ex?L('Express','+'+eur(t.ex)):'')+(t.gen?L('Design rounds already paid','−'+eur(t.gen),'ds'):'')+(t.gift?L('Gift card','−'+eur(t.gift),'ds'):'')
   +L('Delivery '+esc(sh[0]),t.ship?eur(t.ship):'free')+L('Total incl. tax',eur(t.tot),'tt')+(t.pack&&C.LAUNCH&&!ADU?`<p class="ok">Launch offer: free matching gloves until ${C.LAUNCH.TXT}.</p>`:'')+`<p class="note">At your door ${afterTxt(S.express)} after your approval.</p>`}
function syncMain(){const b=$('#obGo'),m=mainBtn();if(!b)return;b.hidden=!m;if(!m)return;const l=m.textContent.trim();if(b.textContent!==l)b.textContent=l;b.disabled=m.disabled}
function renderBar(){if(!bar)return;const on=studioOn()&&!($('#stepBox .quiz .qbar'));bar.classList.toggle('on',!!on);document.body.classList.toggle('hasbar',!!on);if(!on){bar.innerHTML='';return}
  const t=total(),sh=(C.SHIPPING[S.addr.country]||C.SHIPPING.FR),s=S.step;
  bar.innerHTML=`${barOpen?`<div class="wrap ob-p recap" id="obPanel">${lines()}<div class="ob-l">${S.gen.prop&&s<5?'<button type="button" class="lnk" id="obBuy">Go straight to the order</button>':''}${S.gen.prop?'<button type="button" class="lnk" id="obShare">Share my gear</button>':''}</div></div>`:''}
  <div class="wrap">${REF?`<div class="ob-t"><b>${eur(0)}</b><small>Nothing to pay</small></div>`:`<button type="button" class="ob-t" id="obTot" aria-expanded="${barOpen}" aria-controls="obPanel"><b>${eur(t.tot)}<i>${barOpen?'▾':'▴'}</i></b><small>${sh[1]?'shipping included':'free shipping'}<span class="wide"> · at your door ${afterTxt(S.express)} after your approval · no account</span></small></button>`}
  <div class="ob-a">${s===1?`<button type="button" class="btn g sm nx" id="obMod">Edit</button>`:''}<button type="button" class="btn sm" id="obGo"></button></div></div>`;
  syncMain()}
/* à l'étape 1, la barre n'apparaît que si le bouton « Créer » n'est plus à l'écran */
let seen=true;const io=new IntersectionObserver(l=>{seen=l[l.length-1].isIntersecting;bar.classList.toggle('dup',seen&&S.step===0)},{rootMargin:'0px 0px -20px 0px'});
function watch(){io.disconnect();bar.classList.remove('dup');if(S.step===0&&studioOn()){const m=mainBtn();if(m)io.observe(m)}}
new MutationObserver(syncMain).observe($('#stepBox'),{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','class'],characterData:true});
/* un champ qui ouvre le clavier. Une case cochée prend aussi le focus sur Android : elle ne doit pas garder la barre cachée */
const writes=f=>!!f&&!!f.matches&&f.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=color]):not([type=range]),textarea');
window.HKAfterRender=()=>{if(!writes(document.activeElement))document.body.classList.remove('kb');renderBar();watch()};
addEventListener('hashchange',()=>{renderBar();watch()});renderBar();watch();
/* clavier du téléphone ouvert : la barre se retire pour ne rien masquer */
const typing=e=>innerWidth<900&&writes(e.target);
document.addEventListener('focusin',e=>{if(typing(e))document.body.classList.add('kb')});
document.addEventListener('focusout',e=>{if(typing(e))setTimeout(()=>{if(!writes(document.activeElement))document.body.classList.remove('kb')},120)});
document.addEventListener('input',e=>{if(studioOn()&&e.target.id==='height')syncMain()});
document.addEventListener('click',e=>{const t=e.target.closest('#obGo,#obTot,#obMod,#obBuy');
  if(!t){if(barOpen&&!e.target.closest('#obar')){barOpen=false;renderBar()}return}
  if(t.id==='obTot'){barOpen=!barOpen;renderBar();return}
  if(t.id==='obMod'){const x=$('#modBox');if(x)x.scrollIntoView({block:'start',behavior:'smooth'});else $('#modGo').click();return}
  barOpen=false;
  if(t.id==='obBuy'){go(5);if(S.step===5)toast('Choose the sizes, then check your summary');return}
  const m=mainBtn();if(m)m.click()});

/* ---------- 3. partage de la tenue (famille, coéquipiers) ---------- */
const kitImg=()=>S.gen&&S.gen.prop?(curImg(Math.min(S.step,3))||S.img.base):null;
async function share(){const img=kitImg(),url=location.origin+location.pathname,who=(S.wantName&&S.name.trim())?' for '+S.name.trim():'';
  const text=`Check out the gear${who} we created on ${C.SITE||C.BRAND}! What do you think?`;
  try{if(img&&navigator.canShare){const b=await (await fetch(img)).blob(),f=new File([b],`gear${who?'-'+slug(S.name):''}.jpg`,{type:b.type||'image/jpeg'});
      if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'My gear '+(C.SITE||''),text:text+' '+url});return}}
    if(navigator.share){await navigator.share({title:'My gear',text,url});return}}catch(e){if(e&&e.name==='AbortError')return}
  /* ordinateur : on télécharge l'image et on copie le texte */
  if(img){const a=document.createElement('a');a.href=img;a.download=`gear${who?'-'+slug(S.name):''}.jpg`;document.body.appendChild(a);a.click();a.remove()}
  try{await navigator.clipboard.writeText(text+' '+url);toast(img?'Picture downloaded, text copied: paste it anywhere':'Link copied')}catch(e){toast(img?'Picture downloaded':'Sharing isn\'t possible here')}}
document.addEventListener('click',e=>{const b=e.target.closest('#obShare,[data-share]');if(b)window.HKShare?HKShare.open(b.dataset.share||'kit'):share()});

/* ---------- 4. zoom par vue sur la planche (maillot avant / dos, pantalon avant / arrière) ---------- */
const VIEWS=[['all','All'],['jf','Jersey front view'],['jb','Jersey back view'],['pf','Pants front'],['pb','Pants back']];
let zv='all';
function zoomBar(){const st=$('#v-studio .stage');if(!st)return;let z=$('#zoomBar');const img=$('#stageImg > img');
  const ok=studioOn()&&S.gen.prop&&img&&!$('#stageImg').classList.contains('swp')&&!$('#stageImg').classList.contains('short');
  if(!ok){if(z)z.remove();zv='all';return}
  if(!z){z=document.createElement('div');z.id='zoomBar';z.className='zoombar';z.setAttribute('role','group');z.setAttribute('aria-label','Zoom on a view');st.querySelector('.cap').before(z)}
  z.innerHTML=VIEWS.map(([k,l])=>`<button type="button" data-zv="${k}" class="${zv===k?'on':''}" aria-pressed="${zv===k}">${l}</button>`).join('');
  img.className='zv-'+zv}
const _after=window.HKAfterRender;window.HKAfterRender=()=>{_after();zoomBar()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-zv]');if(!b)return;zv=b.dataset.zv;zoomBar()});

/* ---------- 5. couleurs moto nommées, dans « Affine-la » ---------- */
/* (les couleurs elles-mêmes sont dans app.js : MOTOCOLS) */

/* ---------- 6. carte cadeau : montant libre, envoyée par mail, sans compte ---------- */
const GKEY='hk1_gifts';
const gifts=()=>store.get(GKEY,[]);
const code=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=n=>Array.from({length:n},()=>A[Math.floor(Math.random()*A.length)]).join('');return `${(C.BRAND||'MAAX').toUpperCase().slice(0,4)}-${r(4)}-${r(4)}`};
window.HKGift={value:c=>{c=String(c||'').trim().toUpperCase();if(!c)return 0;const g=gifts().find(x=>x.code===c&&!x.used);return g?g.amount:0},
  use:c=>{const all=gifts(),g=all.find(x=>x.code===String(c).trim().toUpperCase());if(g){g.used=Date.now();store.set(GKEY,all)}}};
const G=C.GIFT||{min:20,max:500};
function renderGift(done){const v=$('#giftBox');if(!v)return;
  if(done){const g=done;v.innerHTML=`<div class="giftc"><span class="lbl">Gift card</span><b class="d" style="font-size:46px">${eur(g.amount)}</b><div><b>For ${esc(g.to)}</b><small style="display:block;color:#d8cdbf">From ${esc(g.from)}${g.msg?' · « '+esc(g.msg)+' »':''}</small></div><div class="gcode">${esc(g.code)}</div></div>
    <div class="box"><b>It's sent!</b><p style="margin:0">${esc(g.to)} receives the card by email at <b>${esc(g.mail)}</b>${g.when?' on '+day(g.when):''}, with the code and the link to create their gear. Valid for 1 year, across the whole shop, no account needed.</p>
    <p class="note" style="margin:0">Demo: no real payment or email. The code only works on this device until the shop opens.</p><div class="nav2"><button type="button" class="btn g sm nx" id="gAgain">Give another card</button><a class="btn sm" href="#studio">Create a gear set</a></div></div>`;return}
  v.innerHTML=`<form class="box" id="giftForm" novalidate><b class="d" style="font-size:26px">Give custom gear</b>
    <div><span class="note">Amount</span><div class="chips" id="gAmts">${[50,100,150,200].filter(a=>a>=G.min&&a<=G.max).map(a=>`<button type="button" class="chip" data-gamt="${a}">${eur(a)}</button>`).join('')}</div></div>
    <label class="f">Or any amount (${eur(G.min)} to ${eur(G.max)}) <input type="number" inputmode="numeric" id="gAmt" min="${G.min}" max="${G.max}" placeholder="e.g. 120"></label>
    <div class="two"><label class="f">For (first name) <input type="text" id="gTo" maxlength="30" placeholder="e.g. Leo"></label><label class="f">Their email <input type="email" id="gMail" autocomplete="off"></label></div>
    <div class="two"><label class="f">From <input type="text" id="gFrom" maxlength="30" placeholder="e.g. Grandma and Grandpa"></label><label class="f">Send it on (optional) <input type="date" id="gWhen"></label></div>
    <label class="f">Short note (optional) <textarea id="gMsg" rows="2" maxlength="160" placeholder="e.g. For your first season on an 85!"></textarea></label>
    ${payPills()}
    <button class="btn full" type="submit" id="gPay">Pay and send</button>
    <p class="note" style="margin:0">No account needed. Valid for 1 year. The code is entered when ordering.</p></form>`;
  const w=$('#gWhen');if(w)w.min=new Date().toISOString().slice(0,10)}
document.addEventListener('click',e=>{const a=e.target.closest('[data-gamt]');if(a){$('#gAmt').value=a.dataset.gamt;$$('#gAmts .chip').forEach(c=>c.classList.toggle('on',c===a))}
  if(e.target.id==='gAgain')renderGift()});
document.addEventListener('input',e=>{if(e.target.id==='gAmt')$$('#gAmts .chip').forEach(c=>c.classList.toggle('on',c.dataset.gamt===e.target.value))});
document.addEventListener('submit',e=>{if(e.target.id!=='giftForm')return;e.preventDefault();const v=id=>($('#'+id).value||'').trim(),amt=Math.round(+v('gAmt')*100)/100;
  if(!(amt>=G.min&&amt<=G.max)){toast(`Choose an amount between ${eur(G.min)} and ${eur(G.max)}`);$('#gAmt').focus();return}
  if(!v('gTo')){toast('Enter the person\'s first name');$('#gTo').focus();return}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('gMail'))){toast('Check their email address');$('#gMail').focus();return}
  if(!v('gFrom')){toast('Enter who it\'s from');$('#gFrom').focus();return}
  const g={code:code(),amount:amt,to:v('gTo'),mail:v('gMail'),from:v('gFrom'),msg:v('gMsg'),when:v('gWhen'),at:Date.now()};
  const ov=$('#payov'),b=$('#payB');ov.classList.add('on');let k=0;const iv=setInterval(()=>{k++;b.style.width=Math.min(100,k*6)+'%';if(k>=17){clearInterval(iv);ov.classList.remove('on');b.style.width='0';const all=gifts();all.push(g);store.set(GKEY,all);renderGift(g);scrollTo({top:0,behavior:'smooth'})}},90)});

/* ---------- 7. contact ---------- */
const CT=C.CONTACT||{};
function renderContact(){const v=$('#contactBox');if(!v)return;
  const lines=[CT.email?`<a href="mailto:${esc(CT.email)}">${esc(CT.email)}</a>`:'',CT.phone?`<a href="tel:${esc(CT.phone.replace(/\s/g,''))}">${esc(CT.phone)}</a>`:'',CT.whatsapp?`<a href="https://wa.me/${esc(CT.whatsapp.replace(/\D/g,''))}" target="_blank" rel="noopener">WhatsApp</a>`:''].filter(Boolean);
  v.innerHTML=`${lines.length?`<div class="box"><b>Reach us</b><p style="margin:0;display:flex;gap:16px;flex-wrap:wrap">${lines.join('')}</p></div>`:''}
  <form class="box" id="ctForm" novalidate><b class="d" style="font-size:26px">Write to us</b>
    <div class="two"><label class="f">Your first name <input type="text" id="ctWho" maxlength="30" autocomplete="given-name"></label><label class="f">Your email <input type="email" id="ctMail" autocomplete="email"></label></div>
    <label class="f">Order number (optional) <input type="text" id="ctOrder" maxlength="20" placeholder="e.g. ${esc(C.ORDER_PREFIX)}0002"></label>
    <label class="f">Your message <textarea id="ctMsg" rows="4" maxlength="1500" placeholder="e.g. My son is between two sizes, which one should I pick?"></textarea></label>
    <button class="btn full" type="submit">Send</button>
    <p class="note" style="margin:0">We reply by email. Your details are only used to answer you.</p></form><div id="ctDone"></div>`}
document.addEventListener('submit',e=>{if(e.target.id!=='ctForm')return;e.preventDefault();const v=id=>($('#'+id).value||'').trim();
  if(!v('ctWho')){toast('Enter your first name');$('#ctWho').focus();return}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('ctMail'))){toast('Check your email address');$('#ctMail').focus();return}
  if(!v('ctMsg')){toast('Type your message');$('#ctMsg').focus();return}
  if(CT.email){location.href=`mailto:${CT.email}?subject=${encodeURIComponent((v('ctOrder')?'['+v('ctOrder')+'] ':'')+'Question from '+v('ctWho'))}&body=${encodeURIComponent(v('ctMsg')+'\n\n'+v('ctWho')+' · '+v('ctMail'))}`;return}
  $('#ctForm').hidden=true;$('#ctDone').innerHTML=`<div class="box"><b>Your message was not sent</b><p style="margin:0">Sales are not open yet, and neither is this form. Sorry ${esc(v('ctWho'))}! In the meantime, have a look at <a href="#faq">what parents ask us</a>.</p></div>`});

/* ---------- 8. CGV et mentions légales (texte de travail, à faire relire) ---------- */
const ACC=!!(C.ACCOUNT&&C.ACCOUNT.CLIENT_ID&&C.ACCOUNT.OPEN);
const L=C.LEGAL||{},site=C.SITE||C.BRAND,who=L.company||site;
const todo=v=>v?esc(v):'<span class="todo">to be completed before sales open</span>';
const ctMail=()=>CT.email?`<a href="mailto:${esc(CT.email)}">${esc(CT.email)}</a>`:'on <a href="#contact">contact form</a>';
const ctTel=CT.phone?`, <a href="tel:${esc(CT.phone.replace(/\s/g,''))}">${esc(CT.phone)}</a>`:'';
const idt=()=>`${esc(L.company)}, ${esc(L.form)} with share capital of ${todo(L.capital)}, ${esc(L.rcs)}, VAT ${esc(L.vat)}. Registered office: ${esc(L.address)}`;
const draft=(C.SHOPIFY||{}).OPEN?'':`<p class="draft">Sales are not open yet. These terms will be completed and reviewed before we open.</p>`;
function cgvHTML(){const sh=SH.map(([k,v])=>`${esc(v[0])}: ${v[1]?eur(v[1]):'free'}`).join(' · ');
  return `<span class="lbl">Updated on ${esc(L.updated||'')}</span><h2>Terms and conditions of sale</h2>${draft}
  <h3>1. Who is selling</h3><p>${esc(site)} is operated by ${idt()}. Contact: ${ctMail()}${ctTel}.</p>
  <h3>2. What you are buying</h3><p>Motocross gear (jersey, pants, gloves, vest, windbreaker) made to order from the design you create and approve. The studio pictures are previews: the reference for production is the final proof you approve. The "final proof" is the picture of your gear laid flat, as it will be printed (printers call it a print proof, or "BAT" in French). Slight differences in shade between your screen and the sublimated fabric are possible.</p>
  <h3>3. Prices</h3><p>Prices are in euros, all taxes included. The total, shipping included, is shown before payment. The final proof is included in the jersey + pants + gloves set; without that set, it costs ${eur(C.BAT_PRICE)} per order. Shipping: ${sh}.</p>${C.LAUNCH?`<p>Launch offer: until the end of ${C.LAUNCH.TXT} (Paris time), the full youth set is ${eur(KID.px)} and the matching gloves are free. After that, it is ${eur(KID.after)}, gloves included.${C.ADULT.OPEN?` Until the same date, the full adult kit is ${eur(C.ADULT.LAUNCH_PRICE)}, gloves included. After that, it goes to ${eur(C.ADULT.PACK_PRICE)}.`:''} The price that applies is the one shown when you pay.</p>`:''}
  <h3>4. Ordering, no account needed</h3><p>You order without creating an account: you choose the pieces and sizes, check the summary, accept these terms and pay. You receive a confirmation by email with your order number.</p>
  <h3>5. Payment</h3><p>Payment is taken when you order (${esc((C.PAY_METHODS||[]).join(', '))}). A gift card is deducted from the total. Buying extra design rounds (${eur(C.GEN_PACK_PRICE||5)}) gives you a code for the same amount, valid only on an order of gear and not on buying more design rounds.</p>
  <h3>6. The final proof, before anything is made</h3><p>The workshop prepares the final proof and we send it to you ${D.bat?batTxt():'within the time that will be stated here before sales open'}, counted from your order. You approve it or ask for a correction: it is corrected up to ${C.MAX_BAT_REVISIONS} times, for free. Nothing is made without your approval. As long as you have not approved the final proof, you can cancel your order and get a full refund. Once you have approved it, the workshop has committed work for you: you can no longer cancel, except in the cases covered by sections 7, 10 and 11. Each correction restarts this time.</p>
  <h3>7. Delivery times</h3><p>Delivery time starts the day you approve the final proof. If a logo was put on hold (section 11.6), it starts the day the order resumes. From that day, we deliver within ${D.afterMax} days at the latest, and after ${D.afterMin} days at the earliest: production (${D.fabMin} to ${D.fabMax} days), waiting for the next group shipment (0 to ${D.departMax} days), transport to France (${D.shipMin} to ${D.shipMax} days), shipping to you (${D.homeMin} to ${D.homeMax} days). These are calendar days. Before your approval, we meet the time given in section 6; the time you take to answer is not counted in them. If we are late, at any step and even after your approval, you can ask us for a new date; if it is not met, you can cancel the order and get a full refund, as provided by the French Consumer Code.</p>
  <h3>8. Right to cancel</h3><p>Gear made to your choices (design, name, number, logos, sizes) is a clearly personalized item: the 14-day right to cancel does not apply (article L221-28 of the French Consumer Code). That is why nothing is made before you approve the final proof. A gift card can be cancelled and refunded within 14 days of purchase as long as it has not been used.</p>
  <h3>9. Sizes</h3><p>The size guide and the recommendation based on height are there to help you; the size you choose is shown on the final proof.${C.ADULT.OPEN?' For an adult kit, you choose your own size, from XS to 3XL.':''} Personalized gear cannot be returned or exchanged because of a sizing mistake, unless the mistake is ours.</p>
  <h3>10. Guarantees</h3><p>You are covered by the legal guarantee of conformity (articles L217-3 and following of the French Consumer Code, 2 years from delivery) and by the guarantee against hidden defects (articles 1641 and following of the French Civil Code). A manufacturing defect or a difference from the approved final proof is covered. A spelling mistake present on an approved final proof is not a defect.</p>
  <h3>11. Official logos, brands and sponsors</h3><p><b>11.1 The brands are not ours.</b> MAAX is not a partner, licensee or reseller of the brands you add, unless we clearly say so in writing. Logos and names belong to their owners. Seeing or choosing a logo in the studio, even one offered there, gives you no right to use it.</p><p><b>11.2 What you guarantee.</b> For every logo, brand, name or image you add, you declare that you are an adult and that its owner allows you to reproduce it on this gear. For a well-known brand or an official logo, keep written evidence of that permission: the brand may ask you for it. Each brand is named in the declaration you sign. Owning a bike, a garment or a file from the brand is not permission.</p><p><b>11.3 Your signed declaration.</b> For a local sponsor, you tick the declaration and write your name. For a well-known brand (manufacturers, gear makers, drinks, oils, tires…), you also sign, before paying, a declaration that names it. A dealer’s agreement is enough only if the dealer has the right to give it.</p><p><b>11.4 No signature, no production.</b> We do not ask you for a document when you order. Once your declaration is signed and your order paid, it goes ahead with these logos. Without a signed declaration, nothing is made with them.</p><p><b>11.5 We do not check for you.</b> We do not check with the brand that your declaration is true. Making your gear does not mean that the brand agrees, and does not release you from your declaration.</p><p><b>11.6 We can say no.</b> Until shipping, we may put the order on hold or remove a logo, if the declaration looks false or if the brand objects. We will tell you why. You then choose to:</p><ul><li>receive the gear without that logo, after approving a new proof sheet;</li><li>or cancel and get a full refund, except in the case described in 11.8.</li></ul><p><b>11.7 Always refused.</b> Even with a signed declaration, we do not make:</p><ul><li>a copy of official gear or of another brand’s design;</li><li>protected characters, films, games and universes, without a written license;</li><li>gear intended for resale with a third party’s logo;</li><li>a logo altered to get around this rule, or gear that passes itself off as an official product.</li></ul><p><b>11.8 False declaration.</b> We stop the order and may refuse future ones. If the false declaration is established, we refund what you paid, minus only the costs we have already incurred because of it and can document. Trademark counterfeiting is punishable by law.</p><p><b>11.9 Who pays if there is a claim.</b> If a brand makes a claim against us because your declaration was false, or because you went beyond the permission you received, you repay us the sums and reasonable costs that this fault directly caused us, on documented evidence. We will notify you as soon as possible and you may give your side. This rule does not apply to the share of the damage caused by our own fault, and takes nothing away from your statutory rights and guarantees.</p><p><b>11.10 What we keep.</b> We keep your signed declaration and its date for as long as needed to answer a claim, within the limit stated in the privacy policy. We may share them with our advisers, with the brand concerned where needed to answer its claim or defend our rights, and with the authorities where the law provides for it.</p><p><b>11.11 Do you represent a brand?</b> Write to ${CT.email?ctMail():todo('')} with the brand, the content concerned and your role. We suspend the logo while we check, then remove it if the request is justified.</p><p><b>11.12 Photos of existing gear.</b> When you send a photo of gear as inspiration, we remove its brands and logos and create a different design. Your rider’s photos are only used for the “on the rider” picture and are not stored.</p>
  <h3>12. Personal data</h3><p>See the <a href="#mentions">legal notice and privacy policy</a>.</p>
  <h3>13. Disputes</h3><p>Contact us first: we will look for a solution. You can also turn to the consumer mediator free of charge${L.mediator?': '+esc(L.mediator):', whose contact details will be published here'}. These terms are governed by French law.</p>`}
function mentionsHTML(){return `<span class="lbl">Updated on ${esc(L.updated||'')}</span><h2>Legal notice and privacy</h2>${draft}
  <h3>Publisher</h3><p>${esc(site)} is published by ${idt()}.${L.director?' Publication director: '+esc(L.director)+'.':''} Contact: ${ctMail()}${ctTel}.</p>
  <h3>Hosting</h3><p>Site hosted by GitHub Pages (GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, United States). The design studio runs through a Cloudflare server (Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, United States).</p>
  <h3>Your data</h3><p>While you create your gear, your draft, your designs and your orders stay in your browser, on your device, unless you save them to your account. To draw your gear, your text and pictures (inspirations, logos, and your rider's photos if you use that option) are sent to our technical provider Google (Google LLC), which may process them outside the European Union, only to produce the picture. If you ask for a change to your proof, the same provider translates your text into English for the workshop. We do not add your name, email or phone number. Your rider's photos are not stored by the site. If you create a vote link, the pictures of your designs are kept in the European Union, without your name or email. Anyone who has the link can see them. They are deleted after 30 days, or as soon as you delete the link.</p>
  <p>When you order, your name, address, email and phone are used to deliver and follow up your order. We share them with the carrier, only to deliver your order to you. The workshop does not receive them: it only receives what it needs to make the gear (sizes, name and number to print, logos, pictures). They are kept for as long as the order and accounting rules require. Payment is handled by our provider Shopify, which may process this data outside the European Union: we never see your card number.</p>
  <p>When you order, the MAAX team also gets an email with your name, your address and your order details. It arrives in our Gmail inboxes, run by Google, which may process it outside the European Union. We keep it for as long as we need to handle your order and to respond if there is a problem, 2 years at most.</p>
  <p>If you attach a photo to get your proof fixed or to report a problem, it is stored in the European Union and only used to handle your order. If it helps, we may show it to the workshop, which is outside the European Union. It is deleted 90 days after your order is closed.</p>
  <p>We email you the steps of your order (proof ready, production, shipping), with or without the newsletter. These emails are sent by our provider Cloudflare, which may process them outside the European Union. If you reply, or write to us from your order page, your message is only used to handle your order and is stored in the European Union. In our tracking tool, stored in the European Union, your name, your address, your phone number, your email, your messages, our notes and your proof are deleted 90 days after your order is closed. We only keep its number, dates, steps, the amount paid and the promo code used, without your name. Only the MAAX team has access to this tool.</p>
  <p>The gear you order (images, logos, name, number and sizes) is stored with Cloudflare, which may keep it outside the European Union. It is deleted after 180 days.</p>
  ${C.PREUVES_URL?`<p>If your gear carries a big brand’s logo, you sign a declaration before paying. We turn it into a paper with your name, the buyer’s name, your email, your order number, the rider’s first name and number, the brands and the date, and a copy reaches us by email. It is used to keep a record of what you declared and to answer if a brand makes a claim. It is kept in the European Union, with access limited to the person in charge at MAAX. The workshop does not receive it. Without an order, everything is deleted 30 days after your last action. With an order, the paper is kept for 5 years after the order is closed, then deleted.</p>`:''}
  ${ACC?`<p>If you save gear to your account without ordering it, we keep that gear (pictures, logos, text, first name, number and sizes) and your customer number. We only use it to bring your gear back on your devices. It is kept in the European Union, without your rider's photos. It is deleted 180 days after you last save it, as soon as you remove it from your account, or as soon as you ask us to delete your account.</p>
  <p>If you create an account, your email and your orders are managed by our provider Shopify, which may process them outside the European Union. Accounts are for adults only and are never required. The newsletter is only sent if you tick the box, and you can unsubscribe at any time. You can ask for your account to be deleted from the page <a href="compte.html">My account</a>.</p>`:''}
  <p>You can access, correct or delete your data by writing to us through the ${ctMail()}. You can also contact the French data protection authority, the CNIL (cnil.fr).</p>
  <h3>Visit statistics</h3><p>We count visits to see which links bring people here and where they stop, only to improve this site. We use no cookies and no advertising provider. Your device keeps the number of your current visit, picked at random and changed after 30 minutes of inactivity, the date of your last visit and the last link you followed. We receive the steps opened, the time spent, the type of device and the country. Your photos, texts and names are never part of it, and your IP address is not stored. These statistics are kept for 13 months in the European Union. If you order, the name of the link that brought you is attached to your order so we can count sales per link.</p>
  <p><label class="consent"><input type="checkbox" id="mxOk"${window.MX&&MX.non()?'':' checked'}> <span>Count my visits on this device</span></label></p>
  <h3>Cookies</h3><p>No advertising or analytics cookies. Fonts are loaded from Google Fonts, which sends your IP address to Google.</p>
  <h3>Ownership</h3><p>The site, its text, its logo and its pictures belong to ${esc(who)}. Sponsor logos remain the property of their owners.</p>`}

/* case « compter mes visites » de la page confidentialité */
document.addEventListener('change',e=>{if(e.target.id==='mxOk'&&window.MX){MX.choisir(e.target.checked);if(!e.target.checked)MX.geste=MX.etape=MX.envoyer=()=>{},MX.lien=()=>'';toast(e.target.checked?'Got it':'Your visits are no longer counted')}});

/* ---------- 9. confiance : avis, photos portées, matières (seulement s'il y a du vrai contenu) ---------- */
function trustBlocks(){const box=$('#proofs');if(!box)return;const R=C.REVIEWS||[],P=C.WORN_PHOTOS||[],M=C.MATERIALS||[];
  if(!R.length&&!P.length&&!M.length){box.hidden=true;return}box.hidden=false;
  box.innerHTML=`<div class="wrap">${P.length?`<div class="sh"><div><span class="lbl">Worn by our riders</span><h2>On the track, for real</h2></div></div><div class="worn">${P.map(p=>`<img src="${esc(p.src)}" alt="${esc(p.alt||'On the rider')}" loading="lazy">`).join('')}</div>`:''}
  ${R.length?`<div class="sh" style="margin-top:30px"><div><span class="lbl">Reviews</span><h2>What parents say</h2></div></div><div class="revs">${R.map(r=>`<figure><div class="stars" aria-label="${r.stars} out of 5">${'★'.repeat(r.stars)}${'☆'.repeat(5-r.stars)}</div><blockquote>${esc(r.text)}</blockquote><figcaption>${esc(r.name)}${r.city?', '+esc(r.city):''}${r.date?' · '+esc(r.date):''}</figcaption></figure>`).join('')}</div>`:''}
  ${M.length?`<div class="sh" style="margin-top:30px"><div><span class="lbl">Material sheet</span><h2>What it's made of</h2></div></div><div class="sizes"><table><tbody>${M.map(m=>`<tr><td><b>${esc(m[0])}</b></td><td style="white-space:normal">${esc(m[1])}</td></tr>`).join('')}</tbody></table></div>`:''}</div>`}
trustBlocks();

/* ---------- 10. guide des tailles : colonnes de l'atelier dès qu'elles existent ---------- */
const SM=C.SIZE_MEASURES||{},COLS=[['chest','Chest'],['waist','Size'],['inseam','Inseam']].filter(([k])=>SIZES.some(z=>SM[z]&&SM[z][k]));
if(COLS.length)['#sizeTable','#sizeTable2'].forEach(s=>{const t=$(s+' table');if(!t)return;
  t.querySelector('thead tr').insertAdjacentHTML('beforeend',COLS.map(c=>`<th>${c[1]}</th>`).join(''));
  [...t.querySelectorAll('tbody tr')].forEach((tr,i)=>tr.insertAdjacentHTML('beforeend',COLS.map(([k])=>`<td>${SM[SIZES[i]]&&SM[SIZES[i]][k]?esc(SM[SIZES[i]][k])+' cm':'—'}</td>`).join('')))});

/* ---------- 11. clubs : la liste des pilotes, prénom / numéro / taille ---------- */
const ros=$('#clRoster');
const rosRow=(i)=>`<div class="sibrow"><label class="f">First name <input type="text" maxlength="14" data-ro="name" placeholder="Rider ${i+1}" autocomplete="off"></label><label class="f">Number <input type="text" inputmode="numeric" maxlength="3" data-ro="num" autocomplete="off"></label><label class="f">Size <select data-ro="size"><option value="">—</option>${SIZES.map(z=>`<option>${z}</option>`).join('')}</select></label><button type="button" class="x" data-rorm aria-label="Remove this rider">✕ <span>Remove</span></button></div>`;
if(ros){ros.innerHTML=[0,1,2].map(rosRow).join('');
  document.addEventListener('click',e=>{if(e.target.id==='clAddRow'){ros.insertAdjacentHTML('beforeend',rosRow(ros.children.length));ros.lastElementChild.querySelector('input').focus()}
    const rm=e.target.closest('[data-rorm]');if(rm&&ros.children.length>1)rm.closest('.sibrow').remove()});
  document.addEventListener('input',e=>{if(e.target.dataset.ro==='num')e.target.value=e.target.value.replace(/\D/g,'')});
  /* la liste part avec la demande de devis */
  const cf=$('#clubForm');if(cf)cf.addEventListener('submit',()=>{const rows=[...ros.children].map(r=>({name:r.querySelector('[data-ro=name]').value.trim(),num:r.querySelector('[data-ro=num]').value.trim(),size:r.querySelector('[data-ro=size]').value})).filter(r=>r.name||r.num);
    const all=store.get('hk1_clubs',[]);if(all.length&&rows.length){all[all.length-1].roster=rows;store.set('hk1_clubs',all)}},true)}

/* ---------- compte du parent : les liens « Mes commandes » mènent au vrai compte dès qu'il est réglé (ACCOUNT, config.js) ---------- */
if(ACC){$$('nav a[href="#suivi"],footer a[href="#suivi"]').forEach(a=>{a.href='compte.html';a.textContent='My account';a.removeAttribute('data-r')});
  const q=$('#faqAcct');if(q)q.textContent+=' To find your orders in one place, sign in to "My account" with the email you ordered with.'}

/* ---------- 12. routage des nouvelles pages ---------- */
function page(){const v=(location.hash||'').slice(1).split('/')[0];
  if(v==='cgv')$('#legalBox').innerHTML=cgvHTML();
  if(v==='mentions')$('#legalBox').innerHTML=mentionsHTML();
  if(v==='contact')renderContact();
  if(v==='cadeau'&&!$('#giftBox .giftc'))renderGift()}
addEventListener('hashchange',page);page();
})();
