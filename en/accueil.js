/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* Accueil : effets de profondeur au défilement, et numéro du pilote en direct.
   Chargé après app.js : utilise S, save et $ . Tout reste fixe si l'appareil demande moins d'animations. */
(()=>{
const home=$('#v-accueil'),scene=$('#scene');if(!home||!scene)return;
const still=matchMedia('(prefers-reduced-motion: reduce)'),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const layer=n=>scene.querySelector(`[data-l="${n}"]`),sky=layer('sky'),lip=layer('lip'),rider=layer('rider'),moving=$$('#v-accueil [data-p]');
let raf=0;
function draw(){raf=0;const on=home.classList.contains('on');
  document.body.classList.toggle('home',on);document.body.classList.toggle('scr',scene.getBoundingClientRect().bottom<innerHeight*.75);if(!on)return;
  const vh=innerHeight,flat=still.matches,small=innerWidth<760;scene.classList.toggle('flat',flat);
  if(flat){[sky,lip,rider,...moving].forEach(n=>n.style.transform='');return}
  moving.forEach(n=>{const b=n.closest('section').getBoundingClientRect();if(b.bottom<-200||b.top>vh+200)return;
    const t=clamp((b.top+b.height/2-vh/2)/(vh/2+b.height/2),-1,1);n.style.transform=`translate3d(0,${(-t*n.dataset.p*(small?.55:1)).toFixed(1)}px,0)`});
  const b=scene.getBoundingClientRect();if(b.bottom<0)return;
  const p=clamp(-b.top/Math.max(1,b.height-scene.firstElementChild.offsetHeight),0,1),e=1-(1-p)*(1-p);
  sky.style.transform=`scale(${1+p*.1})`;lip.style.transform=`scale(${1+p*.1}) translate3d(0,${p*3}%,0)`;
  rider.style.transform=`translate3d(${-e*(small?3:4)}%,${-e*(small?-1:3)}%,0) scale(${1+e*.17}) rotate(${-e*5}deg)`}
const ask=()=>{if(!raf)raf=requestAnimationFrame(draw)};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);addEventListener('hashchange',ask);still.addEventListener('change',ask);draw();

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
