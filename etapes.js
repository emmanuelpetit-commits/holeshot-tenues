/* Ce qui se passe après la commande : la liste des étapes, qui fait quoi, et le calcul de la date de réception.
   Une seule source pour les durées : DELAYS dans config.js. Une durée encore inconnue (null) s'affiche « durée bientôt confirmée », jamais un chiffre inventé.
   Le délai de livraison part de la DERNIÈRE validation du client, pas de la commande (décision du 23/12).
   Lu aussi par seo/build.mjs, sans navigateur : aucun accès à la page avant la partie « accueil ». */
(()=>{
const C=window.HK_CONFIG,D=C.DELAYS;
const range=(a,b)=>`${a} à ${b} jours`,tbc='<i class="tbc">durée bientôt confirmée</i>';
const sous=n=>n?`sous ${n} jours`:tbc;
const after=range(D.afterMin,D.afterMax);
/* [qui, titre, texte, durée, ce que le client reçoit] */
const YOU='Toi',SHOP='L’atelier',US='MAAX';
const AVANT=[
  [YOU,'Tu commandes','Tu paies, et ton design part à l’atelier avec le prénom, le numéro, les tailles et les logos.','tout de suite','Une confirmation par e-mail'],
  [SHOP,'Une vraie personne prépare ta maquette','Elle reprend ton design et le place, pièce par pièce, sur le patron de ta tenue.',sous(D.bat),'Ta maquette finale : ta tenue à plat, comme elle sera imprimée'],
  [YOU,'Tu valides ta maquette',`Prénom, numéro, tailles, logos : tu vérifies tout. Un détail à changer ? On corrige, jusqu’à ${C.MAX_BAT_REVISIONS} fois, gratuitement. Jusqu’ici, tu peux encore annuler et être remboursé.`,'quand tu veux',''],
  [SHOP,'On imprime un échantillon','Un petit morceau de ta tenue, imprimé pour de vrai. Sur du tissu, une couleur change toujours un peu par rapport à l’écran.',sous(D.sample),'La photo de tes couleurs imprimées'],
  [YOU,'Tu approuves les couleurs','Une couleur ne te va pas ? On la corrige une fois, gratuitement, et tu revois une photo.','quand tu veux','']];
const APRES=[
  [SHOP,'On fabrique ta tenue','Impression, découpe, couture. Rien n’avait commencé avant ton accord.',range(D.fabMin,D.fabMax),''],
  [US,'On la contrôle, puis elle part','L’atelier nous montre ta tenue finie en vidéo. Si tout est bon, elle prend le prochain envoi groupé : il y en a un toutes les 2 semaines.',range(0,D.departMax),''],
  ['Le transporteur','Elle voyage jusqu’à nous','Elle arrive chez nous, en France, et on la vérifie en main.',range(D.shipMin,D.shipMax),''],
  [US,'On te l’envoie','Elle part chez toi par la poste.',range(D.homeMin,D.homeMax),'Ton numéro de suivi, puis ta tenue']];
const li=(s,i,n)=>`<li${s[0]===YOU?' class="toi"':''}><i class="et-n" aria-hidden="true">${n+i}</i><div><h4>${s[1]}</h4><p>${s[2]}</p>${s[4]?`<p class="et-r"><b>Tu reçois :</b> ${s[4]}</p>`:''}</div><p class="et-d"><b>${s[3]}</b><span>${s[0]}</span></p></li>`;
const list=()=>`<h3>D’abord, tu valides tout</h3><ol class="etl">${AVANT.map((s,i)=>li(s,i,1)).join('')}</ol>
<div class="et-go"><b>Tu as tout validé : le délai de livraison démarre.</b><span>Tu reçois ta tenue ${after} plus tard.</span></div>
<h3>Ensuite, tu n’as plus rien à faire</h3><ol class="etl" start="${AVANT.length+1}">${APRES.map((s,i)=>li(s,i,AVANT.length+1)).join('')}</ol>`;
/* le total : seulement les durées connues ; depuis la commande quand la maquette et l'échantillon le sont aussi */
const sum=()=>`<ul class="rows2">${[['Fabrication',range(D.fabMin,D.fabMax)],['Attente du prochain envoi groupé',range(0,D.departMax)],['Voyage jusqu’à nous',range(D.shipMin,D.shipMax)],['Envoi chez toi',range(D.homeMin,D.homeMax)]].map(r=>`<li><span>${r[0]}</span><b>${r[1]}</b></li>`).join('')}<li class="et-t"><span>Total après ta dernière validation</span><b>${after}</b></li></ul>
<p class="note">${D.before?`Avant, compte jusqu’à ${D.before} jours pour la maquette et l’échantillon, plus le temps que tu prends pour répondre. Une correction ajoute quelques jours.`:'Avant, il faut ajouter la maquette, l’échantillon et le temps que tu prends pour répondre. Une correction ajoute aussi quelques jours.'}</p>`;
const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
/* course : dernier jour pour tout valider, et ce qu'on peut en dire aujourd'hui */
const race=(date,now=Date.now())=>{const r=new Date(date+'T23:59:00'),last=add(r,-D.afterMax);return{last,state:add(now,(D.before||0)+D.afterMin)>r?'non':add(now,D.before||0)>last?'juste':'oui'}};
window.HKEtapes={list,sum,after,sous,race,min:from=>add(from,D.afterMin),max:from=>add(from,D.afterMax)};

/* ---------- accueil ---------- */
if(typeof document==='undefined')return;
const $=s=>document.querySelector(s),box=$('#etList');if(!box)return;
const day=d=>new Date(d).toLocaleDateString('fr-FR',{day:'numeric',month:'long'}),iso=d=>new Date(d-new Date(d).getTimezoneOffset()*6e4).toISOString().slice(0,10);
box.innerHTML=list();$('#etSum').innerHTML=sum();
const v=$('#validDate'),r=$('#raceDate'),today=iso(Date.now());v.min=r.min=today;v.value=iso(add(Date.now(),D.before||0));
const calc=()=>{const d=new Date((v.value||today)+'T12:00:00');$('#validMsg').innerHTML=`Ta tenue arrive entre le <b>${day(HKEtapes.min(d))}</b> et le <b>${day(HKEtapes.max(d))}</b>.`};
const course=()=>{const m=$('#raceMsg');if(!r.value){m.className='race-msg';m.textContent='On te dit quand tout valider pour l’avoir à temps.';return}
  const x=race(r.value);m.className='race-msg '+(x.state==='oui'?'ok':'ko');
  m.innerHTML=x.state==='oui'?`Valide ta maquette et tes couleurs avant le <b>${day(x.last)}</b>, et tu l’auras à temps. Commande bien avant : il faut le temps de les préparer.`
    :x.state==='juste'?'C’est trop juste pour te le promettre. Elle peut arriver avant, mais aussi après ta course.'
    :'Trop tard pour cette course : vise la suivante.'};
v.addEventListener('change',calc);r.addEventListener('change',course);calc();course();
})();
