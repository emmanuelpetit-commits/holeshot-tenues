/* Mesure du trafic, faite maison : combien de visites, venues de quel lien, et à quelle étape elles s'arrêtent.
   Aucun cookie, aucun prestataire publicitaire. Jamais envoyés : photo, prénom, texte tapé, adresse mail, adresse de page complète.
   Seulement des mots prévus d'avance (étape, bouton, partie de page). Reçu et gardé en Union européenne par l'outil atelier (atelier/src/mesure.js, repo holeshot-studio).
   Sur l'appareil, dans localStorage :
     mx_m      le numéro de la visite en cours, tiré au hasard, changé après 30 minutes sans rien faire
     mx_mv     le jour de la dernière visite, et par lien : c'est ce qui permet de compter des visiteurs sans leur donner d'identifiant
     mx_ml     le dernier lien suivi, 30 jours
     mx_mnon   « ne pas me compter » : ?mesure=non dans l'adresse, ?mesure=oui pour revenir
   Liens : maaxracing.com/?l=pablo-story. Appelé par app.js : MX.etape(nom), MX.geste(nom, détail, nombre). Une panne d'ici ne doit jamais gêner le site. */
window.MX=(()=>{
const vide={etape(){},geste(){},lien:()=>'',envoyer(){},non:()=>true,choisir(){}};
try{
const URL_='https://maax-atelier.emmanuelpetit-travail.workers.dev/mesure',PAUSE=18e5,GARDE=30,AN=395;
const q=new URLSearchParams(location.search),EN=document.documentElement.lang==='en';
const lire=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},ecrire=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const choisir=oui=>{if(oui)ecrire('mx_mnon',null);else{ecrire('mx_mnon',1);['mx_m','mx_mv','mx_ml'].forEach(k=>ecrire(k,null))}};
if(q.has('mesure')){const oui=q.get('mesure')!=='non';choisir(oui);
  addEventListener('load',()=>{const t=document.createElement('p');t.setAttribute('role','status');t.style.cssText='position:fixed;z-index:9999;left:12px;right:12px;bottom:12px;margin:0;padding:16px;border-radius:12px;background:#15110d;color:#fff;font:600 16px/1.4 system-ui,sans-serif;text-align:center';
    t.textContent=oui?(EN?'Your visits on this device are counted.':'Les visites de cet appareil sont comptées.'):(EN?'Your visits on this device are no longer counted.':'Les visites de cet appareil ne sont plus comptées.');document.body.appendChild(t);setTimeout(()=>t.remove(),6000)})}
const base={...vide,non:()=>!!lire('mx_mnon'),choisir};
/* robots et essais automatiques : pas comptés */
if(lire('mx_mnon')||navigator.webdriver||!/^(www\.)?maaxracing\.com$/.test(location.hostname))return base;

const code=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40);
const jour=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`},ecart=j=>Math.round((new Date(jour())-new Date(j))/864e5);

/* d'où vient la visite : le lien suivi, sinon le site d'avant (son nom seulement), sinon rien */
const SITES=[[/instagram/,'instagram'],[/facebook|fb\.|messenger/,'facebook'],[/tiktok/,'tiktok'],[/youtu/,'youtube'],[/whatsapp|wa\.me/,'whatsapp'],[/google\./,'google'],[/bing\./,'bing'],[/duckduckgo|qwant|ecosia|yahoo/,'autre-moteur'],[/chatgpt|openai|perplexity|claude\.ai|gemini|copilot/,'ia'],[/snapchat/,'snapchat'],[/shopify|shop\.app/,''],[/maaxracing\.com/,'']];
const UA=navigator.userAgent,NAVI=/Instagram/.test(UA)?'instagram':/FBAN|FBAV|FB_IAB/.test(UA)?'facebook':/TikTok|musical_ly|Bytedance/i.test(UA)?'tiktok':/Snapchat/.test(UA)?'snapchat':/SamsungBrowser/.test(UA)?'samsung':/Edg/.test(UA)?'edge':/Firefox|FxiOS/.test(UA)?'firefox':/Chrome|CriOS/.test(UA)?'chrome':/Safari/.test(UA)?'safari':'autre';
const avant=(()=>{try{return document.referrer?new URL(document.referrer).hostname:''}catch(e){return''}})();
const site=()=>{for(const[r,n]of SITES)if(r.test(avant))return n;if(avant)return'autre-site';return['instagram','facebook','tiktok','snapchat'].includes(NAVI)?NAVI:''};
const suivi=code(q.get('l'))||code([q.get('utm_source'),q.get('utm_campaign')].filter(Boolean).join('-')),venu=site();

/* la visite : la même tant qu'on fait quelque chose dans les 30 minutes, dans tous les onglets. Un autre lien suivi en ouvre une nouvelle */
let m=lire('mx_m'),neuve=false;const now=Date.now();
if(!m||!m.i||now-m.t>PAUSE||(suivi&&suivi!==m.l)){neuve=true;
  let l=suivi||venu,rappel=0;const g=lire('mx_ml');
  if(l)ecrire('mx_ml',{l,j:jour()});else if(g&&g.l&&ecart(g.j)<=GARDE){l=g.l;rappel=1}else l='direct';
  m={i:[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join(''),t:now,d:now,l,r:rappel}}
const touche=()=>{m.t=Date.now();ecrire('mx_m',m)};touche();

let file=[],timer=0,actif=0,vu=document.hidden?0:now;const deja=new Set();
/* les données de la visite : seulement à la première page */
let debut=null;
if(neuve){let v=lire('mx_mv');if(!v||!v.p||ecart(v.p)>AN)v={p:jour(),j:'',l:{}};
  debut={l:m.l,r:m.r,s:venu,a:v.j,al:v.l[m.l]||'',p:page(),g:EN?'en':'fr',e:innerWidth<760?'telephone':innerWidth<1100?'tablette':'ordinateur',o:/iPhone|iPad|iPod/.test(UA)||(/Mac/.test(UA)&&navigator.maxTouchPoints>1)?'ios':/Android/.test(UA)?'android':'autre',n:NAVI};
  v.j=jour();if(!m.r){delete v.l[m.l];v.l[m.l]=jour();v.l=Object.fromEntries(Object.entries(v.l).slice(-12))}ecrire('mx_mv',v)}
function page(){return code(location.pathname.replace(/index\.html$|\.html$/g,''))||'accueil'}

function envoyer(){clearTimeout(timer);timer=0;if(vu){actif+=Date.now()-vu;vu=document.hidden?0:Date.now()}
  if(!file.length&&!debut&&actif<1e3)return;touche();
  const corps=JSON.stringify({i:m.i,...(debut?{d:debut}:{}),t:Math.round((Date.now()-m.d)/1e3),s:Math.min(600,Math.round(actif/1e3)),f:file.splice(0,60)});debut=null;actif=0;
  try{if('keepalive'in Request.prototype)fetch(URL_,{method:'POST',mode:'no-cors',credentials:'omit',keepalive:true,body:corps}).catch(()=>{});else navigator.sendBeacon(URL_,corps)}catch(e){}}
let prevu=0;const bientot=ms=>{const t=Date.now()+ms;if(timer&&prevu<=t)return;clearTimeout(timer);prevu=t;timer=setTimeout(envoyer,ms)};
const geste=(nom,detail,n)=>{const d=code(detail),k=nom+'|'+d;if(deja.has(k)&&n===undefined)return;deja.add(k);file.push([code(nom),d,Math.round((Date.now()-m.d)/1e3),n===undefined?0:Math.round(n)]);bientot(2500)};
const etape=nom=>geste('etape',nom);

etape('arrivee');geste('page',page());bientot(300);
/* chaque minute, tant que la page est à l'écran et qu'on s'en sert : le temps passé et « en ce moment sur le site » */
let bouge=Date.now();['pointerdown','keydown','scroll'].forEach(t=>addEventListener(t,()=>{bouge=Date.now()},{passive:true}));
setInterval(()=>{if(!document.hidden&&Date.now()-bouge<12e4)envoyer();else if(vu&&Date.now()-bouge>=12e4){actif+=Math.max(0,bouge+3e4-vu);vu=0}},6e4);
addEventListener('pointerdown',()=>{if(!vu)vu=Date.now()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)envoyer();else{vu=Date.now()}});addEventListener('pagehide',envoyer);

/* parties de la page vraiment vues, questions ouvertes, boutons vers le studio */
addEventListener('DOMContentLoaded',()=>{
  if('IntersectionObserver'in window){const io=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){geste('vu',x.target.id);io.unobserve(x.target)}}),{rootMargin:'-35% 0px -35% 0px'});
    document.querySelectorAll('#v-accueil [id]:is(section,.m-sc,.m-dos),body>main>section[id],main>.m-sc[id],main>.m-dos[id]').forEach(s=>io.observe(s))}
  document.addEventListener('toggle',e=>{const d=e.target;if(d.tagName==='DETAILS'&&d.open&&d.closest('.faq')){const s=d.querySelector('summary');geste('question',s&&s.textContent)}},true);
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href],[data-pour]');if(!a)return;
    if(a.dataset.pour){geste('choix',a.dataset.pour);return}
    if(/#studio$/.test(a.getAttribute('href')||'')){const s=a.closest('section[id],header,footer,[id].m-sc,[id].m-dos');geste('bouton',s?s.id||s.tagName:page())}},true)});
/* un bug du site : le fichier et la ligne, rien d'autre */
addEventListener('error',e=>{if(e.filename&&/maaxracing\.com/.test(e.filename))geste('bug',e.filename.split('/').pop().replace(/\?.*/,'')+' '+e.lineno)});
return{...base,etape,geste,envoyer,lien:()=>m.l==='direct'?'':m.l}
}catch(e){console.warn('Mesure',e);return vide}})();
