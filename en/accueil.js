/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* Accueil : le saut et les mottes avancés par le défilement, et le numéro du pilote en direct.
   Chargé après app.js : utilise S, save, hasDraft et $ . Tout reste fixe si l'appareil demande moins d'animations. */
(()=>{
const home=$('#v-accueil'),scene=$('#scene');if(!home||!scene)return;
const still=matchMedia('(prefers-reduced-motion: reduce)'),tall=matchMedia('(max-aspect-ratio:4/5)'),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ramp=(v,a,b)=>clamp((v-a)/(b-a));
const moving=$$('#v-accueil [data-p]'),dos=$('#unique'),photo=dos.firstElementChild;

/* 1. Le saut : FILM images par format, l pour les écrans larges, p pour les téléphones. On charge d'abord une image sur 8, puis les autres. */
const FILM=72,cv=$('#film'),cx=cv.getContext('2d'),sets={},eco=!!(navigator.connection&&navigator.connection.saveData);
let shown='';
function load(k){if(sets[k])return sets[k];const a=sets[k]=Array(FILM).fill(null),order=[];
  for(const s of[8,4,2,1])for(let i=0;i<FILM;i+=s)if(!order.includes(i))order.push(i);if(!order.includes(FILM-1))order.splice(8,0,FILM-1);
  const next=()=>{if(!order.length)return;const i=order.shift(),im=new Image();im.onload=()=>{a[i]=im;shown='';ask();next()};im.onerror=next;im.src=`../img/mx/film/${k}-${String(i).padStart(2,'0')}.webp`};
  for(let n=0;n<6;n++)next();return a}
function film(p){const k=tall.matches?'p':'l',a=load(k),want=Math.round(p*(FILM-1));let i=-1;
  for(let d=0;d<FILM&&i<0;d++){if(a[want-d])i=want-d;else if(a[want+d])i=want+d}if(i<0)return;
  const w=cv.clientWidth,h=cv.clientHeight,key=[k,i,w,h].join();if(key===shown)return;shown=key;
  const q=Math.min(devicePixelRatio||1,w<800?2:1.5),W=Math.round(w*q),H=Math.round(h*q);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const im=a[i],r=Math.max(W/im.width,H/im.height);cx.drawImage(im,(W-im.width*r)/2,(H-im.height*r)/2,im.width*r,im.height*r)}

/* 2. Les mottes : [image, départ 0-1, direction x, direction y, taille, tours]. Le titre reste toujours devant. */
const MOTTES=[[1,.02,-.9,-.5,.55,1.2],[2,.05,.7,-.75,.4,-1.6],[4,.08,-.35,-.9,.5,2],[5,.11,1.05,-.2,.7,-1],[6,.13,-.2,-.6,.45,1.7],[3,.16,-1.15,-.15,1,.8],[7,.19,.35,-1,.45,-2.2],[2,.21,-.5,-.35,.8,-1.3],[8,.24,1.2,-.6,.6,1.4],[1,.26,.2,-.45,1.1,.9],[6,.29,-.75,-.85,.75,-1.1],[4,.31,.6,-.3,.5,2.1],[2,.34,.95,-.95,.5,1.9],[1,.37,-1.2,.25,1.5,.6],[7,.4,-.15,-.75,.7,-1.5],[4,.43,.15,-1.1,.55,-1.7],[5,.46,1.25,-.35,1.7,-.7],[8,.48,-.45,-.5,1.2,1],[7,.51,-.6,-1.05,.6,1.5],[3,.54,-1.3,-.6,2,.5],[5,.56,.1,-.5,1.6,-.6],[8,.59,.8,-1.1,.8,-1.3]];
const terre=MOTTES.map(m=>{const e=document.createElement('div');e.className='m-mt';e.setAttribute('aria-hidden','true');
  e.innerHTML=`<img src="../img/mx/motte-${m[0]}.webp" alt="" loading="lazy"><img src="../img/mx/motte-flou-${m[0]%3+1}.webp" alt="" loading="lazy">`;photo.append(e);return e});
function mottes(p){const W=photo.clientWidth,H=photo.clientHeight,small=W<760,x0=W*(small?.72:.53),y0=H*(small?.62:.74);
  terre.forEach((e,i)=>{const m=MOTTES[i],t=(p-m[1])/.4;if(t<=0||t>=1){e.style.visibility='hidden';return}
    const z=.05/(1.05-t*.99),x=x0+m[2]*W*z*(small?2.6:1.7),y=y0+m[3]*H*z*(small?1.7:1.6)+H*.22*t*t*z;/* perspective : loin et petit, puis très vite tout près */
    e.style.visibility='visible';e.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(m[5]*t*360).toFixed(1)}deg) scale(${(z*m[4]*(small?2.1:2.3)+.02).toFixed(3)})`;
    const f=ramp(z*m[4],.28,.62);e.firstChild.style.opacity=1-f;e.lastChild.style.opacity=f})}

/* 3. La boucle : l'image rattrape le défilement en douceur, puis s'arrête */
let raf=0,pj=null,pm=null;
const suivre=(cur,but)=>cur===null||Math.abs(but-cur)<.0008?but:cur+(but-cur)*.2;
const avance=(el,inner)=>{const b=el.getBoundingClientRect();return clamp(-b.top/Math.max(1,b.height-inner.offsetHeight))};
function draw(){raf=0;const on=home.classList.contains('on'),vh=innerHeight,flat=still.matches,small=innerWidth<760;
  document.body.classList.toggle('home',on);document.body.classList.toggle('scr',scene.getBoundingClientRect().bottom<vh*.75);if(!on)return;
  scene.classList.toggle('flat',flat||eco);dos.classList.toggle('flat',flat);cv.hidden=flat||eco;
  if(flat){moving.forEach(n=>n.style.transform='');terre.forEach(e=>e.style.visibility='hidden')}
  else moving.forEach(n=>{const b=n.closest('.m-dos,section').getBoundingClientRect();if(b.bottom<-200||b.top>vh+200)return;
    const t=clamp((b.top+b.height/2-vh/2)/(vh/2+b.height/2),-1,1);n.style.transform=`translate3d(0,${(-t*n.dataset.p*(small?.55:1)).toFixed(1)}px,0)`});
  let again=false;
  if(!flat&&!eco&&scene.getBoundingClientRect().bottom>-50){const but=avance(scene,scene.firstElementChild);pj=suivre(pj,but);again=pj!==but;film(ramp(pj,0,.94));
    $('#fondu').style.opacity=ramp(pj,.93,1);const t=$('#heroTxt'),s=ramp(pj,.1,.24);t.style.opacity=1-s;t.style.transform=`translate3d(0,${-s*40}px,0)`}
  else{$('#heroTxt').style.cssText='';$('#fondu').style.opacity=0}
  const d=dos.getBoundingClientRect();
  if(!flat&&d.top<vh&&d.bottom>0){const but=clamp((vh*.55-d.top)/(d.height-vh*.45));pm=suivre(pm,but);again=again||pm!==but;mottes(pm)}
  if(again)ask()}
function ask(){if(!raf)raf=requestAnimationFrame(draw)}
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);addEventListener('hashchange',ask);still.addEventListener('change',ask);tall.addEventListener('change',ask);draw();

/* numéro et prénom : affichés en géant, puis repris dans le studio */
const n=$('#hNum'),f=$('#hName'),big=$('#bigNum');
const show=()=>{const v=n.value||n.placeholder;big.textContent=v;big.className='l'+v.length};
n.value=S.num||'';f.value=S.name||'';show();
n.addEventListener('input',()=>{n.value=n.value.replace(/\D/g,'');show()});
$('#numForm').addEventListener('submit',e=>{e.preventDefault();const neuf=!hasDraft();
  if(n.value){S.num=n.value;S.wantNum=true}if(f.value.trim()){S.name=f.value.trim();S.wantName=true}
  if(neuf)resumeAsked=true;/* pas de « tenue en cours » pour une première visite */
  save();location.hash='studio'});
})();
