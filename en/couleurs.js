/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* Couleurs du studio : palette complète, couleur libre, code HEX, pipette, couleurs d'un logo, palettes favorites.
   Chargé avant app.js (la palette sert à tout le studio) ; les écrans sont dessinés par app.js avec HKColors.picker().
   Une couleur choisie = un nom de la palette, ou un code « #RRGGBB ». L'ordre compte : principale, secondaire, complémentaire. */
/* [nom, teinte, nom anglais envoyé au studio, effet à valider par l'atelier] */
window.HK_PALETTE=[
  ['Black','#0b0b0d','black'],['White','#ffffff','white'],['Off-white','#f3ecdc','off-white'],['Beige','#d8c3a0','beige'],
  ['Charcoal','#33363c','anthracite grey'],['Gray','#8a8a96','grey'],['Silver','#c3c7ce','metallic silver','metal'],
  ['Burgundy','#6b0f1f','deep burgundy'],['Dark red','#a30d1c','dark red'],['Red','#e3001b','bright red'],['Orange','#ff7a00','orange'],
  ['Yellow','#ffd21f','yellow'],['Fluo yellow','#e8ff2a','fluo yellow','fluo'],['Gold','#d4a72c','metallic gold','metal'],['Bronze','#9c6a32','metallic bronze','metal'],
  ['Forest green','#0f4d2f','dark forest green'],['Bright green','#39b54a','bright racing green'],['Fluo green','#39ff6a','fluo green','fluo'],
  ['Navy','#0b1f4b','navy blue'],['Royal blue','#1f3cff','royal blue'],['Electric blue','#0a6cff','electric blue'],['Sky blue','#18d2ff','sky blue'],
  ['Purple','#7b2cff','purple'],['Pink','#f58ab8','pink'],['Fluo pink','#ff3ea5','fluo hot pink','fluo']];
window.HKColors=(()=>{
const ROLES=['Main','Secondary','Accent'],HEX=/^#[0-9a-f]{6}$/i,FKEY='hk1_palettes';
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
  if(l.length>=3){toast('3 colors at most: remove one first');return}setList(k,l.concat(v))}
const favs=()=>store.get(FKEY,[]);
const effect=l=>{const has=x=>l.some(v=>(find(v)||[])[3]===x),m=has('metal'),f=has('fluo');return m&&f?'The metallic effect and the fluo are':m?'The metallic effect (gold, silver, bronze) is':f?'The fluo finish is':''};
const chipAttr=(k,l,c)=>`data-kc="${esc(c[0])}" data-ck="${k}" aria-pressed="${l.includes(c[0])}"`;
function picker(k){const l=listOf(k),F=favs(),e=effect(l);
  return `<div class="cpick"><div class="croles">${ROLES.map((r,i)=>l[i]?`<button type="button" class="crole on" data-kc="${esc(l[i])}" data-ck="${k}" aria-label="Remove ${esc(name(l[i]))}"><i style="--c:${hex(l[i])}"></i><span><small>${r}</small>${esc(name(l[i]))}</span><em>✕</em></button>`:`<div class="crole"><i></i><span><small>${r}</small>${i===l.length?'to pick':'—'}</span></div>`).join('')}</div>
  ${l.length?l.length<3?adviceHTML(l,advise(l,{pour:'tenue'}),c=>`data-kc="${esc(c.name)}" data-ck="${k}"`):'':'<p class="note cadv0">Pick your first color and we\'ll suggest the ones that go with it.</p>'}
  <div class="swatches kc">${KCOLS.map(c=>`<button type="button" class="sw${l.includes(c[0])?' on':''}" ${chipAttr(k,l,c)} style="--c:${c[1]}" aria-label="${esc(c[0])}" title="${esc(c[0])}"></button>`).join('')}</div>
  <div class="ctools"><label class="cfree"><input type="color" data-cfree="${k}" value="#e3001b" aria-label="Pick any color"><span>Other color</span></label>
    <label class="chex"><input type="text" data-chex="${k}" maxlength="7" placeholder="#A1B2C3" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="HEX color code"><button type="button" data-chexok="${k}">OK</button></label>
    <button type="button" class="cbtn" data-cpip="${k}">Pick from a picture</button></div>
  <details class="fold" data-d="moto-${k}"${dOpen('moto-'+k)}><summary>Bike colors</summary><div class="motoc">${MOTOCOLS.map(c=>`<button type="button" class="mcolx${l.includes(c[0])?' on':''}" ${chipAttr(k,l,c)}><i style="--c:${c[1]}"></i>${esc(c[0])}</button>`).join('')}</div></details>
  ${l.length>1||F.length?`<div class="cfavs">${F.map((f,i)=>`<span class="cfav"><button type="button" data-cfav="${i}" data-ck="${k}" aria-label="Use the ${esc(f.map(name).join(', '))} palette">${f.map(v=>`<i style="--c:${hex(v)}"></i>`).join('')}</button><button type="button" class="cdel" data-cfdel="${i}" aria-label="Delete this palette">✕</button></span>`).join('')}${l.length>1?`<button type="button" class="lnk" data-cfsave="${k}">Keep this palette</button>`:''}</div>`:''}
  ${e?`<p class="note cwarn">${e} to be confirmed by the workshop: on fabric, the shade can differ from your screen. You approve it on your proof.</p>`:''}</div>`}

/* ---------- couleurs conseillées : roue des couleurs + contrôle de lisibilité ----------
   advise(fond, {pour:'texte'|'tenue', n}) -> [{name, hex, out, must, why, score}], la meilleure d'abord.
   fond : une couleur ou une liste (couleurs de la zone, la plus présente d'abord), en « #RRGGBB » ou en nom de la palette.
   out : couleur de contour conseillée ; must : sans ce contour, le texte se lit mal de loin.
   Jamais de couleur à effet (fluo, métal) dans les conseils : elles restent au choix du client. */
const INK='#0b0b0d',PAPER='#ffffff',LISIBLE=3.9,VIVES=['Red','Yellow','Electric blue','Orange','Bright green','Sky blue','Purple','Navy','Burgundy'];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lum=h=>rgb(h).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const far=(a,b)=>{const x=rgb(a),y=rgb(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])};
const chroma=h=>{const v=rgb(h);return(Math.max(...v)-Math.min(...v))/255};
const neutral=h=>chroma(h)<.23;
/* angle sur la roue des peintres (rouge/vert, orange/bleu, jaune/violet face à face), pas sur celle des écrans */
const WHEEL=[[0,0],[30,60],[60,120],[120,180],[240,240],[280,300],[360,360]];
function angle(h){const[r,g,b]=rgb(h),M=Math.max(r,g,b),d=M-Math.min(r,g,b);if(!d)return 0;
  const a=((M===r?(g-b)/d:M===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360,i=WHEEL.findIndex((w,j)=>j&&a<=w[0]),p=WHEEL[i-1],q=WHEEL[i];
  return p[1]+(a-p[0])/(q[0]-p[0])*(q[1]-p[1])}
/* écart signé entre deux angles, de -180 à 180 */
const gap=(a,b)=>((b-a+540)%360)-180;
/* le texte se lit s'il tranche sur le fond, ou si son contour tranche à la fois sur le fond et sur lui */
const legible=(fill,out,bg)=>Math.min(...bg.map(b=>Math.max(contrast(fill,b),Math.min(contrast(fill,out),contrast(out,b)))));
const outlineFor=(fill,bg)=>[INK,PAPER].map(o=>[o,legible(fill,o,bg)+contrast(fill,o)/100]).sort((a,z)=>z[1]-a[1])[0][0];
/* nom courant d'une couleur, même libre : « orange », « bleu marine » */
const near=v=>HK_PALETTE.map(c=>[c[0],far(c[1],hex(v))]).sort((a,z)=>a[1]-z[1])[0][0].toLowerCase();
function advise(fond,o={}){const bg=[].concat(fond||[]).map(hex);if(!bg.length)return[];
  const text=o.pour!=='tenue',base=bg.find(h=>!neutral(h)),A=base&&angle(base);
  const all=HK_PALETTE.filter(c=>!c[3]&&bg.every((b,i)=>far(c[1],b)>60||text&&i&&neutral(b))).map(([name,h])=>{const out=outlineFor(h,bg);return{name,hex:h,out,must:bg.some(b=>contrast(h,b)<3),score:legible(h,out,bg),g:gap(A||0,angle(h))}})
    /* un texte plus foncé que son fond, ou d'une teinte proche, doit trancher par lui-même : le contour ne suffit pas de loin */
    .filter(c=>!text||c.score>=LISIBLE&&(neutral(c.hex)&&bg.length>1||contrast(c.hex,bg[0])>=(lum(c.hex)<lum(bg[0])?3:2)));
  const direct=h=>Math.min(...bg.map(b=>contrast(h,b)));
  const take=[],add=(c,why)=>{if(c&&take.every(t=>far(t.hex,c.hex)>60))take.push(Object.assign({},c,{why}))};
  const best=(l,f)=>l.slice().sort((a,z)=>f(z)-f(a))[0],col=all.filter(c=>!neutral(c.hex));
  const neu=all.filter(c=>c.name==='Black'||c.name==='White').sort((a,z)=>direct(z.hex)-direct(a.hex)||z.score-a.score);
  if(text)add(neu[0],'Easy to read from far away');
  if(base){
    /* en face sur la roue (inutile pour une tenue qui a déjà deux vraies couleurs). Pour un texte, il faut aussi une vraie différence clair/foncé : orange et bleu vifs « vibrent » */
    if(text||bg.filter(h=>!neutral(h)).length<2)add(best(col.filter(c=>Math.abs(c.g)>=140&&(!text||contrast(c.hex,base)>=2.5)),c=>Math.abs(c.g)/30+(text?Math.min(c.score,8):chroma(c.hex)*2)),'Strong contrast');
    if(!text)add(neu[0],'Goes with everything');
    for(const s of[1,-1])add(best(col.filter(c=>c.g*s>=18&&c.g*s<=(text?105:70)),c=>chroma(c.hex)*4+(text?Math.min(contrast(c.hex,base),5)*2:0)-Math.abs(c.g*s-40)/20),'Close color');
  }else{if(!text)add(neu[0],'Goes with everything');VIVES.map(n=>all.find(c=>c.name===n)).filter(c=>c&&contrast(c.hex,bg[0])>=2.2).slice(0,3).forEach(c=>add(c,'Bright color'))}
  add(neu[1],text?'Easy to read from far away':'Goes with everything');
  return take.slice(0,o.n||4).map(({name,hex,out,must,why,score})=>({name,hex,out,must,why,score:Math.round(score*10)/10}))}
/* la même présentation partout. attr(conseil) = attributs du bouton ; texte : montre la couleur avec son contour */
function adviceHTML(fond,list,attr,texte){if(!list.length)return'';const L=[].concat(fond),main=L[0];
  return `<div class="cadv"><b>Goes well with your ${esc([...new Set(L.slice(0,2).map(near))].join(' and your '))}</b><div>${list.map(c=>`<button type="button" ${attr(c)}>${texte?`<i class="t" style="background:${hex(main)};color:${c.hex};-webkit-text-stroke:4px ${c.out}">12</i>`:`<i style="background:${c.hex}"></i>`}<span>${esc(c.name)}<small>${c.why}</small></span></button>`).join('')}</div></div>`}
/* couleurs d'une zone de l'image (canvas ou adresse). box = [x, y, largeur, hauteur], de 0 à 1 */
async function zone(src,box){const im=typeof src==='string'?await loadIm(src):src,W=im.naturalWidth||im.width,H=im.naturalHeight||im.height,[a,b,w,h]=box||[0,0,1,1],c=document.createElement('canvas');c.width=c.height=48;
  const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,a*W,b*H,w*W,h*H,0,0,48,48);const d=x.getImageData(0,0,48,48).data,G=[];
  for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;let g=G.find(g=>Math.hypot(g.r/g.n-d[i],g.g/g.n-d[i+1],g.b/g.n-d[i+2])<60);if(!g)G.push(g={r:0,g:0,b:0,n:0});g.r+=d[i];g.g+=d[i+1];g.b+=d[i+2];g.n++}
  const T=G.reduce((a,g)=>a+g.n,0);
  return G.sort((a,z)=>z.n-a.n).filter((g,i)=>!i||g.n/T>.12).slice(0,3).map(g=>toHex([g.r,g.g,g.b].map(v=>Math.round(v/g.n))))}

const loadIm=src=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=src});
/* ---------- couleurs dominantes d'une image (inspiration ou logo) ---------- */
async function dominant(src,n=5){const im=await loadIm(src),c=document.createElement('canvas');c.width=c.height=72;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,72,72);
  const d=x.getImageData(0,0,72,72).data,B={};
  for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;const k=(d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4),b=B[k]=B[k]||[0,0,0,0];b[0]+=d[i];b[1]+=d[i+1];b[2]+=d[i+2];b[3]++}
  const out=[];
  for(const b of Object.values(B).sort((a,z)=>z[3]-a[3])){const v=[b[0],b[1],b[2]].map(t=>Math.round(t/b[3]));if(out.every(o=>Math.hypot(o[0]-v[0],o[1]-v[1],o[2]-v[2])>58))out.push(v);if(out.length>=n)break}
  return out.map(toHex)}

/* ---------- pipette ---------- */
let pip=null;
const sources=()=>[...S.photos,...S.rPhotos].map((s,i)=>[s,'Inspiration '+(i+1)]).concat(sponsorsAll().map(s=>[s.src,s.name])).concat(S.gen.prop&&S.img.base?[[S.img.base,'Your gear']]:[]);
function openPip(k){const src=sources();if(!src.length){toast('Add an inspiration picture or a logo first');return}
  let m=$('#pipModal');if(!m){m=document.createElement('div');m.id='pipModal';m.className='gmodal';document.body.appendChild(m)}
  pip={k,i:0,src,v:null};
  m.innerHTML=`<div class="gbox pip" role="dialog" aria-modal="true" aria-label="Color picker"><div class="ghead"><b>Color picker</b><span></span><button type="button" class="lnk" data-pipx="1">Close</button></div><p class="note" style="margin:0">Tap the picture to pick its color.</p>
   <div class="chips one">${src.map((s,i)=>`<button type="button" class="chip" data-pipi="${i}">${esc(s[1])}</button>`).join('')}</div><canvas id="pipC"></canvas><div id="pipD" class="pipd"></div>
   <div class="pipb"><i id="pipS"></i><b id="pipT">No color</b><button type="button" class="btn sm" data-pipok="1" disabled>Add</button></div></div>`;
  m.classList.add('on');pipLoad(0)}
const pipSet=v=>{pip.v=v;$('#pipS').style.setProperty('--c',v);$('#pipT').textContent=v.toUpperCase();$('[data-pipok]').disabled=false};
async function pipLoad(i){pip.i=i;$$('[data-pipi]').forEach((b,j)=>b.classList.toggle('on',j===i));const c=$('#pipC');
  try{const im=await loadIm(pip.src[i][0]),w=im.naturalWidth||300,h=im.naturalHeight||300,k=Math.min(1,900/Math.max(w,h));c.width=w*k;c.height=h*k;c.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0,c.width,c.height);
    const d=await dominant(pip.src[i][0]);if(pip.i===i)$('#pipD').innerHTML='<span class="note">Colors found</span>'+d.map(v=>`<button type="button" class="sw" data-pipv="${v}" style="--c:${v}" aria-label="${v}"></button>`).join('')}catch(e){toast('Unreadable picture')}}
document.addEventListener('pointerdown',e=>{if(e.target.id!=='pipC')return;const c=e.target,r=c.getBoundingClientRect(),at=(v,o,size,max)=>Math.min(max-1,Math.max(0,Math.floor((v-o)/size*max)));
  const d=c.getContext('2d').getImageData(at(e.clientX,r.left,r.width,c.width),at(e.clientY,r.top,r.height,c.height),1,1).data;
  if(d[3]<20){toast('Transparent area: tap a color');return}pipSet(toHex([d[0],d[1],d[2]]))});

const closePip=()=>$('#pipModal').classList.remove('on');
document.addEventListener('click',e=>{if(e.target.id==='pipModal'){closePip();return}
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.kc){toggle(d.ck||'r',d.kc);return}
  if(d.chexok){const v=norm(($(`[data-chex="${d.chexok}"]`)||{}).value);if(!v){toast('Type a code like #A1B2C3');return}toggle(d.chexok,v);return}
  if(d.cpip){openPip(d.cpip);return}
  if(d.pipi!==undefined){pipLoad(+d.pipi);return}
  if(d.pipv){pipSet(d.pipv);return}
  if(d.pipok){closePip();if(!listOf(pip.k).includes(pip.v))toggle(pip.k,pip.v);return}
  if(d.pipx){closePip();return}
  if(d.cfsave){const l=listOf(d.cfsave).slice();store.set(FKEY,[l].concat(favs().filter(f=>f.join()!==l.join())).slice(0,6));renderStudio();toast('Palette saved');return}
  if(d.cfav!==undefined){setList(d.ck,favs()[+d.cfav].slice());return}
  if(d.cfdel!==undefined){store.set(FKEY,favs().filter((_,i)=>i!==+d.cfdel));renderStudio()}});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.cfree;if(k&&!listOf(k).includes(e.target.value))toggle(k,e.target.value)});
document.addEventListener('keydown',e=>{const k=e.target.dataset&&e.target.dataset.chex;if(k&&e.key==='Enter'){e.preventDefault();$(`[data-chexok="${k}"]`).click()}
  if(e.key==='Escape'&&$('#pipModal'))closePip()});
return{picker,en,hex,name,dominant,advise,adviceHTML,zone,contrast,near}
})();
window.colEN=HKColors.en;
