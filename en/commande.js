/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* Page de commande du client : l'étape en cours, la maquette finale en grand, puis ses réponses (valider, corriger un détail, changer de design,
   approuver les couleurs sur la photo de l'échantillon imprimé,
   annuler, signaler un problème à la réception) et le suivi du colis.
   Ouverte depuis « Mon compte » ou par le lien reçu par e-mail, sans compte : commande.html#<jeton>.
   Tout est lu et enregistré par le Worker maax-atelier (atelier/src/commande.js), qui décide de ce qui est possible : « actions ».
   Rien n'est gardé dans le navigateur, sauf le temps d'un changement de design (refaire.js, même onglet). */
(()=>{
const C=window.HK_CONFIG,A=C.ACCOUNT||{},box=document.getElementById('cmd'),zoom=document.getElementById('zoom'),API=new URL(A.STATUS_URL||location.href).origin+'/commande/';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const STEP={a_envoyer:0,envoyee:1,bat_recu:1,correction:1,correction_envoyee:1,design:1,bat_client:2,echantillon:3,ech_client:3,ech_correction:3,bat_valide:4,fabrication:4,expediee:5,recue:5,envoyee_client:6,livree:7,probleme:7};
const NAMES=['Order paid','Final proof in progress','Final proof to approve','Colors to approve','Production','Quality control','On its way to you','Delivered'];
const SAY={bat_client:['Your final proof is ready','This is your set exactly as it will be printed. Check every detail, then answer at the bottom of the page. Nothing is made before that.'],
  correction:['We\'ve got your request','We are passing it on to the workshop. The new proof will show up here, on this same page.'],
  correction_envoyee:['The workshop is updating your proof','The new proof will show up here, on this same page.'],
  design:['We\'ve got your new design','It replaces the old one. The workshop is making a new proof. It will show up right here, on this page.'],
  echantillon:['Proof approved, thank you!','The workshop is printing a small sample to show you your real colors. The photo will appear here, on this same page.'],
  ech_client:['Here are your real colors','The workshop printed a small sample of your gear. Look at the photo, then answer at the bottom of the page. Nothing is made before that.'],
  ech_correction:['We got your color change','The workshop is printing a new sample. The photo will appear here, on this same page.'],
  bat_valide:['Everything is approved, thank you!','Production is starting, and so is the delivery time.'],
  fabrication:['Your gear is being made','The workshop is making your gear from the proof you approved.'],
  expediee:['Your gear is finished','It is on its way to us for a quality check, then we ship it to you.'],
  recue:['We are checking your gear','It is with us. We check everything before we ship it to you.'],
  envoyee_client:['Your gear is on its way','Just a few more days until you can try it on.'],
  livree:['Your gear has been delivered','Have a great race!'],
  annulation:['We\'ve got your cancellation request','Nothing is going into production. We\'ll get back to you very soon.'],
  probleme:['We\'ve got your report','We\'re looking into it and will answer here, on this page.'],
  annulee:['This order is cancelled','Any questions? Write to us.']};
const FIRST=['Your final proof is being prepared','The workshop is drawing your gear. As soon as the proof is ready, it will show up here.'];
const PART={Jersey:'Jersey',Pants:'Pants',Gloves:'Gloves','Sleeveless jacket':'Sleeveless vest',Windbreaker:'Windbreaker'};
/* les mêmes tailles que le studio (app.js) */
const SIZES=['Age 4','Age 6','Age 8','Age 10','Age 12','Age 14','Age 16'],GLOVES=['3XS (ages 4-5)','2XS (ages 6-7)','XS (ages 8-9)','S (ages 10-11)','M (ages 12-13)','L (ages 14-16)'];
const PHOTO='3 photos at most. They\'re only used to handle your order, are stored in Europe, then deleted 90 days after your order is closed. The workshop may see them if that helps fix the proof. Don\'t show your child\'s face.';
let o=null,busy=false,msg='',open='',F={},pics=[],seen='';      // open : panneau ouvert ; F : ce qu'il écrit ; pics : photos choisies
const tok=()=>(/^#([0-9a-f]{40})$/.exec(location.hash)||[])[1];
class Stale extends Error{}

async function call(d){
  const r=await fetch(API+tok(),d?{method:'POST',body:d}:{});
  if(r.status===404)return null;
  if(r.status===409)throw new Stale();
  if(!r.ok){const e=new Error('HTTP '+r.status);e.code=r.status;e.said=((await r.json().catch(()=>0))||{}).error;throw e}
  return r.json()}
const can=a=>(o.actions||[]).includes(a),who=k=>[k.name,k.num&&'#'+k.num].filter(Boolean).join(' ')||'Set '+k.kit;
const none=()=>{o=null;box.innerHTML='<h1>Order not found</h1><p class="sub">The link is incomplete or too old. Open the one in your latest email.</p><a class="btn full" href="./">Back to the home page</a>'};
const kits=()=>`<div class="vu">${o.kits.map(k=>`<dl>${o.kits.length>1?`<dt>Set ${esc(k.kit)}</dt><dd>${k.valide?'<span class="ok">Approved ✓</span>':'&nbsp;'}</dd>`:''}<dt>First name</dt><dd>${esc(k.name||'none')}</dd><dt>Number</dt><dd>${esc(k.num||'none')}</dd>${k.items.map(([w,z])=>`<dt>${esc(PART[w]||w)}</dt><dd>${esc(z)}</dd>`).join('')}</dl>`).join('')}</div>`;
const proof=()=>`<div class="mq">${o.fichiers.map((f,i)=>{const k=o.parTenue&&o.kits.find(k=>k.kit===f.kit);return(k?`<h3>Set ${esc(k.kit)} · ${esc(who(k))}${k.valide?' <span class="ok">✓</span>':''}</h3>`:'')+(f.kind==='img'?`<button type="button" class="vide" data-zoom aria-label="Enlarge the proof"><img src="${esc(f.leger||f.url)}" alt="Final proof of your gear" referrerpolicy="no-referrer"></button>`:`<div class="mq" data-pdf="${i}"><p class="note">Loading your proof…</p></div>`)}).join('')}<p class="note">Tap the proof to enlarge it.</p></div>`;
const teintes=()=>`<div class="mq">${o.echantillon.map(f=>`<button type="button" class="vide" data-zoom aria-label="Enlarge the photo"><img src="${esc(f.leger||f.url)}" alt="Photo of the printed sample" referrerpolicy="no-referrer"></button>`).join('')}<p class="note">Tap the photo to enlarge it. A printed color is never exactly the same as on a screen. The photo also depends on the light and on your screen.</p></div>`;
const mine=()=>o.design&&o.design.url?`<details><summary>See the gear you created</summary><img src="${esc(o.design.url)}" alt="Your gear in the studio" loading="lazy" referrerpolicy="no-referrer"></details>`:'';
const left=()=>o.left===1?'You have 1 free change left.':o.left>1?`You have ${o.left} free changes left.`:'';

/* ---------- panneaux de réponse ---------- */
const dis=()=>busy?' disabled':'',area=(k,ph,max=2000)=>`<textarea id="${k}" data-f="${k}" maxlength="${max}" placeholder="${ph}"${dis()}>${esc(F[k])}</textarea>`;
const kitSel=all=>o.parTenue&&o.kits.length>1?`<label class="f">Which set? <select data-f="kit"${dis()}>${all?`<option value="0">${all}</option>`:''}${o.kits.filter(k=>!k.valide).map(k=>`<option value="${esc(k.kit)}"${+F.kit===k.kit?' selected':''}>Set ${esc(k.kit)} · ${esc(who(k))}</option>`).join('')}</select></label>`:'';
const photos=()=>`<div class="ph">${pics.map((p,i)=>`<div><img src="${p.url}" alt="Attached photo"><button type="button" data-rm="${i}" aria-label="Remove photo"${dis()}>✕</button></div>`).join('')}</div>${pics.length<3?`<label class="btn g sm">Add a photo<input type="file" id="pic" accept="image/*" multiple hidden${dis()}></label>`:''}<p class="note">${PHOTO}</p>`;
const end=(id,l)=>`<button type="button" class="btn full" id="${id}"${dis()}>${busy?'Sending…':l}</button><button type="button" class="lk" data-open=""${dis()}>Close</button>`;
const PANEL={
  valider:()=>`<h2>It's perfect</h2>${kitSel('All sets')}<label class="ck"><input type="checkbox" id="lu"${dis()}><span>I have checked the first name, the number, the sizes and the logos. Once I approve, I can no longer cancel my order or change the design. The workshop prints a sample, and I can still ask for a color correction.</span></label>${end('okValider','I approve my final proof')}`,
  couleurs_ok:()=>`<h2>I’m happy with the colors</h2><label class="ck"><input type="checkbox" id="lu"${dis()}><span>I have looked at every color. Once I approve, the gear goes into production and can no longer be changed.</span></label>${end('okTeintes','I approve the colors')}`,
  couleurs:()=>`<h2>Correct a color</h2><p>The workshop prints a new sample and you get a new photo. One color change is included, on top of your proof changes.</p><label class="f" for="texte">Which color, and how should we change it?</label>${area('texte','e.g. The red is too dark, make it brighter')}${end('okCouleurs','Send my request')}`,
  corriger:(only)=>`${only?'<h2>Report a workshop mistake</h2><p>A typo, a missing logo, a color that doesn\'t match your design: tell us where and the workshop makes a new proof. It doesn\'t count toward your changes.</p>':'<h2>Fix a detail</h2><p>A logo, a color, a position: tell us what to change and the workshop makes a new proof.</p>'}${kitSel('')}<label class="f" for="texte">What should we change?</label>${area('texte','e.g. Make the shoulder logo a bit bigger')}
    ${photos()}${only?'':`<label class="ck"><input type="checkbox" data-f="erreur"${F.erreur?' checked':''}${dis()}><span>It's a workshop mistake: a typo, a missing logo, a color that doesn't match my design. <small class="note">In that case, it doesn't count toward your changes.</small></span></label>${left()?`<p class="note">${left()}</p>`:''}`}${end('okCorriger','Send my request')}`,
  /* corrections épuisées : le détail reste ouvert pour une erreur de l'atelier, et les tailles pour tout le monde */
  erreur:()=>PANEL.corriger(true),
  infos:()=>`<h2>${can('corriger')?'Name, number or sizes':'Change a size'}</h2><p class="note">Changing only a size doesn't count as a change.</p>${o.kits.filter(k=>!k.valide).map(k=>`<fieldset>${o.kits.length>1?`<legend>Set ${esc(k.kit)}</legend>`:''}<div class="two">${can('corriger')?`<label class="f">First name <input type="text" maxlength="14" data-k="${esc(k.kit)}" data-n="name" value="${esc(info(k).name)}" autocomplete="off"${dis()}></label><label class="f">Number <input type="text" inputmode="numeric" maxlength="3" data-k="${esc(k.kit)}" data-n="num" value="${esc(info(k).num)}" autocomplete="off"${dis()}></label>`:''}
    ${k.items.map(([w])=>{const v=info(k).sizes[w],L=w==='Gloves'?GLOVES:SIZES;return`<label class="f">${esc(PART[w]||w)} <select data-k="${esc(k.kit)}" data-n="${esc(w)}"${dis()}>${(L.includes(v)?L:[v,...L]).map(z=>`<option${z===v?' selected':''}>${esc(z)}</option>`).join('')}</select></label>`}).join('')}</div></fieldset>`).join('')}${end('okInfos','Save my changes')}`,
  design:()=>`<h2>Change the design</h2><p>You go back to the studio with your set already loaded. Edit it or start from scratch. Your new design replaces the old one in this order, and the workshop makes a new proof.</p><p><b>Nothing to pay.</b> It counts as one change. ${left()}</p>${end('okDesign','Open the studio')}`,
  annuler:()=>`<h2>Cancel my order</h2><p>You have not approved your proof yet: we refund you in full.</p><label class="f" for="texte">Why? (optional)</label>${area('texte','e.g. He changed clubs')}<label class="ck"><input type="checkbox" id="lu"${dis()}><span>Yes, I want to cancel the whole order.</span></label>${end('okAnnuler','Request cancellation')}`,
  message:()=>`<h2>Write to us</h2><label class="f" for="texte">Your message</label>${area('texte','ex. Je voudrais une correction de plus')}${end('okMessage','Send')}`,
  probleme:()=>`<h2>Report a problem</h2><div class="ty" role="radiogroup" aria-label="What's the problem?">${[['perdu','I haven\'t received the package'],['defaut','There\'s a defect'],['difference','It\'s different from the proof I approved']].map(([k,l])=>`<label class="ck"><input type="radio" name="type" data-f="type" value="${k}"${F.type===k?' checked':''}${dis()}><span>${l}</span></label>`).join('')}</div><label class="f" for="texte">Explain in a few words</label>${area('texte','e.g. The left shoulder seam is open')}${F.type==='perdu'?'':photos()}<p class="note">A size picked by mistake can't be returned or exchanged.</p>${end('okProbleme','Send my report')}`};
/* prénom, numéro et tailles en cours de saisie */
const info=k=>{F.infos=F.infos||{};return F.infos[k.kit]=F.infos[k.kit]||{kit:k.kit,name:k.name||'',num:k.num||'',sizes:Object.fromEntries(k.items)}};
/* le prénom et le numéro seulement s'ils changent : une taille seule ne compte pas comme une correction */
const infos=()=>JSON.stringify(o.kits.filter(k=>!k.valide).map(k=>{const i=info(k),x={kit:k.kit,sizes:i.sizes};if(i.name.trim()!==(k.name||''))x.name=i.name.trim();if(i.num.trim()!==(k.num||''))x.num=i.num.trim();return x}));

/* le délai part de la dernière validation (o.valide, donnée par l'atelier), jamais de la commande. Durées : config.js */
const D=C.DELAYS,jour=t=>new Date(t).toLocaleDateString('en-US',{day:'numeric',month:'long'});
const quand=step=>{const ok=+o.valide,max=ok+D.afterMax*864e5;return step>=7?'':ok?max>Date.now()?`<p>You receive it between <b>${jour(ok+D.afterMin*864e5)}</b> and <b>${jour(max)}</b>.</p>`:'':step<4?`<p>You receive it ${D.afterMin} to ${D.afterMax} days after your last approval. The sooner you answer, the sooner it arrives.</p>`:''};
/* sous chaque étape, sa durée */
const DUR=['',D.bat?`within ${D.bat} days`:'','it\'s up to you',D.sample?`photo within ${D.sample} days, then it's up to you`:'it\'s up to you',`${D.fabMin} to ${D.fabMax} days`,`group shipment, then travel, ${D.shipMin} to ${D.shipMax+D.departMax} days`,`${D.homeMin} to ${D.homeMax} days`,''];

const sig=o=>[o.status,o.v,o.ech,o.suivi,o.mot].join('|');
function paint(){
  const ask=o.status==='bat_client',teinte=o.status==='ech_client',step=STEP[o.status],dead=o.status==='annulee',hors=o.status==='probleme',late=o.retard&&!dead,[t,p]=SAY[o.status]||FIRST,redo=/^(correction|correction_envoyee|design)$/.test(o.status),size=can('corriger')||can('taille'),B=(a,l,c='')=>can(a)?`<button type="button" class="btn full${c}" data-open="${a}">${l}</button>`:'';
  if(open&&!(can(open)||open==='infos'&&size))open='';
  seen=sig(o);
  box.innerHTML=`<div><h1>${t}</h1><p class="note">Order ${esc(o.ref)}${o.essai?' · essai':''}</p></div>
  ${msg?`<p class="ko" role="alert">${esc(msg)}</p>`:''}<p class="sub">${p}</p>
  ${late?`<p class="box me">${typeof o.retard==='string'?esc(o.retard):'The workshop is running a little late. We\'re chasing it up, you don\'t need to do anything.'}</p>`:''}
  ${o.mot?`<section class="box me"><h2>Our answer</h2><p class="cite">${esc(o.mot)}</p></section>`:''}
  ${dead||hors||step===undefined?'':`<ol class="fr" aria-hidden="true">${NAMES.map((_,i)=>`<li class="${i<step||step===7?'ok':i===step?'cur':''}"></li>`).join('')}</ol>`}
  ${o.preuves&&o.preuves.attente.length&&!dead?`<section class="box me"><h2>${o.preuves.attente.length>1?`We still need your proof of permission for ${esc(o.preuves.attente.join(', '))}`:`Your proof for ${esc(o.preuves.attente[0])} is missing`}</h2><p>Without the brand's permission, we can't print its logo.</p><a class="btn full" href="${esc(o.preuves.url)}">Send my proof</a></section>`:''}
  ${o.suivi&&step>=6?`<section class="box me"><h2>Tracking</h2><p><b>${esc(o.suivi)}</b></p></section>`:''}
  ${o.echantillon&&o.echantillon.length&&(teinte||step>=4)&&!dead?`<section class="box${teinte?' me':''}"><h2>${teinte?'Your printed colors':'The colors you approved'}</h2>${teintes()}</section>`:''}
  ${o.couleur&&/^ech/.test(o.status)?`<section class="box"><h2>${teinte?'You asked for':'Your request'}</h2><p class="cite">${esc(o.couleur)}</p></section>`:''}
  ${o.fichiers.length&&!redo&&!dead?`<section class="box${ask?' me':''}"><h2>${ask?'Your final proof':step>=3?'The proof you approved':'Your final proof'}</h2>${proof()}</section>`:''}
  ${o.demande&&(redo||ask)?`<section class="box"><h2>${redo?'Your request':'You asked for'}</h2><p class="cite">${esc(o.demande)}</p></section>`:''}
  ${redo&&o.fichiers.length?`<section class="box"><details><summary>See the proof already approved</summary>${proof()}</details></section>`:''}
  <section class="box"><h2>${ask?'To check':'Your gear'}</h2>${open==='infos'?PANEL.infos():`${kits()}${ask?'<p>And also: the colors, the sponsor logos and where they sit.</p>':''}${size?`<button type="button" class="btn g sm" data-open="infos">${can('corriger')?'Change the name, the number or a size':'Change a size'}</button>`:''}${mine()}`}</section>
  ${open&&open!=='infos'?`<section class="box me" id="panel">${PANEL[open]()}</section>`:['valider','couleurs_ok','couleurs','corriger','erreur','design','probleme','message','annuler'].some(can)?`<section class="box${ask||teinte?' me':''}">${ask||teinte?'<h2>What do you think?</h2>':''}${B('valider','It\'s perfect')}${B('couleurs_ok','I’m happy with the colors')}${B('couleurs','Correct a color',' g')}${teinte&&!can('couleurs')?'<p>You have used your color change. If a color still isn’t right, write to us and we will find a solution.</p>':''}${B('corriger','Fix a detail',' g')}${can('corriger')?'':B('erreur','Report a workshop mistake',' g')}${B('design','Change the design',' g')}${ask&&left()?`<p class="note">${left()}</p>`:''}${ask&&!o.left?'<p>You\'ve used your free changes. If the proof still isn\'t right, write to us: we\'ll find a solution.</p>':''}${B('probleme','Report a problem',' g')}${B('message','Write to us',' g')}${can('annuler')?'<button type="button" class="lk" data-open="annuler">Cancel my order</button><p class="note">Only possible until you approve your proof.</p>':''}</section>`:''}
  ${dead||hors||step===undefined?'':`<section class="box"><h2>The steps</h2>${late?'':quand(step)}<ol class="et">${NAMES.map((n,i)=>`<li class="${i<step||step===7?'ok':i===step?'cur':''}"${i===step?' aria-current="step"':''}><i aria-hidden="true">${i<step||step===7?'✓':i===step?'●':'○'}</i><span>${n}${DUR[i]&&i>=step?`<small>${DUR[i]}</small>`:''}</span></li>`).join('')}</ol></section>`}`;
  box.querySelectorAll('[data-zoom] img').forEach(i=>{const b=i.parentNode;i.onload=()=>b.classList.remove('vide');i.onerror=()=>{b.outerHTML='<p class="ko">The proof isn’t showing. Check your connection, then reload the page.</p>'}});
  box.querySelectorAll('[data-pdf]').forEach(pdf)}

/* les téléphones n'affichent pas un PDF dans une page : pdf.js (Mozilla, licence Apache 2.0, vendor/pdfjs) dessine chaque page */
const drawn={};      // pages déjà dessinées : ouvrir un panneau ne relance pas le lecteur
async function pdf(el){
  const f=o.fichiers[el.dataset.pdf],url=f.url,note=el.querySelector('.note'),lib=new URL((document.documentElement.lang==='en'?'../':'')+'vendor/pdfjs/',location.href).href;
  if(drawn[url]){note.before(...drawn[url]);note.remove();return}
  try{
    const L=[],{getDocument,GlobalWorkerOptions}=await import(lib+'pdf.min.mjs');GlobalWorkerOptions.workerSrc=lib+'pdf.worker.min.mjs';
    const d=await getDocument({url,isEvalSupported:false,standardFontDataUrl:lib+'standard_fonts/'}).promise;
    for(let n=1;n<=Math.min(d.numPages,10);n++){
      const page=await d.getPage(n),v=page.getViewport({scale:1}),viewport=page.getViewport({scale:Math.min(2000/Math.max(v.width,v.height),8)});      // 2 000 points : net au zoom, sous la limite des iPhone
      const c=document.createElement('canvas'),b=document.createElement('button');c.width=Math.round(viewport.width);c.height=Math.round(viewport.height);
      await page.render({canvasContext:c.getContext('2d'),viewport}).promise;
      b.type='button';b.dataset.zoom='';b.setAttribute('aria-label','Enlarge the proof');b.append(c);L.push(b);note.before(b)}
    drawn[url]=L;note.remove()
  }catch(e){console.error('PDF proof',e);note.outerHTML=`<a class="btn full" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open the proof (PDF)</a>`}}

async function load(){
  if(!tok())return none();
  try{o=await call();msg='';o?paint():none()}
  catch(e){console.warn('Order',e);if(o)return;box.innerHTML='<h1>My order</h1><p class="sub">Your order isn’t showing right now. It is safely saved. Check your connection, then try again.</p><button type="button" class="btn full" id="again">Try again</button>'}}
async function send(d,files){
  if(busy)return;busy=true;msg='';paint();
  const f=new FormData();f.set('v',o.v);f.set('ech',o.ech||0);Object.entries(d).forEach(([k,v])=>f.set(k,v));if(files)pics.forEach((p,i)=>f.append('photo',p.blob,`photo-${i+1}.jpg`));
  try{const r=await call(f);busy=false;if(!r)return none();o=r;clear()}
  catch(e){busy=false;console.warn('Order',e);
    if(e instanceof Stale){clear();try{o=await call()}catch(x){}if(!o)return none();msg='Your order changed in the meantime. See where it stands, then answer.'}
    else msg=e.code===429?'Too many messages in a row. Wait a little, then try again.':e.code===400&&e.said&&document.documentElement.lang==='fr'?e.said:'That didn\'t work. Check your connection and try again.'}
  paint();scrollTo(0,0)}
function clear(){open='';F={};pics.forEach(p=>URL.revokeObjectURL(p.url));pics=[]}
const need=(q,m)=>{const el=box.querySelector(q);let p=document.getElementById('manque');if(!p){p=document.createElement('p');p.id='manque';p.className='ko';p.setAttribute('role','alert')}(el.closest('.ck')||el).after(p);p.textContent=m;el.focus()};
/* photo réduite dans le téléphone : plus légère, et sans le lieu ni la date que l'appareil y écrit */
async function shrink(file){
  const url=URL.createObjectURL(file);
  try{const i=new Image();i.src=url;await i.decode();const k=Math.min(1,2000/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);
    const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));if(!blob)throw new Error('unreadable photo');return{blob,url:URL.createObjectURL(blob)}}
  finally{URL.revokeObjectURL(url)}}
const text=()=>String(F.texte||'').trim(),kit=()=>{const s=box.querySelector('[data-f=kit]');return s?s.value:0};
const GO={
  okValider:()=>document.getElementById('lu').checked?send({do:'valider',lu:1,kit:kit()}):need('#lu','Tick the box first.'),
  okTeintes:()=>document.getElementById('lu').checked?send({do:'couleurs_ok',lu:1}):need('#lu','Tick the box first.'),
  okCouleurs:()=>text()?send({do:'couleurs',texte:text()}):need('#texte','Tell us which color to change.'),
  okCorriger:()=>text()?send({do:'corriger',texte:text(),kit:kit(),...(F.erreur||open==='erreur'?{erreur:1}:{})},true):need('#texte','Tell us what to change.'),
  okInfos:()=>o.kits.some(k=>!k.valide&&(info(k).name.trim()!==(k.name||'')||info(k).num.trim()!==(k.num||'')||k.items.some(([w,z])=>info(k).sizes[w]!==z)))?send({do:'corriger',infos:infos()}):need('#okInfos','You haven\'t changed anything.'),
  okAnnuler:()=>document.getElementById('lu').checked?send({do:'annuler',texte:text()}):need('#lu','Tick the box first.'),
  okMessage:()=>text()?send({do:'message',texte:text()}):need('#texte','Write your message.'),
  okProbleme:()=>!F.type?need('.ty input','Pick the problem.'):text()?send({do:'probleme',type:F.type,texte:text()},F.type!=='perdu'):need('#texte','Explain in a few words.'),
  okDesign:async()=>{if(busy)return;busy=true;paint();try{await HKRefaire.open({tok:tok(),v:o.v,ref:o.ref,design:o.design&&o.design.id||'',kits:o.kits,preuves:o.preuves})}catch(e){console.warn('Studio',e);busy=false;msg='The studio won\'t open. If you\'re in private browsing, leave it, then try again.';paint()}}};
box.addEventListener('input',e=>{const t=e.target,d=t.dataset,m=document.getElementById('manque');if(m)m.remove();if(d.k){const k=info(o.kits.find(k=>String(k.kit)===d.k));if(d.n==='name'||d.n==='num')k[d.n]=d.n==='num'?t.value=t.value.replace(/\D/g,''):t.value;else k.sizes[d.n]=t.value}
  else if(d.f){F[d.f]=t.type==='checkbox'?t.checked:t.value;if(d.f==='type'){paint();const r=box.querySelector('.ty input:checked');if(r)r.focus()}}});
box.addEventListener('change',async e=>{if(e.target.id!=='pic')return;const L=[...e.target.files].slice(0,3-pics.length);let bad=false;
  for(const f of L)try{pics.push(await shrink(f))}catch(x){bad=true}
  paint();if(bad)need('#texte','One photo can\'t be read. Try another one.')});
box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if('zoom' in b.dataset){const s=b.firstChild,c=s.cloneNode();if(s.tagName==='CANVAS')c.getContext('2d').drawImage(s,0,0);zoom.lastElementChild.replaceChildren(c);zoom.showModal();zoom.scrollTo((zoom.scrollWidth-zoom.clientWidth)/2,0)}
  else if('open' in b.dataset){const was=open;clear();open=b.dataset.open;msg='';paint();const h=box.querySelector(open==='infos'||was==='infos'?'[data-k],[data-open=infos]':'#panel h2,[data-open]');if(h){h.closest('.box').scrollIntoView({block:'start',behavior:'smooth'})}}
  else if(b.dataset.rm){const[p]=pics.splice(+b.dataset.rm,1);URL.revokeObjectURL(p.url);paint()}
  else if(b.id==='again')load();
  else if(GO[b.id])GO[b.id]()});
zoom.addEventListener('click',e=>{if(e.target.closest('#close')||!e.target.closest('img,canvas'))zoom.close()});
/* de retour sur la page : on regarde si l'étape a changé, sans toucher à ce qu'il est en train d'écrire */
async function fresh(){if(!o||busy||zoom.open||open)return;try{const r=await call();if(r&&!busy&&!open&&sig(r)!==seen){o=r;msg='';paint()}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)fresh()});setInterval(()=>{if(!document.hidden)fresh()},60000);
addEventListener('pageshow',e=>{if(e.persisted)fresh()});addEventListener('hashchange',()=>{o=null;clear();load()});
addEventListener('pageshow',e=>{if(e.persisted&&busy){busy=false;clear();load()}});if(A.OPEN)document.getElementById('acc').hidden=false;
load();
})();
