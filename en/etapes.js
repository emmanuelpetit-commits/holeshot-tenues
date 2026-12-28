/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* Ce qui se passe après la commande : la liste des étapes, qui fait quoi, et le calcul de la date de réception.
   Une seule source pour les durées : DELAYS dans config.js. Une durée encore inconnue (null) s'affiche « durée bientôt confirmée », jamais un chiffre inventé.
   Le délai de livraison part du jour où le client valide sa maquette, pas de la commande (décisions du 23/12 et du 28/12).
   Lu aussi par seo/build.mjs, sans navigateur : aucun accès à la page avant la partie « accueil ». */
(()=>{
const C=window.HK_CONFIG,D=C.DELAYS;
const range=(a,b)=>`${a} to ${b} days`,tbc='<i class="tbc">timing to be confirmed soon</i>';
const sous=n=>n?`within ${n} days`:tbc;
const after=range(D.afterMin,D.afterMax);
/* [à toi ?, visuel (img/etapes), titre, quelques mots, durée]. L'échantillon n'existe plus et la vidéo de contrôle reste interne (28/12) */
const AVANT=[
  [1,'commande.webp','You order','Your design goes to the workshop.','right away'],
  [0,'maquette.webp','We prepare your proof','A real person lays your gear out flat, ready to print.',sous(D.bat)],
  [1,'valider.webp','You say yes',`${C.MAX_BAT_REVISIONS} free corrections. Until then, you can cancel.`,'whenever you\'re ready']];
/* l'attente du départ groupé (0 à departMax) est comptée dans le voyage */
const TRIP=[D.shipMin,D.shipMax+D.departMax];
const APRES=[
  [0,'fabriquer.webp','We make your gear','Printing, cutting, sewing.',range(D.fabMin,D.fabMax)],
  [0,'voyage.svg','It travels to us','A group shipment leaves every 2 weeks.',range(...TRIP)],
  [0,'recevoir.webp','We send it to you','We check it, then you get your tracking number.',range(D.homeMin,D.homeMax)]];
/* la page adulte montre la même chose sur une tenue adulte */
const DIR=typeof document!=='undefined'&&document.body.classList.contains('adu')?'/img/adulte/etapes/':'/img/etapes/',vis=f=>(f.endsWith('.svg')?'/img/etapes/':DIR)+f;
const li=(s,i,n)=>`<li${s[0]?' class="toi"':''}><div class="et-i"><img src="${vis(s[1])}" alt="" width="800" height="640" loading="lazy" decoding="async"><span><i>${n+i}</i>${s[0]?'You':'Us'}</span></div><div class="et-x"><h4>${s[2]}</h4><p>${s[3]}</p><b>${s[4]}</b></div></li>`;
const list=()=>`<h3>First, you say yes</h3><ol class="etl">${AVANT.map((s,i)=>li(s,i,1)).join('')}</ol>
<div class="et-go"><span>Your yes starts the clock. At your door in</span><b>${after}</b></div>
<h3>Then we take care of everything</h3><ol class="etl" start="${AVANT.length+1}">${APRES.map((s,i)=>li(s,i,AVANT.length+1)).join('')}</ol>`;
/* le calcul, en barres : chaque durée commence où la précédente finit, au plus long */
const sum=()=>{let x=0;return`<ul class="et-b">${[['Production',D.fabMin,D.fabMax],['Travel, group shipment included',...TRIP],['Shipping to you',D.homeMin,D.homeMax]].map(r=>{const l=x;x+=r[2];return`<li><span>${r[0]}</span><b>${range(r[1],r[2])}</b><i style="margin-left:${(l/D.afterMax*100).toFixed(1)}%;width:${(r[2]/D.afterMax*100).toFixed(1)}%"></i></li>`}).join('')}<li class="et-t"><span>Total after your yes</span><b>${after}</b></li></ul>
<p class="note">${D.before?`Before that, allow up to ${D.before} days for the proof, plus the time you take to answer. A correction adds a few days.`:'Before that, add the proof and the time you take to answer. A correction adds a few days.'}</p>`};
const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
/* course : dernier jour pour valider, et ce qu'on peut en dire aujourd'hui */
const race=(date,now=Date.now())=>{const r=new Date(date+'T23:59:00'),last=add(r,-D.afterMax);return{last,state:add(now,(D.before||0)+D.afterMin)>r?'non':add(now,D.before||0)>last?'juste':'oui'}};
window.HKEtapes={list,sum,after,sous,race,min:from=>add(from,D.afterMin),max:from=>add(from,D.afterMax)};

/* ---------- accueil ---------- */
if(typeof document==='undefined')return;
const $=s=>document.querySelector(s),box=$('#etList');if(!box)return;
const day=d=>new Date(d).toLocaleDateString('en-US',{day:'numeric',month:'long'}),iso=d=>new Date(d-new Date(d).getTimezoneOffset()*6e4).toISOString().slice(0,10);
box.innerHTML=list();$('#etSum').innerHTML=sum();
const v=$('#validDate'),r=$('#raceDate'),today=iso(Date.now());v.min=r.min=today;v.value=iso(add(Date.now(),D.before||0));
const calc=()=>{const d=new Date((v.value||today)+'T12:00:00');$('#validMsg').innerHTML=`Your gear arrives between <b>${day(HKEtapes.min(d))}</b> and <b>${day(HKEtapes.max(d))}</b>.`};
const course=()=>{const m=$('#raceMsg');if(!r.value){m.className='race-msg';m.textContent='We\'ll tell you when to approve to get it in time.';return}
  const x=race(r.value);m.className='race-msg '+(x.state==='oui'?'ok':'ko');
  m.innerHTML=x.state==='oui'?`Approve your proof before <b>${day(x.last)}</b>, and you'll have it in time. Order well before that: we need time to prepare it.`
    :x.state==='juste'?'It\'s too tight for us to promise. It may arrive before your race, or after it.'
    :'Too late for this race: aim for the next one.'};
v.addEventListener('change',calc);r.addEventListener('change',course);calc();course();
})();
