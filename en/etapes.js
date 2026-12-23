/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* Ce qui se passe après la commande : la liste des étapes, qui fait quoi, et le calcul de la date de réception.
   Une seule source pour les durées : DELAYS dans config.js. Une durée encore inconnue (null) s'affiche « durée bientôt confirmée », jamais un chiffre inventé.
   Le délai de livraison part de la DERNIÈRE validation du client, pas de la commande (décision du 23/12).
   Lu aussi par seo/build.mjs, sans navigateur : aucun accès à la page avant la partie « accueil ». */
(()=>{
const C=window.HK_CONFIG,D=C.DELAYS;
const range=(a,b)=>`${a} to ${b} days`,tbc='<i class="tbc">timing to be confirmed soon</i>';
const sous=n=>n?`within ${n} days`:tbc;
const after=range(D.afterMin,D.afterMax);
/* [qui, titre, texte, durée, ce que le client reçoit] */
const YOU='You',SHOP='The workshop',US='MAAX';
const AVANT=[
  [YOU,'You order','You pay, and your design goes to the workshop with the name, the number, the sizes and the logos.','right away','A confirmation email'],
  [SHOP,'A real person prepares your proof','They take your design and place it, piece by piece, on the pattern of your gear.',sous(D.bat),'Your final proof: your gear laid flat, as it will be printed'],
  [YOU,'You approve your proof',`Name, number, sizes, logos: you check it all. Something to change? We fix it, up to ${C.MAX_BAT_REVISIONS} times, for free. Until this point, you can still cancel and get a refund.`,'whenever you\'re ready',''],
  [SHOP,'We print a sample','A small piece of your gear, printed for real. On fabric, a color always looks a little different than on a screen.',sous(D.sample),'A photo of your printed colors'],
  [YOU,'You approve the colors','Not happy with a color? We correct it once, for free, and you see a new photo.','whenever you\'re ready','']];
const APRES=[
  [SHOP,'We make your gear','Printing, cutting, sewing. None of it had started before you said yes.',range(D.fabMin,D.fabMax),''],
  [US,'We check it, then it ships','The workshop shows us your finished gear on video. If all is well, it joins the next group shipment: there is one every 2 weeks.',range(0,D.departMax),''],
  ['The carrier','It travels to us','It arrives at our place, in France, and we check it by hand.',range(D.shipMin,D.shipMax),''],
  [US,'We send it to you','It leaves for your home by mail.',range(D.homeMin,D.homeMax),'Your tracking number, then your gear']];
const li=(s,i,n)=>`<li${s[0]===YOU?' class="toi"':''}><i class="et-n" aria-hidden="true">${n+i}</i><div><h4>${s[1]}</h4><p>${s[2]}</p>${s[4]?`<p class="et-r"><b>You get:</b> ${s[4]}</p>`:''}</div><p class="et-d"><b>${s[3]}</b><span>${s[0]}</span></p></li>`;
const list=()=>`<h3>First, you approve everything</h3><ol class="etl">${AVANT.map((s,i)=>li(s,i,1)).join('')}</ol>
<div class="et-go"><b>You've approved everything: delivery time starts now.</b><span>You receive your gear ${after} later.</span></div>
<h3>Then, you have nothing left to do</h3><ol class="etl" start="${AVANT.length+1}">${APRES.map((s,i)=>li(s,i,AVANT.length+1)).join('')}</ol>`;
/* le total : seulement les durées connues ; depuis la commande quand la maquette et l'échantillon le sont aussi */
const sum=()=>`<ul class="rows2">${[['Production',range(D.fabMin,D.fabMax)],['Waiting for the next group shipment',range(0,D.departMax)],['Travel to us',range(D.shipMin,D.shipMax)],['Shipping to you',range(D.homeMin,D.homeMax)]].map(r=>`<li><span>${r[0]}</span><b>${r[1]}</b></li>`).join('')}<li class="et-t"><span>Total after your last approval</span><b>${after}</b></li></ul>
<p class="note">${D.before?`Before that, allow up to ${D.before} days for the proof and the sample, plus the time you take to answer. A correction adds a few days.`:'Before that, add the proof, the sample and the time you take to answer. A correction adds a few days too.'}</p>`;
const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
/* course : dernier jour pour tout valider, et ce qu'on peut en dire aujourd'hui */
const race=(date,now=Date.now())=>{const r=new Date(date+'T23:59:00'),last=add(r,-D.afterMax);return{last,state:add(now,(D.before||0)+D.afterMin)>r?'non':add(now,D.before||0)>last?'juste':'oui'}};
window.HKEtapes={list,sum,after,sous,race,min:from=>add(from,D.afterMin),max:from=>add(from,D.afterMax)};

/* ---------- accueil ---------- */
if(typeof document==='undefined')return;
const $=s=>document.querySelector(s),box=$('#etList');if(!box)return;
const day=d=>new Date(d).toLocaleDateString('en-US',{day:'numeric',month:'long'}),iso=d=>new Date(d-new Date(d).getTimezoneOffset()*6e4).toISOString().slice(0,10);
box.innerHTML=list();$('#etSum').innerHTML=sum();
const v=$('#validDate'),r=$('#raceDate'),today=iso(Date.now());v.min=r.min=today;v.value=iso(add(Date.now(),D.before||0));
const calc=()=>{const d=new Date((v.value||today)+'T12:00:00');$('#validMsg').innerHTML=`Your gear arrives between <b>${day(HKEtapes.min(d))}</b> and <b>${day(HKEtapes.max(d))}</b>.`};
const course=()=>{const m=$('#raceMsg');if(!r.value){m.className='race-msg';m.textContent='We\'ll tell you when to approve everything to get it in time.';return}
  const x=race(r.value);m.className='race-msg '+(x.state==='oui'?'ok':'ko');
  m.innerHTML=x.state==='oui'?`Approve your proof and your colors before <b>${day(x.last)}</b>, and you'll have it in time. Order well before that: we need time to prepare them.`
    :x.state==='juste'?'It\'s too tight for us to promise. It may arrive before your race, or after it.'
    :'Too late for this race: aim for the next one.'};
v.addEventListener('change',calc);r.addEventListener('change',course);calc();course();
})();
