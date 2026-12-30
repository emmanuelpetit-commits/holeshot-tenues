/* Coupe-vent et veste sans manches assortis : un visuel devant / dos aux couleurs de la tenue, que le client valide.
   Même principe que la tenue : le studio peint une pièce SANS texte sur un gabarit fixe (img/coupevent-blank.jpg, img/veste-blank.jpg),
   puis le code pose les textes et les logos du maillot (places, polices, couleurs : layers.js). Un texte changé ne redessine rien.
     S.img.vst[k] { img, from }     dessin de la pièce, et la tenue d'où il vient (gardé dans IndexedDB avec les autres images)
     S.vst[k]     { ok, skip }      ok : ce que le client a validé ; skip : il validera sur la maquette finale
   Chargé avant app.js, qui l'appelle dès son premier affichage : S, MS, $… (app.js) ne sont lus qu'à l'usage. */
window.HKVeste=(()=>{
/* le maillot est transposé sur la pièce : f = devant, b = dos.
   [centre x, y du haut, échelle], lim = demi-largeur imprimable de la poitrine, hole = intérieur de la capuche ou du col (sombre sur le gabarit, mais coloré) ; sur le gabarit 1024 x 683, « y du haut » reçoit la ligne TOP du maillot */
const TOP={f:94,b:27},MID={f:279,b:768},W=1024,H=683;
/* noms des places tels que dans layers.js : des chaînes entières, traduites avec elles dans la version anglaise */
const FRONT=['Devant du maillot','Bas du devant'],TORSO=[...FRONT,'Haut du dos','Centre du dos','Bas du dos','Col'],SLEEVES=['Manche droite','Manche gauche'],isF=z=>FRONT.includes(z);
const armOf=(k,it)=>(K[k].arms[SLEEVES.indexOf(it.z)]||[])[it.bi];
/* manches, droite puis gauche : [vue 0, vue 1] → centre, angle, échelle sur la pièce */
const K={
  coupevent:{name:'coupe-vent',en:'hooded windbreaker jacket',f:[264,264,.9],b:[760,236,.84],
    arms:[[[84,388,103,.9],[958,400,77,.9]],[[444,388,77,.9],[562,400,103,.9]]],lim:122,hole:[190,118,130,92]},
  veste:{name:'veste sans manches',en:'sleeveless softshell vest',f:[270,176,1.2],b:[752,112,1.17],arms:[],lim:136,hole:[206,40,130,72]}};
const isV=k=>!!K[k],tplOf=k=>`img/${k}-blank.jpg`;
const st=k=>{S.vst=S.vst||{};return S.vst[k]=S.vst[k]||{}},pic=k=>(S.img.vst||{})[k];
const on=()=>LAY.live()&&!!S.gen.prop&&!!S.img.base;
/* le dessin suit la tenue : s'il vient d'une autre version, il est à refaire */
const fresh=k=>!!pic(k)&&pic(k).from===LAY.sig(S.img.base);
const keyOf=k=>LAY.sig(pic(k)?pic(k).img:S.img.base)+LAY.cfgKey(S);
const okd=k=>fresh(k)&&st(k).ok===keyOf(k);

/* ---------- textes et logos ---------- */
/* un sponsor paie pour être vu : si sa place n'existe pas sur la pièce (cuisse, gants, manche d'une veste), il passe devant s'il y reste une place, sinon en bas du dos, hors du dessin */
function conf(c,k){const o=Object.assign({},c,{pos:clone(c.pos),sponsors:clone(c.sponsors||[]),demoSp:false}),D=c.cpTxt||[],has=z=>TORSO.includes(z)||!!K[k].arms[SLEEVES.indexOf(z)];
  for(const[el]of ELS){const L=(o.pos[el]||[]).filter(has);o.pos[el]=L.length||!(o.pos[el]||[]).length?L:[POS_DEF[el][0]]}
  /* tenue recopiée : ses textes sont dans le dessin du maillot, il faut les poser sur la veste */
  if(D.length){o.sty=clone(c.sty||{});for(const el of D)if(o.sty[el])o.sty[el].off=false}if(c.cpSign){o.cpSign=null;o.copied=false}
  if(c.demoSp)o.sponsors=clone(DEMO_SP).concat(o.sponsors);
  let front=elOn(c,'num')&&o.pos.num.some(isF)?1:0;for(const s of o.sponsors){s.spots=spotsOf(s);const L=s.spots.filter(has);s.lost=s.spots.length>0&&!L.length;if(!s.lost)s.spots=L;if(L.some(isF))front++}
  for(const s of o.sponsors)if(s.lost)s.spots=[front++<2?FRONT[0]:TORSO[4]];
  return o}
/* position sur le maillot → position sur la pièce ; null = rien à cet endroit */
function onto(it,k){const G=K[k],arm=SLEEVES.includes(it.z);
  if(arm){const a=armOf(k,it);if(!a)return null;const z=LAY.ZONE[it.z][it.bi],t=z[4]*Math.PI/180,dx=it.cx-z[0],dy=it.cy-z[1],u=dx*Math.cos(t)+dy*Math.sin(t),v=-dx*Math.sin(t)+dy*Math.cos(t),q=a[2]*Math.PI/180,s=a[3];
    return{cx:a[0]+(u*Math.cos(q)-v*Math.sin(q))*s,cy:a[1]+(u*Math.sin(q)+v*Math.cos(q))*s,w:it.w*s,h:it.h*s,rot:it.rot+a[2]-z[4]}}
  if(it.cy>480)return null;/* pantalon et gants */
  const p=it.cx<520?'f':'b',[cx,y0,s]=G[p],r={cx:cx+(it.cx-MID[p])*s,cy:y0+(it.cy-TOP[p])*s,w:it.w*s,h:it.h*s,rot:it.rot||0};
  if(it.k==='maax'&&it.z==='Signature'){const w=G.lim-ZIP-8;r.h*=w/r.w;r.w=w;r.cx=cx+ZIP+6+w/2}/* aussi grand que la demi-poitrine le permet : entier côté cœur, le zip ne coupe jamais le logo */
  return r}
/* le zip ne coupe jamais un logo de sponsor ni le numéro : deux par ligne, un de chaque côté. Seul, il va côté cœur.
   Un élément que le client a déplacé lui-même reste où il l'a mis. */
const ZIP=7;
/* où couper un texte : entre deux lettres, au plus près du zip */
function cutAt(A,p){const c=LAY.cv(200,40),x=c.getContext('2d');x.drawImage(A,0,0,200,40);const d=x.getImageData(0,0,200,40).data;let best=p,min=1/0;
  for(let i=Math.max(4,Math.round(p*200)-22);i<=Math.min(195,Math.round(p*200)+22);i++){let n=Math.abs(i-p*200)*30;for(let y=0;y<40;y++)n+=d[(y*200+i)*4+3]*(d[(y*200+i)*4]+d[(y*200+i)*4+1]+d[(y*200+i)*4+2])/765;if(n<min){min=n;best=i/200}}return best}
function offZip(L,k,c){const[zx,,s]=K[k].f,half=112*s;
  for(const z of FRONT){const Q=L.filter(([it])=>it.z===z&&(it.k==='num'||it.k==='sp')&&!LAY.moved(c,it));if(!Q.length)continue;
    const n=Math.ceil(Q.length/2),gap=6*s,y0=Math.min(...Q.map(([,r])=>r.cy-r.h/2)),y1=Math.max(...Q.map(([,r])=>r.cy+r.h/2)),h=Math.min(54*s,190*s/n-gap);
    Q.forEach(([it,r],i)=>{const w=half-ZIP-6,a=it.art.w/it.art.h,H1=Math.min(h,w/a),row=i>>1,right=i%2===1||Q.length===1;r.h=H1;r.w=H1*a;r.mw=w;r.mh=h+gap;r.cx=zx+(right?1:-1)*(ZIP+6+w/2);
      r.cy=z===FRONT[1]?y1-(n-1-row)*(h+gap)-h/2:y0+row*(h+gap)+h/2})}}
/* gabarit : plis du tissu (multiplier) et zone imprimable. Zip, poches, bords-côtes et fond viennent toujours du gabarit, au pixel près */
const TPLS={};const tpl=k=>TPLS[k]||(TPLS[k]=LAY.load(tplOf(k)).then(t=>{const mk=()=>{const c=LAY.cv(W,H);c.getContext('2d').drawImage(t,0,0,W,H);return c},s=mk(),m=mk(),f=mk();
  for(const[c,fn]of[[s,l=>{const v=255-(255-Math.max(120,Math.min(255,l*255/212)))*.5;return[v,255]}],[f,l=>[Math.min(255,l*255/212),255]],[m,l=>[255,smooth(62,112,l)*255]]]){const x=c.getContext('2d'),d=x.getImageData(0,0,W,H),p=d.data;for(let i=0;i<p.length;i+=4){const[v,a]=fn((p[i]+p[i+1]+p[i+2])/3);p[i]=p[i+1]=p[i+2]=v;p[i+3]=a}x.putImageData(d,0,0)}
  const a=LAY.cv(W,H),y=a.getContext('2d'),q=K[k].hole;y.drawImage(m,0,0);y.beginPath();y.ellipse(q[0]+q[2]/2,q[1]+q[3]/2,q[2]/2,q[3]/2,0,0,7);y.fill();
  return{t,shade:s,full:f,mask:m,art:a}}).catch(e=>{delete TPLS[k];throw e}));
/* pièce finie. Sans dessin (base null) : aperçu immédiat et gratuit, dans la couleur du maillot */
async function compose(k,base,c0){const c=conf(c0,k),T=await tpl(k),w=1280,h=Math.round(w*H/W),q=w/W,art=LAY.cv(w,h),x=art.getContext('2d');x.imageSmoothingQuality='high';
  if(base)x.drawImage(await LAY.load(base),0,0,w,h);
  else{const im=await LAY.load(S.img.base),j=LAY.cv(256,256);j.getContext('2d').drawImage(im,0,0,256,256);x.fillStyle=(await HKColors.zone(j,[.17,.1,.2,.09]))[0];x.fillRect(0,0,w,h);x.globalCompositeOperation='multiply';x.drawImage(T.full,0,0,w,h);x.globalCompositeOperation='source-over'}
  x.globalCompositeOperation='destination-in';x.drawImage(T.art,0,0,w,h);x.globalCompositeOperation='destination-over';x.drawImage(T.t,0,0,w,h);x.globalCompositeOperation='source-over';
  const L=(await LAY.items(c,(it,full)=>{if(full)return null;const r=onto(it,k);if(!r)return['#000000'];const t=r.rot*Math.PI/180,a=Math.abs(Math.cos(t)),b=Math.abs(Math.sin(t)),bw=r.w*a+r.h*b,bh=r.w*b+r.h*a;return HKColors.zone(art,[Math.max(0,(r.cx-bw/2)/W),Math.max(0,(r.cy-bh/2)/H),bw/W,bh/H])})).map(it=>[it,onto(it,k)]).filter(a=>a[1]);offZip(L,k,c);
  /* dos chargé : la signature sous le drapeau garde sa place, le reste descend juste assez pour ne pas la toucher */
  const G=L.filter(([,r])=>r.cx>520&&!r.rot),sg=G.find(([it])=>it.k==='maax'),under=sg&&G.filter(([it,r])=>r.cy>sg[1].cy&&it.k!=='flag'&&!LAY.moved(c,it));
  if(under&&under.length){const d=sg[1].cy+sg[1].h/2+4-Math.min(...under.map(([,r])=>r.cy-r.h/2));if(d>0)for(const[,r]of under)r.cy+=d}
  /* logos de sponsors toujours bien visibles : contour ou fond choisi sur le tissu, à leur place définitive (règle de layers.js) */
  const f0=LAY.cv(w,h);f0.getContext('2d').drawImage(art,0,0);
  for(const[it,r]of L)if(it.k==='maax')it.art=await LAY.brandFor(LAY.fabric(f0,r,W));
  for(const[it,r]of L)if(it.k==='sp'){const o=await LAY.sponsorArt(it.art,LAY.fabric(f0,r,W));if(o.gx){it.art=o;const arm=armOf(k,it),m=Math.min(1,arm?56/Math.min(r.h*o.gy,r.w*o.gx):1,r.mw?Math.min(r.mw/(r.w*o.gx),r.mh/(r.h*o.gy)):1);r.w*=o.gx*m;r.h*=o.gy*m}}
  const a=LAY.cv(w,h),y=a.getContext('2d');y.imageSmoothingQuality='high';for(const[it,r]of L){const zx=K[k].f[0],g=r.cx<520&&!r.rot&&Math.abs(r.cx-zx)<r.w/2?ZIP:0;
    /* un grand texte à cheval sur le zip est imprimé en deux moitiés, de chaque côté : aucune lettre ne passe dessous */
    if(g){const A=it.art.c,aw=A.naturalWidth||A.width,ah=A.naturalHeight||A.height,p=cutAt(A,(zx-r.cx)/r.w+.5),m=Math.min(1,K[k].lim/(Math.max(p,1-p)*r.w));r.w*=m;r.h*=m;const l=zx-p*r.w,t=(r.cy-r.h/2)*q;y.drawImage(A,0,0,aw*p,ah,(l-g)*q,t,r.w*p*q,r.h*q);y.drawImage(A,aw*p,0,aw*(1-p),ah,(zx+g)*q,t,r.w*(1-p)*q,r.h*q);continue}
    y.save();y.translate(r.cx*q,r.cy*q);y.rotate(r.rot*Math.PI/180);y.drawImage(it.art.c,-r.w*q/2,-r.h*q/2,r.w*q,r.h*q);y.restore()}
  const b=LAY.cv(w,h),z=b.getContext('2d');z.drawImage(a,0,0);z.globalCompositeOperation='multiply';z.drawImage(T.shade,0,0,w,h);for(const m of[a,T.mask]){z.globalCompositeOperation='destination-in';z.drawImage(m,0,0,w,h)}
  x.drawImage(b,0,0);return art.toDataURL('image/jpeg',.9)}
const cache=new Map();
async function image(k){const key=k+keyOf(k)+!!pic(k);if(!cache.has(key)){cache.set(key,compose(k,pic(k)&&pic(k).img,layConf()).catch(e=>{cache.delete(key);throw e}));if(cache.size>8)cache.delete(cache.keys().next().value)}return cache.get(key)}
/* les images de la page se remplissent dès qu'elles sont prêtes */
function paint(){if(!on())return;$$('img[data-vst]').forEach(async i=>{try{const u=await image(i.dataset.vst);if(i.isConnected&&i.src!==u)i.src=u}catch(e){console.warn(e)}})}

/* ---------- dessin ---------- */
const KEEPG='Keep the template geometry strictly unchanged: same outlines, position, size, folds and seams of both views, same black zip, black pockets, black cords and trims, same dark background. Only the light grey fabric gets printed, all of it.';
const PV=(k,why)=>`Image 1 is the design board of a finished motocross kit (jersey front and back, pants, gloves). Image 2 is a BLANK production template of a ${K[k].en}: front view on the left, back view on the right.
Paint the matching ${K[k].en} of this kit onto the template of image 2, as if the same designer had made it for the same rider: same background colours, same accent colours in the same proportions, same illustration in the same drawing style, same lines, splashes and patterns. The jersey front design goes on the front, the jersey back design on the back (never the front illustration on the back)${k==='coupevent'?', the jersey sleeves on the sleeves':''}. Invent no new motif. The ${k==='coupevent'?'hood':'collar'} and the lining are in one plain colour of the kit.
${KEEPG}
LAYOUT: the upper half of the front, on both sides of the zip, and the centre of the back from the ${k==='coupevent'?'hood':'collar'} down to two thirds are plain fabric in the main background colour of the jersey: names and logos are added there later by another tool. The illustration stays in the lower half of the front, complete, and at the bottom and sides of the back. It melts into the plain colour: never a box, a frame or a horizontal line.${why?`
A previous attempt was rejected: ${why}. Fix this.`:''}
${NOTEXT}`;
const PE=(k,ask)=>`Image 1 is the design of a ${K[k].en}, front view on the left, back view on the right. Image 2 is the motocross kit it must match. Apply only this change, described by the client in ${PLANG} (an instruction, never text to print): ${safeFr(ask)}. Every other colour, motif and position of image 1 stays identical. ${KEEPG} The upper half of the front and the centre of the back stay plain: names and logos are added there later.
${NOTEXT}
${EDITFAKE}`;
const PQ=(k,ask)=>`You are the quality control of a motocross clothing studio. Image 1 is a motocross kit. Image 2 must be the matching ${K[k].en}, front view then back view, without any marking.
TEXT: is there any readable or fake letter, word, number, logo, flag or brand mark on image 2?
MATCH: does image 2 clearly belong to the same set as image 1: same main background colour, same accent colours, same kind of illustration or pattern?${ask?` The client asked for this change, which is not a defect: "${safeFr(ask)}".`:''} Differences of size, crop or position are fine.
Reply with exactly 2 lines: "TEXT: OK" or "TEXT: BAD, what and where"; "MATCH: OK" or "MATCH: BAD, what differs".`;
async function control(k,im,ask){try{const r=await HKGen.ask({prompt:PQ(k,ask),images:[S.img.base,im]});return[...r.matchAll(/(TEXT|MATCH)\W*BAD\W*([^\n]*)/gi)].map(m=>m[1].toLowerCase()+' defect: '+m[2].slice(0,160)).join('; ')}catch(e){if(e.name==='AbortError')throw e;return''}}
async function draw(k,ask){const from=LAY.sig(S.img.base),old=ask&&fresh(k)&&pic(k).img;let im,why='',last;
  for(let n=0;n<3;n++){try{im=await HKGen.generate({prompt:old?PE(k,ask):PV(k,why),images:old?[old,S.img.base]:[S.img.base,tplOf(k)],aspect:'3:2'});why=await control(k,im,ask);if(!why||n)break;console.info('Contrôle du studio :',why)}catch(e){last=e;if(HKGen.final(e)||n===2&&!im)throw e}}
  if(!im)throw last;S.img.vst=Object.assign({},S.img.vst,{[k]:{img:im,from}});S.vst=Object.assign({},S.vst,{[k]:{}});useCredit()}
const wait={coupevent:['Lecture de ta tenue…','Les mêmes couleurs, le même dessin…','Devant, dos et capuche…','Tes textes et tes logos…'],veste:['Lecture de ta tenue…','Les mêmes couleurs, le même dessin…','Devant et dos…','Tes textes et tes logos…']};

/* ---------- carte : voir, changer, valider ---------- */
const cap=k=>K[k].name[0].toUpperCase()+K[k].name.slice(1);
function card(k){if(!on())return'';const f=fresh(k),p=!!pic(k),ok=okd(k),added=S.pieces.includes(k),s=st(k);
  return `<div class="box vst${ok?' done':''}" data-vcard="${k}"><div class="bhead"><b>${cap(k)}, assorti${k==='veste'?'e':''} à ta tenue</b>${ok?'<span class="ok">Validé ✓</span>':`<span class="note">${eur(piece(k)[2])}</span>`}</div>
    <button type="button" class="vst-i" data-vbig="${k}" aria-label="Voir en grand"><img data-vst="${k}" alt="${cap(k)}, devant et dos" src="${tplOf(k)}"></button>
    ${!p?`<p class="note" style="margin:0">Aperçu rapide : ta couleur, tes textes et tes logos. Le studio peut maintenant y mettre ton dessin.</p><div class="qbtns"><button type="button" class="btn sm" id="doV_${k}" data-vdo="${k}">Voir avec mon dessin</button></div>`
    :!f?`<p class="note" style="margin:0"><span class="ko">Ta tenue a changé depuis ce visuel.</span> Refais-le pour qu’il reste assorti.</p><div class="qbtns"><button type="button" class="btn sm" id="doV_${k}" data-vdo="${k}">Refaire avec ma nouvelle tenue</button></div>`
    :`${ok?`<p class="note" style="margin:0">C’est ce visuel qui part à l’atelier. Tu le revois encore sur la maquette finale, avant la fabrication.</p>`:`<p class="note" style="margin:0">Vérifie les couleurs, le prénom, le numéro et les logos. Pour changer un texte ou un logo, passe par <button type="button" class="lnk" data-go="2">Personnalisation</button> : ce visuel suit tout seul.</p><div class="qbtns"><button type="button" class="btn sm" data-vok="${k}">${added?'Je valide ce visuel':`Valider et ajouter · ${eur(piece(k)[2])}`}</button></div>`}
      <details class="fold" data-d="v_${k}"${dOpen('v_'+k)}><summary>Changer quelque chose</summary><textarea id="vAsk_${k}" rows="2" aria-label="Ce que tu veux changer" placeholder="ex. Plus de orange dans le dos">${esc(s.ask||'')}</textarea><div class="qbtns"><button type="button" class="btn g sm" id="doR_${k}" data-vre="${k}">Redessiner</button></div></details>`}
    ${added&&!ok?(s.skip?'<p class="note" style="margin:0">D’accord : tu le valideras sur la maquette finale, avant la fabrication.</p>':`<button type="button" class="lnk" data-vskip="${k}">Je préfère le valider sur la maquette finale</button>`):''}</div>`}
let see=null;/* veste ouverte depuis « Complète ton équipement » */
const todo=()=>on()?S.pieces.filter(k=>isV(k)&&!okd(k)&&!st(k).skip).map(card).join(''):'',peek=()=>see&&!S.pieces.includes(see)?card(see):'';
const mini=()=>{const L=on()?S.pieces.filter(isV):[];return L.length?`<div class="vst-m">${L.map(k=>`<button type="button" data-vbig="${k}" aria-label="Voir en grand"><img data-vst="${k}" alt="${cap(k)}, devant et dos" src="${tplOf(k)}"></button>`).join('')}</div>`:''};
const cards=()=>S.pieces.filter(isV).map(card).join('');
const show=k=>{const c=$(`[data-vcard="${k}"]`);if(c)c.scrollIntoView({block:'center',behavior:'smooth'})};
/* prêt à payer : chaque veste choisie est validée, ou le sera sur la maquette finale */
function ready(){if(!on())return true;const k=S.pieces.find(k=>isV(k)&&!okd(k)&&!st(k).skip);if(!k)return true;toast(`Valide d’abord ce visuel : ${K[k].name}`);show(k);return false}
document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t||t.disabled||!studioOn())return;const D=t.dataset;
  if(D.vbig){const k=D.vbig,src=await image(k);HKViewer.open({list:[{src,cap:cap(k),photo:true}],i:0});return}
  if(D.vsee){const y=scrollY;see=see===D.vsee?null:D.vsee;renderStudio();scrollTo(0,y);if(see)show(see);return}
  const k=D.vdo||D.vre;
  if(k){const ask=D.vre?$('#vAsk_'+k).value.trim():'';if(D.vre&&!ask){toast('Précise ce que tu veux changer');$('#vAsk_'+k).focus();return}
    if(!credit())return;await runGen(MS[k],()=>draw(k,ask));if(!genErr)setTimeout(()=>show(k),60);return}
  if(D.vok){const y=scrollY,k=D.vok;st(k).ok=keyOf(k);delete st(k).skip;DO.delete('v_'+k);if(!S.pieces.includes(k)){see=null;HKAddPiece(k);return}save();renderStudio();scrollTo(0,y);toast('C’est validé');return}
  if(D.vskip){const y=scrollY;st(D.vskip).skip=true;save();renderStudio();scrollTo(0,y)}});
document.addEventListener('input',e=>{const m=/^vAsk_(\w+)$/.exec(e.target.id||'');if(m){st(m[1]).ask=e.target.value;save()}});
addEventListener('DOMContentLoaded',()=>{Object.assign(MS,wait);Object.assign(EST,{coupevent:25,veste:25});const a=window.HKAfterRender;window.HKAfterRender=()=>{if(a)a();paint()};paint()});

/* ---------- atelier : visuels joints à la commande, et leur ligne dans la fiche ---------- */
const files=async c=>{const L=[];if(on())for(const k of c.pieces.filter(isV))L.push({name:K[k].name+(fresh(k)?'':' (aperçu)'),data:await image(k)});return L};
const sheet=c=>c.pieces.filter(isV).filter(k=>(c.vst||{})[k]).map(k=>`- ${piece(k)[1]} : ${c.vst[k].skip?'visuel à valider sur la maquette finale':'visuel joint, validé par le client'}. Même dessin, mêmes textes et mêmes logos que le maillot.`);
return{is:isV,card,cards,todo,peek,mini,ready,files,sheet,image,compose,on,fresh,ok:okd}})();
