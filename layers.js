/* =========================================================
   Calques : textes, numéros et logos posés par le code sur la tenue.
   Le studio dessine une tenue SANS aucun texte, toujours sur le même gabarit
   (img/template-blank.jpg). Prénom, nom, surnom, numéro, team, drapeau, sponsors et logo de
   la marque sont ensuite imprimés ici, à des coordonnées fixes, depuis une seule source :
     S.name, S.last, S.nick, S.num, S.brand, S.flag   textes
     S.pos[el]    emplacements choisis               S.fonts[el]  police
     S.sty[el]    { off, color, outline, ocol, ow, k, slant, fx }
     S.sponsors[] { id, name, src, spots, k }        fichier d'origine, jamais redessiné
     S.adj['el|zone'] { u, v, k, r, m, P }           déplacement à la main, taille, rotation ; P = place figée, m = déplacé par le client
     S.lock       places validées : plus rien ne bouge (editeur.js)
   Changer un élément ne redessine donc jamais les autres, et ne coûte aucune génération.
   Chargé avant app.js : S, C, $… (app.js) ne sont lus qu'à l'usage.
   ========================================================= */
const ELS=[['first','Prénom'],['last','Nom'],['nick','Surnom'],['num','Numéro'],['team','Team']];
const NAMEZ=['Haut du dos','Bas du dos','Devant du maillot','Bas du devant','Cuisse gauche','Cuisse droite','Manche gauche','Manche droite','Gants'];
const EL_ZONES={first:NAMEZ,last:NAMEZ,nick:NAMEZ,
  num:['Centre du dos','Devant du maillot','Bas du devant','Manche gauche','Manche droite','Hanche','Cuisse gauche','Cuisse droite','Gants'],
  team:['Devant du maillot','Bas du devant','Haut du dos','Bas du dos','Col','Manche gauche','Manche droite','Cuisse gauche','Cuisse droite','Bas des jambes','Gants'],
  sp:['Devant du maillot','Bas du devant','Manche gauche','Manche droite','Haut du dos','Bas du dos','Cuisse gauche','Cuisse droite','Bas des jambes','Gants']};
const ZGROUPS=[['Maillot',['Devant du maillot','Bas du devant','Haut du dos','Centre du dos','Bas du dos','Col','Manche gauche','Manche droite']],['Pantalon',['Cuisse gauche','Cuisse droite','Hanche','Bas des jambes']],['Gants',['Gants']]];
/* règle d'Emmanuel (29/12) : par défaut, le numéro est seulement en grand dans le dos. Devant et sur le pantalon, le client l'ajoute s'il veut.
   NUM_AVANT : les places d'avant cette règle, gardées aux brouillons qui avaient déjà un numéro */
const NUM_AVANT=['Centre du dos','Devant du maillot','Hanche'];
const POS_DEF={first:['Haut du dos'],last:['Haut du dos'],nick:['Bas du dos'],num:['Centre du dos'],team:['Devant du maillot']};
/* auto : noir ou blanc choisi selon la tenue sous le texte, tant que le client n'a pas pris une couleur */
const STY_DEF={off:false,auto:true,color:'#ffffff',outline:true,ocol:'#0b0b0d',ow:1,k:1,slant:0,fx:''};
/* ordre dans lequel un nouveau logo sponsor cherche sa place */
const SPOTS=['Devant du maillot','Manche gauche','Manche droite','Haut du dos','Cuisse droite','Cuisse gauche','Bas du dos','Bas du devant','Gants'];
/* logo de la marque. Règle d'Emmanuel (22/12) : la team prend la grande place sur la poitrine, puis viennent les sponsors.
   Le logo signe tous les maillots aux mêmes endroits (devant et dans le dos, son choix du 22/12), jamais proposés à la team ni aux sponsors.
   Règle du 29/12 : devant et à l'arrière du pantalon, il est toujours bien gros ; dans le dos du maillot, une petite signature (LOGO_DOS). Taille minimum LOGO_MIN, que rien ne peut réduire ; le client peut seulement l'agrandir (logoK).
   Il est encore plus grand si la poitrine n'a ni team ni sponsor. Place réglée par BRAND_SIGN dans config.js. */
const SIGNS={col:'en grand sous le col, devant',nuque:'en petit sous le drapeau, dans le dos',bas:'en grand en bas du maillot, devant'};
const OLDSPOT={'Poitrine':'Devant du maillot','Cuisse (pantalon)':'Cuisse droite','Dos':'Centre du dos','Devant':'Devant du maillot','Dos du maillot':'Haut du dos','Manches':'Manche gauche'};
/* règle d'Emmanuel (22/12) : rien du client sur l'arrière du pantalon (fesses, ceinture), seulement le logo de la marque, en grand depuis le 29/12.
   Une tenue commencée avant est corrigée : l'élément garde ses autres places, sinon il part sur une place libre. */
/* règle absolue d'Emmanuel (22/12) : jamais plus d'un numéro sur le devant du maillot. Le dernier emplacement choisi gagne.
   Les chiffres d'un nom de team ou d'un logo fourni par le client ne comptent pas. */
const NUMFRONT=['Devant du maillot','Bas du devant'];
function oneFront(L){const f=(L||[]).filter(z=>NUMFRONT.includes(z)),last=f[f.length-1];return(L||[]).filter((z,i,a)=>!NUMFRONT.includes(z)||z===last&&a.lastIndexOf(z)===i)}
const NOZONE=['Arrière du pantalon','Ceinture arrière'];
function offSeat(L,fallback){const l=(L||[]).filter(z=>!NOZONE.includes(z));return l.length||!(L||[]).length?l:[fallback]}
const newId=()=>'L'+Math.random().toString(36).slice(2,8);
const spotsOf=x=>(Array.isArray(x.spots)?x.spots:[x.spot||'Poitrine']).map(z=>OLDSPOT[z]||z);
const styOf=(c,el)=>{const s=(c.sty||{})[el]||{};return Object.assign({},STY_DEF,s.color&&s.color!=='#ffffff'?{auto:false}:null,s)};
/* textes exacts : accents, tirets et zéros gardés tels que saisis */
const elText=(c,el)=>String({first:c.name,last:c.last,nick:c.nick,num:c.num,team:c.brand}[el]||'').trim();
const elPrint=(c,el)=>{const t=elText(c,el);return el==='num'?t:t.toLocaleUpperCase('fr-FR')};
const elOn=(c,el)=>!!elText(c,el)&&!styOf(c,el).off;
/* brouillon d'une ancienne version du site → nouvelle configuration */
function layMigrate(S,old){
  if(old){S.img={props:[],base:null,txt:null,sp:null,kid:null};S.vers={};S.vcur={};S.gen={};S.step=0;S.max=0}
  S.engine=2;{const n=String(S.num||'').trim(),p=(S.pos||{}).num;S.pos=Object.assign({},JSON.parse(JSON.stringify(POS_DEF)),S.pos||{});if(old&&n&&!p)S.pos.num=NUM_AVANT.slice();if(!n&&p&&p.join()===NUM_AVANT.join())S.pos.num=POS_DEF.num.slice()}S.sty=S.sty||{};S.adj=S.adj||{};S.nick=S.nick||'';
  S.fonts=Object.assign({first:'racing',last:'racing',nick:'kaushan',num:'racing',team:'racing'},S.fonts||{});
  (S.sponsors||[]).forEach(x=>{x.id=x.id||newId();x.spots=spotsOf(x);delete x.spot});
  for(const k in S.pos)S.pos[k]=offSeat(S.pos[k],POS_DEF[k][0]);
  (S.sponsors||[]).forEach(x=>{const used=S.sponsors.flatMap(y=>y===x?[]:y.spots);x.spots=offSeat(x.spots,SPOTS.find(z=>!used.includes(z))||'Bas des jambes')});laySync(S);return S}
/* anciens champs encore lus par le panier et l'atelier, déduits de la configuration */
function laySync(S){if(S.pos)S.pos.num=oneFront(S.pos.num);const D=S.cpTxt||[];S.wantName=elOn(S,'first')||D.includes('first');S.wantNum=elOn(S,'num')||D.includes('num');S.gen=S.gen||{};S.gen.txt=!!S.gen.prop;S.gen.sp=!!(S.sponsors&&S.sponsors.length||S.demoSp)&&!!S.spRights&&!!(S.spSign||'').trim()}

const LAY=(()=>{
const TPL='img/template-blank.jpg',MASK='img/template-mask.png',N=1024;
/* deux grands panneaux où les éléments s'empilent, et des bandes orientées. Coordonnées en px sur un gabarit de 1024 */
const PANEL={jf:{cx:279,y0:100,y1:440,w:228},jb:{cx:768,y0:76,y1:446,w:226}};
const ZP={'Devant du maillot':['jf','top'],'Bas du devant':['jf','bot'],'Haut du dos':['jb','top'],'Centre du dos':['jb','mid'],'Bas du dos':['jb','bot']};
const ZONE={'Manche droite':[[69,345,165,46,98],[958,345,165,46,82]],'Manche gauche':[[480,345,165,46,83],[583,345,165,46,96]],
  'Cuisse droite':[[166,672,150,58,99]],'Cuisse gauche':[[396,672,150,58,81]],'Hanche':[[366,566,52,44,0]],
  'Bas des jambes':[[148,942,88,32,13],[432,942,88,32,-13]],
  'Gants':[[486,563,44,27,0],[573,563,44,27,0]],'Col':[[768,63,70,13,0]]};
/* taille de départ [largeur max, hauteur] dans les panneaux */
const SIZE={first:[190,36],last:[218,58],nick:[180,32],num:[200,74],team:[208,30],sp:[176,52]};
/* sur la poitrine, la team est l'élément le plus fort */
const FRONT={team:[228,56],sp:[176,48],num:[180,58]};
/* composition de la poitrine, choisie selon ce que le client a rempli, toujours centrée et alignée :
   1. la team en grand, sur toute la largeur ; 2. une ligne avec le numéro et jusqu'à 2 sponsors, à la même hauteur ;
   3. les autres sponsors par 3. Sans team ni sponsor : le logo de la marque en grand, le numéro dessous. */
const ROW={h:54,solo:64,gap:16};
function chestRows(Q){const T=Q.filter(x=>x.z==='Devant du maillot'&&(x.k==='num'||x.k==='sp')),out=Q.filter(x=>!T.includes(x)),num=T.filter(x=>x.k==='num'),sp=T.filter(x=>x.k==='sp'),rows=[];
  /* prénom et nom côte à côte : une seule ligne, donc plus de place pour le dessin */
  const N2=['first','last'].map(k=>out.find(x=>x.k===k&&x.z==='Devant du maillot')).filter(Boolean);
  if(num.length||sp.length)rows.push(num.concat(sp.splice(0,num.length?2:3)));while(sp.length)rows.push(sp.splice(0,3));
  const names=[];if(N2.length===2){N2.forEach(x=>{const s=34/x.h*(x.m||1);x.w*=s;x.h*=s;out.splice(out.indexOf(x),1)});const s=Math.min(1,(FRONT.team[0]-10)/(N2[0].w+N2[1].w));N2.forEach(x=>{x.w*=s;x.h*=s});
    names.push({k:'last',z:'Devant du maillot',parts:N2,gap:10,w:N2[0].w+N2[1].w+10,h:Math.max(N2[0].h,N2[1].h)})}
  return out.concat(rows.map(parts=>{const H=parts.length===1?ROW.solo:ROW.h,W=FRONT.team[0],n=parts.filter(x=>x.k==='num')[0];
    if(n){const s=H/n.h*(n.m||1);n.w*=s;n.h*=s}
    const S1=parts.filter(x=>x!==n),room=(W-(n?n.w+ROW.gap:0)-ROW.gap*(S1.length-1))/Math.max(1,S1.length);
    for(const x of S1){const a=Math.min(room/x.art.w,Math.min(H,52)/x.art.h)*(x.m||1);x.w=x.art.w*a;x.h=x.art.h*a}
    return{k:'row',z:'Devant du maillot',parts,w:parts.reduce((a,x)=>a+x.w+ROW.gap,-ROW.gap),h:Math.max(...parts.map(x=>x.h))}}),names)}
/* logo de la marque sur le maillot : [centre x, bord haut (ou bas)], panneau où il réserve sa place */
const SIGN={col:{at:[281,97],p:'jf'},nuque:{at:[768,47],p:'jb'},bas:{at:[279,446],p:'jf',bas:1}};
/* largeur minimum (celle que la marque exige, en px du gabarit), largeur de départ, largeur la plus grande */
const LOGO_MIN=144,LOGO_W=172,LOGO_MAX=205,LOGO_DOS=66;/* dos du maillot : petit, à taille fixe */
const logoW=c=>Math.max(LOGO_MIN,Math.min(LOGO_MAX,LOGO_W*(+(c||{}).logoK||1)));
/* arrière du pantalon : toujours et seulement le logo de la marque, en grand, à une taille fixe que rien ne peut réduire (règle du 29/12) */
const SEAT=[768,584,200,60];
const signsAt=()=>{const L=[].concat(C.BRAND_SIGN||[]).filter((s,i,a)=>SIGN[s]&&a.indexOf(s)===i);return L.length?L:['col']};
const BRAND_R=1782/504;/* largeur / hauteur du logo */
const RANK={team:1,first:2,last:3,nick:4,sp:5,num:6},RANKF=Object.assign({},RANK,{row:1.5});
const kindOf=el=>/^sp:/.test(el)?'sp':el;
const cache=new Map(),imgs=new Map();
const load=src=>{if(!imgs.has(src))imgs.set(src,new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>{imgs.delete(src);ko(new Error('Image illisible'))};i.src=src}));
  if(imgs.size>40)imgs.delete(imgs.keys().next().value);return imgs.get(src)};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h||w));return c};
const allSp=c=>(c.demoSp?DEMO_SP.map((x,i)=>Object.assign({id:'demo'+i},x)):[]).concat(c.sponsors||[]);

/* ---------- dessin d'un élément, net à toutes les tailles ---------- */
const arts=new Map();
async function textArt(c,el,col){const t=elPrint(c,el),s=Object.assign(styOf(c,el),col),f=fontOf((c.fonts||{})[el]),key=JSON.stringify([t,s.color,s.outline,s.ocol,s.ow,s.slant,s.fx,f.id]);
  if(arts.has(key))return arts.get(key);
  const P=260,font=`${f.fs} ${f.fw} ${P}px ${f.ff}, "Barlow Condensed", Arial`;
  try{await document.fonts.load(font,t)}catch(e){}
  const m=cv(8).getContext('2d');m.font=font;const b=m.measureText(t),l=b.actualBoundingBoxLeft,r=b.actualBoundingBoxRight,a=b.actualBoundingBoxAscent,d=b.actualBoundingBoxDescent;
  const sh=Math.tan(((+s.slant||0)+f.sl)*Math.PI/180),ow=s.outline?P/16*s.ow:0,fx=s.fx==='ombre'?P/14:s.fx==='double'?P/14:0,h=a+d,sk=Math.abs(sh)*h,pad=ow+fx+4;
  const k=cv(l+r+sk+pad*2,h+pad*2),x=k.getContext('2d');x.font=font;x.lineJoin='round';x.miterLimit=2;
  x.setTransform(1,0,-sh,1,pad+l+(sh>0?sh*d:-sh*a),pad+a);/* tient dans le cadre dans les deux sens d'inclinaison */
  if(s.fx==='ombre'){x.save();x.translate(fx,fx);x.fillStyle=x.strokeStyle=s.outline?s.ocol:'#0b0b0d';if(ow){x.lineWidth=ow*2;x.strokeText(t,0,0)}x.fillText(t,0,0);x.restore()}
  if(s.fx==='double'){x.lineWidth=(ow+fx)*2;x.strokeStyle=s.color;x.strokeText(t,0,0)}
  if(ow){x.lineWidth=ow*2;x.strokeStyle=s.ocol;x.strokeText(t,0,0)}
  x.fillStyle=s.color;x.fillText(t,0,0);
  const o={c:k,w:k.width,h:k.height};arts.set(key,o);if(arts.size>80)arts.delete(arts.keys().next().value);return o}
let brandC={};
/* logo de la marque : trois versions (couleur avec le X rouge, tout blanc, tout noir). brandPick prend, pour chaque endroit,
   celle qui ressort le plus sur le tissu : la couleur là où le rouge se détache et s'accorde (blanc, gris, noir, bleus, jaune),
   sinon l'encre la plus contrastée (rouge, orange, rose, violet, marron, verts). Refait à chaque rendu, donc suit les changements de couleur */
const teinte=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),M=Math.max(...v),d=M-Math.min(...v);return[d?((M===v[0]?(v[1]-v[2])/d:M===v[1]?2+(v[2]-v[0])/d:4+(v[0]-v[1])/d)*60+360)%360:0,d,M]};
const redOk=h=>{const[a,d,M]=teinte(h);return d<.16||a>=176&&a<=250||a>250&&a<=292&&HKColors.contrast(h,'#000000')>=5/* lilas clair */||a>=46&&a<=62&&M>.55&&d/M>.6};
const brandPick=({cols})=>{if(redOk(cols[0])&&cols.every(c=>redOk(c)||teinte(cols[0])[1]>=.16&&Math.abs(teinte(c)[0]-teinte(cols[0])[0])<14/* le même tissu, dans l'ombre */))return'couleur';const K=HKColors.contrast,low=e=>Math.min(...cols.map(c=>K(e,c)))+K(e,cols[0]);
  return K('#ffffff',cols[0])>=3.5&&low('#ffffff')*1.4>=low('#0b0b0d')||low('#ffffff')>=low('#0b0b0d')?'white':'black'};
const brandFor=async f=>{const v=f?brandPick(f):'couleur';return Object.assign({v},await brandArt(v,!!f&&(f.busy||f.mix>.03)&&v!=='couleur'))};
async function brandArt(col,net){
  /* dessin sous le logo : fin contour de l'encre opposée, il reste lisible partout */
  if(net&&C.BRAND_MONO){const id=col+'net';if(brandC[id])return brandC[id];const a=await brandArt(col),o=await brandArt(col==='white'?'black':'white'),R=Math.round(a.w*.011),k=cv(a.w,a.h),x=k.getContext('2d');for(const r of[R,R*.5])for(let i=0;i<32;i++)x.drawImage(o.c,r*Math.cos(i*Math.PI/16),r*Math.sin(i*Math.PI/16));x.drawImage(a.c,0,0);return brandC[id]={c:k,w:k.width,h:k.height}}
  if(brandC[col])return brandC[col];if(col==='couleur'||!C.BRAND_MONO){const i=await load(C.BRAND_LOGO);return brandC[col]={c:i,w:i.naturalWidth,h:i.naturalHeight}}
  const i=await load(C.BRAND_MONO),k=cv(i.naturalWidth,Math.max(i.naturalHeight,Math.round(i.naturalWidth/BRAND_R))),x=k.getContext('2d');x.drawImage(i,0,Math.round((k.height-i.naturalHeight)/2));x.globalCompositeOperation='source-in';x.fillStyle=col==='white'?'#ffffff':'#0b0b0d';x.fillRect(0,0,k.width,k.height);
  return brandC[col]={c:k,w:k.width,h:k.height}}
/* logo d'un sponsor : il doit toujours se voir, et le fichier n'est jamais modifié. Réutilisable pour tout vêtement :
   const f=LAY.fabric(toile,{cx,cy,w,h,rot},N) puis const a=await LAY.sponsorArt({c:image,w,h},f) ; si a.gx existe, dessiner a.c en w*a.gx par h*a.gy.
   Tissu uni où une partie du logo se confond : contour. Tissu dessiné : fond découpé à la forme du logo, comme un autocollant,
   dans une couleur de la tenue si le logo y ressort bien, sinon blanc ou noir */
function fabric(o,it,n=N){const W=64,H=Math.max(12,Math.min(64,Math.round(64*it.h/it.w))),c=cv(W,H),x=c.getContext('2d',{willReadFrequently:true}),k=o.width/n,m=1.12;
  x.setTransform(W/(it.w*m*k),0,0,H/(it.h*m*k),W/2,H/2);x.rotate(-(it.rot||0)*Math.PI/180);x.translate(-it.cx*k,-it.cy*k);x.imageSmoothingQuality='high';x.drawImage(o,0,0);
  const d=x.getImageData(0,0,W,H).data,G=[];let n2=0;for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;n2++;let g=G.find(g=>Math.hypot(g.r/g.n-d[i],g.g/g.n-d[i+1],g.b/g.n-d[i+2])<48);if(!g)G.push(g={r:0,g:0,b:0,n:0});g.r+=d[i];g.g+=d[i+1];g.b+=d[i+2];g.n++}
  G.sort((a,z)=>z.n-a.n);const hex=g=>'#'+[g.r,g.g,g.b].map(v=>Math.round(v/g.n).toString(16).padStart(2,'0')).join('');if(!G.length)return{cols:['#808080'],busy:false};
  const main=hex(G[0]),far=G.slice(1).filter(g=>HKColors.contrast(hex(g),main)>1.35||Math.hypot(...['r','g','b'].map(q=>g[q]/g.n-G[0][q]/G[0].n))>85).reduce((a,g)=>a+g.n,0);
  return{cols:G.filter((g,i)=>!i||g.n/n2>.1).slice(0,4).map(hex),busy:far/n2>.16,mix:far/n2}}
const spArts=new Map(),SEEN=3;
async function sponsorArt(art,fab){const{cols,busy}=fab,K=HKColors.contrast,s=Math.min(1,900/Math.max(art.w,art.h)),W=Math.max(1,Math.round(art.w*s)),H=Math.max(1,Math.round(art.h*s)),src=art.c.src||'',key=[src.length,src.slice(-60),W,H,busy,cols].join();
  if(spArts.has(key))return spArts.get(key);let o=art;
  try{const e=cv(W,H),z=e.getContext('2d',{willReadFrequently:true});z.drawImage(art.c,0,0,W,H);const D=z.getImageData(0,0,W,H),d=D.data,hx=i=>'#'+[d[i],d[i+1],d[i+2]].map(v=>v.toString(16).padStart(2,'0')).join('');
    const P=[],st=Math.max(1,Math.floor(W*H/6000));let all=0;for(let i=0;i<W*H;i+=st){all++;if(d[i*4+3]>150)P.push(hx(i*4))}
    const share=f=>P.filter(f).length/P.length,weak=share(p=>K(p,cols[0])<SEEN),plain=P.length>all*.97;
    if(P.length&&!plain&&(busy||weak>.08)){
      const B=['#ffffff','#0b0b0d'].concat(busy?cols:[]).map((c,i)=>{const v=share(p=>K(p,c)>=SEEN),net=share(p=>K(p,c)>=4.3);return[c,v+net*.6+(i>1&&net>.93?.1:0)+Math.min(K(c,cols[0]),6)/200]}).sort((a,y)=>y[1]-a[1])[0][0];
      const m=Math.min(H,W*.6),R=Math.max(3,Math.round(m*(busy?.13:.075))),r=Math.max(2,Math.round(m*.035)),w=W+R*2,h=H+R*2,k=cv(w,h),x=k.getContext('2d');
      const tint=(cn,col)=>{const y=cn.getContext('2d');y.globalCompositeOperation='source-in';y.fillStyle=col;y.fillRect(0,0,cn.width,cn.height);y.globalCompositeOperation='source-over';return cn};
      const grow=(cn,q,to)=>{for(let u=q;u>0;u-=Math.max(2,q/3))for(let a=0;a<32;a++)to.drawImage(cn,R+u*Math.cos(a*Math.PI/16),R+u*Math.sin(a*Math.PI/16))};
      const f=cv(W,H);f.getContext('2d').drawImage(e,0,0);grow(tint(f,B),R,x);
      if(busy){/* trous et creux remplis : le fond forme une seule pièce */const I=x.getImageData(0,0,w,h),q=I.data,out=new Uint8Array(w*h),Q=[];for(let i=0;i<w;i++)Q.push(i,(h-1)*w+i);for(let i=0;i<h;i++)Q.push(i*w,i*w+w-1);
        while(Q.length){const i=Q.pop();if(out[i]||q[i*4+3]>127)continue;out[i]=1;const a=i%w;if(a)Q.push(i-1);if(a<w-1)Q.push(i+1);if(i>=w)Q.push(i-w);if(i<w*(h-1))Q.push(i+w)}
        const c=[1,3,5].map(i=>parseInt(B.slice(i,i+2),16));for(let i=0;i<w*h;i++)if(!out[i]&&q[i*4+3]<255){q[i*4]=c[0];q[i*4+1]=c[1];q[i*4+2]=c[2];const a=i%w;if(!(a&&out[i-1]||a<w-1&&out[i+1]||i>=w&&out[i-w]||i<w*(h-1)&&out[i+w]))q[i*4+3]=255}x.putImageData(I,0,0)}
      /* parties du logo proches de la couleur du fond : fin liseré opposé */
      const near=cv(W,H),y=near.getContext('2d'),M=y.createImageData(W,H);let c2=0;const memo={};for(let i=0;i<d.length;i+=4)if(d[i+3]>90){const p=hx(i);if(memo[p]??=K(p,B)<1.9){M.data[i+3]=255;c2++}}
      if(c2>W*H*.01){y.putImageData(M,0,0);grow(tint(near,K('#ffffff',B)>K('#0b0b0d',B)?'#ffffff':'#0b0b0d'),r,x)}
      x.drawImage(art.c,R,R,W,H);o={c:k,w,h,gx:w/W,gy:h/H,ring:B,busy}}}catch(e){console.warn(e)}
  spArts.set(key,o);if(spArts.size>60)spArts.delete(spArts.keys().next().value);return o}
const flagArt=async f=>{const i=await load(HKFlags.src(f));return{c:i,w:i.naturalWidth,h:i.naturalHeight}};

/* ---------- qui va où ---------- */
/* toutes les poses demandées par le client */
function wanted(c){const L=[];
  for(const[el]of ELS)if(elOn(c,el))for(const z of el==='num'?oneFront((c.pos||{}).num):(c.pos||{})[el]||[])if(!NOZONE.includes(z))L.push({el,z});
  for(const s of allSp(c))for(const z of spotsOf(s))if(!NOZONE.includes(z))L.push({el:'sp:'+s.id,z,sp:s});
  return L}
/* poitrine libre : ni team ni sponsor devant */
/* déplacé par le client. Une place seulement figée (P sans m) garde les règles automatiques du dessin */
const moved=(c,x)=>{const A=(c.adj||{})[x.el+'|'+x.z];return!!A&&!!(A.m||A.u||A.v)};
const chestFree=c=>!wanted(c).some(x=>(x.z==='Devant du maillot'||x.z==='Bas du devant')&&/^(team|sp:)/.test(x.el));
function brandItems(c,fixed=[]){if(!C.BRAND_LOGO)return[];
  /* tenue recopiée d'une photo : signature petite, seulement là où le dessin est uni (copie.js) */
  if(c.copied&&c.cpSign)return c.cpSign.map(p=>({el:'maax',k:'maax',z:HKCopie.ZS[p.k],cx:p.cx,cy:p.cy,w:p.w,h:p.w/BRAND_R,rot:0,base:0,bi:0}));
  const H=w=>w/BRAND_R,BIG=[SIGN.col.at[0],SIGN.col.at[1]+4+H(LOGO_MAX)/2,LOGO_MAX,H(LOGO_MAX)],big=chestFree(c)&&!fixed.some(x=>hit(x,{cx:BIG[0],cy:BIG[1],w:BIG[2],h:BIG[3],rot:0})),at=s=>{const W=s.p==='jb'?LOGO_DOS:logoW(c);return[s.at[0],s.at[1]+(s.bas?-1:1)*H(W)/2,W,H(W)]},mk=([cx,cy,w,h],z)=>{const k=Math.min(w/BRAND_R,h);return{el:'maax',k:'maax',z,cx,cy,w:BRAND_R*k,h:k,rot:0,base:0,bi:0}};
  const L=signsAt().map(s=>Object.assign(mk(big&&s==='col'?BIG:at(SIGN[s]),SIGN[s].p==='jb'?'Signature dos':'Signature'),{sg:s}));
  if(big&&!signsAt().includes('col'))L.unshift(mk(BIG,'Poitrine'));return L.concat(mk(SEAT,'Arrière du pantalon'))}
/* un élément ajouté quand les autres sont figés : la place libre la plus proche de la sienne, en plus petit s'il le faut */
function settle(it,B){if(!B.some(b=>hit(it,b)))return;const p=ZP[it.z]&&PANEL[ZP[it.z][0]],Z=!p&&ZONE[it.z]&&ZONE[it.z][it.bi],t=it.base*Math.PI/180,W0=it.w,H0=it.h;if(!p&&!Z)return;
  for(let s=1;s>.4;s*=.88){const w=W0*s,h=H0*s,c=[];
    if(p)for(let y=p.y0+h/2;y<=p.y1-h/2;y+=5)for(let x=0;x<=Math.max(0,(p.w-w)/2);x+=9)c.push([p.cx+x,y],[p.cx-x,y]);
    else{const len=Math.abs(it.rot-it.base)>45?h:w;for(let o=0;o<=(Z[2]-len)/2;o+=4)for(const q of[o,-o])c.push([Z[0]+Math.cos(t)*q,Z[1]+Math.sin(t)*q])}
    const f=c.filter(([cx,cy])=>!B.some(b=>hit({cx,cy,w:w+4,h:h+4,rot:it.rot},b))).sort((a,b)=>Math.hypot((a[0]-it.cx)*1.6,a[1]-it.cy)-Math.hypot((b[0]-it.cx)*1.6,b[1]-it.cy))[0];
    if(f){Object.assign(it,{cx:f[0],cy:f[1],w,h});return}}}
/* une place figée ou choisie par le client quand le logo de la marque était plus petit : l'élément descend juste assez pour ne pas le toucher,
   et pousse ceux du dessous. dx, dy, ds : ce qui a changé, repris par freeze() */
function sousLogo(out){for(const b of out.filter(x=>x.k==='maax'&&x.cy<200)){const p=b.cx<500?'jf':'jb',L=out.filter(x=>ZP[x.z]&&ZP[x.z][0]===p).sort((a,z)=>(a.cy-a.h/2)-(z.cy-z.h/2));if(!L.some(x=>hit(x,b)))continue;
  const was=new Map(L.map(x=>[x,Object.assign({},x)])),done=[b],vu=new Set();
  for(const x0 of L){if(vu.has(x0))continue;/* une ligne (numéro et logo côte à côte) descend d'un bloc */const R=L.filter(x=>!vu.has(x)&&(x===x0||Math.abs(x.cy-x0.cy)<6));R.forEach(x=>vu.add(x));
    let k=0;for(const x of R){const o=was.get(x);for(const d of done){const od=was.get(d);if((!od||d.dy&&!hit(o,od))&&hit(Object.assign({},x,{cy:x.cy+k}),d))k=Math.max(k,d.cy+(d.h+x.h)/2+(od?5:7)-x.cy)}}
    if(k>0)for(const x of R){const o=was.get(x),w=x.w;x.cy+=k;if(x.cy+x.h/2>PANEL[p].y1+8){x.cy=o.cy;settle(x,done);x.ds=x.w/w}x.dx=x.cx-o.cx;x.dy=x.cy-o.cy}
    done.push(...R)}}}
const adjust=(c,it)=>{const A=(c.adj||{})[it.el+'|'+it.z];if(it.k==='maax'||!A)return it;const t=it.base*Math.PI/180,k=A.k||1;return Object.assign(it,{cx:it.cx+Math.cos(t)*(A.u||0)-Math.sin(t)*(A.v||0),cy:it.cy+Math.sin(t)*(A.u||0)+Math.cos(t)*(A.v||0),w:it.w*k,h:it.h*k,rot:it.rot+(A.r||0)})};
async function items(c,bgAt){const L=wanted(c);
  for(const it of L){const k=kindOf(it.el);it.k=k;
    if(k==='sp'){try{const im=await load(it.sp.src);it.art={c:im,w:im.naturalWidth||400,h:im.naturalHeight||200}}catch(e){it.art=null}}
    else it.art=await textArt(c,it.el)}
  const ok=L.filter(x=>x.art),out=[],mul=it=>(it.k==='sp'?+(it.sp.k||1):styOf(c,it.el).k)*1;
  const fit=(a,w,h)=>{const s=Math.min(w/a.w,h/a.h);return[a.w*s,a.h*s]};
  /* places figées : chaque élément a la sienne, aucun ne dépend plus des autres */
  const P0=x=>((c.adj||{})[x.el+'|'+x.z]||{}).P,fixed=[];for(const it of ok){const P=P0(it),m=mul(it);if(P)P.forEach((q,bi)=>{const[w,h]=fit(it.art,q.w*m,q.h*m);fixed.push(Object.assign({},it,{w,h,cx:q.x,cy:q.y,rot:q.r,base:q.a,bi}))})}
  const free=ok.filter(x=>!P0(x)),taken=fixed.map(x=>adjust(c,Object.assign({},x))),brand=brandItems(c,taken);
  /* panneaux : empilage ancré en haut, au centre ou en bas, sans jamais se chevaucher ni rien perdre */
  for(const p of ['jf','jb']){const B=Object.assign({},PANEL[p]),G=8,R={top:0,mid:1,bot:2};
    let Q=free.filter(x=>ZP[x.z]&&ZP[x.z][0]===p).sort((a,b)=>R[ZP[a.z][1]]-R[ZP[b.z][1]]||(p==='jf'?RANKF:RANK)[a.k]-(p==='jf'?RANKF:RANK)[b.k]);if(!Q.length)continue;
    /* la signature de la marque garde sa place : le panneau commence après elle */
    for(const b of brand){const g=SIGN[b.sg];if(g?g.p===p:p==='jf'&&b.z==='Poitrine'){if(g&&g.bas)B.y1=b.cy-b.h/2-8;else B.y0=b.cy+b.h/2+(p==='jf'?9:6)}}
    Q.forEach(it=>{let[w,h]=p==='jf'&&FRONT[it.k]||SIZE[it.k];if(it.k==='num'&&it.z==='Centre du dos')h=172;const m=it.m=mul(it);[it.w,it.h]=fit(it.art,Math.min(B.w,w*m),h*m)});
    const by=(a,b)=>R[ZP[a.z][1]]-R[ZP[b.z][1]]||(p==='jf'?RANKF:RANK)[a.k]-(p==='jf'?RANKF:RANK)[b.k];if(p==='jf')Q=chestRows(Q).sort(by);
    const tot=()=>Q.reduce((a,x)=>a+x.h+G,-G),sc=Math.min(1,(B.y1-B.y0)/tot())*(p==='jf'&&c.squeeze||1);if(sc<1)Q.forEach(x=>{x.w*=sc;x.h*=sc;(x.parts||[]).forEach(a=>{a.w*=sc;a.h*=sc})});
    const grp=g=>Q.filter(x=>ZP[x.z][1]===g),hg=g=>grp(g).reduce((a,x)=>a+x.h+G,-G);
    const st={top:B.y0,mid:(p==='jb'?262:270)-hg('mid')/2,bot:B.y1-hg('bot')};let y=B.y0;
    for(const g of ['top','mid','bot']){y=grp(g).length?Math.max(y,st[g]):y;for(const x of grp(g)){x.y=y;y+=x.h+G}}
    let lim=B.y1;for(const x of Q.slice().reverse()){if(x.y+x.h>lim)x.y=lim-x.h;lim=x.y-G}
    Q.forEach(x=>{let l=B.cx-x.w/2;const g=x.parts&&x.parts.length>1?(x.w-x.parts.reduce((a,q)=>a+q.w,0))/(x.parts.length-1):0;
      for(const q of x.parts||[x]){out.push(Object.assign(q,{cx:l+q.w/2,cy:x.y+x.h/2,rot:0,base:0,bi:0}));l+=q.w+g}})}
  /* bandes : partagées en parts égales le long de la manche, de la cuisse… */
  for(const z in ZONE){const Q=free.filter(x=>x.z===z).sort((a,b)=>RANK[a.k]-RANK[b.k]);if(!Q.length)continue;
    ZONE[z].forEach(([cx,cy,L0,H,a],bi)=>{const G=6,s=(L0-G*(Q.length-1))/Q.length,t=a*Math.PI/180;
      Q.forEach((it,i)=>{const up=Math.abs(a)>45&&it.art.w<it.art.h*1.5,m=mul(it);let[w,h]=up?fit(it.art,H*.95*m,s*m):fit(it.art,s*m,H*m);
        const o=-L0/2+s/2+i*(s+G);out.push(Object.assign({},it,{w,h,cx:cx+Math.cos(t)*o,cy:cy+Math.sin(t)*o,rot:up?a-90:a,base:a,bi}))})})}
  if(fixed.length){const B=taken.concat(brand);for(const it of out){if(!moved(c,it))settle(it,B);B.push(it)}out.push(...fixed)}
  out.push(...brand);
  if(HKFlags.name(c.flag)){const art=await flagArt(c.flag),[w,h]=fit(art,25,16.6);out.push({el:'flag',k:'flag',z:'Col',art,cx:768,cy:35,w,h,rot:0,base:0,bi:0});const q=(P0({el:'flag',z:'Col'})||[])[0];if(q)Object.assign(out[out.length-1],{cx:q.x,cy:q.y})}
  /* f : la place avant les réglages à la main, celle qu'on fige */
  for(const it of out){it.f={x:it.cx,y:it.cy,w:it.w,h:it.h,r:it.rot,a:it.base,m:ZP[it.z]||ZONE[it.z]?it.k==='flag'?1:mul(it):1};adjust(c,it)
    if(it.k==='maax')it.art=await brandFor(bgAt&&await bgAt(it,true))}
  sousLogo(out);
  /* couleur réelle de la tenue sous chaque texte : sert aux conseils, et au choix automatique du noir ou du blanc */
  /* textes du devant : un seul fond mesuré pour tout le bloc, donc une seule couleur automatique */
  const bloc=it=>{if(it.z!=='Devant du maillot')return it;const T=out.filter(x=>x.z===it.z&&EL_ZONES[x.k]&&x.k!=='sp'),x0=Math.min(...T.map(x=>x.cx-x.w/2)),x1=Math.max(...T.map(x=>x.cx+x.w/2)),y0=Math.min(...T.map(x=>x.cy-x.h/2)),y1=Math.max(...T.map(x=>x.cy+x.h/2));return{rot:0,cx:(x0+x1)/2,cy:(y0+y1)/2,w:x1-x0,h:y1-y0}};
  if(bgAt)for(const it of out)if(EL_ZONES[it.k]&&it.k!=='sp'){it.bg=await bgAt(bloc(it));if(styOf(c,it.el).auto){const a=HKColors.advise(it.bg,{pour:'texte'}).find(x=>/^(Noir|Blanc|Black|White)$/.test(x.name));if(a){it.col={color:a.hex,ocol:a.out};it.art=await textArt(c,it.el,it.col)}}}
  if(bgAt)for(const it of out)if(it.k==='sp'){const f=await bgAt(it,true);if(!f)continue;/* null : l'appelant déplace les logos et s'en charge (vestes.js) */const a=await sponsorArt(it.art,f);if(a.gx){it.art=a;it.w*=a.gx;it.h*=a.gy;/* manche, jambe : le fond ne déborde pas du tissu */const m=ZONE[it.z]&&!(((c.adj||{})[it.el+'|'+it.z]||{}).k>1)&&!(it.sp.k>1)?Math.min(1,(ZONE[it.z][0][3]+5)/(it.rot===it.base?it.h:it.w)):1;it.w*=m;it.h*=m}}
  /* ordre d'impression : les logos des sponsors toujours au-dessus */
  const Z={maax:0,sp:2,flag:3};out.sort((a,b)=>(Z[a.k]??1)-(Z[b.k]??1));
  return out}

/* ---------- zone de poitrine réservée aux textes ---------- */
/* Le studio reçoit la consigne de commencer l'illustration sous cette zone. S'il déborde quand même, la couleur de fond du
   maillot est remontée derrière les textes, d'une couture à l'autre, et finit en éclats sur l'illustration : jamais de cadre. */
const TORSO={jf:[[129,20],[131,110],[137,170],[139,470],[418,470],[417,170],[424,110],[427,20]],jb:[[640,20],[636,130],[635,480],[899,480],[898,130],[895,20]],pb:[[630,533],[630,650],[906,650],[906,533]]},NECK={jf:[285,28,65,62],jb:[768,22,64,23]};
const BUSY={jf:.2,jb:.3,pb:.12},READ={jf:[160,98,398],jb:[660,80,876],pb:[680,500,856]},WIDE={jf:[126,430],jb:[624,910],pb:[630,906]},
/* on ne masque jamais plus bas que la zone réservée : le dessin du client reste visible derrière un texte ajouté dessous */
LOW={jf:236,jb:366,pb:624};
/* bord bas en éclats, dans l'esprit racing : [part de la largeur, profondeur] */
const SHARDS=[[0,30],[.05,8],[.1,52],[.17,14],[.22,34],[.3,6],[.36,44],[.44,12],[.5,26],[.57,4],[.64,48],[.71,14],[.77,30],[.84,6],[.91,54],[.96,16],[1,34]];
function readZone(px,W,x0,y0,x1,y1){const k=W/N,B={};let e=0,n=0;const at=(x,y)=>(y*W+x)*4;
  for(let y=Math.round(y0*k);y<y1*k;y++)for(let x=Math.round(x0*k);x<x1*k;x++){const a=at(x,y),r=at(x+1,y),d=at(x,y+1),df=q=>Math.abs(px[a]-px[q])+Math.abs(px[a+1]-px[q+1])+Math.abs(px[a+2]-px[q+2]);
    n++;if(Math.max(df(r),df(d))>90)e++;const c=(px[a]>>5)+','+(px[a+1]>>5)+','+(px[a+2]>>5),b=B[c]=B[c]||[0,0,0,0];b[0]+=px[a];b[1]+=px[a+1];b[2]+=px[a+2];b[3]++}
  /* les plis étalent une même teinte sur plusieurs cases : on additionne les voisines */
  const V=Object.values(B).map(b=>[b[0]/b[3],b[1]/b[3],b[2]/b[3],b[3]]);let top=null;
  for(const a of V){const g=V.filter(b=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<30),t=g.reduce((q,b)=>q+b[3],0);if(!top||t>top.t)top={t,rgb:[0,1,2].map(i=>Math.round(g.reduce((q,b)=>q+b[i]*b[3],0)/t*1.07)).map(v=>Math.min(255,v))}}
  return{busy:n?e/n:0,rgb:top?top.rgb:[0,0,0],share:n?top.t/n:0}}
const zonePx=o=>{const W=256,g=cv(W),x=g.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(o,0,0,W,W);return x.getImageData(0,0,W,W).data};
const busyAt=(px,x)=>readZone(px,256,x.cx-x.w/2-6,x.cy-x.h/2-4,x.cx+x.w/2+6,x.cy+x.h/2+6).busy;
function clearZone(o,T,p,L){const size=o.width,k=size/N,px=zonePx(o);
  /* on ne dégage que jusqu'au dernier texte vraiment posé sur un dessin */
  const yb=Math.max(0,...L.filter(x=>busyAt(px,x)>BUSY[p]).map(x=>Math.min(x.cy+x.h/2+8,LOW[p])));
  if(!yb)return null;const z=readZone(px,256,...READ[p],yb);
  const v=cv(size),y=v.getContext('2d'),[x0,x1]=WIDE[p];
  const poly=a=>{y.beginPath();a.forEach(([q,r],i)=>i?y.lineTo(q,r):y.moveTo(q,r));y.closePath()};
  y.save();y.scale(k,k);poly(TORSO[p]);y.clip();y.fillStyle=`rgb(${z.rgb.join(',')})`;
  poly([[x0,0],[x0,yb],...SHARDS.map(([q,d])=>[x0+(x1-x0)*q-(d>20?10:0),yb+d]),[x1,yb],[x1,0]]);y.fill();y.restore();
  if(NECK[p]){y.globalCompositeOperation='destination-out';y.beginPath();y.ellipse(...NECK[p].map(q=>q*k),0,0,7);y.fill()}
  const b=cv(size),w=b.getContext('2d');w.fillStyle=`rgb(${z.rgb.join(',')})`;w.fillRect(0,0,size,size);w.globalCompositeOperation='multiply';w.drawImage(T.shade,0,0,size,size);w.globalCompositeOperation='destination-in';w.drawImage(v,0,0);w.drawImage(T.mask,0,0,size,size);
  o.getContext('2d').drawImage(b,0,0);return z}
/* textes posés en haut de chaque panneau. Un texte que le client a déplacé lui-même reste où il l'a mis */
const zoneItems=(L,p,c)=>L.filter(x=>!moved(c,x)&&(p==='pb'?x.k==='maax'&&x.z==='Arrière du pantalon':p==='jf'?x.k==='maax'&&x.cy<200&&x.cx<500||x.z==='Devant du maillot':x.z==='Haut du dos'||x.z==='Centre du dos'));

/* ---------- assemblage ---------- */
let tplP;const tpl=()=>tplP||(tplP=Promise.all([load(TPL),load(MASK)]).then(([t,m])=>{
  /* plis du tissu : la luminosité du gabarit blanc ombre les textes et logos, à moitié seulement pour qu'ils restent lisibles dans un creux */
  const s=cv(N),x=s.getContext('2d');x.drawImage(t,0,0,N,N);const d=x.getImageData(0,0,N,N),p=d.data;for(let i=0;i<p.length;i+=4){const v=255-(255-Math.max(120,Math.min(255,(p[i]+p[i+1]+p[i+2])/3*255/212)))*.5;p[i]=p[i+1]=p[i+2]=v;p[i+3]=255}x.putImageData(d,0,0);
  const b=cv(N),y=b.getContext('2d');y.drawImage(t,0,0,N,N);y.globalCompositeOperation='destination-out';y.drawImage(m,0,0,N,N);
  return{shade:s,bg:b,mask:m}}).catch(e=>{tplP=null;throw e}));
async function compose(base,c,size=1280){const T=await tpl(),im=await load(base),o=cv(size),x=o.getContext('2d'),k=size/N;x.imageSmoothingQuality='high';x.drawImage(im,0,0,size,size);x.drawImage(T.bg,0,0,size,size);
  /* le dessin monte un peu trop : on resserre d'abord les textes de la poitrine, avant de toucher au dessin */
  if(!c.copied){const px=zonePx(o),free=c;let va=false;for(const q of[1,.9,.8]){const t=Object.assign({},free,{squeeze:q}),m=Math.max(0,...zoneItems(await items(t),'jf',free).map(x=>busyAt(px,x)));if(m<=BUSY.jf){c=t;va=true}if(m<.05)break}
    /* le dessin devra glisser de toute façon : des textes un peu plus petits lui laissent plus de hauteur */
    if(!va)c=Object.assign({},free,{squeeze:.85})}
  /* une tenue reproduite depuis une photo reste fidèle : on n'y touche pas */
  /* règle d'Emmanuel (22/12) : un texte n'efface jamais le dessin. Devant, le dessin se resserre et glisse sous les textes ;
     dans le dos, les textes se posent dessus. Seul l'arrière du pantalon est dégagé, pour le logo de la marque. */
  const busyL=async()=>{const px=zonePx(o);return(await items(c)).filter(x=>ZP[x.z]&&busyAt(px,x)>BUSY[ZP[x.z][0]])};let sq=1;
  if(!c.copied){const px=zonePx(o);if(zoneItems(await items(c),'jf',c).some(x=>busyAt(px,x)>BUSY.jf)){const R=await refit(o,c);sq=R.k;if(R.cv)x.drawImage(R.cv,0,0)}
    clearZone(o,T,'pb',zoneItems(await items(c),'pb',c))}
  const over=(await busyL()).filter(x=>x.k!=='maax').map(x=>({el:x.el,z:x.z,name:nameOf(x)}));
  /* ce que le dessin met sous chaque élément : sert à recréer le design autour des places validées */
  const px1=zonePx(o),busy=(await items(c)).filter(x=>x.k!=='maax'&&x.k!=='flag').map(x=>({el:x.el,z:x.z,cx:x.cx,cy:x.cy,w:x.w,h:x.h,rot:x.rot,b:busyAt(px1,x)}));
  const bgAt=(it,full)=>{if(full)return fabric(o,it);const t=it.rot*Math.PI/180,w=Math.abs(it.w*Math.cos(t))+Math.abs(it.h*Math.sin(t)),h=Math.abs(it.w*Math.sin(t))+Math.abs(it.h*Math.cos(t)),q=v=>Math.max(0,Math.min(1,v/N)),x0=q(it.cx-w/2),y0=q(it.cy-h/2);return HKColors.zone(o,[x0,y0,Math.max(.01,q(it.cx+w/2)-x0),Math.max(.01,q(it.cy+h/2)-y0)])};
  const L=await items(c,bgAt),a=cv(size),y=a.getContext('2d');y.imageSmoothingQuality='high';
  for(const it of L){if(c.hide===it.el+'|'+it.z)continue;y.save();y.translate(it.cx*k,it.cy*k);y.rotate(it.rot*Math.PI/180);y.drawImage(it.art.c,-it.w*k/2,-it.h*k/2,it.w*k,it.h*k);y.restore()}
  const b=cv(size),z=b.getContext('2d');z.drawImage(a,0,0);z.globalCompositeOperation='multiply';z.drawImage(T.shade,0,0,size,size);z.globalCompositeOperation='destination-in';z.drawImage(a,0,0);z.drawImage(T.mask,0,0,size,size);
  x.drawImage(b,0,0);return{url:o.toDataURL('image/jpeg',.9),items:L,over,sq,busy}}
/* replace le dessin de la poitrine entre les textes, sans rien effacer : la bande dessinée est resserrée et glissée à la place libre.
   k = hauteur gardée (1 : rien à bouger). Tout le reste de la tenue est repris tel quel. */
async function refit(base,c){const T=await tpl(),im=typeof base==='string'?await load(base):base,S1=im.naturalWidth||im.width,o=cv(S1),x=o.getContext('2d'),q=S1/N;x.drawImage(im,0,0);
  const L=(await items(c)).filter(i=>i.cx<500&&i.cy<480&&!moved(c,i)).filter(i=>i.z==='Devant du maillot'||i.k==='maax'&&i.cy<200);
  const px=zonePx(o),row=y=>Math.max(...[[140,215],[215,345],[345,420]].map(([a,d])=>readZone(px,256,a,y,d,y+8).busy)),END=474;let top=112;while(top<END-60&&row(top)<.2)top+=4;top-=10;
  const y0=Math.max(top,...L.map(i=>i.cy+i.h/2+6)),y1=END,k=(y1-y0)/(END-top);
  if(k>.985||k<.4)return{url:base,k:1};
  const z=readZone(px,256,160,104,398,Math.max(130,top));
  const p=cv(S1),w=p.getContext('2d');w.scale(q,q);w.imageSmoothingQuality='high';w.fillStyle=`rgb(${z.rgb.join(',')})`;w.fillRect(0,0,N,N);
  w.globalCompositeOperation='multiply';w.drawImage(T.shade,0,0,N,N);w.globalCompositeOperation='source-over';
  /* bande glissée, bord haut fondu */
  const b=cv(S1),v=b.getContext('2d');v.scale(q,q);v.imageSmoothingQuality='high';const X0=118,W0=322;v.drawImage(im,X0*q,top*q,W0*q,(END-top)*q,X0,y0,W0,y1-y0);
  const g=v.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'transparent');g.addColorStop(.05,'#000');v.globalCompositeOperation='destination-in';v.fillStyle=g;v.fillRect(0,0,N,N);w.drawImage(b,0,0,N,N);
  /* seulement le corps du maillot, sous le col */
  const m=cv(S1),n=m.getContext('2d');n.scale(q,q);n.beginPath();TORSO.jf.forEach(([a,d],i)=>{a+=d<150?0:a<280?-3:6;i?n.lineTo(a,d):n.moveTo(a,d)});n.closePath();n.fill();n.globalCompositeOperation='destination-out';const h=n.createLinearGradient(0,top-26,0,top+2);h.addColorStop(0,'#000');h.addColorStop(1,'transparent');n.fillStyle=h;n.fillRect(0,0,N,N);n.fillStyle='#000';n.beginPath();n.ellipse(...NECK.jf,0,0,7);n.fill();
  n.fillRect(0,END,N,N);
  n.globalCompositeOperation='destination-in';n.drawImage(T.mask,0,0,N,N);w.setTransform(1,0,0,1,0,0);w.globalCompositeOperation='destination-in';w.drawImage(m,0,0);x.drawImage(p,0,0);
  return{cv:o,k,get url(){return o.toDataURL('image/jpeg',.94)}}}
/* une vue de la tenue, seule et agrandie : le contrôle y voit bien mieux que sur la planche entière */
const VIEW={jf:[0,0,530,482],jb:[530,0,494,482],p:[0,482,1024,542]};
async function crop(src,p){const a=await load(src),q=a.naturalWidth/N,[l,t,w,h]=VIEW[p],o=cv(1),m=768/Math.max(w,h);o.width=w*m;o.height=h*m;const x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(a,l*q,t*q,w*q,h*q,0,0,o.width,o.height);return o.toDataURL('image/jpeg',.92)}
/* prend dans « im » seulement les panneaux du maillot demandés ; pantalon, gants et reste de la tenue viennent de « old », au pixel près */
async function onlyPanels(old,im,P1){const a=await load(old),b=await load(im),W=a.naturalWidth,o=cv(W),x=o.getContext('2d'),q=W/N,s=b.naturalWidth/N;x.drawImage(a,0,0);
  for(const p of P1){const[l,t,w,h]=VIEW[p];x.drawImage(b,l*s,t*s,w*s,h*s,l*q,t*q,w*q,h*q)}return o.toDataURL('image/jpeg',.94)}
/* plan envoyé au studio pour les premières propositions : le gabarit vierge, avec les places des textes en magenta, sans aucune lettre */
async function plan(c){
  /* premières propositions : on réserve la place des textes que le client écrira plus tard */
  c=Object.assign({},c,{name:c.name||'PRENOM',last:c.last||'NOM',num:c.num||'88',brand:c.brand||'TEAM MX 88'});
  const t=await load(TPL),o=cv(N),x=o.getContext('2d');x.drawImage(t,0,0,N,N);const L=await items(c);
  /* formes rondes au bord flou : un bord net serait recopié sur le tissu. Manches et cuisses sont laissées au dessin */
  const G={jf:[],jb:[],pb:[]};for(const it of L){const p=ZP[it.z]?ZP[it.z][0]:it.k==='maax'?(it.cy>500?'pb':it.cx<500?'jf':'jb'):null;if(p&&!(it.cy>400&&p!=='pb'))G[p].push(it)}
  x.fillStyle=x.shadowColor='#ff00ff';x.shadowBlur=26;
  for(const p in G){const Q=G[p];if(!Q.length)continue;const x0=Math.min(...Q.map(i=>i.cx-i.w/2)),x1=Math.max(...Q.map(i=>i.cx+i.w/2)),y0=Math.min(...Q.map(i=>i.cy-i.h/2)),y1=Math.max(...Q.map(i=>i.cy+i.h/2))+(p==='jf'?26:0),cx=(x0+x1)/2,cy=(y0+y1)/2;
    /* poitrine : toute la largeur ; dos et pantalon : un ovale plein autour des textes */
    const w=p==='jf'?262:(x1-x0)*1.12,h=(y1-y0)*(p==='pb'?1.7:1.08),e=p==='pb'?2:3.2;
    x.beginPath();for(let a=0;a<=72;a++){const t=a*Math.PI/36,q=v=>Math.sign(v)*Math.abs(v)**(2/e);x.lineTo(cx+w/2*q(Math.cos(t)),cy+h/2*q(Math.sin(t)))}x.fill()}
  return o.toDataURL('image/jpeg',.92)}
/* le plan ne doit jamais se retrouver sur la tenue */
async function hasMagenta(src){const im=await load(src),k=cv(128),x=k.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,128,128);const d=x.getImageData(0,0,128,128).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>200&&d[i+1]<70&&d[i+2]>200)n++;return n>25}

const nameOf=it=>it.k==='sp'?'le logo '+it.sp.name:it.k==='maax'?'le logo '+(C.LOGO_NAME||C.BRAND):{first:'le prénom',last:'le nom',nick:'le surnom',num:'le numéro',team:'la team',flag:'le drapeau'}[it.k];
/* ---------- alertes : chevauchements et débordements ---------- */
const corners=it=>{const t=it.rot*Math.PI/180,c=Math.cos(t),s=Math.sin(t),w=it.w/2,h=it.h/2;return[[-w,-h],[w,-h],[w,h],[-w,h]].map(([x,y])=>[it.cx+x*c-y*s,it.cy+x*s+y*c])};
function hit(a,b){const A=corners(a),B=corners(b);for(const P of[A,B])for(let i=0;i<2;i++){const n=[P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]],q=Math.hypot(...n)||1,pr=Q=>{const v=Q.map(p=>(p[0]*n[0]+p[1]*n[1])/q);return[Math.min(...v),Math.max(...v)]};const[u,v]=pr(A),[w,z]=pr(B);if(Math.min(v,z)-Math.max(u,w)<4)return false}return true}
let maskPx;async function conflicts(L,c){await needMask();
  const nm=nameOf,out=[];
  L.forEach((a,i)=>L.slice(i+1).forEach(b=>{if(hit(a,b))out.push(`${nm(a)} touche ${nm(b)} (${(a.z||'').toLowerCase()})`)}));
  L.forEach(a=>{const o=corners(a).filter(([x,y])=>{const X=Math.round(x/4),Y=Math.round(y/4);return X<0||Y<0||X>255||Y>255||maskPx[(Y*256+X)*4+3]<90}).length;if(o>1&&a.k!=='flag')out.push(`${nm(a)} dépasse du tissu (${a.z.toLowerCase()})`)});
  return[...new Set(out)].map(t=>t[0].toUpperCase()+t.slice(1))}

/* ---------- cache et affichage ---------- */
const sig=s=>s?s.length+s.slice(200,260)+s.slice(s.length>>1,(s.length>>1)+80)+s.slice(-60):'';
const cfgKey=c=>JSON.stringify([ELS.map(([e])=>elOn(c,e)?[elPrint(c,e),styOf(c,e),c.pos[e],(c.fonts||{})[e]]:0),c.flag,c.adj,C.BRAND_SIGN,logoW(c),LOGO_DOS,!!c.copied,c.cpSign,allSp(c).map(s=>[s.id,spotsOf(s),s.k||1,s.src.length,s.src.slice(-24)])]);
const raw=i=>S.img.props&&S.img.props[i]||(i===S.choice?S.img.base:null);
const live=()=>HKGen.isReal()&&!S.demoImgs;
const key=(i=S.choice)=>sig(i===S.choice?S.img.base:raw(i))+cfgKey(S);
const last={};let job={};
/* image de la proposition i, avec textes et logos. Si le rendu n'est pas prêt : le dernier connu, puis les balises data-lay sont mises à jour */
function img(i=S.choice){const b=i===S.choice?(S.img.base||raw(i)):raw(i);if(!b||!live()||!/^data:/.test(b))return b;const k=key(i),h=cache.get(k);if(h)return h.url;paint(i);return last[i]&&last[i].b===sig(b)?last[i].url:b}
async function paint(i=S.choice){const b=i===S.choice?(S.img.base||raw(i)):raw(i);if(!b||!live())return null;const k=key(i);let r=cache.get(k);
  if(!r){if(job[k])return job[k];job[k]=compose(b,clone(Object.assign({},S,{img:null,vers:null,photos:null,rPhotos:null}))).finally(()=>delete job[k]);r=await job[k];cache.set(k,r);if(cache.size>10)cache.delete(cache.keys().next().value)}
  if(key(i)!==k)return paint(i);
  last[i]={b:sig(b),url:r.url};document.querySelectorAll(`img[data-lay="${i}"]`).forEach(e=>{if(e.src!==r.url)e.src=r.url});if(i===S.choice&&S.step>=2&&S.step<=3)overlay(r.items);
  if(i===S.choice){over=r.over;sq=r.sq}
  dispatchEvent(new CustomEvent('layready',{detail:{i}}));return r}
const ready=()=>paint().then(r=>r?r.url:(S.img.base||null));
let pT;const soon=()=>{clearTimeout(pT);pT=setTimeout(()=>paint().catch(e=>console.warn(e)),40)};

/* ---------- la tenue devient cliquable : zones libres et éléments à faire glisser ---------- */
const isSp=()=>S.step===3;
function selEl(){let e=S.sel;const A=allSp(S);if(isSp()){if(!/^sp:/.test(e||'')||!A.some(x=>'sp:'+x.id===e))e=A.length?'sp:'+A[A.length-1].id:null}else if(!ELS.some(x=>x[0]===e))e='first';return S.sel=e}
const zonesOf=el=>/^sp:/.test(el)&&(S.sponsors.find(x=>'sp:'+x.id===el)||{}).des?[]:EL_ZONES[kindOf(el)]||[];
const listOf=el=>{if(/^sp:/.test(el)){const s=S.sponsors.find(x=>'sp:'+x.id===el);return s?s.spots:[]}return S.pos[el]};
const zBoxes=z=>ZP[z]?[({top:[PANEL[ZP[z][0]].cx,ZP[z][0]==='jf'?182:112,200,50,0],mid:[768,262,150,130,0],bot:[PANEL[ZP[z][0]].cx,412,200,50,0]})[ZP[z][1]]]:ZONE[z];
const pct=v=>(v/N*100).toFixed(2)+'%';
const boxCss=(cx,cy,w,h,r)=>`left:${pct(cx-w/2)};top:${pct(cy-h/2)};width:${pct(w)};height:${pct(h)};transform:rotate(${r}deg)`;
let shown=[],over=[],sq=1;
function overlay(L){const st=$('#stageImg');if(!st)return;if(L)shown=L;let o=$('#layov');if(!(S.step===2||S.step===3)||!S.gen.prop||!live()){if(o)o.remove();return}
  if(!o){o=document.createElement('div');o.id='layov';st.appendChild(o)}const im=st.querySelector(':scope>img');o.className=im&&im.className||'';
  const ab=$('#layAdv');if(ab&&S.step===2)ab.innerHTML=advice();
  selEl();HKEdit.poser(o,shown)}
const adjOf=(el,z)=>S.adj[el+'|'+z]=Object.assign({u:0,v:0,k:1,r:0},S.adj[el+'|'+z]);
/* chaque élément garde sa place exacte, quoi qu'on ajoute, déplace ou retire ensuite */
function freeze(){for(const it of shown){if(it.k==='maax'||!it.f)continue;const A=adjOf(it.el,it.z);A.P=A.P||[];const suit=()=>{if(it.dy||it.dx){const q=A.P[it.bi],s=it.ds||1;q.x+=it.dx;q.y+=it.dy;q.w*=s;q.h*=s;it.dx=it.dy=0;it.ds=1}};if(A.P[it.bi]){suit();continue}const f=it.f,Z=ZONE[it.z],lim=ZP[it.z]?228:Z&&it.k!=='flag'?(Math.abs(f.r-f.a)>45?Z[0][3]:Z[0][2]):f.w;A.P[it.bi]={x:f.x,y:f.y,w:Math.max(f.w,lim)/f.m,h:f.h/f.m,r:f.r,a:f.a};suit()}}
const onFabric=(x,y)=>{if(!maskPx)return true;const X=Math.round(x/4),Y=Math.round(y/4);return X>=0&&Y>=0&&X<256&&Y<256&&maskPx[(Y*256+X)*4+3]>=90};
const needMask=async()=>{if(maskPx)return;const T=await tpl(),k=cv(256),x=k.getContext('2d');x.drawImage(T.mask,0,0,256,256);maskPx=x.getImageData(0,0,256,256).data};
/* conseils de couleur pour le texte réglé, lus sur la tenue à l'endroit choisi */
const cur=el=>shown.find(x=>x.el===el&&x.z===S.selZ&&x.bg)||shown.find(x=>x.el===el&&x.bg);
const colOf=el=>{const s=styOf(S,el),i=cur(el);return s.auto&&i&&i.col?i.col:{color:s.color,ocol:s.ocol}};
function advice(){const el=S.sel,i=cur(el);if(!i)return'';return HKColors.adviceHTML(i.bg,HKColors.advise(i.bg,{pour:'texte'}),c=>`data-adv="${c.hex}" data-advo="${c.out}" data-advm="${c.must?1:0}" aria-pressed="${colOf(el).color===c.hex}"`,true)+(styOf(S,el).auto?'':'<button type="button" class="lnk" data-advauto="1">Revenir à la couleur automatique</button>')}
const toggle=(el,z)=>{const L=listOf(el);if(!L)return;if(L.includes(z)){HKEdit.partir(el,z);L.splice(L.indexOf(z),1);delete S.adj[el+'|'+z];if(S.selZ===z)S.selZ=null}else{L.push(z);S.selZ=z}};
return{plan,refit,busyAt,fabric,sponsorArt,onlyPanels,crop,hasMagenta,advice,colOf,compose,items,conflicts,img,paint,ready,soon,key,overlay,selEl,zonesOf,listOf,toggle,adjOf,moved,freeze,settle,hit,corners,onFabric,needMask,nameOf,kindOf,zBoxes,boxCss,pct,TORSO,NECK,ZP,SIZE,FRONT,BUSY,brandItems,brandFor,signTxt:()=>signsAt().map(s=>SIGNS[s]).join(' et '),logoW,LOGO_MIN,readZone,zonePx,wanted,allSp,cfgKey,sig,live,load,cv,ZONE,PANEL,get shown(){return shown},get over(){return over},get sq(){return sq}}})();
const layImg=i=>LAY.img(i);

/* ---------- réglages d'un élément posé : taille, rotation, remise en place ---------- */
function layCtl(el){const L=LAY.listOf(el)||[];if(!L.length)return '';let z=S.selZ;if(!L.includes(z))z=S.selZ=L[0];
  return `<div class="lctl"><div class="lctl-h"><b>Réglages sur la tenue</b>${L.length>1?`<select id="selZ" aria-label="Emplacement à régler">${L.map(q=>`<option${q===z?' selected':''}>${q}</option>`).join('')}</select>`:`<span class="note">${esc(z)}</span>`}</div>
  <div class="lbtn"><button type="button" class="chip" data-lact="-" aria-label="Réduire">−</button><button type="button" class="chip" data-lact="+" aria-label="Agrandir">+</button><button type="button" class="chip" data-lact="l" aria-label="Tourner à gauche">↺</button><button type="button" class="chip" data-lact="r" aria-label="Tourner à droite">↻</button><button type="button" class="chip" data-lact="0">Remettre en place</button><button type="button" class="chip" data-lact="x">Retirer d’ici</button></div>
  <p class="note" style="margin:0">Ou fais-le glisser directement sur l’image. Rien d’autre ne bouge.</p></div>`}
const layChips=el=>{const on=LAY.listOf(el)||[],Z=LAY.zonesOf(el);return ZGROUPS.map(([g,l])=>[g,l.filter(z=>Z.includes(z))]).filter(x=>x[1].length).map(([g,l])=>`<span class="note" style="display:block;margin-top:8px">${g}</span><div class="chips">${l.map(z=>`<button type="button" class="chip${on.includes(z)?' on':''}" data-lz="${esc(z)}" aria-pressed="${on.includes(z)}">${esc(z)}</button>`).join('')}</div>`).join('')};
const layWarn=()=>`<div id="layWarn" class="lwarn" hidden></div>`;
/* un texte passe sur le dessin : le client peut faire redessiner la tenue autour, jamais automatiquement (une génération) */
const layAdapt=()=>`<div id="layAdapt" class="lwarn ladapt" hidden></div>`;
addEventListener('layready',e=>{const b=document.getElementById('layAdapt');if(!b||e.detail.i!==S.choice)return;const L=S.copied?[]:[...new Set(LAY.over.map(x=>x.name))],q=!S.copied&&LAY.sq<.8,can=q||LAY.over.some(x=>AT[x.z]);b.hidden=!L.length&&!q;
  b.innerHTML=b.hidden?'':`<b>${L.length?`Le dessin passe sous ${esc(L.length>1?L.slice(0,-1).join(', ')+' et '+L[L.length-1]:L[0])}`:'Ton dessin est resserré sous tes textes'}</b>${can?'<p class="note">Le studio peut le redessiner autour de tes textes, avec de belles proportions. Tous les éléments de ta tenue restent, et l’ancienne version est gardée.</p><button type="button" class="btn sm" id="adaptGo">Adapter le design autour de mes textes</button>':'<p class="note">Rien n’est effacé. Pour mieux voir ton dessin, réduis le texte ou choisis une autre place.</p>'}`});
addEventListener('layready',async()=>{const w=document.getElementById('layWarn');if(!w)return;const L=await LAY.conflicts(LAY.shown,S);const v=document.getElementById('layWarn');if(!v)return;v.hidden=!L.length;v.innerHTML=L.length?`<b>À vérifier sur l’image</b><ul>${L.slice(0,4).map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''});
const COLSW=(sel,attr)=>`<div class="swatches">${COLORS.map(c=>`<button type="button" class="sw${sel===c[1]?' on':''}" ${attr}="${c[1]}" style="--c:${c[1]}" aria-label="${c[0]}" title="${c[0]}" aria-pressed="${sel===c[1]}"></button>`).join('')}<label class="swx" title="Autre couleur"><input type="color" ${attr}x value="${/^#[0-9a-f]{6}$/i.test(sel)?sel:'#ffffff'}" aria-label="Autre couleur"><span>Autre</span></label></div>`;

/* ---------- étape 3 : personnalisation ---------- */
function layStep2(){const el=LAY.selEl();fTab=el;const s=styOf(S,el),lab=ELS.find(e=>e[0]===el)[1],has=!!elText(S,el);
  const D=S.cpTxt||[],F=(id,k,l,ph,mx,num)=>`<label class="f">${l} <input type="text"${D.includes(k)?' disabled':''} id="${id}" data-el="${k}" maxlength="${mx}" value="${esc(S[id])}" autocomplete="off"${num?' inputmode="numeric"':''} placeholder="${ph}"></label>`;
  return `<span class="lbl">Étape 3 sur 7</span><h2>Personnalisation</h2><p class="sub">Tape tes textes : ils se posent tout de suite sur ta tenue. Le dessin, lui, ne change plus.</p>
    <div class="box typo"><div class="three">${F('name','first','Prénom','ex. Noah',14)}${F('last','last','Nom','ex. Leroy',16)}${F('nick','nick','Surnom','ex. La Fusée',16)}${F('num','num','Numéro','ex. 07',3,1)}${F('brand','team','Nom de team','ex. MX Team 77',18)}
      ${HKFlags.field()}</div>
    ${D.length?`<p class="cpw">${D.map(k=>esc(elPrint(S,k))).join(', ')} : déjà dans le dessin, recopié de ta photo. <button type="button" class="lnk" id="cpFix">Le changer</button></p>`:''}
    <div role="group" aria-label="Places du numéro"><b style="font-size:14px">Ton numéro est en grand dans le dos. Tu le veux aussi ailleurs&nbsp;?</b><div class="chips">${[['Devant du maillot','Devant'],['Hanche','Sur le pantalon']].map(([z,l])=>{const on=S.pos.num.includes(z);return `<button type="button" class="chip${on?' on':''}" data-numz="${z}" aria-pressed="${on}">${on?'✓':'+'} ${l}</button>`}).join('')}</div></div>
    <div><b style="font-size:14px">Règle chaque texte</b><div class="etabs" role="tablist">${ELS.map(([k,l])=>`<button type="button" role="tab" class="chip${k===el?' on':''}" data-etab="${k}" aria-selected="${k===el}">${l}</button>`).join('')}</div></div>
    ${D.includes(el)?`<p class="note">${lab} : déjà dans le dessin.</p>`:has?`<label class="sib"><input type="checkbox" id="elOn"${s.off?'':' checked'}> <span>${lab} sur la tenue</span></label>${s.off?'':`
    <div><b style="font-size:14px">Où&nbsp;?</b><p class="note" style="margin:2px 0 0">Touche un + sur l’image, ou choisis ici.</p>${layChips(el)}</div>${layCtl(el)}${layWarn()}
    <div><b style="font-size:14px">Couleur</b><div id="layAdv">${LAY.advice()}</div>${COLSW(LAY.colOf(el).color,'data-ec')}</div>
    <div><label class="sib"><input type="checkbox" id="elOut"${s.outline?' checked':''}> <span><b>Contour</b></span></label>${s.outline?COLSW(LAY.colOf(el).ocol,'data-eo'):''}</div>
    <div class="rngs">${s.outline?`<label class="f">Épaisseur du contour <input type="range" data-er="ow" min=".3" max="2.4" step=".1" value="${s.ow}"></label>`:''}<label class="f">Taille <input type="range" data-er="k" min=".5" max="1.6" step=".05" value="${s.k}"></label><label class="f">Inclinaison <input type="range" data-er="slant" min="-20" max="25" step="1" value="${s.slant}"></label></div>
    <div><b style="font-size:14px">Effet</b><div class="chips">${[['','Aucun'],['ombre','Ombre'],['double','Double contour']].map(([k,l])=>`<button type="button" class="chip${s.fx===k?' on':''}" data-efx="${k}" aria-pressed="${s.fx===k}">${l}</button>`).join('')}</div></div>
    <button type="button" class="btn g sm" id="styAll">Même style pour tous les textes</button>`}`:`<p class="note">Écris un ${lab.toLowerCase()} au-dessus pour le régler. Vide = rien sur la tenue.</p>`}
    ${fontPicker()}</div>
    ${layAdapt()}
    <div class="nav2">${back(1)}<button class="btn" type="button" data-go="3">Suivant</button></div>`}

/* ---------- étape 4 : sponsors ---------- */
function layStep3(){const all=sponsorsAll(),el=LAY.selEl();
  return `<span class="lbl">Étape 4 sur 7</span><h2>Tes sponsors</h2><p class="sub">Les logos du club, du garage, de la famille. Ils sont posés tels quels, depuis ton fichier : jamais redessinés, jamais déformés.</p>
    <div class="box">${HKPreuves.recherche()}<label class="drop" data-kind="sp">Déposer des logos (PNG, SVG, JPG)<input type="file" id="spFile" accept="image/png,image/svg+xml,image/jpeg,image/webp" multiple></label>
    <div class="spl">${all.map((sp,i)=>{const me='sp:'+sp.id===el;return `<div class="spw${me?' on':''}"><div class="sp"><button type="button" class="th" data-sps="${esc(sp.id)}" aria-label="Régler ${esc(sp.name)}"><img src="${sp.src}" alt=""></button><button type="button" class="spn" data-sps="${esc(sp.id)}" aria-expanded="${me}"><b>${esc(sp.name)}</b><small>${sp.des?'Dans le dessin : '+esc(HKCopie.visages(sp)):sp.spots.length?esc(sp.spots.join(', ')):'<span class="ko">Pas encore placé</span>'}</small>${HKPreuves.mini(sp)?`<small>${HKPreuves.mini(sp)}</small>`:''}</button><button class="x" type="button" data-rms="${i}" aria-label="Retirer ${esc(sp.name)}">✕</button></div>
      ${me?`<div class="spx">${HKPreuves.versions(sp)?`<div><b style="font-size:14px">Couleur du logo</b>${HKPreuves.versions(sp)}</div>`:''}${HKPreuves.carte(sp)}${sp.des?'<p class="note" style="margin:0">Ce logo vient de ta photo. Il est recopié à la même place que sur ta tenue.</p>':`<div><b style="font-size:14px">Où&nbsp;?</b><p class="note" style="margin:2px 0 0">Un ou plusieurs emplacements : touche un + sur l’image, ou choisis ici.</p>${layChips(el)}</div>${layCtl(el)}<div class="lbtn">${sp.ok||sp.off||sp.lettres?'':'<button type="button" class="chip" id="spCut">Enlever le fond uni</button>'}${sp.src0?'<button type="button" class="chip" id="spUncut">Remettre le fond</button>':''}<button type="button" class="chip" id="spDup">Dupliquer ce logo</button></div>${layWarn()}`}</div>`:''}</div>`}).join('')||'<p class="note">Aucun logo : pas de souci, la tenue sera sans sponsor.</p>'}</div>
    ${S.copied&&S.cpSign?'<p class="note">Ta tenue est recopiée telle quelle : notre logo est donc tout petit, là où le tissu est uni.</p>':`<p class="note">Sur la poitrine, le nom de ta team passe en premier, puis tes sponsors. ${esc(C.SITE||C.BRAND)} signe ton maillot toujours aux mêmes endroits : ${esc(LAY.signTxt())}. Son logo est aussi en grand à l’arrière du pantalon.</p>`}
    ${S.copied&&S.cpSign||LAY.brandItems(Object.assign({},S,{logoK:1})).some(x=>x.sg==='col'&&x.w>LAY.logoW({})+1)?'':`<div class="lbtn" role="group" aria-label="Taille du logo ${esc(C.LOGO_NAME||C.BRAND)}"><b style="font-size:14px;flex-basis:100%">Logo ${esc(C.LOGO_NAME||C.BRAND)}</b>${[[1,'Grand'],[1.2,'Encore plus grand']].map(([k,t])=>`<button type="button" class="chip${(S.logoK>1)===(k>1)?' on':''}" data-logok="${k}" aria-pressed="${(S.logoK>1)===(k>1)}">${t}</button>`).join('')}</div>`}
    ${layAdapt()}
    ${all.length?`<div class="decl"><b>Autorisation des sponsors</b><p>Tu peux mettre les vrais logos de tes sponsors, si ton pilote est réellement sponsorisé par eux. Pour ça, on te demande de le déclarer :</p>${HKPreuves.on&&all.some(x=>x.marque)?`<p>Pour une grande marque, tu signeras aussi une déclaration à son nom avant de payer. ${HKPreuves.PAS}</p>`:''}
    <p class="decl-t">« Je déclare être autorisé(e) par chacun des sponsors ci-dessus à reproduire leur logo sur cette tenue, pour l’usage de mon pilote. Je le prouverai si ${esc(C.SITE||C.BRAND)} ou l’atelier me le demande, et je prends à ma charge toute réclamation d’un titulaire de ces logos. Sans cette autorisation, la tenue ne peut pas être fabriquée avec ces logos. »</p>
    <label class="f">Ton prénom et ton nom (signature) <input type="text" id="spSign" maxlength="60" autocomplete="name" value="${esc(S.spSign)}" placeholder="ex. Camille Leroy"></label>
    <label class="consent"><input type="checkbox" id="spRights"${S.spRights?' checked':''}> Je signe cette déclaration.</label></div>`:''}</div>
    <div class="nav2">${back(2)}<button class="btn" type="button" data-go="4">${all.length?'Suivant':'Continuer sans sponsor'}</button></div>`}

/* ---------- annuler, rétablir, avant / après, copie ---------- */
const HIST=(()=>{let past=[],next=[],cur=null,t=0,mute=false;
  const FK=['copied','cpSign','cpTxt','name','last','nick','num','brand','flag','fonts','fontSame','sty','pos','adj','lock','choice','logoK'];
  const shot=()=>{const o={};FK.forEach(k=>o[k]=clone(S[k]===undefined?null:S[k]));o.sponsors=S.sponsors.map(x=>Object.assign({},x,{spots:x.spots.slice()}));o.props=S.img.props.slice();o.base=S.img.base;o.vers=Object.fromEntries(Object.entries(S.vers).map(([k,v])=>[k,v.slice()]));o.vcur=Object.assign({},S.vcur);
    o.key=JSON.stringify(FK.map(k=>o[k]))+o.sponsors.map(x=>x.id+x.spots+(x.k||1)+(x.v||'')+x.src.length).join()+o.props.map(LAY.sig).join()+LAY.sig(o.base);return o};
  const put=o=>{FK.forEach(k=>S[k]=clone(o[k]));S.sponsors=o.sponsors.map(x=>Object.assign({},x,{spots:x.spots.slice()}));S.img.props=o.props.slice();S.img.base=o.base;S.vers=Object.fromEntries(Object.entries(o.vers).map(([k,v])=>[k,v.slice()]));S.vcur=Object.assign({},o.vcur);S.gen.kid=false};
  return{track(){if(mute||!S.gen||!S.gen.prop||!S.img.base){if(S.gen&&!S.gen.prop){past=[];next=[];cur=null}return}const o=shot();if(!cur){cur=o;return}if(o.key===cur.key)return;
      /* une frappe continue = une seule étape */if(Date.now()-t>900||!past.length)past.push(cur);t=Date.now();cur=o;next=[];if(past.length>40)past.shift();this.ui()},
    go(d){const A=d<0?past:next,B=d<0?next:past;if(!A.length)return;const o=A.pop();B.push(cur);cur=o;mute=true;put(o);save();mute=false;t=0;renderStudio();toast(d<0?'Dernière modification annulée':'Modification rétablie')},
    get prev(){return past[past.length-1]},can:()=>[past.length>0,next.length>0],
    ui(){const[a,b]=this.can();$$('[data-hist="-1"],[data-ab]').forEach(x=>x.disabled=!a);$$('[data-hist="1"]').forEach(x=>x.disabled=!b)}}})();
let abOn=false;
async function layAB(on){abOn=on;const i=$('#stageImg img[data-lay="'+S.choice+'"]');$$('[data-ab]').forEach(b=>{b.classList.toggle('on',on);b.textContent=on?'Voir maintenant':'Avant / après'});if(!i)return;
  if(!on){i.src=layImg(S.choice);$('#stageBadge').textContent=badgeTxt();return}const p=HIST.prev;if(!p)return;const r=await LAY.compose(p.base,p);if(!abOn)return;i.src=r.url;$('#stageBadge').textContent='Avant'}
const layHist=()=>{const[a,b]=HIST.can();return `<div class="lhist"><button type="button" class="chip" data-hist="-1"${a?'':' disabled'}>↶ Annuler</button><button type="button" class="chip" data-hist="1"${b?'':' disabled'}>↷ Rétablir</button><button type="button" class="chip" data-ab${a?'':' disabled'}>Avant / après</button><button type="button" class="chip" id="layDup">Garder une copie</button></div>`};
/* sous l'image, étapes 3 et 4 ; dans layTools() à l'étape 2 */
function layStage(){abOn=false;$('#v-studio .studio').classList.toggle('sedit',S.step===2||S.step===3);let h=$('#layHist');const on=S.gen.prop&&LAY.live()&&(S.step===2||S.step===3);if(!on){if(h)h.remove();LAY.overlay();return}
  if(!h){h=document.createElement('div');h.id='layHist'}
  /* téléphone : seule l'image reste collée en haut, la barre défile avec la page pour laisser voir les réglages */
  const st=$('#v-studio .stage'),tel=matchMedia('(max-width:900px)').matches;if(tel?h.previousElementSibling!==st:h.parentNode!==st)tel?st.after(h):st.insertBefore(h,st.querySelector(':scope>.cap'));h.innerHTML=HKEdit.barre(layHist());LAY.overlay([]);LAY.paint().catch(e=>console.warn(e))}

/* ---------- étape 2 : outils sans nouvelle génération ---------- */
let rcA=null,rcP=null,rcFor='';
const MIXV=[['jf','Devant du maillot'],['jb','Dos du maillot'],['p','Pantalon'],['g','Gants']];
function layTools(){if(!LAY.live()||!S.gen.prop)return '';const L=propList(),V=S.vers[S.choice]||[];
  if(rcFor!==LAY.sig(S.img.base)){rcFor=LAY.sig(S.img.base);rcP=rcA=null;layPalette(S.img.base).then(p=>{rcP=p;const b=$('#rcBox');if(b)b.innerHTML=rcHTML()}).catch(()=>{})}
  return `<div class="box ltools">${layHist()}${V.length>1&&(S.vcur[S.choice]??V.length-1)!==0?'<button type="button" class="lnk" data-ver="0">Revenir à la version originale</button>':''}
    <details><summary>Changer une couleur, sans toucher au reste</summary><div id="rcBox">${rcHTML()}</div></details>
    ${L.length>1?`<details><summary>Mélanger les propositions</summary><p class="note">Prends chaque pièce dans la proposition que tu préfères.</p><div class="mixg">${MIXV.map(([k,l])=>`<label class="f">${l} <select data-mix="${k}">${L.map(i=>`<option value="${i}"${i===S.choice?' selected':''}>${esc(propName(i))}</option>`).join('')}</select></label>`).join('')}</div><button type="button" class="btn g sm" id="mixGo">Mélanger</button>
      <label class="f" style="margin-top:12px">Ou garde ces motifs avec les couleurs de <select id="mixCol">${L.filter(i=>i!==S.choice).map(i=>`<option value="${i}">${esc(propName(i))}</option>`).join('')}</select></label><button type="button" class="btn g sm" id="mixColGo">Prendre ces couleurs</button></details>`:''}
    ${S.copied?'':`<details><summary>3 variantes de cette tenue</summary><p class="note">On garde ce qui fait son style, et on t’en dessine trois nouvelles versions.</p><button type="button" class="btn g sm" id="varGo">Dessiner 3 variantes</button></details>`}</div>`}
const hx=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
function rcHTML(){if(!rcP)return '<p class="note">Lecture des couleurs…</p>';
  return `<p class="note">1. Touche la couleur à remplacer</p><div class="swatches">${rcP.map((p,i)=>`<button type="button" class="sw${rcA===i?' on':''}" data-rca="${i}" style="--c:${p.hex}" aria-label="Couleur ${i+1} de la tenue" aria-pressed="${rcA===i}"></button>`).join('')}</div>
  ${rcA!==null?`<p class="note">2. Choisis la nouvelle</p><div class="swatches">${KCOLS.map(c=>`<button type="button" class="sw" data-rcb="${c[1]}" style="--c:${c[1]}" aria-label="${c[0]}" title="${c[0]}"></button>`).join('')}<label class="swx"><input type="color" data-rcbx value="#7a1022" aria-label="Autre couleur"><span>Autre</span></label></div>`:''}`}
/* couleurs dans l'espace OKLab : on change la teinte en gardant les ombres et les plis */
const s2l=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)},l2s=v=>255*(v<=.0031308?12.92*v:1.055*Math.pow(Math.max(0,v),1/2.4)-.055);
const LUTs=Float32Array.from({length:256},(_,i)=>s2l(i));
const lab=(r,g,b)=>{r=LUTs[r];g=LUTs[g];b=LUTs[b];const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]};
const unlab=(L,a,b)=>{const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return[l2s(4.0767416621*l-3.3077115913*m+.2309699292*s),l2s(-1.2684380046*l+2.6097574011*m-.3413193965*s),l2s(-.0041960863*l-.7034186147*m+1.7076147010*s)]};
const smooth=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
const hueD=(a,b)=>{const d=Math.abs(a-b)%(2*Math.PI);return d>Math.PI?2*Math.PI-d:d};
async function layPx(src,n){const i=await LAY.load(src),m=await LAY.load('img/template-mask.png'),c=LAY.cv(n),x=c.getContext('2d',{willReadFrequently:true}),k=LAY.cv(n),y=k.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,n,n);y.drawImage(m,0,0,n,n);return{c,x,d:x.getImageData(0,0,n,n),m:y.getImageData(0,0,n,n).data}}
async function layPalette(src){const{d,m}=await layPx(src,160),p=d.data,H=Array.from({length:24},()=>[0,0,0,0]),G=[[0,0,0,0],[0,0,0,0],[0,0,0,0]];let n=0;
  for(let i=0;i<p.length;i+=4){if(m[i+3]<250)continue;n++;const[L,a,b]=lab(p[i],p[i+1],p[i+2]),C=Math.hypot(a,b);const q=C>.045?H[Math.floor((Math.atan2(b,a)+Math.PI)/(2*Math.PI)*23.999)]:G[L<.38?0:L<.78?1:2];q[0]++;q[1]+=L;q[2]+=a;q[3]+=b}
  const out=[];const h=H.map((q,i)=>({i,n:q[0]}));for(const{i}of h.slice().sort((a,b)=>b.n-a.n)){const q=[0,0,0,0];for(const j of[-1,0,1]){const r=H[(i+j+24)%24];r.forEach((v,k)=>q[k]+=v);H[(i+j+24)%24]=[0,0,0,0]}if(q[0]>n*.015)out.push(q)}
  G.forEach(q=>q[0]>n*.04&&out.push(q));
  const hq=q=>Math.atan2(q[3],q[2]),cr=q=>Math.hypot(q[2],q[3])/q[0]>.045;/* les mélanges entre deux couleurs voisines ne comptent pas */
  return out.sort((a,b)=>b[0]-a[0]).filter((q,i,A)=>!cr(q)||!A.slice(0,i).some(o=>cr(o)&&hueD(hq(o),hq(q))<.75&&q[0]<Math.max(n*.08,o[0]*.35))).slice(0,6).map(q=>{const L=q[1]/q[0],a=q[2]/q[0],b=q[3]/q[0],C=Math.hypot(a,b);return{L,a,b,C,hue:Math.atan2(b,a),neutral:C<=.045,hex:hx(unlab(L,a,b))}})}
/* remplace une couleur de la tenue par une autre : aucun motif ne change, aucune génération */
async function layRecolor(src,from,hex){const{c,x,d,m}=await layPx(src,1024),p=d.data,T=lab(...[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
  for(let i=0;i<p.length;i+=4){if(m[i+3]<8)continue;const[L,a,b]=lab(p[i],p[i+1],p[i+2]),C=Math.hypot(a,b);let w;
    if(from.neutral)w=(1-smooth(.03,.07,C))*(1-smooth(.14,.3,Math.abs(L-from.L)));else w=smooth(.012,.05,C)*(1-smooth(.3,.62,hueD(Math.atan2(b,a),from.hue)));
    if(w<.01)continue;w*=m[i+3]/255;const r=from.neutral?1:Math.min(1.25,C/from.C),L2=Math.max(0,Math.min(1,T[0]+(L-from.L)*.85));const q=unlab(L+(L2-L)*w,a+(T[1]*r-a)*w,b+(T[2]*r-b)*w);p[i]=q[0];p[i+1]=q[1];p[i+2]=q[2]}
  x.putImageData(d,0,0);return c.toDataURL('image/jpeg',.93)}
/* pièces prises dans plusieurs propositions : toutes sur le même gabarit, elles se raccordent au pixel */
async function layMix(pick){const c=LAY.cv(1024),x=c.getContext('2d'),R={jf:[[0,0,530,482]],jb:[[530,0,494,482]],p:[[0,482,1024,542]],g:[[438,498,172,146]]};
  for(const k of['jf','jb','p','g']){const im=await LAY.load(S.img.props[pick[k]]);const s=im.naturalWidth/1024;R[k].forEach(([a,b,w,h])=>x.drawImage(im,a*s,b*s,w*s,h*s,a,b,w,h))}return c.toDataURL('image/jpeg',.94)}
/* nouvelle version du dessin affiché : les textes et logos restent en place */
function pushVer(img,label){const prev=S.img.base;S.img.base=img;S.img.props[S.choice]=img;const V=S.vers[S.choice]=(S.vers[S.choice]&&S.vers[S.choice].length?S.vers[S.choice]:[prev]);V.push(img);if(V.length>8)V.splice(1,1);S.vcur[S.choice]=V.length-1;S.gen.kid=false;addGal(img,label)}

/* ---------- commandes ---------- */
document.addEventListener('click',async e=>{if(!studioOn())return;const t=e.target.closest('button');if(!t||t.disabled)return;const D=t.dataset,up=()=>{S.gen.kid=false;save();renderStudio()};
  if(D.hist){HIST.go(+D.hist);return}
  if(D.ab!==undefined){layAB(!abOn);return}
  if(t.id==='layDup'){const u=await LAY.ready();addGal(u,'Copie de ta tenue',{base:S.img.base,cfg:layCfg()});toast('Copie gardée dans ta galerie : tu peux faire tous tes essais');return}
  if(D.etab){HKEdit.lacher();S.sel=D.etab;S.selZ=null;save();renderStudio();return}
  if((D.lz||D.lact)&&HKEdit.bloque())return;
  if(D.numz){if(HKEdit.bloque())return;if(!elText(S,'num')){toast('Écris d’abord ton numéro');const i=$('#num');if(i)i.focus();return}HKEdit.lacher();const z=D.numz,add=!S.pos.num.includes(z),two=add&&NUMFRONT.includes(z)&&S.pos.num.some(q=>NUMFRONT.includes(q));S.sel='num';S.selZ=null;S.sty.num=Object.assign(styOf(S,'num'),{off:false});LAY.toggle('num',z);if(two)toast('Un seul numéro devant : je l’ai déplacé');up();return}
  if(D.lz){const el=LAY.selEl();if(!el)return;HKEdit.lacher();const two=el==='num'&&NUMFRONT.includes(D.lz)&&S.pos.num.some(z=>z!==D.lz&&NUMFRONT.includes(z));LAY.toggle(el,D.lz);if(two)toast('Un seul numéro devant : je l’ai déplacé');up();return}
  if(D.lact){const el=LAY.selEl(),z=S.selZ;if(!el||!z)return;if(D.lact==='x'){LAY.toggle(el,z);up();return}if(D.lact==='0'){HKEdit.remettre(el,z);up();return}const A=LAY.adjOf(el,z);if(D.lact==='-')A.k=Math.max(.3,A.k/1.12);if(D.lact==='+')A.k=Math.min(3,A.k*1.12);if(D.lact==='l')A.r-=5;if(D.lact==='r')A.r+=5;up();return}
  const st=()=>S.sty[S.sel]=styOf(S,S.sel);
  /* un choix du client remplace le réglage automatique, en gardant l'autre couleur affichée */
  const own=o=>{const c=LAY.colOf(S.sel);Object.assign(st(),c,{auto:false},o)};
  if(D.adv){own(Object.assign({color:D.adv,ocol:D.advo},D.advm==='1'?{outline:true}:null));up();return}if(D.advauto){st().auto=true;S.sty[S.sel].color=STY_DEF.color;S.sty[S.sel].ocol=STY_DEF.ocol;up();return}
  if(D.ec){own({color:D.ec});up();return}if(D.eo){own({ocol:D.eo});up();return}if(D.efx!==undefined){st().fx=D.efx;up();return}
  if(t.id==='styAll'){const s=styOf(S,S.sel),f=S.fonts[S.sel];ELS.forEach(([k])=>{S.sty[k]=Object.assign({},s,{off:styOf(S,k).off,k:styOf(S,k).k});S.fonts[k]=f});up();toast('Même style partout');return}
  if(D.sps){HKEdit.lacher();S.sel='sp:'+D.sps;S.selZ=null;save();renderStudio();return}
  const cur=()=>S.sponsors.find(x=>'sp:'+x.id===S.sel);
  if(t.id==='spDup'){const x=cur();if(!x)return;const used=new Set(LAY.wanted(S).map(w=>w.z)),n=Object.assign({},x,{id:newId(),spots:[SPOTS.find(z=>!used.has(z))||'Bas du dos']});S.sponsors.push(n);S.sel='sp:'+n.id;S.selZ=null;up();return}
  if(t.id==='spCut'){const x=cur();if(!x)return;const r=await cutBg(x.src);if(!r){toast('Le fond n’est pas uni : l’atelier le détourera');return}x.src0=x.src;x.src=r;x.ok=true;up();return}
  if(D.logok){S.logoK=+D.logok;up();return}
  if(t.id==='spUncut'){const x=cur();if(!x)return;x.src=x.src0;delete x.src0;x.ok=false;up();return}
  if(D.rca!==undefined){rcA=+D.rca;$('#rcBox').innerHTML=rcHTML();return}
  if(D.rcb){doRecolor(D.rcb);return}
  if(t.id==='mixGo'){const p={};$$('[data-mix]').forEach(s=>p[s.dataset.mix]=+s.value);if(new Set(Object.values(p)).size===1){toast('Choisis au moins deux propositions différentes');return}pushVer(await layMix(p),'Mélange');S.retouches.push('mélange : '+MIXV.map(([k,l])=>l+' '+propName(p[k])).join(', '));up();toast('Mélange prêt');return}
  if(t.id==='adaptGo'){if(!credit())return;runGen(MS.ret,async()=>{pushVer(await genAdapt(),'Design adapté aux textes');S.nGen=(S.nGen||0)+1;useCredit();S.retouches.push('design adapté autour des textes')});return}
  if(t.id==='mixColGo'){if(!credit())return;const k=+$('#mixCol').value,im=S.img.props[k];runGen(MS.ret,async()=>{pushVer(await genMixCol(im),'Mélange de couleurs');S.nGen=(S.nGen||0)+1;useCredit();S.retouches.push('couleurs de '+propName(k))});return}
  if(t.id==='varGo'){if(!credit())return;S.quizSkip=true;runGen(MS.prop,async real=>{keepImg=S.img.base;keepVar=true;try{await genProps(real)}finally{keepImg=null;keepVar=false}S.gen.prop=true;S.gen.kid=false});return}
});
async function doRecolor(hex){const f=rcP&&rcP[rcA];if(!f)return;try{const im=await layRecolor(S.img.base,f,hex);pushVer(im,'Couleur changée');const c=ALLCOLS.find(q=>q[1]===hex);S.retouches.push('couleur '+f.hex+' remplacée par '+(c?c[0]:hex));rcA=null;save();renderStudio();toast('Couleur changée, le reste est identique')}catch(e){console.warn(e);toast('Impossible de changer cette couleur')}}
document.addEventListener('input',e=>{if(!studioOn())return;const t=e.target,D=t.dataset,st=()=>S.sty[S.sel]=styOf(S,S.sel);
  if(t.id==='nick')S.nick=t.value;
  if(D.el){S.gen.kid=false;const w=S.sel!==D.el;S.sel=D.el;if(S.step===2&&(w||!elText(S,D.el)!==!$('#elOn'))){save();const p=t.selectionStart;renderStudio();const n=$('#'+t.id);if(n){n.focus({preventScroll:true});try{n.setSelectionRange(p,p)}catch(_){}}return}}
  if(D.er){st()[D.er]=+t.value;S.gen.kid=false}
  if(D.ecx!==undefined||D.eox!==undefined){const c=LAY.colOf(S.sel);Object.assign(st(),c,{auto:false},D.ecx!==undefined?{color:t.value}:{ocol:t.value})}
  if(D.el||D.er||D.ecx!==undefined||D.eox!==undefined){save();LAY.soon()}});
document.addEventListener('change',e=>{if(!studioOn())return;const t=e.target,st=()=>S.sty[S.sel]=styOf(S,S.sel),up=()=>{S.gen.kid=false;save();renderStudio()};
  if(t.id==='elOn'){st().off=!t.checked;up()}if(t.id==='elOut'){st().outline=t.checked;up()}
  if(t.id==='selZ'){HKEdit.lacher();S.selZ=t.value;save();renderStudio()}
  if(t.dataset.rcbx!==undefined)doRecolor(t.value);
  if(t.dataset.ecx!==undefined||t.dataset.eox!==undefined)up()});
document.addEventListener('click',e=>{if(e.target.closest('[data-zv]'))setTimeout(()=>LAY.overlay(),0)});
/* fond uni d'un logo rendu transparent depuis les bords, sans toucher à l'intérieur */
async function cutBg(src){const i=await LAY.load(src),w=i.naturalWidth,h=i.naturalHeight,c=LAY.cv(w,h),x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,w,h),p=d.data,at=(X,Y)=>(Y*w+X)*4,k=[at(0,0),at(w-1,0),at(0,h-1),at(w-1,h-1)],R=[0,1,2].map(j=>p[k[0]+j]),D=a=>Math.abs(p[a]-R[0])+Math.abs(p[a+1]-R[1])+Math.abs(p[a+2]-R[2]);
  if(k.some(a=>D(a)>45))return null;const seen=new Uint8Array(w*h),q=[];for(let X=0;X<w;X++)q.push(X,(h-1)*w+X);for(let Y=0;Y<h;Y++)q.push(Y*w,Y*w+w-1);let n=0;
  while(q.length){const a=q.pop();if(seen[a])continue;seen[a]=1;const v=D(a*4);if(v>90)continue;p[a*4+3]=v>45?Math.round((v-45)/45*255):0;n++;if(v>45)continue;const X=a%w;if(X)q.push(a-1);if(X<w-1)q.push(a+1);if(a>=w)q.push(a-w);if(a<w*(h-1))q.push(a+w)}
  if(n>w*h*.97)return null;x.putImageData(d,0,0);if(Math.min(...R)<235)return c.toDataURL('image/png');
  /* fond blanc : le logo est rogné à son dessin et garde un liseré blanc, pour rester lisible sur une tenue foncée */
  let x0=w,y0=h,x1=0,y1=0;for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++)if(p[at(X,Y)+3]>128){if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y}
  if(x1<=x0||y1<=y0)return null;
  const W=x1-x0+1,H=y1-y0+1,r=Math.max(2,Math.round(Math.max(W,H)*.012)),f=LAY.cv(W,H),y=f.getContext('2d'),o=LAY.cv(W+2*r,H+2*r),z=o.getContext('2d');
  y.drawImage(c,-x0,-y0);y.globalCompositeOperation='source-in';y.fillStyle='#fff';y.fillRect(0,0,W,H);
  for(let t=0;t<32;t++)z.drawImage(f,r+Math.cos(t*Math.PI/16)*r,r+Math.sin(t*Math.PI/16)*r);z.drawImage(c,r-x0,r-y0);return o.toDataURL('image/png')}
/* à l'ajout : un fond blanc est retiré tout seul. Un fond de couleur fait souvent partie du logo, on n'y touche pas */
async function autoCut(src){try{const i=await LAY.load(src),c=LAY.cv(1),x=c.getContext('2d'),w=i.naturalWidth,h=i.naturalHeight;for(const[X,Y]of[[0,0],[w-1,0],[0,h-1],[w-1,h-1]]){x.drawImage(i,X,Y,1,1,0,0,1,1);if(Math.min(...x.getImageData(0,0,1,1).data)<235)return null}return await cutBg(src)}catch(e){return null}}
/* tout ce qu'il faut pour retrouver une tenue à l'identique */
const LCFG=['copied','cpSign','cpTxt','name','last','nick','num','brand','flag','fonts','fontSame','sty','pos','adj','lock'];
const layCfg=()=>Object.assign(clone(Object.fromEntries(LCFG.map(k=>[k,S[k]===undefined?null:S[k]]))),{sponsors:clone(S.sponsors)});
/* fiche atelier : textes exacts, style et emplacements */
function laySheet(c){const L=c.copied&&c.cpSign?['  TENUE RECOPIÉE D’UNE TENUE DU CLIENT : imprimer le visuel tel quel. Ses textes et ses logos font déjà partie du dessin.']:[],nm=h=>{const k=COLORS.find(x=>x[1]===h);return (k?k[0]+' ':'')+h};
  for(const[el,l]of ELS){const s=styOf(c,el),t=elPrint(c,el),z=(c.pos||{})[el]||[];if(t&&(c.cpTxt||[]).includes(el)){L.push(`- ${l} : « ${t} » · déjà dans le dessin, ne pas l’ajouter`);continue}if(!t||s.off||!z.length){if(el==='first'||el==='num')L.push(`- ${l} : aucun`);continue}
    const f=fontOf((c.fonts||{})[el]);L.push(`- ${l} : « ${t} » · ${z.join(', ')}`,`    police ${f.fam}${f.fw!==400?' '+f.fw:''}${f.fs==='italic'?' italique':''}${f.wd?` width ${f.wd}%`:''} (fonts.google.com/specimen/${f.fam.replace(/ /g,'+')}) · couleur ${nm(s.color)}${s.outline?` · contour ${nm(s.ocol)}${s.ow!==1?' x'+s.ow:''}`:' · sans contour'}${s.k!==1?` · taille ${Math.round(s.k*100)} %`:''}${(+s.slant||0)+f.sl?` · inclinaison ${(+s.slant||0)+f.sl}°`:''}${s.fx?` · effet ${s.fx==='ombre'?'ombre portée':'double contour'}`:''}`)}
  L.push(HKFlags.name(c.flag)?`- Drapeau au col, au dos : ${HKFlags.name(c.flag)} (${c.flag})`:'- Drapeau au col : aucun');
  if(c.copied&&c.cpSign)L.push(`- Logo ${C.LOGO_NAME||C.BRAND} : en petit, aux places et à la taille du visuel`);else if(c.pos)L.push(`- Logo ${C.LOGO_NAME||C.BRAND} (couleur, tout blanc ou tout noir : garder à chaque endroit la version du visuel) : ${LAY.signTxt()}, à la taille du visuel, à ne jamais réduire ; en grand aussi sur l’arrière du pantalon, sous la ceinture (rien d’autre à cet endroit)`);
  L.push('- Rien d’autre ne doit être imprimé : ni numéro, ni texte, ni marque en plus.');return L}
