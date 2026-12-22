/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* Idées reprises des concurrents (rapport 15 parents sur 2F + analyse Impulse Racing) :
   coups de cœur pour démarrer, date de réception, guide des tailles, date de course, clubs et teams.
   Chargé après app.js : utilise ses données (S, DEF, SIZES, SIZE_CM, GLOVES, etaMax…). */
(()=>{
/* ---------- coups de cœur : un point de départ pour les indécis ---------- */
const CDC=[
  ['racing','Racing','Pro race gear, red, black and white, diagonal speed lines, angular panels'],
  ['jeu','Video games','Original retro video game world, purple and turquoise pixel art, platforms, stars and hearts'],
  ['heros','Superhero','Original comic book superhero energy, royal blue, red and yellow, halftone dots and explosions'],
  ['requin','Animals: shark','Great white shark on the attack, deep ocean blue and white, jaws open on the jersey, splashes'],
  ['tigre','Animals: tiger','Jungle tiger, orange and black stripes, roaring tiger head on the jersey, tropical leaves'],
  ['dragon','Fantasy','Fire dragon, black and flame orange, a giant dragon wrapped around the jersey, scales and flames'],
  ['samourai','Manga','Samurai and Japanese mask, deep red, black and gold, rising sun, cherry blossoms'],
  ['fluo','Fluo','Fluo yellow and hot pink on black, electric brush strokes and splashes'],
  ['graffiti','Graffiti','Street art graffiti, multicolored paint bubbles and drips on black, no readable word'],
  ['arctique','Camouflage','Arctic camouflage, white, ice blue and gray, frost crystals, a polar wolf'],
  ['tricolore','Flags','French pride, blue white red, fast diagonal bands, a stylized French rooster'],
  ['vintage','Vintage','1980s motocross, cream base, orange, brown and yellow horizontal stripes'],
  ['damier','Checkered','Black and white racing checkers blending into bright red'],
  ['mini','Minimalist','Plain navy, one thin off-white line and a small touch of orange, very clean'],
  ['luxe','Luxury','Deep black with thin golden geometric lines, elegant and clean'],
  ['galaxie','Space','Galaxy in space, purple, electric blue and pink, nebula, stars, planets and comets'],
  ['lave','Volcano','Volcano and molten lava, black rock with glowing orange and yellow lava cracks']];
const box=$('#cdc');
if(box)box.innerHTML=CDC.map(c=>`<button type="button" class="cdc-c" data-cdc="${c[0]}"><img src="../img/cdc/${c[0]}.webp" alt="Example of gear ${esc(c[1])}" loading="lazy" width="720" height="720"><span><b>${esc(c[1])}</b><i>Create mine</i></span></button>`).join('')+`<button type="button" class="cdc-c cdc-m" data-moto="1"><div>${['#e3001b','#ff7a00','#1a7f37','#1238d6','#ffd400','#fff'].map(c=>`<i style="background:${c}"></i>`).join('')}</div><span><b>In your bike's colors</b><i>Choose</i></span></button>`;
document.addEventListener('click',e=>{if(!e.target.closest('[data-moto]'))return;resumeAsked=true;if(S.gen&&S.gen.prop)newKit();S.step=0;save();if(location.hash==='#studio')renderStudio();else location.hash='studio';setTimeout(()=>{const d=$('#stepBox [data-d=cols0],#stepBox details.fold');if(d){d.open=true;d.scrollIntoView({block:'center',behavior:'smooth'})}toast('Pick your bike\'s colors, then add an idea')},150)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-cdc]');if(!b)return;const c=CDC.find(x=>x[0]===b.dataset.cdc);if(!c)return;
  const busy=S.gen&&S.gen.prop;
  if(busy&&!confirm('Start from this theme? The gear set in progress will be replaced (you\'ll find it in your gallery).'))return;
  if(busy){const keep={name:S.name,last:S.last,num:S.num};newKit();Object.assign(S,keep)}
  S.text=c[2];S.themes=[];S.step=0;resumeAsked=true;save();
  if(location.hash==='#studio')renderStudio();else location.hash='studio';
  setTimeout(()=>{const g=$('#doProp');if(g){g.classList.add('pulse');g.scrollIntoView({block:'center',behavior:'smooth'})}toast(`${c[1]}: tap "Create my 3 designs"`)},120)});

/* ---------- date de réception, partout la même ---------- */
const day=d=>new Date(d).toLocaleDateString('en-US',{day:'numeric',month:'long'});
$$('.etaMax').forEach(x=>x.textContent=day(etaMax()));

/* ---------- date de course : jouable ou trop juste ---------- */
const rd=$('#raceDate');
if(rd){rd.min=new Date().toISOString().slice(0,10);rd.addEventListener('change',()=>{const m=$('#raceMsg');if(!rd.value){m.className='race-msg';m.innerHTML=`Order today and your gear arrives in France by <b>${day(etaMax())}</b>.`;return}
  const race=new Date(rd.value+'T12:00:00'),max=etaMax(),last=addDays(race,-D.totalMax),ok=race>=max;
  m.className='race-msg '+(ok?'ok':'ko');
  m.innerHTML=ok?`It's doable: order before <b>${day(last)}</b> and approve your proof quickly. You'll enter the race date when you order, and the workshop sees it.`
    :`Too tight to be sure: ordered today, it arrives by <b>${day(max)}</b> (${day(etaMin())} at the earliest). Approve your proof the same day to save time.`})}

/* ---------- guide des tailles ---------- */
const AGE=['ages 4-5','ages 6-7','ages 8-9','ages 10-11','ages 12-13','ages 14-15','Age 16'];
const sizeHTML=()=>`<table><thead><tr><th>Size</th><th>Rider</th><th>Age</th><th>Gloves</th></tr></thead><tbody>${SIZE_CM.map((r,i)=>`<tr><td><b>${r[2]}</b></td><td>${i?r[0]+' to '+(r[1]-1)+' cm':'up to '+(r[1]-1)+' cm'}${HKLang.range(i&&r[0],r[1]-1)}</td><td>${AGE[i]}</td><td>${esc(gloveFor(r[2]).split(' ')[0])}</td></tr>`).join('')}</tbody></table>`;
['#sizeTable','#sizeTable2'].forEach(s=>{const t=$(s);if(t)t.innerHTML=sizeHTML()});
/* où poser le mètre : dessin + une ligne par mesure (aucune correspondance de taille ici, elle vient de l'atelier) */
const HOW=[['Height','barefoot, back against a wall, from the floor to the top of the head'],['Chest','tape measure flat, under the arms, at the widest point'],['Waist','above the belly button, not too tight'],['Inseam','from the crotch to the floor, barefoot'],['Arm length','from shoulder to wrist, arm slightly bent'],['Hand','from the wrist crease to the tip of the middle finger']];
const num=(n,x,y)=>`<circle cx="${x}" cy="${y}" r="11" fill="#ff7a26"/><text x="${x}" y="${y+4.5}" text-anchor="middle" font-family="Archivo,Arial" font-weight="700" font-size="13" fill="#15110d">${n}</text>`;
const FIG=`<svg viewBox="0 0 330 330" role="img" aria-label="Where to take the six measurements"><g fill="#54483a"><circle cx="135" cy="42" r="22"/><path d="M107 72h56q14 0 18 14l21 82-15 5-24-66v78l-5 125h-20l-3-108-3 108h-20l-5-125v-78l-24 66-15-5 21-82q4-14 18-14z"/>
  <path d="M262 300v-46l-13-22q-3-7 4-8l13 13v-46q0-7 5.500-7t5.500 7v32-41q0-7 5.500-7t5.500 7v41-37q0-7 5.500-7t5.500 7v40-27q0-6 5-6t5 6v55q0 22-10 32v14z"/></g>
  <g fill="none" stroke="#ff9147" stroke-width="3"><path d="M40 20v290M32 20h16M32 310h16"/><path d="M103 104q32 12 64 0"/><path d="M106 152q29 10 58 0"/><path d="M135 200v110M128 310h14"/><path d="M172 80l27 88"/><path d="M322 176v108M315 176h14M315 284h14"/></g>
  ${num(1,40,165)}${num(2,135,108)}${num(3,135,156)}${num(4,135,262)}${num(5,200,118)}${num(6,322,230)}</svg>`.replace('viewBox="0 0 330 330"','viewBox="20 8 318 312"');
$$('[data-mesure]').forEach(x=>x.innerHTML=`<b class="d" style="font-size:22px">How to measure</b><div class="mes-g">${FIG}<ol>${HOW.map(m=>`<li><b>${m[0]}</b>: ${m[1]}.</li>`).join('')}</ol></div><p class="note" style="margin:0">For now, only the height is used to recommend a size. The other measurements go to the workshop, which checks them before production.</p>`);
const sm=$('#sizeModal');
document.addEventListener('click',e=>{if(e.target.closest('[data-sizeguide]')){e.preventDefault();sm.classList.add('on');$('#sizeClose').focus()}
  if(e.target===sm||e.target.id==='sizeClose')sm.classList.remove('on')});
addEventListener('keydown',e=>{if(e.key==='Escape')sm.classList.remove('on')});

/* ---------- clubs et teams ---------- */
const T=C.CLUB_TIERS||[];
$$('.clubFrom').forEach(x=>x.textContent=T.length?`from ${T[0][0]} sets`:'');
const ct=$('#clubTiers');if(ct)ct.innerHTML=T.map((t,i)=>`<div><b>−${Math.round(t[1]*100)}%</b><span>${T[i+1]?`${t[0]} to ${T[i+1][0]-1} sets`:`${t[0]} sets or more`}</span></div>`).join('');
const cr=$('#clReply');if(cr)cr.textContent=`We reply within ${C.CLUB_REPLY_H||48} hours with a quote and a first design.`;
const cp=$('#clPieces');if(cp)cp.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;b.classList.toggle('on');b.setAttribute('aria-pressed',b.classList.contains('on'))});
const cf=$('#clubForm');
if(cf)cf.addEventListener('submit',e=>{e.preventDefault();const v=id=>($('#'+id).value||'').trim();
  const miss=[['clName','the club name'],['clWho','your first name'],['clMail','your email']].find(([id])=>!v(id));
  if(miss){toast('Missing: '+miss[1]);$('#'+miss[0]).focus();return}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('clMail'))){toast('Check your email address');$('#clMail').focus();return}
  const req={club:v('clName'),count:v('clCount'),date:v('clDate'),pieces:$$('#clPieces .chip.on').map(b=>b.dataset.v),idea:v('clIdea'),at:Date.now()};
  const all=store.get('hk1_clubs',[]);all.push(req);store.set('hk1_clubs',all);
  cf.hidden=true;
  $('#clubDone').innerHTML=`<div class="box"><span class="lbl">Request sent</span><h3>Thank you ${esc(v('clWho'))}!</h3><p>We'll reply within ${C.CLUB_REPLY_H||48} hours at ${esc(v('clMail'))} with the quote for ${esc(req.club)} (${esc(req.count)} riders).</p><p class="note">In the meantime, you can already start the team design: its name will go big on the gear.</p><button class="btn" type="button" id="clStudio">Create the team design</button><p class="note" style="margin:0">Demo site: your request is kept on this device and no email is really sent.</p></div>`});
document.addEventListener('click',e=>{if(e.target.id!=='clStudio')return;const club=($('#clName').value||'').trim(),idea=($('#clIdea').value||'').trim();
  if(S.gen&&S.gen.prop&&!confirm('Start the team design? The gear set in progress will be replaced (you\'ll find it in your gallery).'))return;
  if(S.gen&&S.gen.prop)newKit();
  S.brand=club.length<=16?club:(club.slice(0,17).replace(/\s+\S*$/,'')||club.slice(0,16));if(idea)S.text=idea;S.step=0;resumeAsked=true;save();location.hash='studio'});
})();
