/* Page /adulte/ : prix et délais de config.js, nom et numéro sur la photo puis repris dans le studio adulte. */
(()=>{
const C=window.HK_CONFIG,$=s=>document.querySelector(s),D=C.DELAYS,L=C.LAUNCH;
const eur=n=>n.toFixed(Number.isInteger(n)?0:2).replace('.',',')+'\u00a0€',put=(s,t)=>document.querySelectorAll(s).forEach(e=>e.textContent=t);
put('.pxAd',eur(L?C.ADULT.LAUNCH_PRICE:C.ADULT.PACK_PRICE));put('.pxAdApres',eur(C.ADULT.PACK_PRICE));put('.dRev',C.MAX_BAT_REVISIONS);put('.dAfter',`${D.afterMin} à ${D.afterMax} jours`);
if(L)put('.lanEnd',L.TXT);else document.querySelectorAll('.lanOn').forEach(e=>e.hidden=true);
const scr=()=>document.body.classList.toggle('scr',scrollY>innerHeight*.5);addEventListener('scroll',scr,{passive:true});scr();
/* brouillon du studio adulte : le même que dans app.js (hk1_draft_adulte) */
const KEY='hk1_draft_adulte',lire=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}};
const nom=$('#dNom'),num=$('#dNum'),d=lire(),ecrire=MaaxDos($('#dosCv'),'../img/adulte/dos.webp','../img/logo-maax-racing-une-encre.png');
nom.value=d.last||d.name||'';num.value=d.num||'';
const show=()=>ecrire((nom.value.trim()||nom.placeholder),num.value||num.placeholder);show();
nom.addEventListener('input',show);num.addEventListener('input',()=>{num.value=num.value.replace(/\D/g,'');show()});
$('#dosF').addEventListener('submit',e=>{e.preventDefault();const s=lire();if(nom.value.trim()){s.last=nom.value.trim();s.wantName=true}if(num.value){s.num=num.value;s.wantNum=true}
  if(nom.value.trim()||num.value)try{s.engine=s.engine||2;localStorage.setItem(KEY,JSON.stringify(s))}catch(_){}
  location.href='../?pour=adulte#studio'});
})();
