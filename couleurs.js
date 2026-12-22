/* Couleurs du studio : palette complète, couleur libre, code HEX, pipette, couleurs d'un logo, palettes favorites.
   Chargé avant app.js (la palette sert à tout le studio) ; les écrans sont dessinés par app.js avec HKColors.picker().
   Une couleur choisie = un nom de la palette, ou un code « #RRGGBB ». L'ordre compte : principale, secondaire, complémentaire. */
/* [nom, teinte, nom anglais envoyé au studio, effet à valider par l'atelier] */
window.HK_PALETTE=[
  ['Noir','#0b0b0d','black'],['Blanc','#ffffff','white'],['Blanc cassé','#f3ecdc','off-white'],['Beige','#d8c3a0','beige'],
  ['Gris anthracite','#33363c','anthracite grey'],['Gris','#8a8a96','grey'],['Argent','#c3c7ce','metallic silver','metal'],
  ['Bordeaux','#6b0f1f','deep burgundy'],['Rouge foncé','#a30d1c','dark red'],['Rouge','#e3001b','bright red'],['Orange','#ff7a00','orange'],
  ['Jaune','#ffd21f','yellow'],['Jaune fluo','#e8ff2a','fluo yellow','fluo'],['Or','#d4a72c','metallic gold','metal'],['Bronze','#9c6a32','metallic bronze','metal'],
  ['Vert sapin','#0f4d2f','dark forest green'],['Vert vif','#39b54a','bright racing green'],['Vert fluo','#39ff6a','fluo green','fluo'],
  ['Bleu marine','#0b1f4b','navy blue'],['Bleu roi','#1f3cff','royal blue'],['Bleu électrique','#0a6cff','electric blue'],['Bleu ciel','#18d2ff','sky blue'],
  ['Violet','#7b2cff','purple'],['Rose','#f58ab8','pink'],['Rose fluo','#ff3ea5','fluo hot pink','fluo']];
window.HKColors=(()=>{
const ROLES=['Principale','Secondaire','Complémentaire'],HEX=/^#[0-9a-f]{6}$/i,FKEY='hk1_palettes';
const find=v=>ALLCOLS.find(c=>c[0]===v);
const hex=v=>HEX.test(v)?v:(find(v)||['','#888888'])[1];
const name=v=>HEX.test(v)?v.toUpperCase():v;
/* libellé anglais pour le studio, toujours avec le code exact */
const en=v=>{if(HEX.test(v))return'the exact colour '+v.toUpperCase();const c=find(v);if(!c)return String(v);return /#/.test(c[2])?c[2]:`${c[2]} (${c[1].toUpperCase()})`};
const norm=t=>{t='#'+String(t||'').trim().replace('#','');if(/^#[0-9a-f]{3}$/i.test(t))t='#'+[...t.slice(1)].map(x=>x+x).join('');return HEX.test(t)?t.toLowerCase():null};
const toHex=v=>'#'+v.map(t=>t.toString(16).padStart(2,'0')).join('');
const listOf=k=>k==='c'?S.cols:S.rCols;
const setList=(k,l)=>{if(k==='c')S.cols=l;else S.rCols=l;save();renderStudio()};
function toggle(k,v){const l=listOf(k);if(l.includes(v)){setList(k,l.filter(x=>x!==v));return}
  if(l.length>=3){toast('3 couleurs au plus : retire-en une d’abord');return}setList(k,l.concat(v))}
const favs=()=>store.get(FKEY,[]);
const effect=l=>{const has=x=>l.some(v=>(find(v)||[])[3]===x),m=has('metal'),f=has('fluo');return m&&f?'L’effet métallique et le fluo sont':m?'L’effet métallique (or, argent, bronze) est':f?'Le rendu fluo est':''};
const chipAttr=(k,l,c)=>`data-kc="${esc(c[0])}" data-ck="${k}" aria-pressed="${l.includes(c[0])}"`;
function picker(k){const l=listOf(k),F=favs(),e=effect(l);
  return `<div class="cpick"><div class="croles">${ROLES.map((r,i)=>l[i]?`<button type="button" class="crole on" data-kc="${esc(l[i])}" data-ck="${k}" aria-label="Retirer ${esc(name(l[i]))}"><i style="--c:${hex(l[i])}"></i><span><small>${r}</small>${esc(name(l[i]))}</span><em>✕</em></button>`:`<div class="crole"><i></i><span><small>${r}</small>${i===l.length?'à choisir':'—'}</span></div>`).join('')}</div>
  <div class="swatches kc">${KCOLS.map(c=>`<button type="button" class="sw${l.includes(c[0])?' on':''}" ${chipAttr(k,l,c)} style="--c:${c[1]}" aria-label="${esc(c[0])}" title="${esc(c[0])}"></button>`).join('')}</div>
  <div class="ctools"><label class="cfree"><input type="color" data-cfree="${k}" value="#e3001b" aria-label="Choisir une couleur libre"><span>Autre couleur</span></label>
    <label class="chex"><input type="text" data-chex="${k}" maxlength="7" placeholder="#A1B2C3" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Code couleur HEX"><button type="button" data-chexok="${k}">OK</button></label>
    <button type="button" class="cbtn" data-cpip="${k}">Pipette sur une image</button></div>
  <details class="fold" data-d="moto-${k}"${dOpen('moto-'+k)}><summary>Couleurs de moto</summary><div class="motoc">${MOTOCOLS.map(c=>`<button type="button" class="mcolx${l.includes(c[0])?' on':''}" ${chipAttr(k,l,c)}><i style="--c:${c[1]}"></i>${esc(c[0])}</button>`).join('')}</div></details>
  ${l.length>1||F.length?`<div class="cfavs">${F.map((f,i)=>`<span class="cfav"><button type="button" data-cfav="${i}" data-ck="${k}" aria-label="Utiliser la palette ${esc(f.map(name).join(', '))}">${f.map(v=>`<i style="--c:${hex(v)}"></i>`).join('')}</button><button type="button" class="cdel" data-cfdel="${i}" aria-label="Supprimer cette palette">✕</button></span>`).join('')}${l.length>1?`<button type="button" class="lnk" data-cfsave="${k}">Garder cette palette</button>`:''}</div>`:''}
  ${e?`<p class="note cwarn">${e} à confirmer par l’atelier : sur le tissu, la teinte peut être différente de l’écran. Tu la valides sur ta maquette.</p>`:''}</div>`}

/* ---------- couleurs dominantes d'une image (inspiration ou logo) ---------- */
async function dominant(src,n=5){const im=await loadIm(src),c=document.createElement('canvas');c.width=c.height=72;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,72,72);
  const d=x.getImageData(0,0,72,72).data,B={};
  for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;const k=(d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4),b=B[k]=B[k]||[0,0,0,0];b[0]+=d[i];b[1]+=d[i+1];b[2]+=d[i+2];b[3]++}
  const out=[];
  for(const b of Object.values(B).sort((a,z)=>z[3]-a[3])){const v=[b[0],b[1],b[2]].map(t=>Math.round(t/b[3]));if(out.every(o=>Math.hypot(o[0]-v[0],o[1]-v[1],o[2]-v[2])>58))out.push(v);if(out.length>=n)break}
  return out.map(toHex)}

/* ---------- pipette ---------- */
let pip=null;
const sources=()=>[...S.photos,...S.rPhotos].map((s,i)=>[s,'Inspiration '+(i+1)]).concat(sponsorsAll().map(s=>[s.src,s.name])).concat(S.gen.prop&&S.img.base?[[S.img.base,'Ta tenue']]:[]);
function openPip(k){const src=sources();if(!src.length){toast('Ajoute d’abord une photo d’inspiration ou un logo');return}
  let m=$('#pipModal');if(!m){m=document.createElement('div');m.id='pipModal';m.className='gmodal';document.body.appendChild(m)}
  pip={k,i:0,src,v:null};
  m.innerHTML=`<div class="gbox pip" role="dialog" aria-modal="true" aria-label="Pipette"><div class="ghead"><b>Pipette</b><span></span><button type="button" class="lnk" data-pipx="1">Fermer</button></div><p class="note" style="margin:0">Touche l’image pour prendre sa couleur.</p>
   <div class="chips one">${src.map((s,i)=>`<button type="button" class="chip" data-pipi="${i}">${esc(s[1])}</button>`).join('')}</div><canvas id="pipC"></canvas><div id="pipD" class="pipd"></div>
   <div class="pipb"><i id="pipS"></i><b id="pipT">Aucune couleur</b><button type="button" class="btn sm" data-pipok="1" disabled>Ajouter</button></div></div>`;
  m.classList.add('on');pipLoad(0)}
const pipSet=v=>{pip.v=v;$('#pipS').style.setProperty('--c',v);$('#pipT').textContent=v.toUpperCase();$('[data-pipok]').disabled=false};
async function pipLoad(i){pip.i=i;$$('[data-pipi]').forEach((b,j)=>b.classList.toggle('on',j===i));const c=$('#pipC');
  try{const im=await loadIm(pip.src[i][0]),w=im.naturalWidth||300,h=im.naturalHeight||300,k=Math.min(1,900/Math.max(w,h));c.width=w*k;c.height=h*k;c.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0,c.width,c.height);
    const d=await dominant(pip.src[i][0]);if(pip.i===i)$('#pipD').innerHTML='<span class="note">Couleurs trouvées</span>'+d.map(v=>`<button type="button" class="sw" data-pipv="${v}" style="--c:${v}" aria-label="${v}"></button>`).join('')}catch(e){toast('Image illisible')}}
document.addEventListener('pointerdown',e=>{if(e.target.id!=='pipC')return;const c=e.target,r=c.getBoundingClientRect(),at=(v,o,size,max)=>Math.min(max-1,Math.max(0,Math.floor((v-o)/size*max)));
  const d=c.getContext('2d').getImageData(at(e.clientX,r.left,r.width,c.width),at(e.clientY,r.top,r.height,c.height),1,1).data;
  if(d[3]<20){toast('Zone transparente : touche une couleur');return}pipSet(toHex([d[0],d[1],d[2]]))});

const closePip=()=>$('#pipModal').classList.remove('on');
document.addEventListener('click',e=>{if(e.target.id==='pipModal'){closePip();return}
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.kc){toggle(d.ck||'r',d.kc);return}
  if(d.chexok){const v=norm(($(`[data-chex="${d.chexok}"]`)||{}).value);if(!v){toast('Écris un code comme #A1B2C3');return}toggle(d.chexok,v);return}
  if(d.cpip){openPip(d.cpip);return}
  if(d.pipi!==undefined){pipLoad(+d.pipi);return}
  if(d.pipv){pipSet(d.pipv);return}
  if(d.pipok){closePip();if(!listOf(pip.k).includes(pip.v))toggle(pip.k,pip.v);return}
  if(d.pipx){closePip();return}
  if(d.cfsave){const l=listOf(d.cfsave).slice();store.set(FKEY,[l].concat(favs().filter(f=>f.join()!==l.join())).slice(0,6));renderStudio();toast('Palette gardée');return}
  if(d.cfav!==undefined){setList(d.ck,favs()[+d.cfav].slice());return}
  if(d.cfdel!==undefined){store.set(FKEY,favs().filter((_,i)=>i!==+d.cfdel));renderStudio()}});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.cfree;if(k&&!listOf(k).includes(e.target.value))toggle(k,e.target.value)});
document.addEventListener('keydown',e=>{const k=e.target.dataset&&e.target.dataset.chex;if(k&&e.key==='Enter'){e.preventDefault();$(`[data-chexok="${k}"]`).click()}
  if(e.key==='Escape'&&$('#pipModal'))closePip()});
return{picker,en,hex,name,dominant}
})();
window.colEN=HKColors.en;
