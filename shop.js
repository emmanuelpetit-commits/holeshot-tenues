/* Leçons du test Impulse (15 parents, 21/12) : tout ce qui rassure et fait commander.
   Chargé après app.js et extras.js : utilise leurs données (C, S, D, total, etaMax, go…).
   - barre « Commander » toujours visible dans le studio, total port compris + délai après validation
   - délais, frais de port et remises lus dans config.js, jamais écrits en dur
   - pages CGV, mentions légales, contact ; moyens de paiement affichés
   - carte cadeau, partage de la tenue, zoom par vue, liste de pilotes pour les clubs
   - avis, photos portées et fiche matière : affichés seulement quand config.js en contient */
(()=>{
const day=d=>new Date(d).toLocaleDateString('fr-FR',{day:'numeric',month:'long'});

/* ---------- 1. délais et frais de port : une seule source, config.js ---------- */
const fill=(sel,txt)=>$$(sel).forEach(e=>e.textContent=txt);
fill('.dAfter',afterTxt());if(D.bat)fill('.dBat',`${D.bat} jours`);
const fp=$('#footPay');if(fp)fp.innerHTML=(C.PAY_METHODS||[]).map(m=>`<span>${esc(m)}</span>`).join('');
fill('.dBatPx',eur(C.BAT_PRICE));fill('.dRev',String(C.MAX_BAT_REVISIONS));fill('.dSib',eur(C.SECOND_PACK_PRICE));fill('.dAdu',eur(HKPanier.prix('MAAX-ADULTE-PACK')));
const SH=Object.entries(C.SHIPPING);
const shipLine=([k,v])=>`<li><span>Livraison ${esc(v[0])}</span><b>${v[1]?eur(v[1]):'offerte'}</b></li>`;
const so=$('#shipOpts');if(so)so.innerHTML=SH.map(shipLine).join('')+(EXP?`<li><span>Express (${EXP.days} jours plus tôt)</span><b>+${eur(EXP.price)}</b></li>`:'');
const fr=C.SHIPPING.FR;fill('.dShipFR',fr&&!fr[1]?'Livraison offerte en France':fr?'Livraison France '+eur(fr[1]):'');

/* ---------- 2. barre fixe : le bouton principal de l'étape et le total, toujours à portée ---------- */
const bar=$('#obar');let barOpen=false;
/* le bouton principal est celui de l'étape : la barre recopie son libellé et clique dessus */
const mainBtn=()=>S.step===0?$('#doProp,#doCopy'):$$('#stepBox .nav2 .btn').find(b=>!b.classList.contains('g')&&!b.disabled)||$$('#stepBox .nav2 .btn:not(.g)').pop();
function lines(){const t=total(),sh=C.SHIPPING[S.addr.country]||C.SHIPPING.FR,sb=sibsOf(S),L=(a,b,c)=>`<div class="${c||''}"><span>${a}</span><span>${b}</span></div>`;
  return(t.pack?L('Tenue complète',eur(C.PACK_PRICE)):'')+S.pieces.map(k=>L(piece(k)[1]+(szOf(S,k)?' · '+esc(szOf(S,k).split(' (')[0]):''),piecePx(k,t.pack))).join('')
   +(sb.length?L(`${sb.length} tenue${sb.length>1?'s':''} en plus`,eur(t.sib)):'')+(t.deja?L(`Déjà dans ta commande · ${t.deja}`,eur(t.pan)):'')+L('Maquette finale à valider',t.bat?eur(t.bat):'incluse')+(t.ex?L('Express','+'+eur(t.ex)):'')+(t.gen?L('Générations déjà payées','−'+eur(t.gen),'ds'):'')+(t.gift?L('Carte cadeau','−'+eur(t.gift),'ds'):'')
   +L('Livraison '+esc(sh[0]),t.ship?eur(t.ship):'offerte')+L('Total TTC',eur(t.tot),'tt')+(t.pack&&C.LAUNCH&&!ADU?`<p class="ok">Offre de lancement : gants assortis offerts jusqu’au ${C.LAUNCH.TXT}.</p>`:'')+`<p class="note">Chez toi ${afterTxt(S.express)} après ta validation.</p>`}
function syncMain(){const b=$('#obGo'),m=mainBtn();if(!b)return;b.hidden=!m;if(!m)return;const l=m.textContent.trim();if(b.textContent!==l)b.textContent=l;b.disabled=m.disabled}
function renderBar(){if(!bar)return;const on=studioOn()&&!($('#stepBox .quiz .qbar'));bar.classList.toggle('on',!!on);document.body.classList.toggle('hasbar',!!on);if(!on){bar.innerHTML='';return}
  const t=total(),sh=(C.SHIPPING[S.addr.country]||C.SHIPPING.FR),s=S.step;
  bar.innerHTML=`${barOpen?`<div class="wrap ob-p recap" id="obPanel">${lines()}<div class="ob-l">${S.gen.prop&&s<5?'<button type="button" class="lnk" id="obBuy">Aller directement à la commande</button>':''}${S.gen.prop?'<button type="button" class="lnk" id="obShare">Partager ma tenue</button>':''}</div></div>`:''}
  <div class="wrap">${REF?`<div class="ob-t"><b>${eur(0)}</b><small>Rien à payer</small></div>`:`<button type="button" class="ob-t" id="obTot" aria-expanded="${barOpen}" aria-controls="obPanel"><b>${eur(t.tot)}<i>${barOpen?'▾':'▴'}</i></b><small>${sh[1]?'livraison comprise':'livraison offerte'}<span class="wide"> · chez toi ${afterTxt(S.express)} après ta validation · sans compte</span></small></button>`}
  <div class="ob-a">${s===1?`<button type="button" class="btn g sm nx" id="obMod">Modifier</button>`:''}<button type="button" class="btn sm" id="obGo"></button></div></div>`;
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
  if(t.id==='obBuy'){go(5);if(S.step===5)toast('Choisis les tailles, puis vérifie ton récapitulatif');return}
  const m=mainBtn();if(m)m.click()});

/* ---------- 3. partage de la tenue (famille, coéquipiers) ---------- */
const kitImg=()=>S.gen&&S.gen.prop?(curImg(Math.min(S.step,3))||S.img.base):null;
async function share(){const img=kitImg(),url=location.origin+location.pathname,who=(S.wantName&&S.name.trim())?' de '+S.name.trim():'';
  const text=`Regarde la tenue${who} qu’on a créée sur ${C.SITE||C.BRAND} ! Tu en penses quoi ?`;
  try{if(img&&navigator.canShare){const b=await (await fetch(img)).blob(),f=new File([b],`tenue${who?'-'+slug(S.name):''}.jpg`,{type:b.type||'image/jpeg'});
      if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Ma tenue '+(C.SITE||''),text:text+' '+url});return}}
    if(navigator.share){await navigator.share({title:'Ma tenue',text,url});return}}catch(e){if(e&&e.name==='AbortError')return}
  /* ordinateur : on télécharge l'image et on copie le texte */
  if(img){const a=document.createElement('a');a.href=img;a.download=`tenue${who?'-'+slug(S.name):''}.jpg`;document.body.appendChild(a);a.click();a.remove()}
  try{await navigator.clipboard.writeText(text+' '+url);toast(img?'Image téléchargée, texte copié : colle-le où tu veux':'Lien copié')}catch(e){toast(img?'Image téléchargée':'Partage impossible ici')}}
document.addEventListener('click',e=>{const b=e.target.closest('#obShare,[data-share]');if(b)window.HKShare?HKShare.open(b.dataset.share||'kit'):share()});

/* ---------- 4. zoom par vue sur la planche (maillot avant / dos, pantalon avant / arrière) ---------- */
const VIEWS=[['all','Tout'],['jf','Maillot devant'],['jb','Maillot dos'],['pf','Pantalon devant'],['pb','Pantalon dos']];
let zv='all';
function zoomBar(){const st=$('#v-studio .stage');if(!st)return;let z=$('#zoomBar');const img=$('#stageImg > img');
  const ok=studioOn()&&S.gen.prop&&img&&!$('#stageImg').classList.contains('swp')&&!$('#stageImg').classList.contains('short');
  if(!ok){if(z)z.remove();zv='all';return}
  if(!z){z=document.createElement('div');z.id='zoomBar';z.className='zoombar';z.setAttribute('role','group');z.setAttribute('aria-label','Zoom sur une vue');st.querySelector('.cap').before(z)}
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
  if(done){const g=done;v.innerHTML=`<div class="giftc"><span class="lbl">Carte cadeau</span><b class="d" style="font-size:46px">${eur(g.amount)}</b><div><b>Pour ${esc(g.to)}</b><small style="display:block;color:#d8cdbf">De la part de ${esc(g.from)}${g.msg?' · « '+esc(g.msg)+' »':''}</small></div><div class="gcode">${esc(g.code)}</div></div>
    <div class="box"><b>C’est envoyé&nbsp;!</b><p style="margin:0">${esc(g.to)} reçoit la carte par e-mail à <b>${esc(g.mail)}</b>${g.when?' le '+day(g.when):''}, avec le code et le lien pour créer sa tenue. Valable 1 an, sur toute la boutique, sans compte.</p>
    <p class="note" style="margin:0">Démo : aucun paiement ni mail réel. Le code ne fonctionne que sur cet appareil tant que la boutique n’est pas ouverte.</p><div class="nav2"><button type="button" class="btn g sm nx" id="gAgain">Offrir une autre carte</button><a class="btn sm" href="#studio">Créer une tenue</a></div></div>`;return}
  v.innerHTML=`<form class="box" id="giftForm" novalidate><b class="d" style="font-size:26px">Offre une tenue sur mesure</b>
    <div><span class="note">Montant</span><div class="chips" id="gAmts">${[50,100,150,200].filter(a=>a>=G.min&&a<=G.max).map(a=>`<button type="button" class="chip" data-gamt="${a}">${eur(a)}</button>`).join('')}</div></div>
    <label class="f">Ou un montant libre (de ${eur(G.min)} à ${eur(G.max)}) <input type="number" inputmode="numeric" id="gAmt" min="${G.min}" max="${G.max}" placeholder="ex. 120"></label>
    <div class="two"><label class="f">Pour (prénom) <input type="text" id="gTo" maxlength="30" placeholder="ex. Léo"></label><label class="f">Son e-mail <input type="email" id="gMail" autocomplete="off"></label></div>
    <div class="two"><label class="f">De la part de <input type="text" id="gFrom" maxlength="30" placeholder="ex. Papi et Mamie"></label><label class="f">Envoyer le (facultatif) <input type="date" id="gWhen"></label></div>
    <label class="f">Petit mot (facultatif) <textarea id="gMsg" rows="2" maxlength="160" placeholder="ex. Pour ta première saison en 85 !"></textarea></label>
    ${payPills()}
    <button class="btn full" type="submit" id="gPay">Payer et envoyer</button>
    <p class="note" style="margin:0">Sans compte. Valable 1 an. Le code se saisit au moment de commander.</p></form>`;
  const w=$('#gWhen');if(w)w.min=new Date().toISOString().slice(0,10)}
document.addEventListener('click',e=>{const a=e.target.closest('[data-gamt]');if(a){$('#gAmt').value=a.dataset.gamt;$$('#gAmts .chip').forEach(c=>c.classList.toggle('on',c===a))}
  if(e.target.id==='gAgain')renderGift()});
document.addEventListener('input',e=>{if(e.target.id==='gAmt')$$('#gAmts .chip').forEach(c=>c.classList.toggle('on',c.dataset.gamt===e.target.value))});
document.addEventListener('submit',e=>{if(e.target.id!=='giftForm')return;e.preventDefault();const v=id=>($('#'+id).value||'').trim(),amt=Math.round(+v('gAmt')*100)/100;
  if(!(amt>=G.min&&amt<=G.max)){toast(`Choisis un montant entre ${eur(G.min)} et ${eur(G.max)}`);$('#gAmt').focus();return}
  if(!v('gTo')){toast('Indique le prénom de la personne');$('#gTo').focus();return}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('gMail'))){toast('Vérifie son e-mail');$('#gMail').focus();return}
  if(!v('gFrom')){toast('Indique de la part de qui');$('#gFrom').focus();return}
  const g={code:code(),amount:amt,to:v('gTo'),mail:v('gMail'),from:v('gFrom'),msg:v('gMsg'),when:v('gWhen'),at:Date.now()};
  const ov=$('#payov'),b=$('#payB');ov.classList.add('on');let k=0;const iv=setInterval(()=>{k++;b.style.width=Math.min(100,k*6)+'%';if(k>=17){clearInterval(iv);ov.classList.remove('on');b.style.width='0';const all=gifts();all.push(g);store.set(GKEY,all);renderGift(g);scrollTo({top:0,behavior:'smooth'})}},90)});

/* ---------- 7. contact ---------- */
const CT=C.CONTACT||{};
function renderContact(){const v=$('#contactBox');if(!v)return;
  const lines=[CT.email?`<a href="mailto:${esc(CT.email)}">${esc(CT.email)}</a>`:'',CT.phone?`<a href="tel:${esc(CT.phone.replace(/\s/g,''))}">${esc(CT.phone)}</a>`:'',CT.whatsapp?`<a href="https://wa.me/${esc(CT.whatsapp.replace(/\D/g,''))}" target="_blank" rel="noopener">WhatsApp</a>`:''].filter(Boolean);
  v.innerHTML=`${lines.length?`<div class="box"><b>Nous joindre</b><p style="margin:0;display:flex;gap:16px;flex-wrap:wrap">${lines.join('')}</p></div>`:''}
  <form class="box" id="ctForm" novalidate><b class="d" style="font-size:26px">Écris-nous</b>
    <div class="two"><label class="f">Ton prénom <input type="text" id="ctWho" maxlength="30" autocomplete="given-name"></label><label class="f">Ton e-mail <input type="email" id="ctMail" autocomplete="email"></label></div>
    <label class="f">N° de commande (facultatif) <input type="text" id="ctOrder" maxlength="20" placeholder="ex. ${esc(C.ORDER_PREFIX)}0002"></label>
    <label class="f">Ton message <textarea id="ctMsg" rows="4" maxlength="1500" placeholder="ex. Mon fils est entre deux tailles, laquelle prendre ?"></textarea></label>
    <button class="btn full" type="submit">Envoyer</button>
    <p class="note" style="margin:0">On te répond par e-mail. Tes données servent uniquement à te répondre.</p></form><div id="ctDone"></div>`}
document.addEventListener('submit',e=>{if(e.target.id!=='ctForm')return;e.preventDefault();const v=id=>($('#'+id).value||'').trim();
  if(!v('ctWho')){toast('Indique ton prénom');$('#ctWho').focus();return}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('ctMail'))){toast('Vérifie ton e-mail');$('#ctMail').focus();return}
  if(!v('ctMsg')){toast('Écris ton message');$('#ctMsg').focus();return}
  if(CT.email){location.href=`mailto:${CT.email}?subject=${encodeURIComponent((v('ctOrder')?'['+v('ctOrder')+'] ':'')+'Question de '+v('ctWho'))}&body=${encodeURIComponent(v('ctMsg')+'\n\n'+v('ctWho')+' · '+v('ctMail'))}`;return}
  $('#ctForm').hidden=true;$('#ctDone').innerHTML=`<div class="box"><b>Ton message n’est pas parti</b><p style="margin:0">Les ventes ne sont pas encore ouvertes, et ce formulaire non plus. Désolé ${esc(v('ctWho'))} ! En attendant, regarde <a href="#faq">les questions des parents</a>.</p></div>`});

/* ---------- 8. CGV et mentions légales (texte de travail, à faire relire) ---------- */
const ACC=!!(C.ACCOUNT&&C.ACCOUNT.CLIENT_ID&&C.ACCOUNT.OPEN);
const L=C.LEGAL||{},site=C.SITE||C.BRAND,who=L.company||site;
const todo=v=>v?esc(v):'<span class="todo">à compléter avant l’ouverture des ventes</span>';
const ctMail=()=>CT.email?`<a href="mailto:${esc(CT.email)}">${esc(CT.email)}</a>`:'le <a href="#contact">formulaire de contact</a>';
const ctTel=CT.phone?`, <a href="tel:${esc(CT.phone.replace(/\s/g,''))}">${esc(CT.phone)}</a>`:'';
const idt=()=>`${esc(L.company)}, ${esc(L.form)} au capital de ${todo(L.capital)}, ${esc(L.rcs)}, TVA ${esc(L.vat)}. Siège : ${esc(L.address)}`;
const draft=(C.SHOPIFY||{}).OPEN?'':`<p class="draft">Les ventes ne sont pas encore ouvertes. Ces conditions seront complétées et relues avant l’ouverture.</p>`;
function cgvHTML(){const sh=SH.map(([k,v])=>`${esc(v[0])} : ${v[1]?eur(v[1]):'offerte'}`).join(' · ');
  return `<span class="lbl">Mis à jour le ${esc(L.updated||'')}</span><h2>Conditions générales de vente</h2>${draft}
  <h3>1. Qui vend</h3><p>${esc(site)} est exploité par ${idt()}. Contact : ${ctMail()}${ctTel}.</p>
  <h3>2. Ce que tu achètes</h3><p>Des tenues de motocross (maillot, pantalon, gants, veste, coupe-vent) fabriquées à l’unité d’après le design que tu crées et valides. Les images du studio sont des aperçus : la référence de fabrication est la maquette finale que tu valides. La « maquette finale » est l’image de ta tenue à plat, telle qu’elle sera imprimée (en imprimerie, on parle de « bon à tirer » ou BAT). De légers écarts de teinte entre l’écran et le tissu imprimé par sublimation sont possibles.</p>
  <h3>3. Prix</h3><p>Les prix sont en euros, toutes taxes comprises. Le total, livraison comprise, s’affiche avant le paiement. La maquette finale est incluse dans le pack maillot + pantalon + gants ; sans ce pack, elle coûte ${eur(C.BAT_PRICE)} par commande. Livraison : ${sh}.</p>${C.LAUNCH?`<p>Offre de lancement : jusqu’au ${C.LAUNCH.TXT} inclus (heure de Paris), la tenue complète enfant est à ${eur(KID.px)} et les gants assortis sont offerts. Ensuite, elle passe à ${eur(KID.after)}, gants compris.${C.ADULT.OPEN?` Jusqu’à la même date, la tenue complète adulte est à ${eur(C.ADULT.LAUNCH_PRICE)}, gants compris. Ensuite, elle passe à ${eur(C.ADULT.PACK_PRICE)}.`:''} Le prix qui s’applique est celui affiché au moment où tu paies.</p>`:''}
  <h3>4. Commande, sans compte</h3><p>Tu commandes sans créer de compte : tu choisis les pièces et les tailles, tu vérifies le récapitulatif, tu acceptes ces conditions et tu paies. Tu reçois une confirmation par e-mail avec ton numéro de commande.</p>
  <h3>5. Paiement</h3><p>Le paiement se fait à la commande (${esc((C.PAY_METHODS||[]).join(', '))}). Une carte cadeau se déduit du total. L’achat de générations supplémentaires (${eur(C.GEN_PACK_PRICE||5)}) donne un code du même montant, valable uniquement sur la commande d’une tenue et pas sur l’achat d’autres générations.</p>
  <h3>6. La maquette finale, avant toute fabrication</h3><p>L’atelier prépare la maquette finale et nous te l’envoyons ${D.bat?batTxt():'dans le délai qui sera indiqué ici avant l’ouverture des ventes'}, à compter de la commande. Tu la valides ou tu demandes une correction : elle est corrigée jusqu’à ${C.MAX_BAT_REVISIONS} fois, gratuitement. Rien n’est fabriqué sans ta validation. Tant que tu n’as pas validé la maquette finale, tu peux annuler ta commande : tu es remboursé intégralement. Dès que tu l’as validée, le travail de l’atelier est engagé pour toi : tu ne peux plus annuler, sauf dans les cas prévus aux articles 7, 10 et 11. Chaque correction fait repartir ce délai.</p>
  <h3>7. Délais</h3><p>Le délai de livraison part du jour où tu valides la maquette finale. Si un logo a été mis en pause (article 11.6), il part du jour où la commande reprend. À compter de ce jour, nous te livrons sous ${D.afterMax} jours au plus tard, et au plus tôt après ${D.afterMin} jours : fabrication (${D.fabMin} à ${D.fabMax} jours), attente du prochain envoi groupé (0 à ${D.departMax} jours), transport jusqu’en France (${D.shipMin} à ${D.shipMax} jours), envoi chez toi (${D.homeMin} à ${D.homeMax} jours). Ces durées sont en jours calendaires. Avant ta validation, nous respectons le délai de l’article 6 ; le temps que tu prends pour répondre ne compte pas dedans. En cas de retard de notre part, à n’importe quelle étape et même après ta validation, tu peux nous demander une nouvelle date ; si elle n’est pas tenue, tu peux annuler la commande et être remboursé intégralement, comme le prévoit le Code de la consommation.</p>
  <h3>8. Droit de rétractation</h3><p>Une tenue fabriquée selon tes choix (design, prénom, numéro, logos, tailles) est un bien nettement personnalisé : le droit de rétractation de 14 jours ne s’applique pas (article L221-28 du Code de la consommation). C’est pour cela que rien n’est fabriqué avant ta validation de la maquette finale. La carte cadeau, elle, peut être annulée et remboursée dans les 14 jours suivant l’achat tant qu’elle n’a pas été utilisée.</p>
  <h3>9. Tailles</h3><p>Le guide des tailles et le conseil d’après la taille en cm sont là pour t’aider ; la taille choisie est rappelée sur la maquette finale.${C.ADULT.OPEN?' Pour une tenue adulte, tu choisis toi-même ta taille, du XS au 3XL.':''} Une tenue personnalisée n’est ni reprise ni échangée pour une erreur de taille, sauf si l’erreur vient de nous.</p>
  <h3>10. Garanties</h3><p>Tu bénéficies de la garantie légale de conformité (articles L217-3 et suivants du Code de la consommation, 2 ans à compter de la livraison) et de la garantie des vices cachés (articles 1641 et suivants du Code civil). Un défaut de fabrication ou une différence avec la maquette finale validée est pris en charge. Une faute d’orthographe présente sur une maquette finale validée n’est pas un défaut.</p>
  <h3>11. Logos officiels, marques et sponsors</h3><p><b>11.1 Les marques ne sont pas à nous.</b> MAAX n’est ni partenaire, ni licencié, ni revendeur des marques que tu ajoutes, sauf si nous l’écrivons clairement. Les logos et les noms appartiennent à leurs propriétaires. Voir ou choisir un logo dans le studio, même s’il y est proposé, ne te donne aucun droit de l’utiliser.</p><p><b>11.2 Ce que tu garantis.</b> Pour chaque logo, marque, nom ou image que tu ajoutes, tu déclares être majeur et avoir l’autorisation de son propriétaire pour le reproduire sur cette tenue. Pour une marque connue ou un logo officiel, garde une trace écrite de cette autorisation : la marque peut te la demander. Chaque marque est nommée dans la déclaration que tu signes. Posséder une moto, un vêtement ou un fichier de la marque ne vaut pas autorisation.</p><p><b>11.3 Ta déclaration signée.</b> Pour un sponsor local, tu coches la déclaration et tu écris ton nom. Pour une marque connue (constructeurs, équipementiers, boissons, huiles, pneus…), tu signes en plus, avant de payer, une déclaration qui la nomme. L’accord d’une concession ne suffit que si elle a le droit de le donner.</p><p><b>11.4 Pas de signature, pas de fabrication.</b> Nous ne te demandons pas de document à la commande. Une fois ta déclaration signée et ta commande payée, elle suit son cours avec ces logos. Sans déclaration signée, rien n’est fabriqué avec eux.</p><p><b>11.5 Nous ne vérifions pas à ta place.</b> Nous ne contrôlons pas auprès de la marque que ta déclaration est vraie. Fabriquer ta tenue ne veut pas dire que la marque est d’accord, et ne te libère pas de ta déclaration.</p><p><b>11.6 Nous pouvons dire non.</b> Jusqu’à l’expédition, nous pouvons mettre la commande en pause ou retirer un logo, si la déclaration paraît fausse ou si la marque s’y oppose. Nous t’expliquons pourquoi. Tu choisis alors :</p><ul><li>recevoir la tenue sans ce logo, après validation d’une nouvelle maquette ;</li><li>ou annuler et être remboursé intégralement, sauf dans le cas prévu au 11.8.</li></ul><p><b>11.7 Toujours refusé.</b> Même avec une déclaration signée, nous ne fabriquons pas :</p><ul><li>la copie d’une tenue officielle ou d’un modèle d’une autre marque ;</li><li>les personnages, films, jeux et univers protégés, sans licence écrite ;</li><li>une tenue destinée à la revente avec le logo d’un tiers ;</li><li>un logo modifié pour contourner cette règle, ou une tenue qui fait croire à un produit officiel.</li></ul><p><b>11.8 Fausse déclaration.</b> Nous arrêtons la commande et nous pouvons refuser les suivantes. Si elle est établie, nous te remboursons ce que tu as payé, moins les seuls frais que nous avons déjà engagés à cause d’elle et que nous pouvons justifier. La contrefaçon de marque est sanctionnée par la loi.</p><p><b>11.9 Qui paie en cas de réclamation.</b> Si une marque nous réclame quelque chose parce que ta déclaration était fausse, ou que tu as dépassé l’autorisation reçue, tu nous rembourses les sommes et les frais raisonnables que cette faute nous a directement causés, sur justificatifs. Nous te prévenons dès que possible et tu peux donner ta version. Cette règle ne s’applique pas à la part du dommage due à notre propre faute, et ne retire rien à tes droits ni à tes garanties légales.</p><p><b>11.10 Ce que nous gardons.</b> Nous conservons ta déclaration signée et sa date, le temps nécessaire pour répondre à une réclamation, dans la limite indiquée dans la politique de confidentialité. Nous pouvons les transmettre à nos conseils, à la marque concernée si c’est nécessaire pour répondre à sa réclamation ou défendre nos droits, et aux autorités quand la loi le prévoit.</p><p><b>11.11 Tu représentes une marque ?</b> Écris à ${CT.email?ctMail():todo('')} en indiquant la marque, le contenu concerné et ta qualité. Nous suspendons le logo le temps de vérifier, puis nous le retirons si la demande est fondée.</p><p><b>11.12 Photos de tenues existantes.</b> Quand tu envoies la photo d’une tenue comme inspiration, nous retirons ses marques et ses logos, et nous créons un dessin différent. Les photos de ton pilote servent uniquement à l’image « ta tenue portée » et ne sont pas conservées.</p>
  <h3>12. Données personnelles</h3><p>Voir les <a href="#mentions">mentions légales et la politique de confidentialité</a>.</p>
  <h3>13. Litiges</h3><p>Contacte-nous d’abord : on cherche une solution. Tu peux aussi recourir gratuitement au médiateur de la consommation${L.mediator?' : '+esc(L.mediator):', dont les coordonnées seront publiées ici'}. Ces conditions sont soumises au droit français.</p>`}
function mentionsHTML(){return `<span class="lbl">Mis à jour le ${esc(L.updated||'')}</span><h2>Mentions légales et confidentialité</h2>${draft}
  <h3>Éditeur</h3><p>${esc(site)} est édité par ${idt()}.${L.director?' Directeur de la publication : '+esc(L.director)+'.':''} Contact : ${ctMail()}${ctTel}.</p>
  <h3>Hébergement</h3><p>Site hébergé par GitHub Pages (GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis). Le studio de création passe par un serveur Cloudflare (Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, États-Unis).</p>
  <h3>Tes données</h3><p>Pendant que tu crées ta tenue, ton brouillon, tes créations et tes commandes restent dans ton navigateur, sur ton appareil, sauf si tu les sauvegardes dans ton compte. Pour dessiner ta tenue, tes textes et images (inspirations, logos, et les photos de ton pilote si tu utilises cette option) sont envoyés à notre prestataire technique Google (Google LLC), qui peut les traiter hors de l’Union européenne, uniquement pour produire l’image. Si tu demandes une correction de ta maquette, ce même prestataire traduit ton texte en anglais pour l’atelier. Nous n’y joignons ni ton nom, ni ton e-mail, ni ton téléphone. Les photos de ton pilote ne sont pas conservées par le site. Si tu crées un lien de vote, les images de tes propositions sont gardées dans l’Union européenne, sans ton nom ni ton e-mail. Toute personne qui a le lien peut les voir. Elles sont effacées après 30 jours, ou dès que tu effaces le lien.</p>
  <p>Quand tu commandes, ton nom, ton adresse, ton e-mail et ton téléphone servent à livrer et suivre ta commande. Nous les donnons au transporteur, seulement pour te livrer. L’atelier ne les reçoit pas : il reçoit seulement de quoi fabriquer la tenue (tailles, prénom et numéro à imprimer, logos, images). Ils sont conservés le temps nécessaire à la commande et aux obligations comptables. Le paiement est traité par notre prestataire Shopify, qui peut traiter ces données hors de l’Union européenne : nous ne voyons jamais ton numéro de carte.</p>
  <p>Quand tu commandes, l’équipe MAAX reçoit aussi un e-mail avec ton nom, ton adresse et le détail de ta commande. Il arrive dans nos boîtes Gmail, gérées par Google, qui peut le traiter hors de l’Union européenne. Nous le gardons le temps de traiter ta commande et de répondre en cas de problème, 2 ans au plus.</p>
  <p>Si tu joins une photo pour faire corriger ta maquette ou signaler un problème, elle est gardée dans l’Union européenne et sert seulement à traiter ta commande. Si c’est utile, nous pouvons la montrer à l’atelier, situé hors de l’Union européenne. Elle est effacée 90 jours après la fin de ta commande.</p>
  <p>Nous t’envoyons par e-mail les étapes de ta commande (maquette prête, fabrication, envoi), avec ou sans newsletter. Ces e-mails partent par notre prestataire Cloudflare, qui peut les traiter hors de l’Union européenne. Si tu réponds, ou si tu nous écris depuis ta page de commande, ton message sert seulement à traiter ta commande et il est gardé dans l’Union européenne. Dans notre outil de suivi, gardé dans l’Union européenne, ton nom, ton adresse, ton téléphone, ton e-mail, tes messages, nos notes et ta maquette sont effacés 90 jours après la fin de ta commande. Nous gardons seulement son numéro, ses dates, ses étapes, le montant payé et le code promo utilisé, sans ton nom. Seule l’équipe MAAX a accès à cet outil.</p>
  <p>La tenue que tu commandes (images, logos, prénom, numéro et tailles) est enregistrée chez Cloudflare, qui peut la garder hors de l’Union européenne. Elle est effacée au bout de 180 jours.</p>
  ${C.PREUVES_URL?`<p>Si ta tenue porte le logo d’une grande marque, tu signes une déclaration avant de payer. Nous en faisons un papier avec ton nom, celui de l’acheteur, ton e-mail, ton numéro de commande, le prénom et le numéro du pilote, les marques et la date, et une copie nous arrive par e-mail. Il sert à garder la trace de ce que tu as déclaré et à répondre si une marque fait une réclamation. Il est gardé dans l’Union européenne, avec un accès réservé au responsable de MAAX. L’atelier ne le reçoit pas. Sans commande, tout est effacé 30 jours après ta dernière action. Avec une commande, le papier est gardé 5 ans après l’avoir terminée, puis effacé.</p>`:''}
  ${ACC?`<p>Si tu sauvegardes une tenue dans ton compte sans la commander, nous gardons cette tenue (images, logos, textes, prénom, numéro et tailles) et ton numéro de client. Elle sert seulement à te la rendre sur tes appareils. Elle est gardée dans l’Union européenne, sans les photos de ton pilote. Elle est effacée 180 jours après ta dernière sauvegarde, dès que tu la retires de ton compte, ou dès que tu demandes la suppression de ton compte.</p>
  <p>Si tu crées un compte, ton e-mail et tes commandes sont gérés par notre prestataire Shopify, qui peut les traiter hors de l’Union européenne. Le compte est réservé aux adultes et n’est jamais obligatoire. La newsletter n’est envoyée que si tu coches la case, et tu peux te désinscrire à tout moment. Tu peux demander la suppression de ton compte depuis la page <a href="compte.html">Mon compte</a>.</p>`:''}
  <p>Tu peux accéder à tes données, les corriger ou les faire effacer en nous écrivant via ${ctMail()}. Tu peux aussi saisir la CNIL (cnil.fr).</p>
  <h3>Mesure des visites</h3><p>Nous comptons les visites pour savoir quels liens amènent du monde et à quelle étape on s’arrête, seulement pour améliorer ce site. Nous n’utilisons aucun cookie ni prestataire publicitaire. Ton appareil garde le numéro de ta visite, tiré au hasard et changé après 30 minutes d’inactivité, la date de ta dernière visite et le dernier lien suivi. Nous recevons les étapes ouvertes, le temps passé, le type d’appareil et le pays. Tes photos, tes textes et tes prénoms n’en font jamais partie, et ton adresse IP n’est pas enregistrée. Ces mesures sont gardées 13 mois dans l’Union européenne. Si tu commandes, le nom du lien qui t’a amené est joint à ta commande pour compter les ventes par lien.</p>
  <p><label class="consent"><input type="checkbox" id="mxOk"${window.MX&&MX.non()?'':' checked'}> <span>Compter mes visites sur cet appareil</span></label></p>
  <h3>Cookies</h3><p>Aucun cookie publicitaire ni de mesure d’audience. Les polices de caractères sont chargées depuis Google Fonts, ce qui transmet ton adresse IP à Google.</p>
  <h3>Propriété</h3><p>Le site, ses textes, son logo et ses visuels appartiennent à ${esc(who)}. Les logos de sponsors restent la propriété de leurs titulaires.</p>`}

/* case « compter mes visites » de la page confidentialité */
document.addEventListener('change',e=>{if(e.target.id==='mxOk'&&window.MX){MX.choisir(e.target.checked);if(!e.target.checked)MX.geste=MX.etape=MX.envoyer=()=>{},MX.lien=()=>'';toast(e.target.checked?'C’est noté':'Tes visites ne sont plus comptées')}});

/* ---------- 9. confiance : avis, photos portées, matières (seulement s'il y a du vrai contenu) ---------- */
function trustBlocks(){const box=$('#proofs');if(!box)return;const R=C.REVIEWS||[],P=C.WORN_PHOTOS||[],M=C.MATERIALS||[];
  if(!R.length&&!P.length&&!M.length){box.hidden=true;return}box.hidden=false;
  box.innerHTML=`<div class="wrap">${P.length?`<div class="sh"><div><span class="lbl">Portées par nos pilotes</span><h2>Sur la piste, en vrai</h2></div></div><div class="worn">${P.map(p=>`<img src="${esc(p.src)}" alt="${esc(p.alt||'Tenue portée')}" loading="lazy">`).join('')}</div>`:''}
  ${R.length?`<div class="sh" style="margin-top:30px"><div><span class="lbl">Avis</span><h2>Ce qu’en disent les parents</h2></div></div><div class="revs">${R.map(r=>`<figure><div class="stars" aria-label="${r.stars} sur 5">${'★'.repeat(r.stars)}${'☆'.repeat(5-r.stars)}</div><blockquote>${esc(r.text)}</blockquote><figcaption>${esc(r.name)}${r.city?', '+esc(r.city):''}${r.date?' · '+esc(r.date):''}</figcaption></figure>`).join('')}</div>`:''}
  ${M.length?`<div class="sh" style="margin-top:30px"><div><span class="lbl">Fiche matière</span><h2>Ce qu’il y a dedans</h2></div></div><div class="sizes"><table><tbody>${M.map(m=>`<tr><td><b>${esc(m[0])}</b></td><td style="white-space:normal">${esc(m[1])}</td></tr>`).join('')}</tbody></table></div>`:''}</div>`}
trustBlocks();

/* ---------- 10. guide des tailles : colonnes de l'atelier dès qu'elles existent ---------- */
const SM=C.SIZE_MEASURES||{},COLS=[['chest','Poitrine'],['waist','Taille'],['inseam','Entrejambe']].filter(([k])=>SIZES.some(z=>SM[z]&&SM[z][k]));
if(COLS.length)['#sizeTable','#sizeTable2'].forEach(s=>{const t=$(s+' table');if(!t)return;
  t.querySelector('thead tr').insertAdjacentHTML('beforeend',COLS.map(c=>`<th>${c[1]}</th>`).join(''));
  [...t.querySelectorAll('tbody tr')].forEach((tr,i)=>tr.insertAdjacentHTML('beforeend',COLS.map(([k])=>`<td>${SM[SIZES[i]]&&SM[SIZES[i]][k]?esc(SM[SIZES[i]][k])+' cm':'—'}</td>`).join('')))});

/* ---------- 11. clubs : la liste des pilotes, prénom / numéro / taille ---------- */
const ros=$('#clRoster');
const rosRow=(i)=>`<div class="sibrow"><label class="f">Prénom <input type="text" maxlength="14" data-ro="name" placeholder="Pilote ${i+1}" autocomplete="off"></label><label class="f">Numéro <input type="text" inputmode="numeric" maxlength="3" data-ro="num" autocomplete="off"></label><label class="f">Taille <select data-ro="size"><option value="">—</option>${SIZES.map(z=>`<option>${z}</option>`).join('')}</select></label><button type="button" class="x" data-rorm aria-label="Retirer ce pilote">✕ <span>Retirer</span></button></div>`;
if(ros){ros.innerHTML=[0,1,2].map(rosRow).join('');
  document.addEventListener('click',e=>{if(e.target.id==='clAddRow'){ros.insertAdjacentHTML('beforeend',rosRow(ros.children.length));ros.lastElementChild.querySelector('input').focus()}
    const rm=e.target.closest('[data-rorm]');if(rm&&ros.children.length>1)rm.closest('.sibrow').remove()});
  document.addEventListener('input',e=>{if(e.target.dataset.ro==='num')e.target.value=e.target.value.replace(/\D/g,'')});
  /* la liste part avec la demande de devis */
  const cf=$('#clubForm');if(cf)cf.addEventListener('submit',()=>{const rows=[...ros.children].map(r=>({name:r.querySelector('[data-ro=name]').value.trim(),num:r.querySelector('[data-ro=num]').value.trim(),size:r.querySelector('[data-ro=size]').value})).filter(r=>r.name||r.num);
    const all=store.get('hk1_clubs',[]);if(all.length&&rows.length){all[all.length-1].roster=rows;store.set('hk1_clubs',all)}},true)}

/* ---------- compte du parent : les liens « Mes commandes » mènent au vrai compte dès qu'il est réglé (ACCOUNT, config.js) ---------- */
if(ACC){$$('nav a[href="#suivi"],footer a[href="#suivi"]').forEach(a=>{a.href='compte.html';a.textContent='Mon compte';a.removeAttribute('data-r')});
  const q=$('#faqAcct');if(q)q.textContent+=' Pour retrouver tes commandes au même endroit, connecte-toi à « Mon compte » avec l’e-mail de ta commande.'}

/* ---------- 12. routage des nouvelles pages ---------- */
function page(){const v=(location.hash||'').slice(1).split('/')[0];
  if(v==='cgv')$('#legalBox').innerHTML=cgvHTML();
  if(v==='mentions')$('#legalBox').innerHTML=mentionsHTML();
  if(v==='contact')renderContact();
  if(v==='cadeau'&&!$('#giftBox .giftc'))renderGift()}
addEventListener('hashchange',page);page();
})();
