/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* Accueil : deux films avancés par le défilement (le saut, puis la terre qui gicle), et le numéro du pilote en direct.
   Chargé après app.js : utilise S, save, hasDraft et $ . Tout reste fixe si l'appareil demande moins d'animations. */
(()=>{
const home=$('#v-accueil'),scene=$('#scene');if(!home||!scene)return;
const still=matchMedia('(prefers-reduced-motion: reduce)'),tall=matchMedia('(max-aspect-ratio:4/5)'),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ramp=(v,a,b)=>clamp((v-a)/(b-a));
const moving=$$('#v-accueil [data-p]'),dos=$('#unique'),eco=!!(navigator.connection&&navigator.connection.saveData);

/* 1. Un film = un fichier par format (l écrans larges, p téléphones) où les images webp se suivent, une sur 8 d'abord, puis les autres.
   On le lit au fil de l'eau : le film avance dès les premières images, puis gagne en finesse. */
function lecteur(cv,nom,nb){const cx=cv.getContext('2d'),sets={};let shown='';
  const load=k=>{if(sets[k])return sets[k];const a=sets[k]=Array(nb).fill(null),order=[];
    for(const s of[8,4,2,1])for(let i=0;i<nb;i+=s)if(!order.includes(i))order.push(i);
    const pose=(o,i)=>{const im=new Image();im.onload=()=>{a[i]=im;shown='';ask()};im.src=URL.createObjectURL(new Blob([o],{type:'image/webp'}))};
    (async()=>{try{const r=await fetch(`../img/mx/${nom}-${k}.webp?v=2`);if(!r.ok)return;const rd=r.body.getReader();let buf=new Uint8Array(0),n=0;
      for(;;){const{done,value}=await rd.read();if(done)break;const t=new Uint8Array(buf.length+value.length);t.set(buf);t.set(value,buf.length);buf=t;
        for(;buf.length>8;){const len=new DataView(buf.buffer,buf.byteOffset).getUint32(4,true)+8;if(buf.length<len)break;pose(buf.slice(0,len),order[n++]);buf=buf.slice(len)}}}catch(e){}})();
    return a};
  return p=>{const k=tall.matches?'p':'l',a=load(k),want=Math.round(p*(nb-1));let i=-1;
    for(let d=0;d<nb&&i<0;d++){if(a[want-d])i=want-d;else if(a[want+d])i=want+d}if(i<0)return;
    const w=cv.clientWidth,h=cv.clientHeight,key=[k,i,w,h].join();if(key===shown)return;shown=key;
    const q=Math.min(devicePixelRatio||1,w<800?2:1.5),W=Math.round(w*q),H=Math.round(h*q);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
    const im=a[i],r=Math.max(W/im.width,H/im.height);cx.drawImage(im,(W-im.width*r)/2,(H-im.height*r)/2,im.width*r,im.height*r)}}
const saut=lecteur($('#film'),'saut',72),terre=lecteur($('#filmDos'),'terre',48);

/* 2. La boucle : l'image rattrape le défilement en douceur, puis s'arrête */
let raf=0,pj=null,pt=null;
const suivre=(cur,but)=>cur===null||Math.abs(but-cur)<.0008?but:cur+(but-cur)*.22;
function draw(){raf=0;const on=home.classList.contains('on'),vh=innerHeight,flat=still.matches||eco,small=innerWidth<760;
  document.body.classList.toggle('home',on);document.body.classList.toggle('scr',scene.getBoundingClientRect().bottom<vh*.75);if(!on)return;
  scene.classList.toggle('flat',flat);dos.classList.toggle('flat',flat);$('#film').hidden=$('#filmDos').hidden=flat;
  moving.forEach(n=>{if(still.matches){n.style.transform='';return}const b=n.closest('section').getBoundingClientRect();if(b.bottom<-200||b.top>vh+200)return;
    const t=clamp((b.top+b.height/2-vh/2)/(vh/2+b.height/2),-1,1);n.style.transform=`translate3d(0,${(-t*n.dataset.p*(small?.55:1)).toFixed(1)}px,0)`});
  if(flat){$('#heroTxt').style.cssText='';$('#fondu').style.opacity=0;return}
  let again=false;const s=scene.getBoundingClientRect(),d=dos.getBoundingClientRect();
  if(s.bottom>-50){const but=clamp(-s.top/(s.height-scene.firstElementChild.offsetHeight));pj=suivre(pj,but);again=pj!==but;saut(ramp(pj,0,.94));$('#fondu').style.opacity=ramp(pj,.93,1);
    const t=$('#heroTxt'),o=ramp(pj,.1,.24);t.style.opacity=1-o;t.style.transform=`translate3d(0,${-o*40}px,0)`}
  if(d.top<vh*1.8&&d.bottom>-50){const but=clamp((vh*.35-d.top)/(d.height-vh*.65));pt=suivre(pt,but);again=again||pt!==but;terre(pt)}
  if(again)ask()}
function ask(){if(!raf)raf=requestAnimationFrame(draw)}
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);addEventListener('hashchange',ask);still.addEventListener('change',ask);tall.addEventListener('change',ask);draw();

/* choix à l'arrivée : la caméra s'approche, puis « enfant » laisse la place au saut, « adulte » ouvre sa page */
{const cx=$('#choix'),H=document.documentElement;$$('.pxAd').forEach(e=>e.textContent=eur(C.LAUNCH?C.ADULT.LAUNCH_PRICE:C.ADULT.PACK_PRICE));
const fini=()=>{H.classList.remove('choix');cx.classList.remove('z-enfant','z-adulte');scrollTo(0,0);ask()};
cx.addEventListener('click',e=>{const a=e.target.closest('[data-pour]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();const k=a.dataset.pour;cx.classList.add('z-'+k);
  if(k==='enfant')try{sessionStorage.mx_pour=k}catch(_){}
  setTimeout(()=>k==='enfant'?fini():location.assign(a.href),still.matches?0:650)});
/* retour arrière depuis la page adulte : on remet la caméra en place */
addEventListener('pageshow',()=>cx.classList.remove('z-enfant','z-adulte'))}

/* « Voir ce qu'ils verront » : une tenue déjà dessinée s'ouvre en grand sur le dos du maillot, sinon on va la créer */
$('#dosBtn').addEventListener('click',e=>{if(!S.gen.prop||!curImg(3)||!window.HKViewer)return;e.preventDefault();HKViewer.dos()});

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
