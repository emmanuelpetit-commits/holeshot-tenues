/* Idées reprises des concurrents (rapport 15 parents sur 2F + analyse Impulse Racing) :
   coups de cœur pour démarrer, date de réception, guide des tailles, date de course, clubs et teams.
   Chargé après app.js : utilise ses données (S, DEF, SIZES, SIZE_CM, GLOVES, etaMax…). */
(()=>{
/* ---------- coups de cœur : un point de départ pour les indécis ---------- */
const CDC=[
  ['requin','Requin','Grand requin blanc qui attaque, océan bleu profond et blanc, mâchoires ouvertes sur le maillot, éclaboussures'],
  ['dragon','Dragon de feu','Dragon de feu, noir et orange flamme, un dragon géant qui s’enroule autour du maillot, écailles et flammes'],
  ['samourai','Samouraï','Samouraï et masque japonais, rouge profond, noir et or, soleil levant, fleurs de cerisier'],
  ['galaxie','Galaxie','Galaxie dans l’espace, violet, bleu électrique et rose, nébuleuse, étoiles, planètes et comètes'],
  ['tricolore','Tricolore','Fierté française, bleu blanc rouge, bandes diagonales rapides, un coq gaulois stylisé'],
  ['tigre','Tigre','Tigre de la jungle, rayures orange et noires, tête de tigre qui rugit sur le maillot, feuilles tropicales'],
  ['lave','Volcan','Volcan et lave en fusion, roche noire avec des fissures de lave orange et jaune qui brillent'],
  ['arctique','Arctique','Camouflage arctique, blanc, bleu glacier et gris, cristaux de givre, un loup polaire']];
const box=$('#cdc');
if(box)box.innerHTML=CDC.map(c=>`<button type="button" class="cdc-c" data-cdc="${c[0]}"><img src="img/cdc/${c[0]}.jpg" alt="Exemple de tenue ${esc(c[1])}" loading="lazy" width="720" height="720"><span><b>${esc(c[1])}</b><i>Partir de celle-ci</i></span></button>`).join('');
document.addEventListener('click',e=>{const b=e.target.closest('[data-cdc]');if(!b)return;const c=CDC.find(x=>x[0]===b.dataset.cdc);if(!c)return;
  const busy=S.gen&&S.gen.prop;
  if(busy&&!confirm('Partir de ce thème ? La tenue en cours sera remplacée (tu la retrouves dans ta galerie).'))return;
  if(busy){const keep={name:S.name,last:S.last,num:S.num};newKit();Object.assign(S,keep)}
  S.text=c[2];S.themes=[];S.step=0;resumeAsked=true;save();
  if(location.hash==='#studio')renderStudio();else location.hash='studio';
  setTimeout(()=>{const g=$('#doProp');if(g){g.classList.add('pulse');g.scrollIntoView({block:'center',behavior:'smooth'})}toast(`${c[1]} : touche « Générer 3 propositions »`)},120)});

/* ---------- date de réception, partout la même ---------- */
const day=d=>new Date(d).toLocaleDateString('fr-FR',{day:'numeric',month:'long'});
const he=$('#heroEta');if(he)he.textContent='Chez toi avant le '+day(etaMax());
$$('.etaMax').forEach(x=>x.textContent=day(etaMax()));

/* ---------- date de course : jouable ou trop juste ---------- */
const rd=$('#raceDate');
if(rd){rd.min=new Date().toISOString().slice(0,10);rd.addEventListener('change',()=>{const m=$('#raceMsg');if(!rd.value){m.className='race-msg';m.innerHTML=`Commandée aujourd'hui, ta tenue arrive au plus tard le <b>${day(etaMax())}</b>.`;return}
  const race=new Date(rd.value+'T12:00:00'),max=etaMax(),last=addDays(race,-(D.bat+1+D.fabMax+D.shipMax)),ok=race>=max;
  m.className='race-msg '+(ok?'ok':'ko');
  m.innerHTML=ok?`C'est jouable : commande avant le <b>${day(last)}</b> et valide ton BAT rapidement. Tu indiqueras la date de course à la commande, l'atelier la voit.`
    :`Trop juste pour être sûr : commandée aujourd'hui, elle arrive au plus tard le <b>${day(max)}</b> (au plus tôt le ${day(etaMin())}). Valide ton BAT le jour même pour gagner du temps.`})}

/* ---------- guide des tailles ---------- */
const AGE=['4-5 ans','6-7 ans','8-9 ans','10-11 ans','12-13 ans','14-15 ans','16 ans'];
const sizeHTML=()=>`<table><thead><tr><th>Taille</th><th>Enfant</th><th>Âge</th><th>Gants</th></tr></thead><tbody>${SIZE_CM.map((r,i)=>`<tr><td><b>${r[2]}</b></td><td>${i?r[0]+' à '+(r[1]-1)+' cm':'jusqu’à '+(r[1]-1)+' cm'}</td><td>${AGE[i]}</td><td>${esc(gloveFor(r[2]).split(' ')[0])}</td></tr>`).join('')}</tbody></table>`;
['#sizeTable','#sizeTable2'].forEach(s=>{const t=$(s);if(t)t.innerHTML=sizeHTML()});
const sm=$('#sizeModal');
document.addEventListener('click',e=>{if(e.target.closest('[data-sizeguide]')){e.preventDefault();sm.classList.add('on');$('#sizeClose').focus()}
  if(e.target===sm||e.target.id==='sizeClose')sm.classList.remove('on')});
addEventListener('keydown',e=>{if(e.key==='Escape')sm.classList.remove('on')});

/* ---------- clubs et teams ---------- */
const T=C.CLUB_TIERS||[];
$$('.clubFrom').forEach(x=>x.textContent=T.length?`dès ${T[0][0]} tenues`:'');
const ct=$('#clubTiers');if(ct)ct.innerHTML=T.map((t,i)=>`<div><b>−${Math.round(t[1]*100)} %</b><span>${T[i+1]?`de ${t[0]} à ${T[i+1][0]-1} tenues`:`${t[0]} tenues et plus`}</span></div>`).join('');
const cr=$('#clReply');if(cr)cr.textContent=`On te répond sous ${C.CLUB_REPLY_H||48} h avec un devis et une première proposition de design.`;
const cp=$('#clPieces');if(cp)cp.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;b.classList.toggle('on');b.setAttribute('aria-pressed',b.classList.contains('on'))});
const cf=$('#clubForm');
if(cf)cf.addEventListener('submit',e=>{e.preventDefault();const v=id=>($('#'+id).value||'').trim();
  const miss=[['clName','le nom du club'],['clWho','ton prénom'],['clMail','ton e-mail']].find(([id])=>!v(id));
  if(miss){toast('Il manque '+miss[1]);$('#'+miss[0]).focus();return}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('clMail'))){toast('Vérifie ton e-mail');$('#clMail').focus();return}
  const req={club:v('clName'),count:v('clCount'),date:v('clDate'),pieces:$$('#clPieces .chip.on').map(b=>b.dataset.v),idea:v('clIdea'),at:Date.now()};
  const all=store.get('hk1_clubs',[]);all.push(req);store.set('hk1_clubs',all);
  cf.hidden=true;
  $('#clubDone').innerHTML=`<div class="box"><span class="lbl">Demande envoyée</span><h3>Merci ${esc(v('clWho'))} !</h3><p>On te répond sous ${C.CLUB_REPLY_H||48} h à ${esc(v('clMail'))} avec le devis pour ${esc(req.club)} (${esc(req.count)} pilotes).</p><p class="note">En attendant, tu peux déjà lancer le design du club : son nom sera posé en grand sur la tenue.</p><button class="btn" type="button" id="clStudio">Créer le design du club</button><p class="note" style="margin:0">Site de démonstration : la demande est gardée sur cet appareil, aucun mail n'est réellement envoyé.</p></div>`});
document.addEventListener('click',e=>{if(e.target.id!=='clStudio')return;const club=($('#clName').value||'').trim(),idea=($('#clIdea').value||'').trim();
  if(S.gen&&S.gen.prop&&!confirm('Commencer le design du club ? La tenue en cours sera remplacée (tu la retrouves dans ta galerie).'))return;
  if(S.gen&&S.gen.prop)newKit();
  S.brand=club.length<=16?club:(club.slice(0,17).replace(/\s+\S*$/,'')||club.slice(0,16));if(idea)S.text=idea;S.step=0;resumeAsked=true;save();location.hash='studio'});
})();
