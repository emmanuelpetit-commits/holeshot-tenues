/* =========================================================
   Éditeur de places, étapes Personnalisation et Sponsors :
     1. les « + » de la tenue ouvrent une fenêtre : marque, logo déjà ajouté, image, nom ou texte ;
     2. chaque élément se touche et se fait glisser seul, au doigt, à n'importe laquelle des deux étapes ;
     3. « Valider les places » verrouille tout, puis le dessin peut être recréé autour.
   Les places sont dans S.adj (voir layers.js), le verrou dans S.lock. Chargé après layers.js ; S, C, $… (app.js) ne sont lus qu'à l'usage.
   ========================================================= */
const HKEdit=(()=>{
const N=1024,SEEN='hk1_glisse';
/* élément choisi sur l'image */
let F=null,ghost=null,dr=null;
const lacher=()=>{F=null};
const nom=el=>el==='flag'?'Drapeau':/^sp:/.test(el)?(LAY.allSp(S).find(x=>'sp:'+x.id===el)||{}).name||'Logo':(ELS.find(x=>x[0]===el)||[])[1];
const choisir=(el,z)=>{F={el,z};if((S.step===3)===/^sp:/.test(el)&&el!=='flag'){S.sel=el;S.selZ=z}};
const estLa=x=>x&&LAY.shown.some(i=>i.el===x.el&&i.z===x.z);
const box=x=>({cx:x.cx,cy:x.cy,w:x.w,h:x.h,rot:x.rot||0});

/* ---------- les « + » : une pastille là où il reste de la place ---------- */
const PLUS=['Devant du maillot','Bas du devant','Haut du dos','Centre du dos','Bas du dos','Manche gauche','Manche droite','Cuisse gauche','Cuisse droite','Hanche','Bas des jambes','Gants'];
function plus(L){const o=$('#layov'),px=(/zv-/.test(o.className)?36:28)/Math.max(200,o.getBoundingClientRect().width)*N,B=L.map(box),out=[];
  for(const z of PLUS){const el='sp:',seul=z==='Hanche'||z==='Centre du dos';if(seul&&(L.some(x=>x.z===z)||!elText(S,'num')))continue;
    LAY.zBoxes(z).forEach(([cx,cy,w,h,r],bi)=>{const p=LAY.ZP[z],near=p&&{'Devant du maillot':[LAY.PANEL.jf.y0,300],'Bas du devant':[320,470],'Haut du dos':[60,250],'Bas du dos':[330,480],'Centre du dos':[150,400]}[z];
      /* pastille entière si la place le permet, plus petite entre deux éléments, sinon rien : on zoome pour voir les petites places */
      for(const q of p?[1,.66]:[1]){const d=(p?px*q:Math.min(34,h)),it={el,z,bi,base:r,rot:r,cx,cy,w:d,h:d};LAY.settle(it,B);if(it.w<d-1||B.some(b=>LAY.hit(it,b))||near&&(it.cy<near[0]||it.cy>near[1]))continue;B.push(it);out.push({z,cx:it.cx,cy:it.cy,pt:q<1});return}})}
  return out}

/* ---------- ce qui est posé sur l'image ---------- */
function poser(o,L){if(dr&&dr.mv)return;const lock=!!S.lock,cur=F||(LAY.selEl()?{el:S.sel,z:S.selZ}:null);
  o.classList.toggle('lk',lock);
  o.innerHTML=(lock||!L.length?'':plus(L).map(p=>`<button type="button" class="lz${p.pt?' pt':''}" data-plus="${esc(p.z)}" style="left:${LAY.pct(p.cx)};top:${LAY.pct(p.cy)}" aria-label="Ajouter : ${esc(p.z)}" title="${esc(p.z)}"><i>+</i></button>`).join(''))
    +L.filter(x=>x.k!=='maax').map(x=>`<div class="li${!lock&&cur&&x.el===cur.el?' on':''}${!lock&&cur&&x.el===cur.el&&x.z===cur.z&&F?' cur':''}" data-li="${esc(x.el)}" data-z="${esc(x.z)}" data-bi="${x.bi}" style="${LAY.boxCss(x.cx,x.cy,x.w,x.h,x.rot)}"></div>`).join('');
  if(L.length)ghost=null;else if(ghost)o.appendChild(ghost);
  if(L.length&&!lock&&!store.get(SEEN,0)&&!F)main(o,L);
  LAY.needMask().catch(()=>{})}
/* première fois : une main montre le geste sur un vrai élément */
function main(o,L){const x=L.find(i=>i.k==='num'&&i.z==='Centre du dos')||L.find(i=>i.k!=='maax'&&i.k!=='flag');if(!x)return;const d=document.createElement('div');d.className='lhand';d.setAttribute('aria-hidden','true');d.style.cssText=LAY.boxCss(x.cx,x.cy,x.w,x.h,x.rot);d.innerHTML='<svg viewBox="0 0 24 24" width="34" height="34"><path d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10l5.2 1.1c1.2.3 2 1.3 1.9 2.5l-.5 4.6c-.2 1.7-1.6 2.8-3.2 2.8h-3.2c-1 0-2-.5-2.6-1.300L5.400 14.600c-.5-.8-.3-1.800.4-2.300.7-.5 1.600-.4 2.200.2z" fill="#fff" stroke="#15110d" stroke-width="1.300" stroke-linejoin="round"/></svg>';o.appendChild(d)}
const compris=()=>store.set(SEEN,1);

/* ---------- barre sous l'image ---------- */
const barre=suite=>{const B=(note,btn,cl='')=>`<div class="lbar${cl}">${note}</div><div class="lrow"><div class="lbtn">${btn}</div>${suite}</div>`,val='<button type="button" class="chip ok" data-ed="valider">Valider les places</button>';
  if(S.lock)return B('<b>Places verrouillées</b> <span class="note">Plus rien ne bouge.'+(S.copied?'':' Tu peux recréer le dessin autour.')+'</span>',(S.copied?'':'<button type="button" class="btn sm" data-ed="autour">Recréer le design autour</button>')+'<button type="button" class="chip" data-ed="ouvrir">Déverrouiller</button>',' neuf');
  if(F&&estLa(F))return B(`<b>${esc(nom(F.el))}</b> <span class="note">Fais glisser le cadre orange. Rien d’autre ne bouge.</span>${HKPreuves.versions(LAY.allSp(S).find(x=>'sp:'+x.id===F.el))}`,`<button type="button" class="chip" data-ed="-" aria-label="Réduire">−</button><button type="button" class="chip" data-ed="+" aria-label="Agrandir">+</button><button type="button" class="chip" data-ed="l" aria-label="Tourner à gauche">↺</button><button type="button" class="chip" data-ed="r" aria-label="Tourner à droite">↻</button><button type="button" class="chip" data-ed="0">Remettre en place</button>${F.el==='flag'?'':'<button type="button" class="chip" data-ed="x">Retirer d’ici</button>'}${val}`);
  if(!store.get(SEEN,0))return B('<b>Tout se déplace au doigt</b> <span class="note">Touche un texte ou un logo, puis fais-le glisser. Touche un <i class="lp">+</i> pour ajouter quelque chose.</span>','<button type="button" class="chip" data-ed="compris">Compris</button>'+val,' neuf');
  return B('<span class="note">Fais glisser un élément pour le déplacer. Touche un <i class="lp">+</i> pour ajouter.</span>',val)};

/* ---------- règles des places ---------- */
/* partie de la tenue sous un point de l'image */
const partie=(x,y)=>{if(y<490){if(x<530)return x<131?'MD':x>424?'MG':'jf';return x<635?'MG':x>899?'MD':'jb'}return x>436&&x<622&&y<655?'G':x<530?'pf':'pb'};
const PARTIE={'Manche droite':'MD','Manche gauche':'MG','Gants':'G','Col':'jb'};
const partieDe=z=>LAY.ZP[z]?LAY.ZP[z][0]:PARTIE[z]||'pf';
const dans=(poly,x,y)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[a,b]=poly[i],[d,e]=poly[j];if(b>y!==e>y&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
/* points d'un cadre qui sortent du tissu de sa partie */
function dehors(b,p,flag){const t=b.rot*Math.PI/180,c=Math.cos(t),s=Math.sin(t),w=b.w*.47,h=b.h*.46;let n=0;
  for(const[i,j]of[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]]){const x=b.cx+i*w*c-j*h*s,y=b.cy+i*w*s+j*h*c;let ok=LAY.onFabric(x,y);
    if(ok&&LAY.TORSO[p]&&p!=='pb'){ok=dans(LAY.TORSO[p],x,Math.min(y,468))&&y<482;const k=LAY.NECK[p];if(ok&&!flag&&k&&((x-k[0])/k[2])**2+((y-k[1])/k[3])**2<1)ok=false}
    else if(ok)ok=partie(x,y)===p||p==='G';
    if(!ok)n++}return n}
/* part du plus petit des deux cadres cachée par l'autre : on touche un peu, on ne recouvre pas */
const couvre=(a,b)=>LAY.hit(Object.assign({},a,{w:a.w*.86,h:a.h*.8}),Object.assign({},b,{w:b.w*.86,h:b.h*.8}));
/* '' si la place est bonne, sinon ce qu'on dit au client */
function refus(B,p,el,z,tol){if(B.some(b=>dehors(b,p,el==='flag')>tol))return 'Ça dépassait du tissu : je l’ai ramené au bord';
  for(const o of LAY.shown){if(o.el===el&&o.z===z)continue;if(o.k==='maax'?B.some(b=>LAY.hit(b,box(o))):B.some(b=>couvre(b,box(o))))return o.k==='maax'?'Le logo MAAX RACING reste toujours visible : j’ai décalé ton élément':`Ça cachait ${LAY.nameOf(o)} : je l’ai décalé juste à côté`}
  return ''}

/* ---------- glisser : seul l'élément touché bouge ---------- */
/* l'élément le plus proche du doigt, même s'il est tout petit */
function vise(e){const R=$('#layov').getBoundingClientRect(),x=(e.clientX-R.left)/R.width*N,y=(e.clientY-R.top)/R.height*N;let best=null;
  for(const i of LAY.shown){if(i.k==='maax')continue;const t=-(i.rot||0)*Math.PI/180,dx=x-i.cx,dy=y-i.cy,u=Math.abs(dx*Math.cos(t)-dy*Math.sin(t))-i.w/2,v=Math.abs(dx*Math.sin(t)+dy*Math.cos(t))-i.h/2,d=Math.max(0,u,v)*50+Math.sqrt(i.w*i.h)/20;if(!best||d<best.d)best={d,i}}return best&&best.i}
document.addEventListener('pointerdown',e=>{if(!e.target.closest||!e.target.closest('#layov .li')||S.lock||dr||e.button)return;const it=vise(e);if(!it)return;
  const o=$('#layov'),t=[...o.querySelectorAll('.li')].find(d=>d.dataset.li===it.el&&d.dataset.z===it.z&&+d.dataset.bi===it.bi);if(!t)return;
  dr={t,el:it.el,z:it.z,x:e.clientX,y:e.clientY,it,R:o.getBoundingClientRect().width,id:e.pointerId,mv:false,avant:JSON.stringify(S.adj)};
  o.querySelectorAll('.li').forEach(d=>d.classList.remove('on','cur'));t.classList.add('on','cur');const h=o.querySelector('.lhand');if(h)h.remove();
  try{t.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
document.addEventListener('pointermove',e=>{if(!dr||dr.fin||e.pointerId!==dr.id)return;const dx=(e.clientX-dr.x)/dr.R*N,dy=(e.clientY-dr.y)/dr.R*N;if(!dr.mv){if(Math.hypot(e.clientX-dr.x,e.clientY-dr.y)<5)return;dr.mv=true;prendre(dr)}
  dr.dx=dx;dr.dy=dy;dr.t.style.left=LAY.pct(dr.it.cx+dx-dr.it.w/2);dr.t.style.top=LAY.pct(dr.it.cy+dy-dr.it.h/2)});
/* on tient le vrai logo ou le vrai texte sous le doigt, et la tenue s'affiche sans lui */
function prendre(d){const a=d.it.art;d.t.classList.add('mv');if(a){const c=LAY.cv(Math.min(500,a.w),Math.min(500,a.w)*a.h/a.w);c.getContext('2d').drawImage(a.c,0,0,c.width,c.height);d.t.appendChild(c)}
  const i=S.choice,b=S.img.base;LAY.compose(b,Object.assign(layConf(),{hide:d.el+'|'+d.z})).then(r=>{if(dr===d&&!d.fin)document.querySelectorAll(`#stageImg img[data-lay="${i}"]`).forEach(m=>m.src=r.url)}).catch(()=>{})}
const locale=(it,dx,dy)=>{const t=(it.base||0)*Math.PI/180;return[dx*Math.cos(t)+dy*Math.sin(t),-dx*Math.sin(t)+dy*Math.cos(t)]};
const bouge=(b,base,u,v)=>{const t=(base||0)*Math.PI/180;return Object.assign({},b,{cx:b.cx+Math.cos(t)*u-Math.sin(t)*v,cy:b.cy+Math.sin(t)*u+Math.cos(t)*v})};
/* place voulue → place permise la plus proche */
function ajuste(freres,u,v,p,el,z,tol){const at=(a,b)=>freres.map(f=>bouge(box(f),f.base,a,b)),r0=refus(at(u,v),p,el,z,tol);if(!r0)return{u,v,why:''};
  for(let r=4;r<=190;r+=4)for(let k=0,n=Math.max(12,Math.round(r/3));k<n;k++){const a=k/n*2*Math.PI,x=u+r*Math.cos(a),y=v+r*Math.sin(a);if(!refus(at(x,y),p,el,z,tol))return{u:x,v:y,why:r0}}
  return{non:true,why:r0}}
/* zone d'arrivée quand l'élément change de partie : { z } ou { why } */
function arrivee(el,z,p,x,y){if(p==='pb')return{why:'L’arrière du pantalon reste libre, avec le logo MAAX RACING : j’ai remis l’élément à sa place'};
  if(el==='flag')return p==='jf'||p==='jb'?{z}:{why:'Le drapeau reste sur le maillot : je l’ai remis à sa place'};
  const L=LAY.listOf(el)||[],ok=LAY.zonesOf(el);
  let W=p==='jf'?(y<320?['Devant du maillot','Bas du devant']:['Bas du devant','Devant du maillot']):p==='jb'?(el==='num'?['Centre du dos']:y<240?['Haut du dos','Bas du dos']:['Bas du dos','Haut du dos']):p==='MD'?['Manche droite']:p==='MG'?['Manche gauche']:p==='G'?['Gants']:x<281?['Cuisse droite','Bas des jambes']:el==='num'&&y<630?['Hanche','Cuisse gauche']:['Cuisse gauche','Bas des jambes'];
  if(p==='jf'&&el==='num'&&L.some(q=>q!==z&&NUMFRONT.includes(q)))return{why:'Un seul numéro devant : j’ai remis celui-ci à sa place'};
  W=W.filter(q=>ok.includes(q));if(!W.length)return{why:'Cet élément ne va pas à cet endroit : je l’ai remis à sa place'};
  const q=W.find(q=>!L.includes(q));return q?{z:q}:{why:'Il y est déjà à cet endroit : j’ai remis celui-ci à sa place'}}
/* cadres de l'élément une fois passé dans une autre zone */
function cadres(it,z,x,y){const a0=it.art,fit=(w,h)=>{const s=Math.min(w/a0.w,h/a0.h);return[a0.w*s,a0.h*s]};
  if(LAY.ZP[z]||it.k==='flag'){const p=LAY.ZP[z]&&LAY.ZP[z][0],[W,H]=it.k==='flag'?[it.w,it.h]:p==='jf'&&LAY.FRONT[it.k]||LAY.SIZE[it.k],[w,h]=fit(W,H);return[{cx:x,cy:y,w,h,rot:0,base:0}]}
  const Z=LAY.ZONE[z],near=Z.map((q,i)=>[Math.hypot(q[0]-x,q[1]-y),i]).sort((a,b)=>a[0]-b[0])[0][1],R=Z.map(([cx,cy,L0,H,a])=>{const up=Math.abs(a)>45&&a0.w<a0.h*1.5,[w,h]=up?fit(H*.9,L0*.7):fit(L0,H*.9);return{cx,cy,w,h,rot:up?a-90:a,base:a}});
  R.u=locale(R[near],x-R[near].cx,y-R[near].cy);return R}
const figer=(freres,m)=>freres.map(f=>({x:f.cx,y:f.cy,w:f.w/m,h:f.h/m,r:f.rot,a:f.base||0}));
function lacherIci(){if(!dr||dr.fin)return;const d=dr;if(!d.mv){dr=null;choisir(d.el,d.z);save();renderStudio();return}
  d.fin=true;compris();LAY.freeze();const{it,el}=d;let z=d.z;const x=it.cx+d.dx,y=it.cy+d.dy,p0=partieDe(z),A0=LAY.adjOf(el,z),flag=el==='flag';
  let p=partie(x,y),why='',but=null;const freres=LAY.shown.filter(i=>i.el===el&&i.z===z).sort((a,b)=>a.bi-b.bi);
  const pDrap=flag?partie(it.cx,it.cy):p0,tol=Math.max(0,...freres.map(f=>dehors(box(f),pDrap,flag)));
  /* d'une jambe à l'autre : même pantalon, autre zone */
  const jambe=p==='pf'&&p0==='pf'&&/^Cuisse/.test(z)&&(x<281)!==(z==='Cuisse droite');
  if(p===pDrap&&!jambe){const[u,v]=locale(it,d.dx,d.dy),r=ajuste(freres,u,v,p,el,z,tol);why=r.why;if(!r.non){A0.u+=r.u;A0.v+=r.v;A0.m=1;but=bouge(box(it),it.base,r.u,r.v)}}
  else if(!LAY.onFabric(x,y)&&!jambe&&p!=='pb'){/* lâché à côté de la tenue : retour au bord de sa partie */const[u,v]=locale(it,d.dx,d.dy),r=ajuste(freres,u,v,pDrap,el,z,tol);why=r.why;if(!r.non){A0.u+=r.u;A0.v+=r.v;A0.m=1;but=bouge(box(it),it.base,r.u,r.v)}else why='On ne pouvait pas imprimer là : je l’ai remis à sa place'}
  else{const a=arrivee(el,z,p,x,y);why=a.why||'';if(a.z){const C=cadres(it,a.z,x,y),[u,v]=C.u||[0,0],r=ajuste(C,u,v,p,el,z,0);why=r.why;
      if(!r.non){if(!flag){const l=LAY.listOf(el);l[l.indexOf(z)]=a.z;delete S.adj[el+'|'+z]}
        const m=flag?1:it.k==='sp'?+(it.sp.k||1):styOf(S,el).k;
        S.adj[el+'|'+a.z]={u:r.u,v:r.v,k:flag?A0.k:1,r:0,m:1,P:figer(C,flag?1:m)};if(LAY.ZP[a.z])S.adj[el+'|'+a.z].P[0].w=Math.max(S.adj[el+'|'+a.z].P[0].w,228);
        z=a.z;const n=C.length>1?C.map(f=>bouge(box(f),f.base,r.u,r.v)).sort((q,w)=>Math.hypot(q.cx-x,q.cy-y)-Math.hypot(w.cx-x,w.cy-y))[0]:bouge(box(C[0]),C[0].base,r.u,r.v);but=n}}}
  if(but)recentrer(d.it,d.z,but);else{S.adj=JSON.parse(d.avant);but=box(it)}
  choisir(el,z);if(why)toast(why);
  /* retour en douceur, puis la tenue est redessinée */
  const t=d.t;t.classList.add('va');t.style.cssText=LAY.boxCss(but.cx,but.cy,but.w,but.h,but.rot);
  setTimeout(()=>{ghost=t;dr=null;S.gen.kid=false;save();renderStudio()},why?300:20)}
/* le logo qui partageait la ligne du numéro s'en va : ce qui reste, jamais touché par le client, se recentre */
function recentrer(it,z,but){if(z!=='Devant du maillot'||LAY.moved({adj:JSON.parse(dr?dr.avant:'{}')},it)||but&&Math.abs(but.cy-it.cy)<it.h*.6&&partie(but.cx,but.cy)==='jf')return;
  const G=LAY.shown.filter(o=>o!==it&&o.z===z&&o.k!=='maax'&&!LAY.moved(S,o)&&Math.abs(o.cy-it.cy)<6);if(!G.length)return;
  const dx=LAY.PANEL.jf.cx-(Math.min(...G.map(o=>o.cx-o.w/2))+Math.max(...G.map(o=>o.cx+o.w/2)))/2;for(const o of G){const A=S.adj[o.el+'|'+o.z];if(A&&A.P)A.P[0].x+=dx}}
const partir=(el,z)=>{const it=LAY.shown.find(x=>x.el===el&&x.z===z);if(it&&(S.adj[el+'|'+z]||{}).P&&!LAY.moved(S,it))recentrer(it,z,null)};
document.addEventListener('pointerup',e=>{if(dr&&e.pointerId===dr.id)lacherIci()});
document.addEventListener('pointercancel',e=>{if(!dr||dr.fin||e.pointerId!==dr.id)return;S.adj=JSON.parse(dr.avant);dr=null;renderStudio()});
/* « Remettre en place » : la place d'avant, sans toucher aux autres */
function remettre(el,z){const k=el+'|'+z,A=S.adj[k];if(!A)return;if(A.P)Object.assign(A,{u:0,v:0,k:1,r:0,m:0});else delete S.adj[k]}

/* ---------- verrou ---------- */
const bloque=()=>{if(!S.lock)return false;toast('Places verrouillées. Touche « Déverrouiller » pour les changer');return true};
function valider(){compris();LAY.freeze();S.lock=true;F=null;save();renderStudio();toast('Places verrouillées : plus rien ne bouge')}

/* ---------- la fenêtre du « + » ---------- */
let zone='',tour=0;
const fermer=()=>{const m=$('#plusM');if(m)m.classList.remove('on')};
function ouvrir(z){zone=z;let m=$('#plusM');if(!m){m=document.createElement('div');m.id='plusM';m.className='gmodal pmodal';document.body.appendChild(m)}
  const L=S.sponsors,ici=x=>x.spots.includes(z),sp=EL_ZONES.sp.includes(z),T=ELS.filter(([k])=>EL_ZONES[k].includes(z));
  m.innerHTML=`<div class="gbox" role="dialog" aria-modal="true" aria-label="Ajouter sur la tenue"><div class="ghead"><b>Que veux-tu mettre ici&nbsp;?</b><button type="button" class="lnk" data-pf>Fermer</button></div><p class="note" style="margin:0 0 12px">${esc(z)}</p>
  ${sp?`<div class="psec"><b>Un logo</b>${L.length?`<div class="plogos">${L.map(x=>`<button type="button" data-pl="${esc(x.id)}"${ici(x)?' disabled':''}><img src="${x.src}" alt=""><small>${esc(x.name)}${ici(x)?' <i>déjà ici</i>':''}</small></button>`).join('')}</div>`:''}
    <label class="f">Nom de la marque, du garage, du club… <input type="text" id="plusQ" maxlength="40" autocomplete="off" autocapitalize="words" placeholder="ex. Garage Martin"></label><div id="plusL" class="pvl" aria-live="polite"></div>
    <label class="drop" data-kind="plus">Télécharger une image ou un logo<input type="file" id="plusF" accept="image/png,image/svg+xml,image/jpeg,image/webp"></label></div>`:''}
  <div class="psec"><b>Un texte</b><div class="ptxt">${T.map(([k,l])=>{const t=elText(S,k),la=t&&elOn(S,k)&&S.pos[k].includes(z);return t?`<button type="button" data-pt="${k}"${la?' disabled':''}><small>${l}</small><b>${esc(elPrint(S,k))}</b>${la?'<i>déjà ici</i>':''}</button>`:`<form data-pn="${k}"><label><small>${l}</small><input type="text" maxlength="${k==='num'?3:18}"${k==='num'?' inputmode="numeric"':''} autocomplete="off" aria-label="${l}"></label><button class="chip">Ajouter</button></form>`}).join('')}</div></div></div>`;
  m.classList.add('on');const b=m.querySelector('.gbox');b.scrollTop=0}
const fini=(el,z)=>{F=null;fermer();choisir(el,z);S.gen.kid=false;save();renderStudio();toast('C’est posé. Fais-le glisser pour le placer où tu veux')};
/* un nom écrit en lettres : le garage du coin n'a pas toujours un logo. Il passe par le même contrôle des marques que les autres */
async function enLettres(t){const m=LAY.cv(8).getContext('2d'),f=fontOf('racing'),font=`${f.fs} ${f.fw} 150px ${f.ff}, "Barlow Condensed", Arial`,s=t.toLocaleUpperCase('fr-FR');try{await document.fonts.load(font,s)}catch(e){}
  m.font=font;const b=m.measureText(s),l=b.actualBoundingBoxLeft,a=b.actualBoundingBoxAscent,k=LAY.cv(l+b.actualBoundingBoxRight+36,a+b.actualBoundingBoxDescent+36),x=k.getContext('2d');x.font=font;x.lineJoin='round';x.lineWidth=20;x.strokeStyle='#0b0b0d';x.fillStyle='#ffffff';x.strokeText(s,18+l,18+a);x.fillText(s,18+l,18+a);return k.toDataURL('image/png')}
async function poserNom(t){const x={id:newId(),name:t.slice(0,24),src:await enLettres(t),ok:true,spots:[zone],k:1};S.sponsors.push(x);await HKPreuves.examiner(x);fini('sp:'+x.id,zone)}
async function chercher(q){q=q.trim();const n=++tour,b=$('#plusL');if(q.length<2){b.innerHTML='';return}let R=[];try{if(HKPreuves.on&&HKPreuves.chercher)R=await HKPreuves.chercher(q)||[]}catch(e){console.warn(e)}if(n!==tour||!$('#plusL'))return;
  $('#plusL').innerHTML=R.slice(0,6).map(m=>`<button type="button" data-pm="${esc(m.id)}" data-nom="${esc(m.nom)}"><b>${esc(m.nom)}</b><small>${esc(m.famille||'')}</small></button>`).join('')+`<button type="button" data-pe="1"><b>${esc(q)}</b><small>L’écrire en lettres : garage, club, famille</small></button>`}
document.addEventListener('input',e=>{if(e.target.id==='plusQ')chercher(e.target.value)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#plusM.on'))fermer();if(e.target.id==='plusQ'&&e.key==='Enter'){e.preventDefault();const b=$('#plusL button');if(b)b.click()}});
document.addEventListener('change',async e=>{if(e.target.id!=='plusF'||!e.target.files.length)return;const n=S.sponsors.length,z=zone;await addLogos([e.target.files[0]]);const x=S.sponsors[n];if(!x)return;x.spots=[z];fini('sp:'+x.id,z)});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-pn]');if(!f)return;e.preventDefault();const k=f.dataset.pn,v=f.querySelector('input').value.trim();if(!v){f.querySelector('input').focus();return}
  S[{first:'name',last:'last',nick:'nick',num:'num',team:'brand'}[k]]=k==='num'?v.replace(/\D/g,'').slice(0,3):v;texte(k,true)});
/* neuf : le client vient de l'écrire ici, il ne va donc qu'ici */
function texte(k,neuf){if(!elText(S,k))return;S.sty[k]=Object.assign(styOf(S,k),{off:false});const f=NUMFRONT.includes(zone)&&k==='num'&&S.pos.num.some(z=>z!==zone&&NUMFRONT.includes(z));
  if(neuf&&k!=='num'){S.pos[k].forEach(z=>delete S.adj[k+'|'+z]);S.pos[k]=[zone]}else if(!S.pos[k].includes(zone))LAY.toggle(k,zone);fini(k,zone);if(f)toast('Un seul numéro devant : je l’ai déplacé')}

document.addEventListener('click',async e=>{const m=e.target.closest('#plusM'),t=e.target.closest('button');
  if(m){if(e.target===m||t&&t.dataset.pf!==undefined){fermer();return}if(!t)return;const D=t.dataset;
    if(D.pt){texte(D.pt);return}if(D.pe){t.disabled=true;await poserNom($('#plusQ').value.trim());return}
    if(D.pl){const x=S.sponsors.find(y=>y.id===D.pl);if(x&&!x.spots.includes(zone))x.spots.push(zone);fini('sp:'+D.pl,zone);return}
    if(D.pm){t.disabled=true;const z=zone;fermer();await HKPreuves.ajouter(D.pm,D.nom,z);const x=S.sponsors.find(y=>y.marque===D.pm||y.id===(S.sel||'').slice(3));if(x&&x.spots.includes(z))fini('sp:'+x.id,z);return}return}
  if(e.target.closest('#layov.lk .li')){bloque();return}
  if(!t||t.disabled||!studioOn())return;const D=t.dataset,up=()=>{S.gen.kid=false;save();renderStudio()};
  if(D.plus){if(!bloque())ouvrir(D.plus);return}
  if(!D.ed)return;
  if(D.ed==='compris'){compris();renderStudio();return}
  if(D.ed==='valider'){valider();return}
  if(D.ed==='ouvrir'){S.lock=false;save();renderStudio();toast('Tu peux de nouveau tout déplacer');return}
  if(D.ed==='autour'){if(!credit())return;runGen(MS.ret,async()=>{pushVer(await genAdapt(),'Design recréé autour de tes éléments');S.nGen=(S.nGen||0)+1;useCredit();S.retouches.push('design recréé autour des éléments placés')});return}
  if(bloque()||!F)return;const{el,z}=F;
  if(D.ed==='x'){LAY.toggle(el,z);F=null;up();return}if(D.ed==='0'){remettre(el,z);up();return}
  const A=LAY.adjOf(el,z);if(D.ed==='-')A.k=Math.max(.3,A.k/1.12);if(D.ed==='+')A.k=Math.min(3,A.k*1.12);if(D.ed==='l')A.r-=5;if(D.ed==='r')A.r+=5;up()});
return{poser,barre,lacher,bloque,remettre,partir,partie,ouvrir,get sel(){return F}}})();
