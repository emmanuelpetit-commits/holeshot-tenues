/* Ce qui se passe après la commande : la liste des étapes, qui fait quoi, et le calcul de la date de réception.
   Une seule source pour les durées : DELAYS dans config.js. Une durée encore inconnue (null) s'affiche « durée bientôt confirmée », jamais un chiffre inventé.
   Le délai de livraison part du jour où le client valide sa maquette, pas de la commande (décisions du 23/12 et du 28/12).
   Lu aussi par seo/build.mjs, sans navigateur : aucun accès à la page avant la partie « accueil ». */
(()=>{
const C=window.HK_CONFIG,D=C.DELAYS;
const range=(a,b)=>`${a} à ${b} jours`,tbc='<i class="tbc">durée bientôt confirmée</i>';
const sous=n=>n?`sous ${n} jours`:tbc;
const after=range(D.afterMin,D.afterMax);
/* [à toi ?, visuel (img/etapes), titre, quelques mots, durée]. L'échantillon n'existe plus et la vidéo de contrôle reste interne (28/12) */
const AVANT=[
  [1,'commande.webp','Tu commandes','Ton design part à l’atelier.','tout de suite'],
  [0,'maquette.webp','On prépare ta maquette','Une vraie personne met ta tenue à plat, prête à imprimer.',sous(D.bat)],
  [1,'valider.webp','Tu dis oui',`${C.MAX_BAT_REVISIONS} corrections gratuites. Jusque-là, tu peux annuler.`,'quand tu veux']];
/* l'attente du départ groupé (0 à departMax) est comptée dans le voyage */
const TRIP=[D.shipMin,D.shipMax+D.departMax];
const APRES=[
  [0,'fabriquer.webp','On fabrique ta tenue','Impression, découpe, couture.',range(D.fabMin,D.fabMax)],
  [0,'voyage.svg','Elle voyage jusqu’à nous','Un départ groupé toutes les 2 semaines.',range(...TRIP)],
  [0,'recevoir.webp','On te l’envoie','On la vérifie, puis tu reçois ton numéro de suivi.',range(D.homeMin,D.homeMax)]];
/* la page adulte montre la même chose sur une tenue adulte */
const DIR=typeof document!=='undefined'&&document.body.classList.contains('adu')?'/img/adulte/etapes/':'/img/etapes/',vis=f=>(f.endsWith('.svg')?'/img/etapes/':DIR)+f;
const li=(s,i,n)=>`<li${s[0]?' class="toi"':''}><div class="et-i"><img src="${vis(s[1])}" alt="" width="800" height="640" loading="lazy" decoding="async"><span><i>${n+i}</i>${s[0]?'À toi':'À nous'}</span></div><div class="et-x"><h4>${s[2]}</h4><p>${s[3]}</p><b>${s[4]}</b></div></li>`;
const list=()=>`<h3>D’abord, tu dis oui</h3><ol class="etl">${AVANT.map((s,i)=>li(s,i,1)).join('')}</ol>
<div class="et-go"><span>Ton oui lance le délai. Elle est chez toi en</span><b>${after}</b></div>
<h3>Ensuite, on s’occupe de tout</h3><ol class="etl" start="${AVANT.length+1}">${APRES.map((s,i)=>li(s,i,AVANT.length+1)).join('')}</ol>`;
/* le calcul, en barres : chaque durée commence où la précédente finit, au plus long */
const sum=()=>{let x=0;return`<ul class="et-b">${[['Fabrication',D.fabMin,D.fabMax],['Voyage, départ groupé compris',...TRIP],['Envoi chez toi',D.homeMin,D.homeMax]].map(r=>{const l=x;x+=r[2];return`<li><span>${r[0]}</span><b>${range(r[1],r[2])}</b><i style="margin-left:${(l/D.afterMax*100).toFixed(1)}%;width:${(r[2]/D.afterMax*100).toFixed(1)}%"></i></li>`}).join('')}<li class="et-t"><span>Total après ton oui</span><b>${after}</b></li></ul>
<p class="note">${D.before?`Avant, compte jusqu’à ${D.before} jours pour la maquette, plus le temps que tu prends pour répondre. Une correction ajoute quelques jours.`:'Avant, il faut ajouter la maquette et le temps que tu prends pour répondre. Une correction ajoute quelques jours.'}</p>`};
const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
/* course : dernier jour pour valider, et ce qu'on peut en dire aujourd'hui */
const race=(date,now=Date.now())=>{const r=new Date(date+'T23:59:00'),last=add(r,-D.afterMax);return{last,state:add(now,(D.before||0)+D.afterMin)>r?'non':add(now,D.before||0)>last?'juste':'oui'}};
window.HKEtapes={list,sum,after,sous,race,min:from=>add(from,D.afterMin),max:from=>add(from,D.afterMax)};

/* ---------- accueil ---------- */
if(typeof document==='undefined')return;
const $=s=>document.querySelector(s),box=$('#etList');if(!box)return;
const day=d=>new Date(d).toLocaleDateString('fr-FR',{day:'numeric',month:'long'}),iso=d=>new Date(d-new Date(d).getTimezoneOffset()*6e4).toISOString().slice(0,10);
box.innerHTML=list();$('#etSum').innerHTML=sum();
const v=$('#validDate'),r=$('#raceDate'),today=iso(Date.now());v.min=r.min=today;v.value=iso(add(Date.now(),D.before||0));
const calc=()=>{const d=new Date((v.value||today)+'T12:00:00');$('#validMsg').innerHTML=`Ta tenue arrive entre le <b>${day(HKEtapes.min(d))}</b> et le <b>${day(HKEtapes.max(d))}</b>.`};
const course=()=>{const m=$('#raceMsg');if(!r.value){m.className='race-msg';m.textContent='On te dit quand valider pour l’avoir à temps.';return}
  const x=race(r.value);m.className='race-msg '+(x.state==='oui'?'ok':'ko');
  m.innerHTML=x.state==='oui'?`Valide ta maquette avant le <b>${day(x.last)}</b>, et tu l’auras à temps. Commande bien avant : il faut le temps de la préparer.`
    :x.state==='juste'?'C’est trop juste pour te le promettre. Elle peut arriver avant, mais aussi après ta course.'
    :'Trop tard pour cette course : vise la suivante.'};
v.addEventListener('change',calc);r.addEventListener('change',course);calc();course();
})();
