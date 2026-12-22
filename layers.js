/* =========================================================
   Calques : textes, numéros et logos posés par le code sur la tenue.
   Le studio dessine une tenue SANS aucun texte, toujours sur le même gabarit
   (img/template-blank.jpg). Prénom, nom, surnom, numéro, team, drapeau, sponsors et logo de
   la marque sont ensuite imprimés ici, à des coordonnées fixes, depuis une seule source :
     S.name, S.last, S.nick, S.num, S.brand, S.flag   textes
     S.pos[el]    emplacements choisis               S.fonts[el]  police
     S.sty[el]    { off, color, outline, ocol, ow, k, slant, fx }
     S.sponsors[] { id, name, src, spots, k }        fichier d'origine, jamais redessiné
     S.adj['el|zone'] { u, v, k, r }                 déplacement à la main, taille, rotation
   Changer un élément ne redessine donc jamais les autres, et ne coûte aucune génération.
   Chargé avant app.js : S, C, $… (app.js) ne sont lus qu'à l'usage.
   ========================================================= */
const ELS=[['first','Prénom'],['last','Nom'],['nick','Surnom'],['num','Numéro'],['team','Team']];
const NAMEZ=['Haut du dos','Bas du dos','Devant du maillot','Bas du devant','Arrière du pantalon','Ceinture arrière','Cuisse gauche','Cuisse droite','Manche gauche','Manche droite','Gants'];
const EL_ZONES={first:NAMEZ,last:NAMEZ,nick:NAMEZ,
  num:['Centre du dos','Devant du maillot','Bas du devant','Manche gauche','Manche droite','Hanche','Cuisse gauche','Cuisse droite','Gants'],
  team:['Devant du maillot','Bas du devant','Haut du dos','Bas du dos','Col','Manche gauche','Manche droite','Cuisse gauche','Cuisse droite','Arrière du pantalon','Ceinture arrière','Bas des jambes','Gants'],
  sp:['Devant du maillot','Bas du devant','Manche gauche','Manche droite','Haut du dos','Bas du dos','Cuisse gauche','Cuisse droite','Arrière du pantalon','Ceinture arrière','Bas des jambes','Gants']};
const ZGROUPS=[['Maillot',['Devant du maillot','Bas du devant','Haut du dos','Centre du dos','Bas du dos','Col','Manche gauche','Manche droite']],['Pantalon',['Cuisse gauche','Cuisse droite','Hanche','Arrière du pantalon','Ceinture arrière','Bas des jambes']],['Gants',['Gants']]];
const POS_DEF={first:['Haut du dos','Arrière du pantalon'],last:['Haut du dos'],nick:['Bas du dos'],num:['Centre du dos','Devant du maillot'],team:['Devant du maillot']};
const STY_DEF={off:false,color:'#ffffff',outline:true,ocol:'#0b0b0d',ow:1,k:1,slant:0,fx:''};
/* ordre dans lequel un nouveau logo sponsor cherche sa place */
const SPOTS=['Devant du maillot','Manche gauche','Manche droite','Haut du dos','Cuisse droite','Cuisse gauche','Bas du dos','Bas du devant','Gants'];
/* logo de la marque : toujours sur la tenue, une seule fois. Règle d'Emmanuel (20/12, confirmée le 22/12) : seuls les sponsors
   sont prioritaires. Il prend la première zone sans sponsor et s'empile avec la team ou le numéro, sans jamais les remplacer. */
const BRANDZ=['Devant du maillot','Manche gauche','Manche droite','Haut du dos','Cuisse gauche','Cuisse droite','Ceinture arrière','Bas du dos','Gants','Bas des jambes'];
const OLDSPOT={'Poitrine':'Devant du maillot','Cuisse (pantalon)':'Cuisse droite','Dos':'Centre du dos','Devant':'Devant du maillot','Dos du maillot':'Haut du dos','Manches':'Manche gauche'};
const newId=()=>'L'+Math.random().toString(36).slice(2,8);
const spotsOf=x=>(Array.isArray(x.spots)?x.spots:[x.spot||'Poitrine']).map(z=>OLDSPOT[z]||z);
const styOf=(c,el)=>Object.assign({},STY_DEF,(c.sty||{})[el]);
/* textes exacts : accents, tirets et zéros gardés tels que saisis */
const elText=(c,el)=>String({first:c.name,last:c.last,nick:c.nick,num:c.num,team:c.brand}[el]||'').trim();
const elPrint=(c,el)=>{const t=elText(c,el);return el==='num'?t:t.toLocaleUpperCase('fr-FR')};
const elOn=(c,el)=>!!elText(c,el)&&!styOf(c,el).off;
/* brouillon d'une ancienne version du site → nouvelle configuration */
function layMigrate(S,old){
  if(old){S.img={props:[],base:null,txt:null,sp:null,kid:null};S.vers={};S.vcur={};S.gen={};S.step=0;S.max=0}
  S.engine=2;S.pos=Object.assign({},JSON.parse(JSON.stringify(POS_DEF)),S.pos||{});S.sty=S.sty||{};S.adj=S.adj||{};S.nick=S.nick||'';
  S.fonts=Object.assign({first:'racing',last:'racing',nick:'kaushan',num:'racing',team:'racing'},S.fonts||{});
  (S.sponsors||[]).forEach(x=>{x.id=x.id||newId();x.spots=spotsOf(x);delete x.spot});laySync(S);return S}
/* anciens champs encore lus par le panier et l'atelier, déduits de la configuration */
function laySync(S){S.wantName=elOn(S,'first');S.wantNum=elOn(S,'num');S.gen=S.gen||{};S.gen.txt=!!S.gen.prop;S.gen.sp=!!(S.sponsors&&S.sponsors.length||S.demoSp)&&!!S.spRights&&!!(S.spSign||'').trim()}

const LAY=(()=>{
const TPL='img/template-blank.jpg',MASK='img/template-mask.png',N=1024;
/* deux grands panneaux où les éléments s'empilent, et des bandes orientées. Coordonnées en px sur un gabarit de 1024 */
const PANEL={jf:{cx:279,y0:100,y1:440,w:228},jb:{cx:768,y0:76,y1:446,w:226}};
const ZP={'Devant du maillot':['jf','top'],'Bas du devant':['jf','bot'],'Haut du dos':['jb','top'],'Centre du dos':['jb','mid'],'Bas du dos':['jb','bot']};
const ZONE={'Manche droite':[[69,345,165,46,98],[958,345,165,46,82]],'Manche gauche':[[480,345,165,46,83],[583,345,165,46,96]],
  'Cuisse droite':[[166,672,150,58,99]],'Cuisse gauche':[[396,672,150,58,81]],'Hanche':[[366,566,52,44,0]],
  'Arrière du pantalon':[[768,570,190,48,0]],'Ceinture arrière':[[768,513,150,25,0]],'Bas des jambes':[[148,942,88,32,13],[432,942,88,32,-13]],
  'Gants':[[486,563,44,27,0],[573,563,44,27,0]],'Col':[[768,63,70,13,0]]};
/* taille de départ [largeur max, hauteur] dans les panneaux */
const SIZE={first:[190,36],last:[218,58],nick:[180,32],num:[200,74],team:[208,30],sp:[176,52],maax:[128,44]};
const RANK={maax:0,team:1,first:2,last:3,nick:4,sp:5,num:6};
const kindOf=el=>/^sp:/.test(el)?'sp':el;
const cache=new Map(),imgs=new Map();
const load=src=>{if(!imgs.has(src))imgs.set(src,new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>{imgs.delete(src);ko(new Error('Image illisible'))};i.src=src}));
  if(imgs.size>40)imgs.delete(imgs.keys().next().value);return imgs.get(src)};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h||w));return c};
const allSp=c=>(c.demoSp?DEMO_SP.map((x,i)=>Object.assign({id:'demo'+i},x)):[]).concat(c.sponsors||[]);

/* ---------- dessin d'un élément, net à toutes les tailles ---------- */
const arts=new Map();
async function textArt(c,el){const t=elPrint(c,el),s=styOf(c,el),f=fontOf((c.fonts||{})[el]),key=JSON.stringify([t,s.color,s.outline,s.ocol,s.ow,s.slant,s.fx,f.id]);
  if(arts.has(key))return arts.get(key);
  const P=260,font=`${f.fs} ${f.fw} ${P}px ${f.ff}, "Barlow Condensed", Arial`;
  try{await document.fonts.load(font,t)}catch(e){}
  const m=cv(8).getContext('2d');m.font=font;const b=m.measureText(t),l=b.actualBoundingBoxLeft,r=b.actualBoundingBoxRight,a=b.actualBoundingBoxAscent,d=b.actualBoundingBoxDescent;
  const sh=Math.tan((+s.slant||0)*Math.PI/180),ow=s.outline?P/16*s.ow:0,fx=s.fx==='ombre'?P/14:s.fx==='double'?P/14:0,h=a+d,sk=Math.abs(sh)*h,pad=ow+fx+4;
  const k=cv(l+r+sk+pad*2,h+pad*2),x=k.getContext('2d');x.font=font;x.lineJoin='round';x.miterLimit=2;
  x.setTransform(1,0,-sh,1,pad+l+(sh>0?sh*d:-sh*a),pad+a);/* tient dans le cadre dans les deux sens d'inclinaison */
  if(s.fx==='ombre'){x.save();x.translate(fx,fx);x.fillStyle=x.strokeStyle=s.outline?s.ocol:'#0b0b0d';if(ow){x.lineWidth=ow*2;x.strokeText(t,0,0)}x.fillText(t,0,0);x.restore()}
  if(s.fx==='double'){x.lineWidth=(ow+fx)*2;x.strokeStyle=s.color;x.strokeText(t,0,0)}
  if(ow){x.lineWidth=ow*2;x.strokeStyle=s.ocol;x.strokeText(t,0,0)}
  x.fillStyle=s.color;x.fillText(t,0,0);
  const o={c:k,w:k.width,h:k.height};arts.set(key,o);if(arts.size>80)arts.delete(arts.keys().next().value);return o}
let brandC={};
async function brandArt(col){if(brandC[col])return brandC[col];const i=await load(C.BRAND_LOGO),k=cv(i.naturalWidth,i.naturalHeight),x=k.getContext('2d');x.drawImage(i,0,0);
  const d=x.getImageData(0,0,k.width,k.height),p=d.data,v=col==='white'?255:11;for(let j=0;j<p.length;j+=4){const l=(p[j]*.3+p[j+1]*.59+p[j+2]*.11)*p[j+3]/255+255-p[j+3];p[j]=p[j+1]=p[j+2]=v;p[j+3]=255-l}
  x.putImageData(d,0,0);
  /* fin liseré opposé : lisible même sur un dessin chargé */
  const o=cv(k.width+24,k.height+24),y=o.getContext('2d'),e=cv(k.width,k.height),z=e.getContext('2d');z.fillStyle=col==='white'?'#0b0b0d':'#ffffff';z.fillRect(0,0,e.width,e.height);z.globalCompositeOperation='destination-in';z.drawImage(k,0,0);
  for(let a=0;a<16;a++)y.drawImage(e,12+10*Math.cos(a*Math.PI/8),12+10*Math.sin(a*Math.PI/8));y.drawImage(k,12,12);return brandC[col]={c:o,w:o.width,h:o.height}}
const FLAGC={FR:['v','#0055a4','#ffffff','#ef4135'],BE:['v','#111111','#fdda24','#ef3340'],LU:['h','#ef3340','#ffffff','#00a3e0']};
function flagArt(f){const k=cv(180,120),x=k.getContext('2d');if(f==='CH'){x.fillStyle='#da291c';x.fillRect(0,0,180,120);x.fillStyle='#fff';x.fillRect(78,24,24,72);x.fillRect(54,48,72,24)}
  else{const F=FLAGC[f];F.slice(1).forEach((q,i)=>{x.fillStyle=q;F[0]==='v'?x.fillRect(i*60,0,60,120):x.fillRect(0,i*40,180,40)})}return{c:k,w:180,h:120}}

/* ---------- qui va où ---------- */
/* toutes les poses demandées par le client, puis la marque sur la première zone sans sponsor */
function wanted(c){const L=[];
  for(const[el]of ELS)if(elOn(c,el))for(const z of (c.pos||{})[el]||[])L.push({el,z});
  for(const s of allSp(c))for(const z of spotsOf(s))L.push({el:'sp:'+s.id,z,sp:s});
  return L}
function brandZone(c){if(!C.BRAND_LOGO)return null;const used=new Set(allSp(c).flatMap(spotsOf));
  if(c.brandZ&&!used.has(c.brandZ))return c.brandZ;
  return BRANDZ.find(z=>!used.has(z))||'Ceinture arrière'}
async function items(c,lumAt){const L=wanted(c),bz=brandZone(c);if(bz)L.push({el:'maax',z:bz});
  const alone=!wanted(c).length;
  for(const it of L){const k=kindOf(it.el);it.k=k;
    if(k==='sp'){try{const im=await load(it.sp.src);it.art={c:im,w:im.naturalWidth||400,h:im.naturalHeight||200}}catch(e){it.art=null}}
    else if(k!=='maax')it.art=await textArt(c,it.el);else it.art={w:1024,h:347}}
  const ok=L.filter(x=>x.art),out=[],mul=it=>(it.k==='sp'?+(it.sp.k||1):it.k==='maax'?1:styOf(c,it.el).k)*1;
  const fit=(a,w,h)=>{const s=Math.min(w/a.w,h/a.h);return[a.w*s,a.h*s]};
  /* panneaux : empilage ancré en haut, au centre ou en bas, sans jamais se chevaucher ni rien perdre */
  for(const p of ['jf','jb']){const B=PANEL[p],G=8,R={top:0,mid:1,bot:2};
    const Q=ok.filter(x=>ZP[x.z]&&ZP[x.z][0]===p).sort((a,b)=>R[ZP[a.z][1]]-R[ZP[b.z][1]]||RANK[a.k]-RANK[b.k]);if(!Q.length)continue;
    Q.forEach(it=>{let[w,h]=SIZE[it.k];if(it.k==='num'&&it.z==='Centre du dos')h=172;if(it.k==='maax'&&alone){w=168;h=58}const m=mul(it);[it.w,it.h]=fit(it.art,Math.min(B.w,w*m),h*m)});
    const tot=()=>Q.reduce((a,x)=>a+x.h+G,-G),sc=Math.min(1,(B.y1-B.y0)/tot());if(sc<1)Q.forEach(x=>{x.w*=sc;x.h*=sc});
    const grp=g=>Q.filter(x=>ZP[x.z][1]===g),hg=g=>grp(g).reduce((a,x)=>a+x.h+G,-G);
    const st={top:B.y0,mid:(p==='jb'?262:270)-hg('mid')/2,bot:B.y1-hg('bot')};let y=B.y0;
    for(const g of ['top','mid','bot']){y=grp(g).length?Math.max(y,st[g]):y;for(const x of grp(g)){x.y=y;y+=x.h+G}}
    let lim=B.y1;for(const x of Q.slice().reverse()){if(x.y+x.h>lim)x.y=lim-x.h;lim=x.y-G}
    Q.forEach(x=>out.push(Object.assign(x,{cx:B.cx,cy:x.y+x.h/2,rot:0,base:0,bi:0})))}
  /* bandes : partagées en parts égales le long de la manche, de la cuisse… */
  for(const z in ZONE){const Q=ok.filter(x=>x.z===z).sort((a,b)=>RANK[a.k]-RANK[b.k]);if(!Q.length)continue;
    ZONE[z].forEach(([cx,cy,L0,H,a],bi)=>{const G=6,s=(L0-G*(Q.length-1))/Q.length,t=a*Math.PI/180;
      Q.forEach((it,i)=>{const up=Math.abs(a)>45&&it.art.w<it.art.h*1.5,m=mul(it)*(it.k==='maax'?.8:1);let[w,h]=up?fit(it.art,H*.95*m,s*m):fit(it.art,s*m,H*m);
        const o=-L0/2+s/2+i*(s+G);out.push(Object.assign({},it,{w,h,cx:cx+Math.cos(t)*o,cy:cy+Math.sin(t)*o,rot:up?a-90:a,base:a,bi}))})})}
  for(const it of out){const A=(c.adj||{})[it.el+'|'+it.z];if(A){const t=it.base*Math.PI/180,k=A.k||1;it.cx+=Math.cos(t)*(A.u||0)-Math.sin(t)*(A.v||0);it.cy+=Math.sin(t)*(A.u||0)+Math.cos(t)*(A.v||0);it.w*=k;it.h*=k;it.rot+=A.r||0}
    if(it.k==='maax')it.art=await brandArt(lumAt&&lumAt(it.cx,it.cy,it.w/2)>150?'black':'white')}
  /* ordre d'impression : les logos des sponsors toujours au-dessus */
  const Z={maax:0,sp:2};out.sort((a,b)=>(Z[a.k]??1)-(Z[b.k]??1));
  if(c.flag)out.push({el:'flag',k:'flag',z:'Col',art:flagArt(c.flag),cx:768,cy:35,w:25,h:16.6,rot:0,base:0,bi:0});
  return out}

/* ---------- assemblage ---------- */
let tplP;const tpl=()=>tplP||(tplP=Promise.all([load(TPL),load(MASK)]).then(([t,m])=>{
  /* plis du tissu : la luminosité du gabarit blanc ombre les textes et logos */
  const s=cv(N),x=s.getContext('2d');x.drawImage(t,0,0,N,N);const d=x.getImageData(0,0,N,N),p=d.data;for(let i=0;i<p.length;i+=4){const v=Math.max(120,Math.min(255,(p[i]+p[i+1]+p[i+2])/3*255/212));p[i]=p[i+1]=p[i+2]=v;p[i+3]=255}x.putImageData(d,0,0);
  const b=cv(N),y=b.getContext('2d');y.drawImage(t,0,0,N,N);y.globalCompositeOperation='destination-out';y.drawImage(m,0,0,N,N);
  return{shade:s,bg:b,mask:m}}).catch(e=>{tplP=null;throw e}));
async function compose(base,c,size=1280){const T=await tpl(),im=await load(base),o=cv(size),x=o.getContext('2d'),k=size/N;x.imageSmoothingQuality='high';x.drawImage(im,0,0,size,size);x.drawImage(T.bg,0,0,size,size);
  const g=cv(64),gx=g.getContext('2d',{willReadFrequently:true});gx.drawImage(o,0,0,64,64);const px=gx.getImageData(0,0,64,64).data;
  const lumAt=(cx,cy,r)=>{let s=0,n=0;const q=Math.max(1,Math.round(r/20));for(let j=-1;j<=1;j++)for(let i=-q;i<=q;i++){const X=Math.round(cx/16)+i,Y=Math.round(cy/16)+j;if(X<0||Y<0||X>63||Y>63)continue;const a=(Y*64+X)*4;s+=px[a]*.3+px[a+1]*.59+px[a+2]*.11;n++}return n?s/n:0};
  const L=await items(c,lumAt),a=cv(size),y=a.getContext('2d');y.imageSmoothingQuality='high';
  for(const it of L){y.save();y.translate(it.cx*k,it.cy*k);y.rotate(it.rot*Math.PI/180);y.drawImage(it.art.c,-it.w*k/2,-it.h*k/2,it.w*k,it.h*k);y.restore()}
  const b=cv(size),z=b.getContext('2d');z.drawImage(a,0,0);z.globalCompositeOperation='multiply';z.drawImage(T.shade,0,0,size,size);z.globalCompositeOperation='destination-in';z.drawImage(a,0,0);z.drawImage(T.mask,0,0,size,size);
  x.drawImage(b,0,0);return{url:o.toDataURL('image/jpeg',.9),items:L}}

/* ---------- alertes : chevauchements et débordements ---------- */
const corners=it=>{const t=it.rot*Math.PI/180,c=Math.cos(t),s=Math.sin(t),w=it.w/2,h=it.h/2;return[[-w,-h],[w,-h],[w,h],[-w,h]].map(([x,y])=>[it.cx+x*c-y*s,it.cy+x*s+y*c])};
function hit(a,b){const A=corners(a),B=corners(b);for(const P of[A,B])for(let i=0;i<2;i++){const n=[P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]],q=Math.hypot(...n)||1,pr=Q=>{const v=Q.map(p=>(p[0]*n[0]+p[1]*n[1])/q);return[Math.min(...v),Math.max(...v)]};const[u,v]=pr(A),[w,z]=pr(B);if(Math.min(v,z)-Math.max(u,w)<4)return false}return true}
let maskPx;async function conflicts(L,c){if(!maskPx){const T=await tpl(),k=cv(256),x=k.getContext('2d');x.drawImage(T.mask,0,0,256,256);maskPx=x.getImageData(0,0,256,256).data}
  const nm=it=>it.k==='sp'?'le logo '+it.sp.name:it.k==='maax'?'le logo '+(C.SITE||C.BRAND):{first:'le prénom',last:'le nom',nick:'le surnom',num:'le numéro',team:'la team',flag:'le drapeau'}[it.k],out=[];
  L.forEach((a,i)=>L.slice(i+1).forEach(b=>{if(hit(a,b))out.push(`${nm(a)} touche ${nm(b)} (${(a.z||'').toLowerCase()})`)}));
  L.forEach(a=>{const o=corners(a).filter(([x,y])=>{const X=Math.round(x/4),Y=Math.round(y/4);return X<0||Y<0||X>255||Y>255||maskPx[(Y*256+X)*4+3]<90}).length;if(o>1&&a.k!=='flag')out.push(`${nm(a)} dépasse du tissu (${a.z.toLowerCase()})`)});
  return[...new Set(out)].map(t=>t[0].toUpperCase()+t.slice(1))}

/* ---------- cache et affichage ---------- */
const sig=s=>s?s.length+s.slice(200,260)+s.slice(s.length>>1,(s.length>>1)+80)+s.slice(-60):'';
const cfgKey=c=>JSON.stringify([ELS.map(([e])=>elOn(c,e)?[elPrint(c,e),styOf(c,e),c.pos[e],(c.fonts||{})[e]]:0),c.flag,c.adj,c.brandZ||0,allSp(c).map(s=>[s.id,spotsOf(s),s.k||1,s.src.length,s.src.slice(-24)])]);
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
  dispatchEvent(new CustomEvent('layready',{detail:{i}}));return r}
const ready=()=>paint().then(r=>r?r.url:(S.img.base||null));
let pT;const soon=()=>{clearTimeout(pT);pT=setTimeout(()=>paint().catch(e=>console.warn(e)),40)};

/* ---------- la tenue devient cliquable : zones libres et éléments à faire glisser ---------- */
const isSp=()=>S.step===3;
function selEl(){let e=S.sel;const A=allSp(S);if(isSp()){if(!/^sp:/.test(e||'')||!A.some(x=>'sp:'+x.id===e))e=A.length?'sp:'+A[A.length-1].id:null}else if(!ELS.some(x=>x[0]===e))e='first';return S.sel=e}
const zonesOf=el=>EL_ZONES[kindOf(el)]||[];
const listOf=el=>{if(/^sp:/.test(el)){const s=S.sponsors.find(x=>'sp:'+x.id===el);return s?s.spots:[]}return S.pos[el]};
const zBoxes=z=>ZP[z]?[({top:[PANEL[ZP[z][0]].cx,ZP[z][0]==='jf'?125:112,200,50,0],mid:[768,262,150,130,0],bot:[PANEL[ZP[z][0]].cx,412,200,50,0]})[ZP[z][1]]]:ZONE[z];
const pct=v=>(v/N*100).toFixed(2)+'%';
const boxCss=(cx,cy,w,h,r)=>`left:${pct(cx-w/2)};top:${pct(cy-h/2)};width:${pct(w)};height:${pct(h)};transform:rotate(${r}deg)`;
let shown=[];
function overlay(L){const st=$('#stageImg');if(!st)return;if(L)shown=L;let o=$('#layov');if(!(S.step===2||S.step===3)||!S.gen.prop||!live()){if(o)o.remove();return}
  if(!o){o=document.createElement('div');o.id='layov';st.appendChild(o)}const im=st.querySelector(':scope>img');o.className=im&&im.className||'';
  const el=selEl(),on=el?listOf(el):[],busyZ=new Set(shown.map(x=>x.z)),can=el&&(/^sp:/.test(el)||elOn(S,el));
  o.innerHTML=(can?zonesOf(el).filter(z=>!on.includes(z)).map(z=>zBoxes(z).map(b=>`<button type="button" class="lz${busyZ.has(z)?' oc':''}" data-lz="${esc(z)}" style="${boxCss(...b)}" aria-label="Ajouter : ${esc(z)}" title="${esc(z)}">+</button>`).join('')).join(''):'')
    +shown.filter(x=>x.k!=='flag').map(x=>`<div class="li${x.el===el?' on':''}${S.selZ===x.z&&x.el===el?' cur':''}" data-li="${esc(x.el)}" data-z="${esc(x.z)}" data-bi="${x.bi}" style="${boxCss(x.cx,x.cy,x.w,x.h,x.rot)}"></div>`).join('')}
/* glisser : seul l'élément touché bouge */
let dr=null;
const adjOf=(el,z)=>S.adj[el+'|'+z]=Object.assign({u:0,v:0,k:1,r:0},S.adj[el+'|'+z]);
document.addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('#layov .li');if(!t)return;const el=t.dataset.li,was=S.sel===el&&S.selZ===t.dataset.z;
  if((el==='maax')||(isSp()?/^sp:/.test(el):!/^sp:/.test(el))){S.sel=el==='maax'?S.sel:el;S.selZ=t.dataset.z}else return;
  const it=shown.find(x=>x.el===el&&x.z===t.dataset.z&&x.bi===+t.dataset.bi);dr={t,el,z:t.dataset.z,x:e.clientX,y:e.clientY,it,R:$('#layov').getBoundingClientRect().width,was,mv:false,a:Object.assign({},adjOf(el,t.dataset.z))};
  t.setPointerCapture(e.pointerId);e.preventDefault()});
document.addEventListener('pointermove',e=>{if(!dr)return;const dx=(e.clientX-dr.x)/dr.R*N,dy=(e.clientY-dr.y)/dr.R*N;if(!dr.mv&&Math.hypot(dx,dy)<5)return;dr.mv=true;const t=dr.it.base*Math.PI/180,A=adjOf(dr.el,dr.z);
  A.u=dr.a.u+dx*Math.cos(t)+dy*Math.sin(t);A.v=dr.a.v-dx*Math.sin(t)+dy*Math.cos(t);dr.t.style.left=pct(dr.it.cx+dx-dr.it.w/2);dr.t.style.top=pct(dr.it.cy+dy-dr.it.h/2);dr.t.classList.add('mv')});
const drop=()=>{if(!dr)return;const d=dr;dr=null;save();renderStudio();if(!d.mv&&d.el!=='maax'&&!d.was)toast('Glisse pour déplacer, ou règle la taille en dessous')};
document.addEventListener('pointerup',drop);document.addEventListener('pointercancel',drop);
const toggle=(el,z)=>{const L=listOf(el);if(!L)return;if(L.includes(z)){L.splice(L.indexOf(z),1);delete S.adj[el+'|'+z];if(S.selZ===z)S.selZ=null}else{L.push(z);S.selZ=z}};
return{compose,items,conflicts,img,paint,ready,soon,key,overlay,selEl,zonesOf,listOf,toggle,adjOf,brandZone,wanted,allSp,cfgKey,sig,live,load,cv,ZONE,PANEL,get shown(){return shown}}})();
const layImg=i=>LAY.img(i);

/* ---------- réglages d'un élément posé : taille, rotation, remise en place ---------- */
function layCtl(el){const L=LAY.listOf(el)||[];if(!L.length)return '';let z=S.selZ;if(!L.includes(z))z=S.selZ=L[0];
  return `<div class="lctl"><div class="lctl-h"><b>Réglages sur la tenue</b>${L.length>1?`<select id="selZ" aria-label="Emplacement à régler">${L.map(q=>`<option${q===z?' selected':''}>${q}</option>`).join('')}</select>`:`<span class="note">${esc(z)}</span>`}</div>
  <div class="lbtn"><button type="button" class="chip" data-lact="-" aria-label="Réduire">−</button><button type="button" class="chip" data-lact="+" aria-label="Agrandir">+</button><button type="button" class="chip" data-lact="l" aria-label="Tourner à gauche">↺</button><button type="button" class="chip" data-lact="r" aria-label="Tourner à droite">↻</button><button type="button" class="chip" data-lact="0">Remettre en place</button><button type="button" class="chip" data-lact="x">Retirer d’ici</button></div>
  <p class="note" style="margin:0">Ou fais-le glisser directement sur l’image. Rien d’autre ne bouge.</p></div>`}
const layChips=el=>{const on=LAY.listOf(el)||[],Z=LAY.zonesOf(el);return ZGROUPS.map(([g,l])=>[g,l.filter(z=>Z.includes(z))]).filter(x=>x[1].length).map(([g,l])=>`<span class="note" style="display:block;margin-top:8px">${g}</span><div class="chips">${l.map(z=>`<button type="button" class="chip${on.includes(z)?' on':''}" data-lz="${esc(z)}" aria-pressed="${on.includes(z)}">${esc(z)}</button>`).join('')}</div>`).join('')};
const layWarn=()=>`<div id="layWarn" class="lwarn" hidden></div>`;
addEventListener('layready',async()=>{const w=document.getElementById('layWarn');if(!w)return;const L=await LAY.conflicts(LAY.shown,S);const v=document.getElementById('layWarn');if(!v)return;v.hidden=!L.length;v.innerHTML=L.length?`<b>À vérifier sur l’image</b><ul>${L.slice(0,4).map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''});
const COLSW=(sel,attr)=>`<div class="swatches">${COLORS.map(c=>`<button type="button" class="sw${sel===c[1]?' on':''}" ${attr}="${c[1]}" style="--c:${c[1]}" aria-label="${c[0]}" title="${c[0]}" aria-pressed="${sel===c[1]}"></button>`).join('')}<label class="swx" title="Autre couleur"><input type="color" ${attr}x value="${/^#[0-9a-f]{6}$/i.test(sel)?sel:'#ffffff'}" aria-label="Autre couleur"><span>Autre</span></label></div>`;

/* ---------- étape 3 : personnalisation ---------- */
function layStep2(){const el=LAY.selEl();fTab=el;const s=styOf(S,el),lab=ELS.find(e=>e[0]===el)[1],has=!!elText(S,el);
  const F=(id,k,l,ph,mx,num)=>`<label class="f">${l} <input type="text" id="${id}" data-el="${k}" maxlength="${mx}" value="${esc(S[id])}" autocomplete="off"${num?' inputmode="numeric"':''} placeholder="${ph}"></label>`;
  return `<span class="lbl">Étape 3 sur 7</span><h2>Personnalisation</h2><p class="sub">Tape tes textes : ils se posent tout de suite sur ta tenue. Le dessin, lui, ne change plus.</p>
    <div class="box typo"><div class="three">${F('name','first','Prénom','ex. Noah',14)}${F('last','last','Nom','ex. Leroy',16)}${F('nick','nick','Surnom','ex. La Fusée',16)}${F('num','num','Numéro','ex. 07',3,1)}${F('brand','team','Nom de team','ex. MX Team 77',18)}
      <label class="f">Drapeau au col <select id="flag">${FLAGS.map(([k,l])=>`<option value="${k}"${k===S.flag?' selected':''}>${l}</option>`).join('')}</select></label></div>
    <div><b style="font-size:14px">Règle chaque texte</b><div class="etabs" role="tablist">${ELS.map(([k,l])=>`<button type="button" role="tab" class="chip${k===el?' on':''}" data-etab="${k}" aria-selected="${k===el}">${l}</button>`).join('')}</div></div>
    ${has?`<label class="sib"><input type="checkbox" id="elOn"${s.off?'':' checked'}> <span>${lab} sur la tenue</span></label>${s.off?'':`
    <div><b style="font-size:14px">Où&nbsp;?</b><p class="note" style="margin:2px 0 0">Touche les + sur l’image, ou choisis ici.</p>${layChips(el)}</div>${layCtl(el)}${layWarn()}
    <div><b style="font-size:14px">Couleur</b>${COLSW(s.color,'data-ec')}</div>
    <div><label class="sib"><input type="checkbox" id="elOut"${s.outline?' checked':''}> <span><b>Contour</b></span></label>${s.outline?COLSW(s.ocol,'data-eo'):''}</div>
    <div class="rngs">${s.outline?`<label class="f">Épaisseur du contour <input type="range" data-er="ow" min=".3" max="2.4" step=".1" value="${s.ow}"></label>`:''}<label class="f">Taille <input type="range" data-er="k" min=".5" max="1.6" step=".05" value="${s.k}"></label><label class="f">Inclinaison <input type="range" data-er="slant" min="-20" max="25" step="1" value="${s.slant}"></label></div>
    <div><b style="font-size:14px">Effet</b><div class="chips">${[['','Aucun'],['ombre','Ombre'],['double','Double contour']].map(([k,l])=>`<button type="button" class="chip${s.fx===k?' on':''}" data-efx="${k}" aria-pressed="${s.fx===k}">${l}</button>`).join('')}</div></div>
    <button type="button" class="btn g sm" id="styAll">Même style pour tous les textes</button>`}`:`<p class="note">Écris un ${lab.toLowerCase()} au-dessus pour le régler. Vide = rien sur la tenue.</p>`}
    ${fontPicker()}</div>
    <div class="nav2">${back(1)}<button class="btn" type="button" data-go="3">Suivant</button></div>`}

/* ---------- étape 4 : sponsors ---------- */
function layStep3(){const all=sponsorsAll(),el=LAY.selEl(),bz=LAY.brandZone(S);
  return `<span class="lbl">Étape 4 sur 7</span><h2>Tes sponsors</h2><p class="sub">Les logos du club, du garage, de la famille. Ils sont posés tels quels, depuis ton fichier : jamais redessinés, jamais déformés.</p>
    <div class="box"><label class="drop" data-kind="sp">Déposer des logos (PNG, SVG, JPG)<input type="file" id="spFile" accept="image/png,image/svg+xml,image/jpeg,image/webp" multiple></label>
    <div class="spl">${all.map((sp,i)=>{const me='sp:'+sp.id===el;return `<div class="spw${me?' on':''}"><div class="sp"><button type="button" class="th" data-sps="${esc(sp.id)}" aria-label="Régler ${esc(sp.name)}"><img src="${sp.src}" alt=""></button><button type="button" class="spn" data-sps="${esc(sp.id)}" aria-expanded="${me}"><b>${esc(sp.name)}</b><small>${sp.spots.length?esc(sp.spots.join(', ')):'<span class="ko">Pas encore placé</span>'}</small></button><button class="x" type="button" data-rms="${i}" aria-label="Retirer ${esc(sp.name)}">✕</button></div>
      ${me?`<div class="spx"><div><b style="font-size:14px">Où&nbsp;?</b><p class="note" style="margin:2px 0 0">Un ou plusieurs emplacements : touche les + sur l’image, ou choisis ici.</p>${layChips(el)}</div>${layCtl(el)}<div class="lbtn">${sp.ok?'':'<button type="button" class="chip" id="spCut">Enlever le fond uni</button>'}${sp.src0?'<button type="button" class="chip" id="spUncut">Remettre le fond</button>':''}<button type="button" class="chip" id="spDup">Dupliquer ce logo</button></div>${layWarn()}</div>`:''}</div>`}).join('')||'<p class="note">Aucun logo : pas de souci, la tenue sera sans sponsor.</p>'}</div>
    <div class="bz"><label class="f">Tes sponsors passent en premier. Logo ${esc(C.SITE||C.BRAND)}, une seule fois, sur une place sans sponsor <select id="brandZ"><option value="">Automatique (${esc(bz.toLowerCase())})</option>${BRANDZ.filter(z=>z===S.brandZ||!LAY.wanted(S).some(w=>w.sp&&w.z===z)).map(z=>`<option${z===S.brandZ?' selected':''}>${z}</option>`).join('')}</select></label></div>
    ${all.length?`<div class="decl"><b>Autorisation des sponsors</b><p>Tu peux mettre les vrais logos de tes sponsors, même de grandes marques (KTM, ton garage, ton club…), si ton pilote est réellement sponsorisé par eux. Pour ça, on te demande de le déclarer :</p>
    <p class="decl-t">« Je déclare être autorisé(e) par chacun des sponsors ci-dessus à reproduire leur logo sur cette tenue, pour l’usage de mon pilote. Je le prouverai si ${esc(C.SITE||C.BRAND)} ou l’atelier me le demande, et je prends à ma charge toute réclamation d’un titulaire de ces logos. Sans cette autorisation, la tenue ne peut pas être fabriquée avec ces logos. »</p>
    <label class="f">Ton prénom et ton nom (signature) <input type="text" id="spSign" maxlength="60" autocomplete="name" value="${esc(S.spSign)}" placeholder="ex. Camille Leroy"></label>
    <label class="consent"><input type="checkbox" id="spRights"${S.spRights?' checked':''}> Je signe cette déclaration.</label></div>`:''}</div>
    <div class="nav2">${back(2)}<button class="btn" type="button" data-go="4">${all.length?'Suivant':'Continuer sans sponsor'}</button></div>`}

/* ---------- annuler, rétablir, avant / après, copie ---------- */
const HIST=(()=>{let past=[],next=[],cur=null,t=0,mute=false;
  const FK=['name','last','nick','num','brand','flag','fonts','fontSame','sty','pos','adj','brandZ','choice'];
  const shot=()=>{const o={};FK.forEach(k=>o[k]=clone(S[k]===undefined?null:S[k]));o.sponsors=S.sponsors.map(x=>Object.assign({},x,{spots:x.spots.slice()}));o.props=S.img.props.slice();o.base=S.img.base;o.vers=Object.fromEntries(Object.entries(S.vers).map(([k,v])=>[k,v.slice()]));o.vcur=Object.assign({},S.vcur);
    o.key=JSON.stringify(FK.map(k=>o[k]))+o.sponsors.map(x=>x.id+x.spots+(x.k||1)+x.src.length).join()+o.props.map(LAY.sig).join()+LAY.sig(o.base);return o};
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
  if(!h){h=document.createElement('div');h.id='layHist';$('#v-studio .stage').appendChild(h)}h.innerHTML=layHist();LAY.overlay([]);LAY.paint().catch(e=>console.warn(e))}

/* ---------- étape 2 : outils sans nouvelle génération ---------- */
let rcA=null,rcP=null,rcFor='';
const MIXV=[['jf','Devant du maillot'],['jb','Dos du maillot'],['p','Pantalon'],['g','Gants']];
function layTools(){if(!LAY.live()||!S.gen.prop)return '';const L=propList(),V=S.vers[S.choice]||[];
  if(rcFor!==LAY.sig(S.img.base)){rcFor=LAY.sig(S.img.base);rcP=rcA=null;layPalette(S.img.base).then(p=>{rcP=p;const b=$('#rcBox');if(b)b.innerHTML=rcHTML()}).catch(()=>{})}
  return `<div class="box ltools">${layHist()}${V.length>1&&(S.vcur[S.choice]??V.length-1)!==0?'<button type="button" class="lnk" data-ver="0">Revenir à la version originale</button>':''}
    <details><summary>Changer une couleur, sans toucher au reste</summary><div id="rcBox">${rcHTML()}</div></details>
    ${L.length>1?`<details><summary>Mélanger les propositions</summary><p class="note">Prends chaque pièce dans la proposition que tu préfères.</p><div class="mixg">${MIXV.map(([k,l])=>`<label class="f">${l} <select data-mix="${k}">${L.map(i=>`<option value="${i}"${i===S.choice?' selected':''}>${esc(propName(i))}</option>`).join('')}</select></label>`).join('')}</div><button type="button" class="btn g sm" id="mixGo">Mélanger</button>
      <label class="f" style="margin-top:12px">Ou garde ces motifs avec les couleurs de <select id="mixCol">${L.filter(i=>i!==S.choice).map(i=>`<option value="${i}">${esc(propName(i))}</option>`).join('')}</select></label><button type="button" class="btn g sm" id="mixColGo">Prendre ces couleurs</button></details>`:''}
    <details><summary>3 variantes de cette tenue</summary><p class="note">On garde ce qui fait son style, et on t’en dessine trois nouvelles versions.</p><button type="button" class="btn g sm" id="varGo">Dessiner 3 variantes</button></details></div>`}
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
  if(D.etab){S.sel=D.etab;S.selZ=null;save();renderStudio();return}
  if(D.lz){const el=LAY.selEl();if(!el)return;LAY.toggle(el,D.lz);up();return}
  if(D.lact){const el=LAY.selEl(),z=S.selZ;if(!el||!z)return;if(D.lact==='x'){LAY.toggle(el,z);up();return}if(D.lact==='0'){delete S.adj[el+'|'+z];up();return}const A=LAY.adjOf(el,z);if(D.lact==='-')A.k=Math.max(.3,A.k/1.12);if(D.lact==='+')A.k=Math.min(3,A.k*1.12);if(D.lact==='l')A.r-=5;if(D.lact==='r')A.r+=5;up();return}
  const st=()=>S.sty[S.sel]=styOf(S,S.sel);
  if(D.ec){st().color=D.ec;up();return}if(D.eo){st().ocol=D.eo;up();return}if(D.efx!==undefined){st().fx=D.efx;up();return}
  if(t.id==='styAll'){const s=styOf(S,S.sel),f=S.fonts[S.sel];ELS.forEach(([k])=>{S.sty[k]=Object.assign({},s,{off:styOf(S,k).off,k:styOf(S,k).k});S.fonts[k]=f});up();toast('Même style partout');return}
  if(D.sps){S.sel='sp:'+D.sps;S.selZ=null;save();renderStudio();return}
  const cur=()=>S.sponsors.find(x=>'sp:'+x.id===S.sel);
  if(t.id==='spDup'){const x=cur();if(!x)return;const used=new Set(LAY.wanted(S).map(w=>w.z)),n=Object.assign({},x,{id:newId(),spots:[SPOTS.find(z=>!used.has(z))||'Bas du dos']});S.sponsors.push(n);S.sel='sp:'+n.id;S.selZ=null;up();return}
  if(t.id==='spCut'){const x=cur();if(!x)return;const r=await cutBg(x.src);if(!r){toast('Le fond n’est pas uni : l’atelier le détourera');return}x.src0=x.src;x.src=r;x.ok=true;up();return}
  if(t.id==='spUncut'){const x=cur();if(!x)return;x.src=x.src0;delete x.src0;x.ok=false;up();return}
  if(D.rca!==undefined){rcA=+D.rca;$('#rcBox').innerHTML=rcHTML();return}
  if(D.rcb){doRecolor(D.rcb);return}
  if(t.id==='mixGo'){const p={};$$('[data-mix]').forEach(s=>p[s.dataset.mix]=+s.value);if(new Set(Object.values(p)).size===1){toast('Choisis au moins deux propositions différentes');return}pushVer(await layMix(p),'Mélange');S.retouches.push('mélange : '+MIXV.map(([k,l])=>l+' '+propName(p[k])).join(', '));up();toast('Mélange prêt');return}
  if(t.id==='mixColGo'){if(!credit())return;const k=+$('#mixCol').value,im=S.img.props[k];runGen(MS.ret,async()=>{pushVer(await checked(await HKGen.generate({prompt:P.mixcol(),images:[S.img.base,im]})),'Mélange de couleurs');S.nGen=(S.nGen||0)+1;useCredit();S.retouches.push('couleurs de '+propName(k))});return}
  if(t.id==='varGo'){if(!credit())return;S.quizSkip=true;runGen(MS.prop,async real=>{keepImg=S.img.base;keepVar=true;try{await genProps(real)}finally{keepImg=null;keepVar=false}S.gen.prop=true;S.gen.kid=false});return}
});
async function doRecolor(hex){const f=rcP&&rcP[rcA];if(!f)return;try{const im=await layRecolor(S.img.base,f,hex);pushVer(im,'Couleur changée');const c=ALLCOLS.find(q=>q[1]===hex);S.retouches.push('couleur '+f.hex+' remplacée par '+(c?c[0]:hex));rcA=null;save();renderStudio();toast('Couleur changée, le reste est identique')}catch(e){console.warn(e);toast('Impossible de changer cette couleur')}}
document.addEventListener('input',e=>{if(!studioOn())return;const t=e.target,D=t.dataset,st=()=>S.sty[S.sel]=styOf(S,S.sel);
  if(t.id==='nick')S.nick=t.value;
  if(D.el){S.gen.kid=false;const w=S.sel!==D.el;S.sel=D.el;if(S.step===2&&(w||!elText(S,D.el)!==!$('#elOn'))){save();const p=t.selectionStart;renderStudio();const n=$('#'+t.id);if(n){n.focus({preventScroll:true});try{n.setSelectionRange(p,p)}catch(_){}}return}}
  if(D.er){st()[D.er]=+t.value;S.gen.kid=false}
  if(D.ecx!==undefined){st().color=t.value}if(D.eox!==undefined){st().ocol=t.value}
  if(D.el||D.er||D.ecx!==undefined||D.eox!==undefined){save();LAY.soon()}});
document.addEventListener('change',e=>{if(!studioOn())return;const t=e.target,st=()=>S.sty[S.sel]=styOf(S,S.sel),up=()=>{S.gen.kid=false;save();renderStudio()};
  if(t.id==='elOn'){st().off=!t.checked;up()}if(t.id==='elOut'){st().outline=t.checked;up()}
  if(t.id==='selZ'){S.selZ=t.value;save();renderStudio()}if(t.id==='brandZ'){S.brandZ=t.value;up()}if(t.id==='flag'&&S.step===2){S.flag=t.value;up()}
  if(t.dataset.rcbx!==undefined)doRecolor(t.value);
  if(t.dataset.ecx!==undefined||t.dataset.eox!==undefined)up()});
document.addEventListener('click',e=>{if(e.target.closest('[data-zv]'))setTimeout(()=>LAY.overlay(),0)});
/* fond uni d'un logo rendu transparent depuis les bords, sans toucher à l'intérieur */
async function cutBg(src){const i=await LAY.load(src),w=i.naturalWidth,h=i.naturalHeight,c=LAY.cv(w,h),x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,w,h),p=d.data,at=(X,Y)=>(Y*w+X)*4,k=[at(0,0),at(w-1,0),at(0,h-1),at(w-1,h-1)],R=[0,1,2].map(j=>p[k[0]+j]),D=a=>Math.abs(p[a]-R[0])+Math.abs(p[a+1]-R[1])+Math.abs(p[a+2]-R[2]);
  if(k.some(a=>D(a)>45))return null;const seen=new Uint8Array(w*h),q=[];for(let X=0;X<w;X++)q.push(X,(h-1)*w+X);for(let Y=0;Y<h;Y++)q.push(Y*w,Y*w+w-1);let n=0;
  while(q.length){const a=q.pop();if(seen[a])continue;seen[a]=1;const v=D(a*4);if(v>90)continue;p[a*4+3]=v>45?Math.round((v-45)/45*255):0;n++;if(v>45)continue;const X=a%w;if(X)q.push(a-1);if(X<w-1)q.push(a+1);if(a>=w)q.push(a-w);if(a<w*(h-1))q.push(a+w)}
  if(n>w*h*.97)return null;x.putImageData(d,0,0);return c.toDataURL('image/png')}
/* tout ce qu'il faut pour retrouver une tenue à l'identique */
const LCFG=['name','last','nick','num','brand','flag','fonts','fontSame','sty','pos','adj','brandZ'];
const layCfg=()=>Object.assign(clone(Object.fromEntries(LCFG.map(k=>[k,S[k]===undefined?null:S[k]]))),{sponsors:clone(S.sponsors)});
/* fiche atelier : textes exacts, style et emplacements */
function laySheet(c){const L=[],nm=h=>{const k=COLORS.find(x=>x[1]===h);return (k?k[0]+' ':'')+h};
  for(const[el,l]of ELS){const s=styOf(c,el),t=elPrint(c,el),z=(c.pos||{})[el]||[];if(!t||s.off||!z.length){if(el==='first'||el==='num')L.push(`- ${l} : aucun`);continue}
    const f=fontOf((c.fonts||{})[el]);L.push(`- ${l} : « ${t} » · ${z.join(', ')}`,`    police ${f.fam}${f.fw!==400?' '+f.fw:''}${f.fs==='italic'?' italique':''} (fonts.google.com/specimen/${f.fam.replace(/ /g,'+')}) · couleur ${nm(s.color)}${s.outline?` · contour ${nm(s.ocol)}${s.ow!==1?' x'+s.ow:''}`:' · sans contour'}${s.k!==1?` · taille ${Math.round(s.k*100)} %`:''}${s.slant?` · inclinaison ${s.slant}°`:''}${s.fx?` · effet ${s.fx==='ombre'?'ombre portée':'double contour'}`:''}`)}
  if(c.flag)L.push(`- Drapeau au col : ${FLAGS.find(f=>f[0]===c.flag)[1]}`);
  if(c.pos)L.push(`- Logo ${C.SITE||C.BRAND} : une seule fois, ${LAY.brandZone(c).toLowerCase()}`);
  L.push('- Rien d’autre ne doit être imprimé : ni numéro, ni texte, ni marque en plus.');return L}
