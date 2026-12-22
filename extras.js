/* Idées reprises des concurrents (rapport 15 parents sur 2F + analyse Impulse Racing) :
   coups de cœur pour démarrer, date de réception, guide des tailles, date de course, clubs et teams.
   Chargé après app.js : utilise ses données (S, DEF, SIZES, SIZE_CM, GLOVES, etaMax…). */
(()=>{
/* ---------- coups de cœur : un point de départ pour les indécis ---------- */
const CDC=[
  ['racing','Racing','Tenue de course pro, rouge, noir et blanc, lignes de vitesse en diagonale, panneaux anguleux'],
  ['jeu','Jeux vidéo','Univers de jeu vidéo rétro original, pixel art violet et turquoise, plateformes, étoiles et cœurs'],
  ['heros','Super-héros','Énergie de super-héros de bande dessinée, original, bleu roi, rouge et jaune, trames de points et explosions'],
  ['requin','Animaux : requin','Grand requin blanc qui attaque, océan bleu profond et blanc, mâchoires ouvertes sur le maillot, éclaboussures'],
  ['tigre','Animaux : tigre','Tigre de la jungle, rayures orange et noires, tête de tigre qui rugit sur le maillot, feuilles tropicales'],
  ['dragon','Fantastique','Dragon de feu, noir et orange flamme, un dragon géant qui s’enroule autour du maillot, écailles et flammes'],
  ['samourai','Manga','Samouraï et masque japonais, rouge profond, noir et or, soleil levant, fleurs de cerisier'],
  ['fluo','Fluo','Jaune fluo et rose vif sur fond noir, coups de pinceau électriques et éclaboussures'],
  ['graffiti','Graffiti','Graffiti street art, bulles et coulures de peinture multicolores sur fond noir, sans mot lisible'],
  ['arctique','Camouflage','Camouflage arctique, blanc, bleu glacier et gris, cristaux de givre, un loup polaire'],
  ['tricolore','Drapeaux','Fierté française, bleu blanc rouge, bandes diagonales rapides, un coq gaulois stylisé'],
  ['vintage','Vintage','Motocross des années 80, fond crème, rayures horizontales orange, marron et jaune'],
  ['damier','Damier','Damier de course noir et blanc qui se fond dans un rouge vif'],
  ['mini','Minimaliste','Bleu marine uni, une seule ligne fine blanc cassé et une petite touche orange, très épuré'],
  ['luxe','Luxe','Noir profond avec de fines lignes géométriques dorées, élégant et sobre'],
  ['galaxie','Espace','Galaxie dans l’espace, violet, bleu électrique et rose, nébuleuse, étoiles, planètes et comètes'],
  ['lave','Volcan','Volcan et lave en fusion, roche noire avec des fissures de lave orange et jaune qui brillent']];
const box=$('#cdc');
if(box)box.innerHTML=CDC.map(c=>`<button type="button" class="cdc-c" data-cdc="${c[0]}"><img src="img/cdc/${c[0]}.webp" alt="Exemple de tenue ${esc(c[1])}" loading="lazy" width="720" height="720"><span><b>${esc(c[1])}</b><i>Créer la mienne</i></span></button>`).join('')+`<button type="button" class="cdc-c cdc-m" data-moto="1"><div>${['#e3001b','#ff7a00','#1a7f37','#1238d6','#ffd400','#fff'].map(c=>`<i style="background:${c}"></i>`).join('')}</div><span><b>Aux couleurs de ta moto</b><i>Choisir</i></span></button>`;
document.addEventListener('click',e=>{if(!e.target.closest('[data-moto]'))return;resumeAsked=true;if(S.gen&&S.gen.prop)newKit();S.step=0;save();if(location.hash==='#studio')renderStudio();else location.hash='studio';setTimeout(()=>{const d=$('#stepBox [data-d=cols0],#stepBox details.fold');if(d){d.open=true;d.scrollIntoView({block:'center',behavior:'smooth'})}toast('Choisis les couleurs de ta moto, puis ajoute une idée')},150)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-cdc]');if(!b)return;const c=CDC.find(x=>x[0]===b.dataset.cdc);if(!c)return;
  const busy=S.gen&&S.gen.prop;
  if(busy&&!confirm('Partir de ce thème ? La tenue en cours sera remplacée (tu la retrouves dans ta galerie).'))return;
  if(busy){const keep={name:S.name,last:S.last,num:S.num};newKit();Object.assign(S,keep)}
  S.text=c[2];S.themes=[];S.step=0;resumeAsked=true;save();
  if(location.hash==='#studio')renderStudio();else location.hash='studio';
  setTimeout(()=>{const g=$('#doProp');if(g){g.classList.add('pulse');g.scrollIntoView({block:'center',behavior:'smooth'})}toast(`${c[1]} : touche « Créer mes 3 propositions »`)},120)});

/* ---------- date de réception, partout la même ---------- */
const day=d=>new Date(d).toLocaleDateString('fr-FR',{day:'numeric',month:'long'});
const he=$('#heroEta');if(he)he.textContent='Chez toi avant le '+day(etaMax());
$$('.etaMax').forEach(x=>x.textContent=day(etaMax()));

/* ---------- date de course : jouable ou trop juste ---------- */
const rd=$('#raceDate');
if(rd){rd.min=new Date().toISOString().slice(0,10);rd.addEventListener('change',()=>{const m=$('#raceMsg');if(!rd.value){m.className='race-msg';m.innerHTML=`Commandée aujourd'hui, ta tenue arrive au plus tard le <b>${day(etaMax())}</b>.`;return}
  const race=new Date(rd.value+'T12:00:00'),max=etaMax(),last=addDays(race,-(D.bat+1+D.fabMax+D.shipMax)),ok=race>=max;
  m.className='race-msg '+(ok?'ok':'ko');
  m.innerHTML=ok?`C'est jouable : commande avant le <b>${day(last)}</b> et valide ta maquette rapidement. Tu indiqueras la date de course à la commande, l'atelier la voit.`
    :`Trop juste pour être sûr : commandée aujourd'hui, elle arrive au plus tard le <b>${day(max)}</b> (au plus tôt le ${day(etaMin())}). Valide ta maquette le jour même pour gagner du temps.`})}

/* ---------- guide des tailles ---------- */
const AGE=['4-5 ans','6-7 ans','8-9 ans','10-11 ans','12-13 ans','14-15 ans','16 ans'];
const sizeHTML=()=>`<table><thead><tr><th>Taille</th><th>Enfant</th><th>Âge</th><th>Gants</th></tr></thead><tbody>${SIZE_CM.map((r,i)=>`<tr><td><b>${r[2]}</b></td><td>${i?r[0]+' à '+(r[1]-1)+' cm':'jusqu’à '+(r[1]-1)+' cm'}</td><td>${AGE[i]}</td><td>${esc(gloveFor(r[2]).split(' ')[0])}</td></tr>`).join('')}</tbody></table>`;
['#sizeTable','#sizeTable2'].forEach(s=>{const t=$(s);if(t)t.innerHTML=sizeHTML()});
/* où poser le mètre : dessin + une ligne par mesure (aucune correspondance de taille ici, elle vient de l'atelier) */
const HOW=[['Taille','pieds nus, dos au mur, du sol au sommet du crâne'],['Tour de poitrine','mètre bien à plat, sous les bras, à l’endroit le plus large'],['Tour de taille','au-dessus du nombril, sans serrer'],['Entrejambe','de l’entrejambe au sol, pieds nus'],['Longueur du bras','de l’épaule au poignet, bras légèrement plié'],['Main','du pli du poignet au bout du majeur']];
const num=(n,x,y)=>`<circle cx="${x}" cy="${y}" r="11" fill="#e3001b"/><text x="${x}" y="${y+4.5}" text-anchor="middle" font-family="Barlow,Arial" font-weight="700" font-size="13" fill="#fff">${n}</text>`;
const FIG=`<svg viewBox="0 0 330 330" role="img" aria-label="Où prendre les six mesures"><g fill="#34343d"><circle cx="135" cy="42" r="22"/><path d="M107 72h56q14 0 18 14l21 82-15 5-24-66v78l-5 125h-20l-3-108-3 108h-20l-5-125v-78l-24 66-15-5 21-82q4-14 18-14z"/>
  <path d="M262 300v-46l-13-22q-3-7 4-8l13 13v-46q0-7 5.500-7t5.500 7v32-41q0-7 5.500-7t5.500 7v41-37q0-7 5.500-7t5.500 7v40-27q0-6 5-6t5 6v55q0 22-10 32v14z"/></g>
  <g fill="none" stroke="#ff2a3d" stroke-width="3"><path d="M40 20v290M32 20h16M32 310h16"/><path d="M103 104q32 12 64 0"/><path d="M106 152q29 10 58 0"/><path d="M135 200v110M128 310h14"/><path d="M172 80l27 88"/><path d="M322 176v108M315 176h14M315 284h14"/></g>
  ${num(1,40,165)}${num(2,135,108)}${num(3,135,156)}${num(4,135,262)}${num(5,200,118)}${num(6,322,230)}</svg>`.replace('viewBox="0 0 330 330"','viewBox="20 8 318 312"');
$$('[data-mesure]').forEach(x=>x.innerHTML=`<b class="d" style="font-size:22px">Comment mesurer</b><div class="mes-g">${FIG}<ol>${HOW.map(m=>`<li><b>${m[0]}</b> : ${m[1]}.</li>`).join('')}</ol></div><p class="note" style="margin:0">Seule la taille en cm sert à te conseiller pour l’instant. Les autres mesures partent à l’atelier, qui vérifie avant de fabriquer.</p>`);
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
