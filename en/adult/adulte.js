/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* Page /adulte/ : prix et délais de config.js, nom et numéro sur la photo puis repris dans le studio adulte. */
(()=>{
const C=window.HK_CONFIG,$=s=>document.querySelector(s),D=C.DELAYS,L=C.LAUNCH;
const EN=document.documentElement.lang==='en',eur=n=>{const t=n.toFixed(Number.isInteger(n)?0:2);return EN?'€'+t:t.replace('.',',')+'\u00a0€'},put=(s,t)=>document.querySelectorAll(s).forEach(e=>e.textContent=t);
put('.pxAd',eur(L?C.ADULT.LAUNCH_PRICE:C.ADULT.PACK_PRICE));put('.pxAdApres',eur(C.ADULT.PACK_PRICE));put('.dRev',C.MAX_BAT_REVISIONS);put('.dBat',`${D.bat} days`);put('.dAfter',`${D.afterMin} to ${D.afterMax} days`);
document.querySelectorAll('.a-soon').forEach(e=>e.hidden=C.ADULT.OPEN);
if(L)put('.lanEnd',L.TXT);else document.querySelectorAll('.lanOn').forEach(e=>e.hidden=true);
/* le film du virage avance avec le défilement, comme le saut de l'accueil enfant */
const sc=$('#scene'),cv=$('#film'),ti=$('#heroTxt'),flat=matchMedia('(prefers-reduced-motion: reduce)').matches||!!(navigator.connection&&navigator.connection.saveData);
const ramp=(v,a,b)=>Math.min(1,Math.max(0,(v-a)/(b-a)));let raf=0,pj=null;
const ask=()=>{if(!raf)raf=requestAnimationFrame(draw)},film=MaaxFilm(cv,'../../img/adulte/virage',72,ask);
function draw(){raf=0;const s=sc.getBoundingClientRect();document.body.classList.toggle('scr',s.bottom<innerHeight*.75);if(flat||!s.height||s.bottom<-50)return;
  const but=ramp(-s.top/(s.height-sc.firstElementChild.offsetHeight),0,1);pj=pj===null||Math.abs(but-pj)<.0008?but:pj+(but-pj)*.22;
  film(ramp(pj,0,.94));$('#fondu').style.opacity=ramp(pj,.93,1);const o=ramp(pj,.1,.24);ti.style.opacity=1-o;ti.style.transform=`translate3d(0,${-o*40}px,0)`;if(pj!==but)ask()}
sc.classList.toggle('flat',flat);cv.hidden=flat;addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);draw();
/* l'idée et la tenue : un curseur ; les images de la chaîne : deux flèches */
const ba=$('#ba'),cur=ba.querySelector('input'),glisse=()=>ba.style.setProperty('--x',cur.value+'%');cur.addEventListener('input',glisse);glisse();
const ch=$('#chain'),pas=n=>ch.scrollBy({left:n*(ch.firstElementChild.offsetWidth+22),behavior:'smooth'});$('#cPrev').addEventListener('click',()=>pas(-1));$('#cNext').addEventListener('click',()=>pas(1));
/* brouillon du studio adulte : le même que dans app.js (hk1_draft_adulte) */
const KEY='hk1_draft_adulte',lire=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}};
const nom=$('#dNom'),num=$('#dNum'),d=lire(),ecrire=MaaxDos($('#dosCv'),'../../img/adulte/dos.webp','../../img/logo-maax-racing-une-encre.png');
nom.value=d.last||d.name||'';num.value=d.num||'';
const show=()=>ecrire((nom.value.trim()||nom.placeholder),num.value||num.placeholder);show();
nom.addEventListener('input',show);num.addEventListener('input',()=>{num.value=num.value.replace(/\D/g,'');show()});
$('#dosF').addEventListener('submit',e=>{e.preventDefault();const s=lire();if(nom.value.trim()){s.last=nom.value.trim();s.wantName=true}if(num.value){s.num=num.value;s.wantNum=true}
  if(nom.value.trim()||num.value)try{s.engine=s.engine||2;localStorage.setItem(KEY,JSON.stringify(s))}catch(_){}
  location.href='../?pour=adulte#studio'});
})();
