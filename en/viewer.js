/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* Voir la tenue en grand : plein écran, zoom (pincer, double-toucher, boutons), vue par pièce, comparaison des propositions, favoris.
   Chargé après app.js. La planche a toujours la même mise en page : maillot devant / dos en haut, pantalon devant / dos en bas, gants au centre. */
(()=>{
/* [clé, libellé, x, y, largeur, hauteur] en fractions de la planche */
const V=[['all','All',0,0,1,1],['jf','Jersey front view',0,0,.5,.5],['jb','Jersey back view',.5,0,.5,.5],['pf','Pants front',0,.47,.5,.53],['pb','Pants back',.5,.47,.5,.53],['gl','Gloves',.36,.48,.28,.28]];
const CV=[['mt','Jersey',0,0,1,.5],['pt','Pants and gloves',0,.47,1,.53],['all','All',0,0,1,1]];
const imgOf=i=>typeof layImg==='function'?layImg(i):(S.img.props[i]||PROPS[i].img);
let vw=null;/* {list:[{src,cap,p}], i, view, s, x, y} */
const box=document.createElement('div');box.id='viewer';box.className='viewer';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Your gear, full size');document.body.appendChild(box);
let lastFocus=null;
function show(html){if(!box.classList.contains('on'))lastFocus=document.activeElement;box.innerHTML=html;box.classList.add('on');document.documentElement.classList.add('lock');const c=box.querySelector('[data-vx]');if(c)c.focus({preventScroll:true})}
function close(){if(!box.classList.contains('on'))return;box.classList.remove('on');box.innerHTML='';document.documentElement.classList.remove('lock');vw=null;if(lastFocus&&lastFocus.isConnected)lastFocus.focus({preventScroll:true})}

/* ---------- plein écran ---------- */
function current(){if(S.step===4&&S.gen.kid&&S.img.kids&&S.img.kids.length){const w=$('#kswipe'),k=w?Math.round(w.scrollLeft/Math.max(1,w.clientWidth)):0;return{list:S.img.kids.map((src,n)=>({src,cap:KCAP[n]||'Photo '+(n+1),photo:true})),i:k}}
  if(S.step===1){const L=propList();return{list:L.map(p=>({src:imgOf(p),cap:'Design '+propName(p),p})),i:Math.max(0,L.indexOf(S.choice))}}
  return{list:[{src:curImg(3),cap:'Your gear'}],i:0}}
function open(o){o=o||current();if(!o.list.length||!o.list[0].src)return;vw=Object.assign({view:'all',s:1,x:0,y:0},o);
  show(`<div class="vh"><b id="vCap"></b><span id="vN"></span><button type="button" class="vbtn" data-vx="1" aria-label="Close">✕</button></div>
  <div class="vs-w" id="vW"><img id="vI" alt="" draggable="false">${vw.list.length>1?'<button type="button" class="sw-ar l" data-vgo="-1" aria-label="Previous">‹</button><button type="button" class="sw-ar r" data-vgo="1" aria-label="Next">›</button>':''}
    <div class="vz"><button type="button" class="vbtn" data-vz="1.5" aria-label="Bigger">+</button><button type="button" class="vbtn" data-vz="0.667" aria-label="Smaller">−</button></div></div>
  <div class="vtabs" id="vT"></div>`);draw()}
function draw(){const it=vw.list[vw.i],I=$('#vI');I.src=it.src;I.alt=it.cap;$('#vCap').textContent=it.cap;$('#vN').textContent=vw.list.length>1?`${vw.i+1} / ${vw.list.length}`:'';
  $('#vT').innerHTML=it.photo?'':V.map(v=>`<button type="button" data-vv="${v[0]}" class="${vw.view===v[0]?'on':''}" aria-pressed="${vw.view===v[0]}">${v[1]}</button>`).join('');toView(vw.view)}
const dims=()=>{const w=$('#vW').clientWidth,h=$('#vW').clientHeight;return{w,h,b:Math.min(w,h)}};
function toView(k){vw.view=k;const v=V.find(a=>a[0]===k)||V[0],{w,h,b}=dims();vw.s=Math.min(w/(b*v[4]),h/(b*v[5]));vw.x=(.5-(v[2]+v[4]/2))*b*vw.s;vw.y=(.5-(v[3]+v[5]/2))*b*vw.s;apply();$$('[data-vv]').forEach(x=>{const on=x.dataset.vv===k;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)})}
function apply(){const {w,h,b}=dims();vw.s=Math.max(1,Math.min(6,vw.s));const mx=Math.max(0,(b*vw.s-w)/2)+w*.12*(vw.s>1),my=Math.max(0,(b*vw.s-h)/2)+h*.12*(vw.s>1);vw.x=Math.max(-mx,Math.min(mx,vw.x));vw.y=Math.max(-my,Math.min(my,vw.y));
  const I=$('#vI');I.style.width=I.style.height=b+'px';I.style.transform=`translate(-50%,-50%) translate(${vw.x}px,${vw.y}px) scale(${vw.s})`}
function zoom(f,cx,cy){const r=$('#vW').getBoundingClientRect(),px=(cx??r.left+r.width/2)-r.left-r.width/2,py=(cy??r.top+r.height/2)-r.top-r.height/2,s=Math.max(1,Math.min(6,vw.s*f)),k=s/vw.s;vw.x=px-(px-vw.x)*k;vw.y=py-(py-vw.y)*k;vw.s=s;if(s===1)vw.x=vw.y=0;apply()}
function move(d){const n=vw.i+d;if(!vw.list[n])return;vw.i=n;draw()}
/* doigts : un pour déplacer (ou changer de proposition à l'échelle 1), deux pour zoomer */
const pts=new Map();let g=null,tap=0;
box.addEventListener('pointerdown',e=>{if(!vw||!e.target.closest('#vW')||e.target.closest('button'))return;pts.set(e.pointerId,[e.clientX,e.clientY]);$('#vW').setPointerCapture(e.pointerId);const P=[...pts.values()];g=P.length===1?{sx:e.clientX,sy:e.clientY,x:vw.x,y:vw.y,t:Date.now()}:{d:Math.hypot(P[0][0]-P[1][0],P[0][1]-P[1][1])}});
box.addEventListener('pointermove',e=>{if(!vw||!pts.has(e.pointerId)||!g)return;pts.set(e.pointerId,[e.clientX,e.clientY]);const P=[...pts.values()];
  if(P.length>1){const d=Math.hypot(P[0][0]-P[1][0],P[0][1]-P[1][1]);if(g.d)zoom(d/g.d,(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2);g={d};return}
  if(g.sx!==undefined&&vw.s>1){vw.x=g.x+e.clientX-g.sx;vw.y=g.y+e.clientY-g.sy;apply()}});
const up=e=>{if(!pts.delete(e.pointerId)||!vw||!g)return;const one=g.sx!==undefined,dx=one?e.clientX-g.sx:0,dy=one?e.clientY-g.sy:0;
  if(one&&e.type==='pointerup'){if(vw.s===1&&Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))move(dx<0?1:-1);
    else if(Math.hypot(dx,dy)<8){const n=Date.now();if(n-tap<320){tap=0;vw.s>1.05?toView('all'):zoom(2.6,e.clientX,e.clientY)}else tap=n}}
  /* un doigt levé après un pincement : l'autre repart de sa position */
  const rest=[...pts.values()][0];g=rest?{sx:rest[0],sy:rest[1],x:vw.x,y:vw.y,t:0}:null};
box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
box.addEventListener('wheel',e=>{if(!vw||!e.target.closest('#vW'))return;e.preventDefault();zoom(e.deltaY<0?1.15:.87,e.clientX,e.clientY)},{passive:false});
addEventListener('resize',()=>{if(vw)toView(vw.view)});

/* ---------- comparer les propositions ---------- */
let cv='mt';
function compare(){const L=propList(),v=CV.find(a=>a[0]===cv);vw=null;
  /* chaque vignette montre la même zone de la planche */
  const st=`width:${100/v[4]}%;left:${-v[2]/v[4]*100}%;top:${-v[3]/v[5]*100}%`;
  show(`<div class="vh"><b>Compare</b><span></span><button type="button" class="vbtn" data-vx="1" aria-label="Close">✕</button></div>
  <div class="cmp">${L.map(i=>`<div class="cmp-i${i===S.choice?' on':''}"><button type="button" class="cmp-v" data-cmpz="${i}" style="aspect-ratio:${v[4]/v[5]}" aria-label="See ${esc(propName(i))} full size"><img src="${imgOf(i)}" alt="Design ${esc(propName(i))}" style="${st}"></button><div class="cmp-b"><b>${esc(propName(i))}</b><button type="button" class="btn sm nx" data-cmpok="${i}">I pick this one</button></div></div>`).join('')}</div>
  <div class="vtabs">${CV.map(a=>`<button type="button" data-cmpv="${a[0]}" class="${a[0]===cv?'on':''}" aria-pressed="${a[0]===cv}">${a[1]}</button>`).join('')}</div>`)}

/* ---------- favoris (gardés dans la galerie de l'appareil) ---------- */
const base=()=>S.gen.prop?S.img.base:null;
let fav=[];const readFav=()=>GDB.all().then(a=>{fav=(a||[]).filter(g=>g.fav).map(g=>g.img);paint()});
const isFav=()=>!!base()&&fav.includes(base());
function paint(){$$('[data-fav]').forEach(b=>{const on=isFav();b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.querySelector('i').textContent=on?'♥':'♡'})}
async function toggleFav(){const b=base();if(!b)return;const g=((await GDB.all())||[]).find(x=>x.img===b),on=!isFav();
  if(g){g.fav=on;await GDB.put(g)}else if(on&&b.startsWith('data:')){await GDB.put({img:b,label:'Favorite',t:Date.now(),fav:true});galN++;galBadge()}
  await readFav();toast(on?'Added to your favorites, in your gallery':'Removed from your favorites')}
readFav();

/* boutons posés sur l'image du studio */
function tools(){const cap=$('#v-studio .stage .cap');let t=$('#stTools');const ok=S.gen.prop&&S.step>0&&S.step<6&&$('#stageImg img');
  if(!ok){if(t)t.remove();return}
  if(!t){t=document.createElement('div');t.id='stTools';t.className='sttools';cap.insertBefore(t,cap.lastElementChild)}
  t.innerHTML=`<button type="button" class="vbtn" data-full="1" aria-label="See full screen">⤢</button>${S.step===4&&S.gen.kid?'':'<button type="button" class="vbtn" data-fav="1" aria-label="Favorite"><i>♡</i></button>'}`;paint()}
const _a=window.HKAfterRender;window.HKAfterRender=()=>{if(_a)_a();tools()};
/* depuis l'accueil : la tenue en cours, sur le dos du maillot, avec le nom et le numéro dès qu'ils sont posés */
function dos(){open({list:[{src:curImg(3),cap:'Your gear'}],i:0,view:'jb'});const w=vw;LAY.ready().then(u=>{if(u&&vw===w){w.list[0].src=u;$('#vI').src=u}}).catch(()=>{})}
window.HKViewer={open,dos,compare,close,paint,refresh:readFav,isOpen:()=>box.classList.contains('on')};

document.addEventListener('click',e=>{const t=e.target.closest('button');
  if(!t){if(e.target.closest('#stageImg')&&e.target.tagName==='IMG'&&S.gen.prop&&S.step>0&&S.step!==2&&S.step!==3)open();return}
  const d=t.dataset;
  if(d.full){open();return}if(d.fav){toggleFav();return}if(d.compare){compare();return}
  if(d.vx){close();return}if(d.vgo){move(+d.vgo);return}if(d.vz){zoom(+d.vz);return}if(d.vv){toView(d.vv);return}
  if(d.cmpv){cv=d.cmpv;compare();return}
  if(d.cmpz){const L=propList();open({list:L.map(p=>({src:imgOf(p),cap:'Design '+propName(p),p})),i:L.indexOf(+d.cmpz)});return}
  if(d.cmpok){close();selectProp(+d.cmpok);go(2)}});
addEventListener('keydown',e=>{if(!box.classList.contains('on'))return;if(e.key==='Escape')close();if(vw&&e.key==='ArrowRight')move(1);if(vw&&e.key==='ArrowLeft')move(-1)});
})();
