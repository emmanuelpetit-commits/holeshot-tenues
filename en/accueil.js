/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* Accueil : deux films avancés par le défilement (le saut, puis la terre qui gicle), et le numéro du pilote en direct.
   Chargé après app.js : utilise S, save, hasDraft et $ . Tout reste fixe si l'appareil demande moins d'animations. */
(()=>{
const home=$('#v-accueil'),scene=$('#scene');if(!home||!scene)return;
const still=matchMedia('(prefers-reduced-motion: reduce)'),tall=matchMedia('(max-aspect-ratio:4/5)'),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ramp=(v,a,b)=>clamp((v-a)/(b-a));
const moving=$$('#v-accueil [data-p]'),dos=$('#unique'),eco=!!(navigator.connection&&navigator.connection.saveData);

/* 1. Les deux films (lecture : film.js) */
const saut=MaaxFilm($('#film'),'../img/mx/saut',72,ask),terre=MaaxFilm($('#filmDos'),'../img/mx/terre',48,ask);

/* 2. La boucle : l'image rattrape le défilement en douceur, puis s'arrête */
let raf=0,pj=null,pt=null;
const suivre=(cur,but)=>cur===null||Math.abs(but-cur)<.0008?but:cur+(but-cur)*.22;
function draw(){raf=0;const on=home.classList.contains('on'),vh=innerHeight,flat=still.matches||eco,small=innerWidth<760;
  document.body.classList.toggle('home',on);/* sans choix, le film est caché : le haut de page, ce sont les deux photos */const haut=document.documentElement.classList.contains('choix')?$('#choix'):scene;
  document.body.classList.toggle('scr',haut.getBoundingClientRect().bottom<vh*.75);if(!on)return;
  scene.classList.toggle('flat',flat);dos.classList.toggle('flat',flat);$('#film').hidden=$('#filmDos').hidden=flat;
  moving.forEach(n=>{if(still.matches){n.style.transform='';return}const b=n.closest('section').getBoundingClientRect();if(b.bottom<-200||b.top>vh+200)return;
    const t=clamp((b.top+b.height/2-vh/2)/(vh/2+b.height/2),-1,1);n.style.transform=`translate3d(0,${(-t*n.dataset.p*(small?.55:1)).toFixed(1)}px,0)`});
  if(flat){$('#heroTxt').style.cssText='';$('#fondu').style.opacity=0;return}
  let again=false;const s=scene.getBoundingClientRect(),d=dos.getBoundingClientRect();
  /* section cachée (choix pas encore fait) : hauteur 0, rien à calculer, sinon le film resterait bloqué une fois la section affichée */
  if(s.height&&s.bottom>-50){const but=clamp(-s.top/(s.height-scene.firstElementChild.offsetHeight));pj=suivre(pj,but);again=pj!==but;saut(ramp(pj,0,.94));$('#fondu').style.opacity=ramp(pj,.93,1);
    const t=$('#heroTxt'),o=ramp(pj,.1,.24);t.style.opacity=1-o;t.style.transform=`translate3d(0,${-o*40}px,0)`}
  if(d.height&&d.top<vh*1.8&&d.bottom>-50){const but=clamp((vh*.35-d.top)/(d.height-vh*.65));pt=suivre(pt,but);again=again||pt!==but;terre(pt)}
  if(again)ask()}
function ask(){if(!raf)raf=requestAnimationFrame(draw)}
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);addEventListener('hashchange',ask);still.addEventListener('change',ask);tall.addEventListener('change',ask);draw();

/* choix à l'arrivée : la photo touchée prend tout l'écran, puis « enfant » laisse la place au saut, « adulte » ouvre sa page */
{const cx=$('#choix'),H=document.documentElement;$$('.pxAd').forEach(e=>e.textContent=eur(C.LAUNCH?C.ADULT.LAUNCH_PRICE:C.ADULT.PACK_PRICE));$$('.pxAdApres').forEach(e=>e.textContent=eur(C.ADULT.PACK_PRICE));$$('.adSoon').forEach(e=>e.hidden=C.ADULT.OPEN);
const fini=()=>{H.classList.remove('choix');cx.classList.remove('z-enfant','z-adulte');scrollTo({top:0,behavior:'instant'});ask()};
cx.addEventListener('click',e=>{const a=e.target.closest('[data-pour]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();const k=a.dataset.pour;cx.classList.add('z-'+k);
  if(k==='enfant')try{sessionStorage.mx_pour=k}catch(_){}
  setTimeout(()=>k==='enfant'?fini():location.assign(a.href),still.matches?0:650)});
$$('.cx-duo [data-pour=enfant]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();try{sessionStorage.mx_pour='enfant'}catch(_){}fini()}));
/* rien de choisi : un lien vers le studio ou vers une partie enfant (#prix, #tailles…) ramène d'abord au choix */
document.addEventListener('click',e=>{const a=H.classList.contains('choix')&&e.target.closest('a[href^="#"]');if(!a||a.dataset.pour)return;const h=a.getAttribute('href').slice(1),t=h&&$('#v-accueil #'+h);
  if(h!=='studio'&&(!t||t.classList.contains('tous')))return;e.preventDefault();if(!home.classList.contains('on'))location.hash='accueil';scrollTo({top:0,behavior:still.matches?'auto':'smooth'});toast('First choose: kid or adult')});
/* retour arrière depuis la page adulte : on remet les deux photos en place */
addEventListener('pageshow',()=>cx.classList.remove('z-enfant','z-adulte'))}

/* « Voir ce qu'ils verront » : une tenue déjà dessinée s'ouvre en grand sur le dos du maillot, sinon on va la créer */
$('#dosBtn').addEventListener('click',e=>{if(!S.gen.prop||!curImg(3)||!window.HKViewer)return;e.preventDefault();HKViewer.dos()});

/* « Crée ta tenue et essaie-la » : une tenue déjà dessinée ouvre directement l'essayage */
$('#essBtn').addEventListener('click',()=>{if(document.documentElement.classList.contains('choix')||!S.gen.prop)return;resumeAsked=true;S.tryFrom=0;S.step=4;S.max=Math.max(S.max,4);save()});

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
