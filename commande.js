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
const NAMES=['Commande payée','Maquette finale en préparation','Maquette finale à valider','Couleurs à approuver','Fabrication','Contrôle qualité','En route vers toi','Livrée'];
const SAY={bat_client:['Ta maquette finale est prête','C’est ta tenue telle qu’elle sera imprimée. Regarde chaque détail, puis réponds en bas de la page. Rien n’est fabriqué avant.'],
  correction:['Ta demande est bien reçue','On la transmet à l’atelier. La nouvelle maquette arrivera ici, sur cette même page.'],
  correction_envoyee:['L’atelier corrige ta maquette','La nouvelle maquette arrivera ici, sur cette même page.'],
  design:['Ton nouveau design est bien reçu','Il remplace l’ancien. L’atelier prépare une nouvelle maquette, elle arrivera ici, sur cette même page.'],
  echantillon:['Maquette validée, merci !','L’atelier imprime un petit échantillon, pour te montrer tes vraies couleurs. La photo arrivera ici, sur cette même page.'],
  ech_client:['Voici tes vraies couleurs','L’atelier a imprimé un petit échantillon de ta tenue. Regarde la photo, puis réponds en bas de la page. Rien n’est fabriqué avant.'],
  ech_correction:['Ta correction de couleur est bien reçue','L’atelier imprime un nouvel échantillon. La photo arrivera ici, sur cette même page.'],
  bat_valide:['Tout est validé, merci !','On lance la fabrication, et le délai de livraison démarre.'],
  fabrication:['Ta tenue est en fabrication','L’atelier fabrique ta tenue d’après la maquette que tu as validée.'],
  expediee:['Ta tenue est terminée','Elle arrive chez nous pour le contrôle, puis on te l’envoie.'],
  recue:['On contrôle ta tenue','Elle est chez nous. On vérifie tout avant de te l’envoyer.'],
  envoyee_client:['Ta tenue est en route','Plus que quelques jours avant de l’essayer.'],
  livree:['Ta tenue est livrée','Bonne course !'],
  annulation:['Ta demande d’annulation est bien reçue','Rien n’est lancé en fabrication. On te répond très vite.'],
  probleme:['Ton signalement est bien reçu','On regarde ça et on te répond ici, sur cette même page.'],
  annulee:['Cette commande est annulée','Une question ? Écris-nous.']};
const FIRST=['Ta maquette finale est en préparation','L’atelier dessine ta tenue. Dès que la maquette est prête, elle s’affiche ici.'];
const PART={Jersey:'Maillot',Pants:'Pantalon',Gloves:'Gants','Sleeveless jacket':'Veste sans manches',Windbreaker:'Coupe-vent'};
/* les mêmes tailles que le studio (app.js) */
const SIZES=['4 ans','6 ans','8 ans','10 ans','12 ans','14 ans','16 ans'],GLOVES=['3XS (4-5 ans)','2XS (6-7 ans)','XS (8-9 ans)','S (10-11 ans)','M (12-13 ans)','L (14-16 ans)'];
const PHOTO='3 photos au plus. Elles servent seulement à traiter ta commande, sont gardées en Europe, puis effacées 90 jours après la fin de ta commande. L’atelier peut les voir si c’est utile pour corriger. Ne montre pas le visage de ton enfant.';
let o=null,busy=false,msg='',open='',F={},pics=[],seen='';      // open : panneau ouvert ; F : ce qu'il écrit ; pics : photos choisies
const tok=()=>(/^#([0-9a-f]{40})$/.exec(location.hash)||[])[1];
class Stale extends Error{}

async function call(d){
  const r=await fetch(API+tok(),d?{method:'POST',body:d}:{});
  if(r.status===404)return null;
  if(r.status===409)throw new Stale();
  if(!r.ok){const e=new Error('HTTP '+r.status);e.code=r.status;e.said=((await r.json().catch(()=>0))||{}).error;throw e}
  return r.json()}
const can=a=>(o.actions||[]).includes(a),who=k=>[k.name,k.num&&'#'+k.num].filter(Boolean).join(' ')||'Tenue '+k.kit;
const none=()=>{o=null;box.innerHTML='<h1>Commande introuvable</h1><p class="sub">Le lien est incomplet ou trop ancien. Ouvre celui de ton dernier e-mail.</p><a class="btn full" href="./">Retour à l’accueil</a>'};
const kits=()=>`<div class="vu">${o.kits.map(k=>`<dl>${o.kits.length>1?`<dt>Tenue ${esc(k.kit)}</dt><dd>${k.valide?'<span class="ok">Validée ✓</span>':'&nbsp;'}</dd>`:''}<dt>Prénom</dt><dd>${esc(k.name||'aucun')}</dd><dt>Numéro</dt><dd>${esc(k.num||'aucun')}</dd>${k.items.map(([w,z])=>`<dt>${esc(PART[w]||w)}</dt><dd>${esc(z)}</dd>`).join('')}</dl>`).join('')}</div>`;
const proof=()=>`<div class="mq">${o.fichiers.map((f,i)=>{const k=o.parTenue&&o.kits.find(k=>k.kit===f.kit);return(k?`<h3>Tenue ${esc(k.kit)} · ${esc(who(k))}${k.valide?' <span class="ok">✓</span>':''}</h3>`:'')+(f.kind==='img'?`<button type="button" class="vide" data-zoom aria-label="Agrandir la maquette"><img src="${esc(f.leger||f.url)}" alt="Maquette finale de ta tenue" referrerpolicy="no-referrer"></button>`:`<div class="mq" data-pdf="${i}"><p class="note">Chargement de la maquette…</p></div>`)}).join('')}<p class="note">Touche la maquette pour l’agrandir.</p></div>`;
const teintes=()=>`<div class="mq">${o.echantillon.map(f=>`<button type="button" class="vide" data-zoom aria-label="Agrandir la photo"><img src="${esc(f.leger||f.url)}" alt="Photo de l’échantillon imprimé" referrerpolicy="no-referrer"></button>`).join('')}<p class="note">Touche la photo pour l’agrandir. Une couleur imprimée n’est jamais tout à fait la même que sur un écran. La photo dépend aussi de la lumière et de ton écran.</p></div>`;
const mine=()=>o.design&&o.design.url?`<details><summary>Revoir la tenue que tu as créée</summary><img src="${esc(o.design.url)}" alt="Ta tenue dans le studio" loading="lazy" referrerpolicy="no-referrer"></details>`:'';
const left=()=>o.left===1?'Il te reste 1 correction gratuite.':o.left>1?`Il te reste ${o.left} corrections gratuites.`:'';

/* ---------- panneaux de réponse ---------- */
const dis=()=>busy?' disabled':'',area=(k,ph,max=2000)=>`<textarea id="${k}" data-f="${k}" maxlength="${max}" placeholder="${ph}"${dis()}>${esc(F[k])}</textarea>`;
const kitSel=all=>o.parTenue&&o.kits.length>1?`<label class="f">Pour quelle tenue ? <select data-f="kit"${dis()}>${all?`<option value="0">${all}</option>`:''}${o.kits.filter(k=>!k.valide).map(k=>`<option value="${esc(k.kit)}"${+F.kit===k.kit?' selected':''}>Tenue ${esc(k.kit)} · ${esc(who(k))}</option>`).join('')}</select></label>`:'';
const photos=()=>`<div class="ph">${pics.map((p,i)=>`<div><img src="${p.url}" alt="Photo jointe"><button type="button" data-rm="${i}" aria-label="Retirer la photo"${dis()}>✕</button></div>`).join('')}</div>${pics.length<3?`<label class="btn g sm">Ajouter une photo<input type="file" id="pic" accept="image/*" multiple hidden${dis()}></label>`:''}<p class="note">${PHOTO}</p>`;
const end=(id,l)=>`<button type="button" class="btn full" id="${id}"${dis()}>${busy?'Envoi…':l}</button><button type="button" class="lk" data-open=""${dis()}>Fermer</button>`;
const PANEL={
  valider:()=>`<h2>C’est parfait</h2>${kitSel('Toutes les tenues')}<label class="ck"><input type="checkbox" id="lu"${dis()}><span>J’ai vérifié le prénom, le numéro, les tailles et les logos. Après ma validation, je ne peux plus annuler ma commande ni changer le design. L’atelier imprime un échantillon, et je peux encore faire corriger une couleur.</span></label>${end('okValider','Je valide ma maquette finale')}`,
  couleurs_ok:()=>`<h2>Les couleurs me vont</h2><label class="ck"><input type="checkbox" id="lu"${dis()}><span>J’ai regardé chaque couleur. Après mon accord, la tenue part en fabrication et ne peut plus être changée.</span></label>${end('okTeintes','J’approuve les couleurs')}`,
  couleurs:()=>`<h2>Corriger une couleur</h2><p>L’atelier imprime un nouvel échantillon et tu revois une photo. Une correction de couleur est comprise, en plus de tes corrections de maquette.</p><label class="f" for="texte">Quelle couleur, et comment la changer ?</label>${area('texte','ex. Le rouge est trop foncé, plus vif')}${end('okCouleurs','Envoyer ma demande')}`,
  corriger:(only)=>`${only?'<h2>Signaler une erreur de l’atelier</h2><p>Une faute, un logo oublié, une couleur différente de ton design : dis-nous où, l’atelier refait la maquette. Ça ne compte pas dans tes corrections.</p>':'<h2>Corriger un détail</h2><p>Un logo, une couleur, un placement : écris ce qu’il faut changer, l’atelier refait la maquette.</p>'}${kitSel('')}<label class="f" for="texte">Qu’est-ce qu’il faut changer ?</label>${area('texte','ex. Le logo de l’épaule un peu plus grand')}
    ${photos()}${only?'':`<label class="ck"><input type="checkbox" data-f="erreur"${F.erreur?' checked':''}${dis()}><span>C’est une erreur de l’atelier : une faute, un logo oublié, une couleur différente de mon design. <small class="note">Dans ce cas, ça ne compte pas dans tes corrections.</small></span></label>${left()?`<p class="note">${left()}</p>`:''}`}${end('okCorriger','Envoyer ma demande')}`,
  /* corrections épuisées : le détail reste ouvert pour une erreur de l'atelier, et les tailles pour tout le monde */
  erreur:()=>PANEL.corriger(true),
  infos:()=>`<h2>${can('corriger')?'Prénom, numéro ou tailles':'Changer une taille'}</h2><p class="note">Changer seulement une taille ne compte pas comme une correction.</p>${o.kits.filter(k=>!k.valide).map(k=>`<fieldset>${o.kits.length>1?`<legend>Tenue ${esc(k.kit)}</legend>`:''}<div class="two">${can('corriger')?`<label class="f">Prénom <input type="text" maxlength="14" data-k="${esc(k.kit)}" data-n="name" value="${esc(info(k).name)}" autocomplete="off"${dis()}></label><label class="f">Numéro <input type="text" inputmode="numeric" maxlength="3" data-k="${esc(k.kit)}" data-n="num" value="${esc(info(k).num)}" autocomplete="off"${dis()}></label>`:''}
    ${k.items.map(([w])=>{const v=info(k).sizes[w],L=w==='Gloves'?GLOVES:SIZES;return`<label class="f">${esc(PART[w]||w)} <select data-k="${esc(k.kit)}" data-n="${esc(w)}"${dis()}>${(L.includes(v)?L:[v,...L]).map(z=>`<option${z===v?' selected':''}>${esc(z)}</option>`).join('')}</select></label>`}).join('')}</div></fieldset>`).join('')}${end('okInfos','Enregistrer mes changements')}`,
  design:()=>`<h2>Changer de design</h2><p>Tu retournes au studio avec ta tenue déjà chargée. Tu la modifies ou tu repars de zéro. Ton nouveau design remplace l’ancien dans cette commande, et l’atelier refait la maquette.</p><p><b>Rien à payer.</b> Ça compte comme une correction. ${left()}</p>${end('okDesign','Ouvrir le studio')}`,
  annuler:()=>`<h2>Annuler ma commande</h2><p>Ta maquette n’est pas encore validée : on te rembourse en entier.</p><label class="f" for="texte">Pourquoi ? (facultatif)</label>${area('texte','ex. Il a changé de club')}<label class="ck"><input type="checkbox" id="lu"${dis()}><span>Oui, je veux annuler toute la commande.</span></label>${end('okAnnuler','Demander l’annulation')}`,
  message:()=>`<h2>Nous écrire</h2><label class="f" for="texte">Ton message</label>${area('texte','ex. Je voudrais une correction de plus')}${end('okMessage','Envoyer')}`,
  probleme:()=>`<h2>Signaler un problème</h2><div class="ty" role="radiogroup" aria-label="Quel est le problème ?">${[['perdu','Je n’ai pas reçu le colis'],['defaut','Il y a un défaut'],['difference','C’est différent de la maquette validée']].map(([k,l])=>`<label class="ck"><input type="radio" name="type" data-f="type" value="${k}"${F.type===k?' checked':''}${dis()}><span>${l}</span></label>`).join('')}</div><label class="f" for="texte">Explique en quelques mots</label>${area('texte','ex. La couture de l’épaule gauche est ouverte')}${F.type==='perdu'?'':photos()}<p class="note">Une taille choisie par erreur n’est ni reprise ni échangée.</p>${end('okProbleme','Envoyer mon signalement')}`};
/* prénom, numéro et tailles en cours de saisie */
const info=k=>{F.infos=F.infos||{};return F.infos[k.kit]=F.infos[k.kit]||{kit:k.kit,name:k.name||'',num:k.num||'',sizes:Object.fromEntries(k.items)}};
/* le prénom et le numéro seulement s'ils changent : une taille seule ne compte pas comme une correction */
const infos=()=>JSON.stringify(o.kits.filter(k=>!k.valide).map(k=>{const i=info(k),x={kit:k.kit,sizes:i.sizes};if(i.name.trim()!==(k.name||''))x.name=i.name.trim();if(i.num.trim()!==(k.num||''))x.num=i.num.trim();return x}));

/* le délai part de la dernière validation (o.valide, donnée par l'atelier), jamais de la commande. Durées : config.js */
const D=C.DELAYS,jour=t=>new Date(t).toLocaleDateString('fr-FR',{day:'numeric',month:'long'});
const quand=step=>{const ok=+o.valide,max=ok+D.afterMax*864e5;return step>=7?'':ok?max>Date.now()?`<p>Tu la reçois entre le <b>${jour(ok+D.afterMin*864e5)}</b> et le <b>${jour(max)}</b>.</p>`:'':step<4?`<p>Tu la reçois ${D.afterMin} à ${D.afterMax} jours après ta dernière validation. Plus tu réponds vite, plus vite elle arrive.</p>`:''};
/* sous chaque étape, sa durée */
const DUR=['',D.bat?`sous ${D.bat} jours`:'','c’est toi qui décides',D.sample?`photo sous ${D.sample} jours, puis c’est toi qui décides`:'c’est toi qui décides',`${D.fabMin} à ${D.fabMax} jours`,`envoi groupé puis voyage, ${D.shipMin} à ${D.shipMax+D.departMax} jours`,`${D.homeMin} à ${D.homeMax} jours`,''];

const sig=o=>[o.status,o.v,o.ech,o.suivi,o.mot].join('|');
function paint(){
  const ask=o.status==='bat_client',teinte=o.status==='ech_client',step=STEP[o.status],dead=o.status==='annulee',hors=o.status==='probleme',late=o.retard&&!dead,[t,p]=SAY[o.status]||FIRST,redo=/^(correction|correction_envoyee|design)$/.test(o.status),size=can('corriger')||can('taille'),B=(a,l,c='')=>can(a)?`<button type="button" class="btn full${c}" data-open="${a}">${l}</button>`:'';
  if(open&&!(can(open)||open==='infos'&&size))open='';
  seen=sig(o);
  box.innerHTML=`<div><h1>${t}</h1><p class="note">Commande ${esc(o.ref)}${o.essai?' · essai':''}</p></div>
  ${msg?`<p class="ko" role="alert">${esc(msg)}</p>`:''}<p class="sub">${p}</p>
  ${late?`<p class="box me">${typeof o.retard==='string'?esc(o.retard):'L’atelier a un peu de retard. On le relance, tu n’as rien à faire.'}</p>`:''}
  ${o.mot?`<section class="box me"><h2>Notre réponse</h2><p class="cite">${esc(o.mot)}</p></section>`:''}
  ${dead||hors||step===undefined?'':`<ol class="fr" aria-hidden="true">${NAMES.map((_,i)=>`<li class="${i<step||step===7?'ok':i===step?'cur':''}"></li>`).join('')}</ol>`}
  ${o.preuves&&o.preuves.attente.length&&!dead?`<section class="box me"><h2>${o.preuves.attente.length>1?`Il manque tes preuves pour ${esc(o.preuves.attente.join(', '))}`:`Il manque ta preuve pour ${esc(o.preuves.attente[0])}`}</h2><p>Sans l’accord de la marque, on ne peut pas imprimer son logo.</p><a class="btn full" href="${esc(o.preuves.url)}">Envoyer ma preuve</a></section>`:''}
  ${o.suivi&&step>=6?`<section class="box me"><h2>Suivi du colis</h2><p><b>${esc(o.suivi)}</b></p></section>`:''}
  ${o.echantillon&&o.echantillon.length&&(teinte||step>=4)&&!dead?`<section class="box${teinte?' me':''}"><h2>${teinte?'Tes couleurs imprimées':'Les couleurs que tu as approuvées'}</h2>${teintes()}</section>`:''}
  ${o.couleur&&/^ech/.test(o.status)?`<section class="box"><h2>${teinte?'Tu avais demandé':'Ta demande'}</h2><p class="cite">${esc(o.couleur)}</p></section>`:''}
  ${o.fichiers.length&&!redo&&!dead?`<section class="box${ask?' me':''}"><h2>${ask?'Ta maquette finale':step>=3?'La maquette que tu as validée':'Ta maquette finale'}</h2>${proof()}</section>`:''}
  ${o.demande&&(redo||ask)?`<section class="box"><h2>${redo?'Ta demande':'Tu avais demandé'}</h2><p class="cite">${esc(o.demande)}</p></section>`:''}
  ${redo&&o.fichiers.length?`<section class="box"><details><summary>Revoir la maquette déjà validée</summary>${proof()}</details></section>`:''}
  <section class="box"><h2>${ask?'À vérifier':'Ta tenue'}</h2>${open==='infos'?PANEL.infos():`${kits()}${ask?'<p>Et aussi : les couleurs, les logos des sponsors et leur place.</p>':''}${size?`<button type="button" class="btn g sm" data-open="infos">${can('corriger')?'Changer le prénom, le numéro ou une taille':'Changer une taille'}</button>`:''}${mine()}`}</section>
  ${open&&open!=='infos'?`<section class="box me" id="panel">${PANEL[open]()}</section>`:['valider','couleurs_ok','couleurs','corriger','erreur','design','probleme','message','annuler'].some(can)?`<section class="box${ask||teinte?' me':''}">${ask||teinte?'<h2>Qu’en penses-tu ?</h2>':''}${B('valider','C’est parfait')}${B('couleurs_ok','Les couleurs me vont')}${B('couleurs','Corriger une couleur',' g')}${teinte&&!can('couleurs')?'<p>Tu as utilisé ta correction de couleur. Si une couleur ne te va toujours pas, écris-nous : on trouve une solution.</p>':''}${B('corriger','Corriger un détail',' g')}${can('corriger')?'':B('erreur','Signaler une erreur de l’atelier',' g')}${B('design','Changer de design',' g')}${ask&&left()?`<p class="note">${left()}</p>`:''}${ask&&!o.left?'<p>Tu as utilisé tes corrections gratuites. Si la maquette ne te convient toujours pas, écris-nous : on trouve une solution.</p>':''}${B('probleme','Signaler un problème',' g')}${B('message','Nous écrire',' g')}${can('annuler')?'<button type="button" class="lk" data-open="annuler">Annuler ma commande</button><p class="note">Possible seulement tant que tu n’as pas validé ta maquette.</p>':''}</section>`:''}
  ${dead||hors||step===undefined?'':`<section class="box"><h2>Les étapes</h2>${late?'':quand(step)}<ol class="et">${NAMES.map((n,i)=>`<li class="${i<step||step===7?'ok':i===step?'cur':''}"${i===step?' aria-current="step"':''}><i aria-hidden="true">${i<step||step===7?'✓':i===step?'●':'○'}</i><span>${n}${DUR[i]&&i>=step?`<small>${DUR[i]}</small>`:''}</span></li>`).join('')}</ol></section>`}`;
  box.querySelectorAll('[data-zoom] img').forEach(i=>{const b=i.parentNode;i.onload=()=>b.classList.remove('vide');i.onerror=()=>{b.outerHTML='<p class="ko">La maquette ne s’affiche pas. Vérifie ton réseau, puis recharge la page.</p>'}});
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
      b.type='button';b.dataset.zoom='';b.setAttribute('aria-label','Agrandir la maquette');b.append(c);L.push(b);note.before(b)}
    drawn[url]=L;note.remove()
  }catch(e){console.error('Maquette PDF',e);note.outerHTML=`<a class="btn full" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Ouvrir la maquette (PDF)</a>`}}

async function load(){
  if(!tok())return none();
  try{o=await call();msg='';o?paint():none()}
  catch(e){console.warn('Commande',e);if(o)return;box.innerHTML='<h1>Ma commande</h1><p class="sub">Ta commande ne s’affiche pas pour l’instant. Elle est bien enregistrée. Vérifie ton réseau, puis réessaie.</p><button type="button" class="btn full" id="again">Réessayer</button>'}}
async function send(d,files){
  if(busy)return;busy=true;msg='';paint();
  const f=new FormData();f.set('v',o.v);f.set('ech',o.ech||0);Object.entries(d).forEach(([k,v])=>f.set(k,v));if(files)pics.forEach((p,i)=>f.append('photo',p.blob,`photo-${i+1}.jpg`));
  try{const r=await call(f);busy=false;if(!r)return none();o=r;clear()}
  catch(e){busy=false;console.warn('Commande',e);
    if(e instanceof Stale){clear();try{o=await call()}catch(x){}if(!o)return none();msg='Ta commande a changé entre-temps. Regarde où elle en est, puis réponds.'}
    else msg=e.code===429?'Trop d’envois d’affilée. Attends un peu, puis réessaie.':e.code===400&&e.said&&document.documentElement.lang==='fr'?e.said:'Ça n’a pas marché. Vérifie ton réseau et réessaie.'}
  paint();scrollTo(0,0)}
function clear(){open='';F={};pics.forEach(p=>URL.revokeObjectURL(p.url));pics=[]}
const need=(q,m)=>{const el=box.querySelector(q);let p=document.getElementById('manque');if(!p){p=document.createElement('p');p.id='manque';p.className='ko';p.setAttribute('role','alert')}(el.closest('.ck')||el).after(p);p.textContent=m;el.focus()};
/* photo réduite dans le téléphone : plus légère, et sans le lieu ni la date que l'appareil y écrit */
async function shrink(file){
  const url=URL.createObjectURL(file);
  try{const i=new Image();i.src=url;await i.decode();const k=Math.min(1,2000/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);
    const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));if(!blob)throw new Error('photo illisible');return{blob,url:URL.createObjectURL(blob)}}
  finally{URL.revokeObjectURL(url)}}
const text=()=>String(F.texte||'').trim(),kit=()=>{const s=box.querySelector('[data-f=kit]');return s?s.value:0};
const GO={
  okValider:()=>document.getElementById('lu').checked?send({do:'valider',lu:1,kit:kit()}):need('#lu','Coche la case d’abord.'),
  okTeintes:()=>document.getElementById('lu').checked?send({do:'couleurs_ok',lu:1}):need('#lu','Coche la case d’abord.'),
  okCouleurs:()=>text()?send({do:'couleurs',texte:text()}):need('#texte','Écris quelle couleur changer.'),
  okCorriger:()=>text()?send({do:'corriger',texte:text(),kit:kit(),...(F.erreur||open==='erreur'?{erreur:1}:{})},true):need('#texte','Écris ce qu’il faut changer.'),
  okInfos:()=>o.kits.some(k=>!k.valide&&(info(k).name.trim()!==(k.name||'')||info(k).num.trim()!==(k.num||'')||k.items.some(([w,z])=>info(k).sizes[w]!==z)))?send({do:'corriger',infos:infos()}):need('#okInfos','Tu n’as rien changé.'),
  okAnnuler:()=>document.getElementById('lu').checked?send({do:'annuler',texte:text()}):need('#lu','Coche la case d’abord.'),
  okMessage:()=>text()?send({do:'message',texte:text()}):need('#texte','Écris ton message.'),
  okProbleme:()=>!F.type?need('.ty input','Choisis le problème.'):text()?send({do:'probleme',type:F.type,texte:text()},F.type!=='perdu'):need('#texte','Explique en quelques mots.'),
  okDesign:async()=>{if(busy)return;busy=true;paint();try{await HKRefaire.open({tok:tok(),v:o.v,ref:o.ref,design:o.design&&o.design.id||'',kits:o.kits,preuves:o.preuves})}catch(e){console.warn('Studio',e);busy=false;msg='Le studio ne s’ouvre pas. Si tu es en navigation privée, quitte-la, puis réessaie.';paint()}}};
box.addEventListener('input',e=>{const t=e.target,d=t.dataset,m=document.getElementById('manque');if(m)m.remove();if(d.k){const k=info(o.kits.find(k=>String(k.kit)===d.k));if(d.n==='name'||d.n==='num')k[d.n]=d.n==='num'?t.value=t.value.replace(/\D/g,''):t.value;else k.sizes[d.n]=t.value}
  else if(d.f){F[d.f]=t.type==='checkbox'?t.checked:t.value;if(d.f==='type'){paint();const r=box.querySelector('.ty input:checked');if(r)r.focus()}}});
box.addEventListener('change',async e=>{if(e.target.id!=='pic')return;const L=[...e.target.files].slice(0,3-pics.length);let bad=false;
  for(const f of L)try{pics.push(await shrink(f))}catch(x){bad=true}
  paint();if(bad)need('#texte','Une photo est illisible. Essaie avec une autre.')});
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
