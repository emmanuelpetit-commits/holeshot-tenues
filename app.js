/* MAAX V1 : tenues uniquement. Vanilla JS, aucune dépendance. */
const C=window.HK_CONFIG;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur=n=>{const v=Math.round(n*100)/100;return v.toLocaleString('fr-FR',{minimumFractionDigits:Number.isInteger(v)?0:2,maximumFractionDigits:2})+' €'};
const clone=o=>JSON.parse(JSON.stringify(o));
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
let tT;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),2800)};
const slug=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

/* ---------- données ---------- */
const PLUS=(C.PIECES_PLUS||[]).filter(p=>p[3]&&p[2]>0),PIECES=C.PIECES.concat(PLUS.map(p=>[p[0],p[1],p[2],false])),piece=k=>PIECES.find(p=>p[0]===k);
const PACK=PIECES.filter(p=>p[3]).map(p=>p[0]);
const packFull=PIECES.filter(p=>p[3]).reduce((a,p)=>a+p[2],0);
const SIZES=['4 ans','6 ans','8 ans','10 ans','12 ans','14 ans','16 ans'];
const SIZE_CM=[[0,110,'4 ans'],[110,122,'6 ans'],[122,134,'8 ans'],[134,146,'10 ans'],[146,158,'12 ans'],[158,166,'14 ans'],[166,177,'16 ans']];
const sizeFor=cm=>{cm=+cm;if(!cm)return null;const r=SIZE_CM.find(x=>cm>=x[0]&&cm<x[1]);return r?r[2]:null};
/* au-delà de la plus grande taille : tenue adulte, pas encore proposée */
const MAX_CM=SIZE_CM[SIZE_CM.length-1][1]-1,MIN_CM=90;
const tooTall=h=>+h>MAX_CM,tooSmall=h=>h!==''&&+h<MIN_CM;
const GLOVES=['3XS (4-5 ans)','2XS (6-7 ans)','XS (8-9 ans)','S (10-11 ans)','M (12-13 ans)','L (14-16 ans)'];
const gloveFor=s=>!s?'':GLOVES[Math.max(0,Math.min(5,SIZES.indexOf(s)))];
const D=C.DELAYS;
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const fmtDay=d=>new Date(d).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'long'});
const fmt=d=>new Date(d).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
/* UNE seule source pour tous les délais du site : C.DELAYS (+ C.EXPRESS si l'atelier le garantit) */
const EXP=C.EXPRESS&&C.EXPRESS.days>0?C.EXPRESS:null;
const exDays=ex=>ex&&EXP?EXP.days:0;
const etaMin=(from,ex)=>addDays(from||Date.now(),Math.max(D.bat+2,D.totalMin-exDays(ex)));
const etaMax=(from,ex)=>addDays(from||Date.now(),Math.max(D.bat+3,D.totalMax-exDays(ex)));
const etaTxt=(from,ex)=>`entre le ${fmtDay(etaMin(from,ex))} et le ${fmtDay(etaMax(from,ex))}`;
const batTxt=()=>`sous ${D.bat*24} h`;
const weeksTxt=()=>D.totalTxt;

const PROPS=[{img:'img/prop1.jpg',name:'Miami néon',bg:['#ff3ea5','#18d2ff'],base:'#16161c'},{img:'img/prop2.jpg',name:'Stars & stripes',bg:['#0b2a6b','#d0102b'],base:'#0b2a6b'},{img:'img/prop3.jpg',name:'Camo rouge',bg:['#8f0d14','#1b1b1b'],base:'#3a0a0e'}];
const THEMES=['Jeu vidéo','Film','Super-héros','Espace','USA','Camo','Drapeau français','Flammes','Damier','Fluo','Noir et or'];
/* polices gratuites (Google Fonts, licence OFL ou Apache 2.0 : usage commercial autorisé) */
const F=(id,label,cat,fam,fw,fs,lic)=>({id,label,cat,ff:`"${fam}"`,fam,fw:fw||400,fs:fs||'normal',lic:lic||'OFL'});
const FONTS=[F('racing','Racing','Racing','Barlow Condensed',900,'italic'),F('speed','Speed','Racing','Racing Sans One'),F('faster','Vitesse','Racing','Faster One'),F('teko','Sport','Racing','Teko',700),
  F('block','Block','Block','Bebas Neue'),F('anton','Impact','Block','Anton'),F('russo','Moto GP','Block','Russo One'),F('squada','Squad','Block','Squada One'),
  F('varsity','Varsity','Collège','Graduate'),F('slab','Slab','Collège','Alfa Slab One'),F('bungee','Bungee','Collège','Bungee'),
  F('orbitron','Futur','Futuriste','Orbitron',900),F('audio','Audio','Futuriste','Audiowide'),
  F('stencil','Army','Stencil','Black Ops One'),F('saira','Stencil','Stencil','Saira Stencil One'),
  F('kaushan','Kaushan','Signature','Kaushan Script'),F('yellow','Yellowtail','Signature','Yellowtail'),F('script','Marker','Signature','Permanent Marker',400,'normal','Apache 2.0'),F('salt','Rock Salt','Signature','Rock Salt',400,'normal','Apache 2.0'),
  F('graff','Graffiti','Graffiti','Sedgwick Ave Display')];
const FCATS=[...new Set(FONTS.map(f=>f.cat))];
const FEL=[['first','Prénom'],['last','Nom'],['num','Numéro']];
const KCOLS=window.HK_PALETTE;/* palette complète : couleurs.js */
const COLORS=KCOLS.map(c=>[c[0],c[1]]);
/* couleurs nommées façon moto (repère parlant pour les parents) ; le studio reçoit la teinte, jamais le nom de la marque */
const MOTOCOLS=[['Rouge Honda','#cc0000','deep racing red (#CC0000)'],['Orange KTM','#ff6600','bright racing orange (#FF6600)'],['Vert Kawasaki','#66cc00','lime racing green (#66CC00)'],['Bleu Yamaha','#0033a0','deep racing blue (#0033A0)'],['Jaune Suzuki','#ffd200','racing yellow (#FFD200)'],['Rouge GasGas','#d4001a','bright red (#D4001A)'],['Bleu Husqvarna','#00205b','navy blue (#00205B)'],['Blanc Husqvarna','#f4f4f4','clean white (#F4F4F4)'],['Bleu Sherco','#1d4ea8','medium blue (#1D4EA8)'],['Rouge Beta','#e30613','signal red (#E30613)'],['Jaune Husqvarna','#ffcd00','golden yellow (#FFCD00)'],['Noir mat','#1a1a1a','matte black (#1A1A1A)']];
const ALLCOLS=KCOLS.concat(MOTOCOLS);
const QUIZ=[
 {k:'who',q:'Elle est pour qui, cette tenue ? (plusieurs possibles)',o:['Un petit garçon','Une petite fille','Un ado','Une ado','Un adulte'],multi:true},
 {k:'mood',q:'Quelle ambiance ? (plusieurs possibles)',o:['Agressive','Fun','Classe','Rétro','Futuriste','Sobre'],multi:true},
 {k:'base',q:'Plutôt une tenue… (plusieurs possibles)',o:['Foncée','Claire','Très colorée'],multi:true},
 {k:'cols',q:'Tes 3 couleurs ?',cols:true},
 {k:'mot',q:'Des motifs ? (plusieurs possibles)',o:['Flammes','Camo','Damier','Rayures','Éclairs','Étoiles','Graffiti','Aucun motif'],multi:true},
 {k:'idea',q:'Décris ton idée en une phrase',text:true}];
/* parent exigeant : quand une tenue est déjà affichée, on commence par ce qu'il garde et ce qui ne va pas */
const QFIX=[
 {k:'like',q:'Dans la tenue affichée, qu’est-ce que tu gardes ? (plusieurs possibles)',o:['Les couleurs','Les motifs','Le style général','La disposition','Rien du tout'],multi:true,none:'Rien du tout'},
 {k:'dislike',q:'Et qu’est-ce qui ne te plaît pas ? (plusieurs possibles)',o:['Les couleurs','Trop chargée','Trop sobre','On ne voit pas le thème','Trop enfantine','Pas assez originale','Les motifs','Le pantalon'],multi:true}];
const QFIXTXT=[
 {k:'more',q:'Qu’est-ce qui coince encore ?',o:['Les couleurs','Trop chargée','Trop sobre','On ne voit pas le thème','Trop enfantine','Les motifs','Le pantalon','Le col et les manches'],multi:true}];
const quizQs=()=>(S.img.base&&S.gen.prop?QFIX:[]).concat(QUIZ);
let qz=null;/* questionnaire en cours : {i, a, qs} */
let keepImg=null;/* tenue de référence envoyée avec un questionnaire « je garde… » */
let fbFix=[];/* « Presque » : ce qui coince encore */
const QEN={like:{'Les couleurs':'its colour palette','Les motifs':'its motifs and graphics','Le style général':'its overall style','La disposition':'its layout and placement of graphics'},
 dislike:{'Les couleurs':'the colours (change the palette)','Trop chargée':'too busy, too many graphics (simplify, more breathing room)','Trop sobre':'too plain (bolder graphics)','On ne voit pas le thème':'the theme is not recognisable (make the theme obvious at first glance)','Trop enfantine':'too childish (more mature, pro racing look)','Pas assez originale':'not original enough (more unexpected, unique concept)','Les motifs':'the motifs (use different ones)','Le pantalon':'the pants design (redesign the pants)','Le col et les manches':'the collar and sleeves (redesign them)'},
 who:{'Un petit garçon':'a young boy (6-9)','Une petite fille':'a young girl (6-9)','Un ado':'a teenage boy','Une ado':'a teenage girl','Un adulte':'an adult rider'},mood:{Agressive:'aggressive, sharp, intimidating',Fun:'fun, playful, cartoon energy',Classe:'classy, premium, elegant',Rétro:'retro 80s-90s motocross',Futuriste:'futuristic, tech, cyber',Sobre:'sober, minimal, clean'},base:{Foncée:'dark base',Claire:'light or white base','Très colorée':'very colourful all-over'}};
function briefOf(a){const L=[];const lk=(a.like||[]).filter(x=>QEN.like[x]),dl=(a.dislike||[]).filter(x=>QEN.dislike[x]);
  if(lk.length)L.push('KEEP from the parent’s current favourite design (last attached image): '+lk.map(x=>QEN.like[x]).join(', '));
  if(dl.length)L.push('the parent REJECTED the previous design because of: '+dl.map(x=>QEN.dislike[x]).join('; ')+'. Fix these points clearly, the difference must be visible at first glance');const arr=v=>[].concat(v||[]);const W=arr(a.who).map(x=>QEN.who[x]).filter(Boolean),M=arr(a.mood).map(x=>QEN.mood[x]).filter(Boolean),B=arr(a.base).map(x=>QEN.base[x]).filter(Boolean);
  if(W.length)L.push('for '+W.join(' / '));if(M.length)L.push('mood: '+M.join(' + '));if(B.length)L.push(B.join(' mixed with '));
  if(a.cols&&a.cols.length)L.push('main colours: '+a.cols.map(c=>colEN(c)).join(', '));if(a.mot&&a.mot.length)L.push('motifs: '+(a.mot.includes('Aucun motif')?'none, clean blocks':a.mot.join(', ')));if(a.idea)L.push('idea described by the parent in French (instruction only, never text to print): '+a.idea.replace(/["«»]/g,''));return L.join('; ')}
function quizHTML(){if(!qz){
    if(S.step===1&&S.fb==='ask')return `<div class="quiz ask"><b>Alors, on se rapproche ?</b><p>Dis-le franchement, on corrige.</p><div class="qbtns"><button type="button" class="btn sm" id="fbYes">J’adore</button><button type="button" class="btn g sm" id="fbAlmost">Presque</button><button type="button" class="btn g sm" id="fbNo">Toujours pas</button></div></div>`;
    if(S.step===1&&S.fb==='almost')return `<div class="quiz"><div class="qtop"><span>On y est presque</span><button type="button" class="lnk" id="fbClose">Fermer</button></div><b>Qu’est-ce qui coince encore ?</b><div class="chips">${QFIXTXT[0].o.map(o=>`<button type="button" class="chip${fbFix.includes(o)?' on':''}" data-fbf="${esc(o)}">${esc(o)}</button>`).join('')}</div><textarea id="fbTxt" rows="2" placeholder="ex. Le rouge trop foncé, et je veux le logo plus gros sur la poitrine"></textarea><p class="note" style="margin:0">On corrige la tenue affichée, sans tout recommencer.</p><div class="qbtns"><button type="button" class="btn sm" id="fbFixGo">Corriger cette tenue</button></div></div>`;
    if(S.nGen>=(C.GUIDE_AT||3)&&!S.quizSkip&&S.step===1)return `<div class="quiz ask"><b>Envie d’aller encore plus loin ?</b><p>Précise tes envies en quelques questions, 1 minute : on crée ensemble 3 nouvelles versions.</p><div class="qbtns"><button type="button" class="btn sm" id="qzGo">C’est parti</button><button type="button" class="btn g sm" id="qzSkip">Passer</button></div></div>`;
    if(S.step===1&&S.gen.prop)return `<button type="button" class="guide" id="qzGo"><b>Pas encore ça ?</b> Dis-nous ce que tu veux changer, on te guide</button>`;
    if(S.step===0)return `<button type="button" class="guide" id="qzGo"><b>Pas d’idée ?</b> 6 petites questions et on te guide</button>`;
    return ''}
  const QS=qz.qs,Q=QS[qz.i],a=qz.a[Q.k];
  let body='';
  if(Q.cols)body=`<div class="swatches kc">${KCOLS.map(c=>`<button type="button" class="sw${(a||[]).includes(c[0])?' on':''}" data-qc="${c[0]}" style="--c:${c[1]}" aria-label="${c[0]}" title="${c[0]}"></button>`).join('')}</div><p class="note" style="margin:4px 0 0">${(a||[]).join(' · ')||'Touche jusqu’à 3 couleurs'}</p>`;
  else if(Q.text)body=`<textarea id="qzIdea" rows="3" placeholder="ex. Comme le jeu Fortnite, avec des éclairs violets">${esc(a||'')}</textarea>`;
  else body=`<div class="chips">${Q.o.map(o=>`<button type="button" class="chip${(Q.multi?(a||[]).includes(o):a===o)?' on':''}" data-qo="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
  const last=qz.i===QS.length-1;
  return `<div class="quiz"><div class="qtop"><span>Question ${qz.i+1} sur ${QS.length}</span><button type="button" class="lnk" id="qzClose">Fermer</button></div><div class="qbar"><i style="width:${(qz.i+1)/QS.length*100}%"></i></div><b>${Q.q}</b>${body}
    <div class="qbtns">${qz.i?'<button type="button" class="btn g sm" id="qzPrev">Retour</button>':''}${last?'<button type="button" class="btn sm" id="qzDone">Créer 3 nouvelles tenues</button>':([].concat(a||[]).length?'<button type="button" class="btn sm" id="qzNext">Suivant</button>':'<button type="button" class="btn g sm" id="qzNext">Passer cette question</button>')}</div></div>`}
const FLAGS=[['FR','France'],['BE','Belgique'],['CH','Suisse'],['LU','Luxembourg'],['','Pas de drapeau']];
const FLAG_EN={FR:'French',BE:'Belgian',CH:'Swiss',LU:'Luxembourg'};
const STYLE_REFS=['img/ref-board-1.jpg'];
const SPOTS=['Poitrine','Manche gauche','Manche droite','Haut du dos','Cuisse (pantalon)','Gants'];
const STEPN=['Inspiration','Design','Personnalisation','Sponsors','Tenue portée','Tailles','Livraison'];

const svgUrl=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
const DEMO_SP=[
  {name:'Turbo Garage',ok:true,spot:'Poitrine',src:svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 90"><ellipse cx="100" cy="45" rx="96" ry="40" fill="#111" stroke="#ff7a00" stroke-width="6"/><text x="100" y="50" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="34" fill="#ff7a00" text-anchor="middle">TURBO</text><text x="100" y="72" font-family="Arial" font-weight="700" font-size="14" fill="#fff" text-anchor="middle">GARAGE</text></svg>')},
  {name:'MX Academy 77',ok:true,spot:'Manche gauche',src:svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 90"><rect x="4" y="10" width="192" height="70" fill="#fff" stroke="#1f3cff" stroke-width="6"/><text x="70" y="60" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="40" fill="#111" text-anchor="middle">MX</text><rect x="122" y="18" width="66" height="54" fill="#1f3cff"/><text x="155" y="61" font-family="Arial Black,Arial" font-weight="900" font-size="38" fill="#fff" text-anchor="middle">77</text></svg>')},
  {name:'Ridge Racing',ok:true,spot:'Cuisse (pantalon)',src:svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 90"><path d="M60 6h80l10 10v34c0 20-30 34-50 38-20-4-50-18-50-38V16z" fill="#1b1b1b" stroke="#2bd36b" stroke-width="6"/><text x="100" y="48" font-family="Arial Black,Arial" font-weight="900" font-size="24" fill="#fff" text-anchor="middle">RIDGE</text><text x="100" y="66" font-family="Arial" font-weight="700" font-size="12" fill="#2bd36b" text-anchor="middle">RACING</text></svg>')}];

/* ---------- accueil ---------- */
const CHAIN=[['img/inspo.jpg','Ton inspiration','Une capture de jeu, une photo, quelques mots : « Miami, néon, palmiers ».',''],
  ['img/prop1.jpg','La planche','Thème « Miami, néon, palmiers » : maillot et pantalon, face et dos.',''],
  ['img/name.jpg','+ Prénom','« Noah Leroy » en grand dans le dos, dans la police choisie.',''],
  ['img/number.jpg','+ Numéro','Le 24, comme sur la plaque.',''],
  ['img/final.jpg','+ Sponsors','Les logos du club, posés au propre.',''],
  ['img/kid.jpg','Projection','Ton pilote, déjà dans ta tenue (option).',''],
  ['img/bat.jpg','Le BAT atelier','Les panneaux à plat, prêts à imprimer. Tu valides.','wide'],
  ['img/hero.jpg','Sur la piste','Et tu roules comme un pro.','']];
$('#chain').innerHTML=CHAIN.map((c,i)=>`<figure class="${c[3]}"><span class="n">${String(i+1).padStart(2,'0')}</span><img src="${c[0].replace('.jpg','.webp')}" alt="${esc(c[1])}" loading="lazy" decoding="async"><figcaption><b>${c[1]}</b><span>${c[2]}</span></figcaption></figure>`).join('');
const sc=d=>{const el=$('#chain');el.scrollBy({left:d*(el.firstElementChild.offsetWidth+18),behavior:'smooth'})};
$('#cPrev').addEventListener('click',()=>sc(-1));$('#cNext').addEventListener('click',()=>sc(1));
const STEPS=[['Imagine','Une photo, une capture de jeu ou quelques mots. Le studio te dessine 3 tenues complètes, tu choisis celle qui te plaît.','Gratuit, sans compte'],
  ['Personnalise','Prénom, numéro, 20 polices, couleurs, logos de tes sponsors. Tu vois ta tenue portée avant de commander.','Tu gardes la main'],
  ['Valide et reçois',`L’atelier t’envoie la maquette à valider avant fabrication (BAT) ${batTxt()}, ${C.MAX_BAT_REVISIONS} corrections incluses. Ensuite : fabrication ${D.fabMin} à ${D.fabMax} jours, livraison ${D.shipMin} à ${D.shipMax} jours.`,'Rien n’est fabriqué sans ton accord']];
$('#steps').innerHTML=STEPS.map((s,i)=>`<div class="step"><i>${String(i+1).padStart(2,'0')}</i><b>${s[0]}</b><p>${s[1]}</p><small>${s[2]}</small></div>`).join('');
$$('.pxPack').forEach(e=>e.textContent=eur(C.PACK_PRICE));
$('#pxRows').innerHTML=PIECES.map(p=>`<li><span>${p[1]}</span><b>${eur(p[2])}</b></li>`).join('');

/* ---------- studio : état ---------- */
const DEF={step:0,max:0,photos:[],demoInspo:false,text:'',themes:[],
  choice:0,retouch:'',retouches:[],rPhotos:[],rCols:[],cols:[],vers:{},vcur:{},nGen:0,quizSkip:false,brief:'',fb:null,qa:null,wantName:true,name:'',last:'',wantNum:true,num:'',flag:'FR',brand:'',fonts:{first:'kaushan',last:'racing',num:'racing'},fontSame:false,color:'#ffffff',outline:true,namePos:['Dos du maillot','Arrière du pantalon'],numPos:['Dos','Devant','Hanche'],teamPos:['Devant du maillot'],
  sponsors:[],demoSp:false,spRights:false,kidConsent:false,tryMode:'man',man:{who:'Garçon',age:'8 ans',build:'Moyenne',skin:'Claire',hair:'Bruns'},pieces:['maillot','pantalon','gants'],size:'',pSize:'',vSize:'',glove:'',height:'',meas:{chest:'',waist:'',inseam:'',arm:'',hand:''},express:false,gift:'',copy:false,copied:false,copyNote:'',spSign:'',spAt:0,
  img:{props:[],base:null,txt:null,sp:null,kid:null},sib:{on:false,name:'',num:'',size:'8 ans'},sibs:[],inv:{on:false,rs:'',tva:''},race:'',
  addr:{first:'',last:'',line:'',zip:'',city:'',country:'FR',phone:''},mail:'',pay:'card',cgv:false,gen:{}};
let kids=[];/* photos de l'enfant : jamais enregistrées */
let S=Object.assign(clone(DEF),store.get('hk1_draft',{}));if(S.font&&!(store.get('hk1_draft',{})||{}).fonts)S.fonts={first:S.font,last:S.font,num:S.font};delete S.font;if(!S.vers||typeof S.vers!=='object')S.vers={};if(!S.vcur||typeof S.vcur!=='object')S.vcur={};if(!Array.isArray(S.rPhotos))S.rPhotos=[];if(!Array.isArray(S.rCols))S.rCols=[];if(!Array.isArray(S.teamPos))S.teamPos=clone(DEF.teamPos);let fTab='first';{const d=store.get('hk1_draft',null);/* anciens brouillons : la taille était remplie d'office, on la redemande */if(d&&d.vSize===undefined){if(d.height&&!tooTall(d.height)){S.pSize=d.pSize||d.size;S.vSize=d.size}else S.size=S.pSize=S.vSize=S.glove=''}}if(!Array.isArray(S.cols))S.cols=[];if(!Array.isArray(S.sibs))S.sibs=[];if(S.sib&&S.sib.on&&!S.sibs.length){S.sibs=[{name:S.sib.name,num:S.sib.num,size:S.sib.size}];S.sib.on=false}['sib','inv','addr','gen','img','fonts','meas','man'].forEach(k=>S[k]=Object.assign(clone(DEF[k]),S[k]||{}));
/* brouillon commencé quand un pays aujourd'hui fermé était proposé */
if(!C.SHIPPING[S.addr.country])S.addr.country=Object.keys(C.SHIPPING)[0];
const lite=()=>Object.assign({},S,{photos:[],rPhotos:[],vers:{},vcur:{},img:{props:[],base:S.img.base&&S.img.base.length<300?S.img.base:null,txt:null,sp:null,kid:null},sponsors:S.sponsors.filter(s=>!s.src||s.src.length<4000)});
if(S.demoImgs||S.demoInspo){S.demoImgs=false;S.demoInspo=false;S.img=clone(DEF.img);S.gen={};S.step=0;S.max=0}
/* les images (propositions, versions, photos) vont dans IndexedDB : localStorage est trop petit sur iPhone */
const DDB=(()=>{let db;const open=()=>db||(db=new Promise((ok,ko)=>{const r=indexedDB.open('hk1_draftimg',1);r.onupgradeneeded=()=>r.result.createObjectStore('d');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}));
  return{put:v=>open().then(d=>new Promise(ok=>{const t=d.transaction('d','readwrite');t.objectStore('d').put(v,'cur');t.oncomplete=ok;t.onerror=ok})).catch(()=>{}),
    get:()=>open().then(d=>new Promise(ok=>{const r=d.transaction('d','readonly').objectStore('d').get('cur');r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)})).catch(()=>null)}})();
let heavyT;const heavy=()=>({photos:S.photos,rPhotos:S.rPhotos,img:S.img,vers:S.vers,vcur:S.vcur,sponsors:S.sponsors});
const save=()=>{store.set('hk1_draft',lite())||store.set('hk1_draft',Object.assign(lite(),{sponsors:[]}));clearTimeout(heavyT);heavyT=setTimeout(()=>{if(imgReady)DDB.put(heavy())},150)};/* jamais avant d'avoir relu les images, sinon on les écraserait */
let imgReady=false;/* images du brouillon relues depuis IndexedDB ? */
DDB.get().then(h=>{imgReady=true;if(!h)return;
  const emptyImg=!S.img.base&&!(S.img.props||[]).some(Boolean);
  if(emptyImg&&h.img&&(h.img.base||(h.img.props||[]).some(Boolean))){S.img=Object.assign(clone(DEF.img),h.img)}
  if(h.vers&&!Object.keys(S.vers).length){S.vers=h.vers;S.vcur=h.vcur||{}}
  if(h.photos&&!S.photos.length&&h.photos.length){S.photos=h.photos}
  if(h.rPhotos&&!S.rPhotos.length&&h.rPhotos.length){S.rPhotos=h.rPhotos}
  if(h.sponsors&&h.sponsors.length>S.sponsors.length){S.sponsors=h.sponsors}
  }).then(async()=>{
  /* images introuvables (stockage vidé par le téléphone) : on repart de la dernière création de la galerie, sinon de l'étape 1, textes gardés */
  if(S.gen.prop&&!S.img.base){const g=((await GDB.all())||[]).pop();S.img=clone(DEF.img);S.vers={};S.vcur={};
    if(g){S.choice=0;S.img.props=[g.img,null,null];S.img.base=g.img;S.vers={0:[g.img]};S.vcur={0:0};S.gen={prop:true};S.step=Math.min(S.step,1);S.max=1;toast('On a retrouvé ta dernière tenue')}
    else{S.gen={};S.step=0;S.max=0}save()}
  if(studioOn())renderStudio()});
const sponsorsAll=()=>(S.demoSp?DEMO_SP:[]).concat(S.sponsors);
const fontOf=id=>FONTS.find(f=>f.id===id)||FONTS[0];
const fontsOf=c=>{const o=c.fonts||{first:c.font,last:c.font,num:c.font};return{first:fontOf(o.first),last:fontOf(o.last),num:fontOf(o.num)}};
const fontsTxt=c=>{const f=fontsOf(c);return FEL.map(([k,l])=>`${l} ${f[k].label}`).join(' · ')};
const elTxt=(c,k)=>k==='first'?((c.name||'').trim()||'Noah'):k==='last'?((c.last||'').trim()||(c.name||'').trim()||'Leroy').toUpperCase():((c.num||'').trim()||'24');

/* aperçu vectoriel du dos du maillot : se met à jour à chaque frappe */
function jerseyBack(c,w){c=c||S;const p=PROPS[c.choice]||PROPS[0],F3=fontsOf(c),col=c.color,st=c.outline?`stroke="${col==='#0b0b0d'?'#fff':'#0b0b0d'}" stroke-width="3" paint-order="stroke"`:'';
  const T=(f,x,y,sz,t,ex)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family='${f.ff}' font-weight="${f.fw}" font-style="${f.fs}" font-size="${sz}" fill="${col}" ${st} ${ex||''}>${esc(t)}</text>`;
  const top=c.wantName?((c.last||'').trim()||(c.name||'').trim()).toUpperCase().slice(0,16):'',num=(c.wantNum?c.num:'').slice(0,3),fn=c.wantName?(c.name||'').trim().slice(0,14):'';
  const tsz=top.length>8?Math.max(18,260/top.length):32,fsz=fn.length>6?Math.max(16,150/fn.length):26;
  return `<svg class="jback" viewBox="0 0 520 300" ${w?`width="${w}"`:''} role="img" aria-label="Aperçu : ${esc(top||'sans nom')} ${esc(num)} au dos du maillot, ${esc(fn||'sans prénom')} à l’arrière du pantalon">
  <defs><linearGradient id="jg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.bg[0]}"/><stop offset="1" stop-color="${p.bg[1]}"/></linearGradient></defs>
  <path d="M95 22 L125 14 Q150 30 175 14 L205 22 L268 62 L290 140 L250 154 L232 110 L232 286 L68 286 L68 110 L50 154 L10 140 L32 62 Z" fill="url(#jg)"/>
  <path d="M68 110 L68 286 L232 286 L232 110" fill="${p.base}" opacity=".55"/>
  <path d="M125 14 Q150 30 175 14" fill="none" stroke="#0b0b0d" stroke-width="8"/>
  ${top?T(F3.last,150,74+tsz/3,tsz,top):''}
  ${num?T(F3.num,150,226,num.length>2?100:126,num):''}
  <path d="M322 40 L498 40 L506 150 L486 290 L430 290 L414 140 L406 140 L390 290 L334 290 L314 150 Z" fill="url(#jg)"/>
  <path d="M322 40 L498 40 L500 70 L320 70 Z" fill="${p.base}" opacity=".75"/>
  ${fn?T(F3.first,410,118,fsz,fn):''}
  <text x="410" y="22" text-anchor="middle" font-family="Barlow,Arial" font-size="12" fill="#8a8a96">ARRIÈRE DU PANTALON</text>
  </svg>`}

function fontPicker(){const fs=fontsOf(S),sel=S.fonts[fTab];
  const one=S.fontSame;
  return `<div class="fpick"><b style="font-size:14px">Polices</b>
  <div class="fmode" role="group" aria-label="Mode des polices"><button type="button" class="${one?'on':''}" data-fmode="1" aria-pressed="${!!one}">Harmoniser les polices<small>la même partout</small></button><button type="button" class="${one?'':'on'}" data-fmode="0" aria-pressed="${!one}">Une police par emplacement<small>prénom, nom, numéro</small></button></div>
  <p class="note" style="margin:2px 0 8px">${one?'Touche une police : prénom, nom et numéro la prennent tous, devant comme derrière.':'Touche un texte, puis sa police. Le numéro garde la même police devant et derrière.'}</p>
  ${one?'':`<div class="ftabs" role="tablist">${FEL.map(([k,l])=>`<button type="button" role="tab" class="ftab${fTab===k?' on':''}" data-ftab="${k}" aria-selected="${fTab===k}"><small>${l}</small><span style='font-family:${fs[k].ff};font-weight:${fs[k].fw};font-style:${fs[k].fs}'>${esc(elTxt(S,k).slice(0,10))}</span><em>${esc(fs[k].label)}</em></button>`).join('')}</div>`}
  <div class="fonts" id="fgrid">${FCATS.map(cat=>`<div class="fcat">${cat}</div>`+FONTS.filter(f=>f.cat===cat).map(f=>`<button type="button" class="fnt${sel===f.id?' on':''}" data-font="${f.id}" aria-pressed="${sel===f.id}" aria-label="Police ${f.label} pour le ${FEL.find(e=>e[0]===fTab)[1].toLowerCase()}"><span style='font-family:${f.ff};font-weight:${f.fw};font-style:${f.fs}'>${esc(elTxt(S,fTab).slice(0,fTab==='num'?3:9))}</span><small>${f.label}</small></button>`).join('')).join('')}</div>
  </div>`}
const curImg=st=>(st>=3&&S.gen.sp&&S.img.sp)||(st>=2&&S.img.txt)||S.img.base;
function stageFor(st){
  if(st===0){const ph=(S.demoInspo?['img/inspo.jpg']:[]).concat(S.photos).slice(0,4);
    const add=(big)=>`<label class="drop stadd${big?' big':''}" data-kind="in"><span class="plus">+</span><b>${big?'Ajouter une inspiration':'Ajouter'}</b>${big?'<small>Capture de jeu vidéo, pilote préféré, dessin… Touche ou dépose.</small>':''}<input type="file" id="inFile2" accept="image/*" multiple></label>`;
    return ph.length?{html:`<div class="col">${ph.map(p=>`<img src="${p}" alt="Inspiration">`).join('')}${ph.length<4?add(false):''}</div>`,cap:'Tes inspirations',badge:ph.length+' image'+(ph.length>1?'s':'')}
      :{html:add(true),cap:'Tes inspirations',badge:'0 image',short:true}}
  if(st===1&&S.gen.prop){const L=propList();if(L.length>1)return{html:`<div class="swipe" id="swipe" tabindex="0" aria-label="Propositions : glisse pour changer">${L.map(i=>`<div class="sl" data-i="${i}"><img src="${pImg(i)}" alt="Proposition ${propName(i)}" draggable="false" data-lay="${i}"></div>`).join('')}</div>
      <button type="button" class="sw-ar l" data-sw="-1" aria-label="Proposition précédente">‹</button><button type="button" class="sw-ar r" data-sw="1" aria-label="Proposition suivante">›</button>
      <div class="dots">${L.map(i=>`<i class="${i===S.choice?'on':''}"></i>`).join('')}</div>`,cap:'Proposition '+propName(S.choice),badge:(L.indexOf(S.choice)+1)+' / '+L.length,swipe:true}}
  if(st===4&&S.gen.kid&&S.img.kid){const K=(S.img.kids&&S.img.kids.length?S.img.kids:[S.img.kid]);return{html:`<div class="swipe" id="kswipe" tabindex="0" aria-label="Photos de ton pilote : glisse pour changer">${K.map((im,n)=>`<div class="sl"><img src="${im}" alt="Projection ${n+1} : ton pilote portant ta tenue" draggable="false" style="object-fit:cover"></div>`).join('')}</div><img class="kidkit" src="${S.img.kidKit||curImg(3)}" alt="La tenue utilisée">${K.length>1?`<button type="button" class="sw-ar k l" data-ksw="-1" aria-label="Photo précédente">‹</button><button type="button" class="sw-ar k r" data-ksw="1" aria-label="Photo suivante">›</button><div class="dots" id="kdots">${K.map((_,n)=>`<i class="${n?'':'on'}"></i>`).join('')}</div>`:''}`,cap:KCAP[0],badge:K.length>1?'1 / '+K.length:badgeTxt(),kswipe:true};}
  const img=S.gen.prop&&curImg(st);
  if(!img)return{html:'<p class="empty-st">Lance la génération pour voir tes propositions.</p>',cap:'Proposition',badge:'—'};
  const cap=(st>=3&&S.gen.sp)?'Tenue finale':(st>=2&&S.gen.txt)?'Ta tenue personnalisée':'Proposition « '+propName(S.choice)+' »';
  return{html:`<img src="${img}" alt="${esc(cap)}">`,cap,badge:badgeTxt()};
}
const badgeTxt=()=>HKGen.isReal()&&!S.demoImgs?'Ton design':'Exemple';
const propName=i=>S.demoImgs||!HKGen.isReal()?PROPS[i].name:S.copied?'Ta tenue reproduite':['Iconique','Épurée','Extrême'][i];
const propList=()=>[0,1,2].filter(i=>S.demoImgs||!HKGen.isReal()||!S.img.props.length||S.img.props[i]);
/* image d'une proposition, avec ses textes et logos quand ils sont posés en calques (layers.js) */
const pImg=i=>typeof layImg==='function'&&S.img.props[i]?layImg(i):(S.img.props[i]||PROPS[i].img);
function selectProp(i){if(i===S.choice)return;S.choice=i;S.img.base=S.img.props[i]||PROPS[i].img;S.img.txt=null;S.gen.txt=!!S.lettered;S.gen.sp=false;S.gen.kid=false;save()}
function syncSwipe(){const L=propList(),k=L.indexOf(S.choice);$$('#stageImg .dots i').forEach((d,j)=>d.classList.toggle('on',j===k));$('#stageCap').textContent='Proposition '+propName(S.choice);$('#stageBadge').textContent=(k+1)+' / '+L.length;
  $$('#stepBox .prop').forEach(b=>{const on=+b.dataset.p===S.choice;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});if(window.HKViewer)HKViewer.paint()}
function swipeTo(i,smooth){const w=$('#swipe');if(!w)return;const k=propList().indexOf(i);if(k<0)return;w.scrollTo({left:k*w.clientWidth,behavior:smooth?'smooth':'auto'})}
const KCAP=['Ton pilote au paddock','Ton pilote de dos, casque sur la tête','Ton pilote en piste'];
let kswT;document.addEventListener('scroll',e=>{const w=e.target;if(!w||w.id!=='kswipe')return;clearTimeout(kswT);kswT=setTimeout(()=>{const n=$$('#kswipe .sl').length,k=Math.round(w.scrollLeft/w.clientWidth);$$('#kdots i').forEach((d,j)=>d.classList.toggle('on',j===k));$$('#kthumbs button').forEach((d,j)=>d.classList.toggle('on',j===k));const c=$('#stageCap'),b=$('#stageBadge');if(c)c.textContent=KCAP[k]||KCAP[0];if(b&&n>1)b.textContent=(k+1)+' / '+n},60)},true);
document.addEventListener('click',e=>{const t=e.target.closest('[data-ksw],[data-kgo]');if(!t)return;const w=$('#kswipe');if(!w)return;if(t.dataset.kgo!==undefined)w.scrollTo({left:(+t.dataset.kgo)*w.clientWidth,behavior:'smooth'});else w.scrollBy({left:(+t.dataset.ksw)*w.clientWidth,behavior:'smooth'})});
let swT;document.addEventListener('scroll',e=>{const w=e.target;if(!w||w.id!=='swipe')return;clearTimeout(swT);swT=setTimeout(()=>{const L=propList(),k=Math.max(0,Math.min(L.length-1,Math.round(w.scrollLeft/w.clientWidth)));if(L[k]!==S.choice){selectProp(L[k]);syncSwipe()}},90)},true);
document.addEventListener('keydown',e=>{if(document.activeElement&&document.activeElement.id==='swipe'&&/Arrow(Left|Right)/.test(e.key)){e.preventDefault();const L=propList(),k=L.indexOf(S.choice)+(e.key==='ArrowRight'?1:-1);if(L[k]!==undefined)swipeTo(L[k],true)}});
function renderStage(){const s=stageFor(S.step);$('#stageImg').innerHTML=s.html;$('#stageImg').classList.toggle('swp',!!(s.swipe||s.kswipe));if(s.swipe)requestAnimationFrame(()=>swipeTo(S.choice,false));$('#stageImg').classList.toggle('short',!!s.short);$('#stageCap').textContent=s.cap;$('#stageBadge').textContent=s.badge}
let busy=false,genErr=null,lastBtn='';
/* durée annoncée : la moyenne des dernières générations sur cet appareil, sinon une valeur de départ */
const EST={prop:30,copy:30,ret:25,txt:25,sp:35,kid:35};
const estOf=k=>{const l=(store.get('hk1_dur',{})||{})[k]||[];return l.length?Math.max(10,Math.round(l.reduce((x,y)=>x+y,0)/l.length/5)*5):EST[k]||30};
const estSave=(k,s)=>{const d=store.get('hk1_dur',{})||{};d[k]=[s].concat(d[k]||[]).slice(0,5);store.set('hk1_dur',d)};
async function runGen(msgs,job){if(busy)return;if(!HKGen.isReal()){openAI(true);return}
  busy=true;genErr=null;HKGen.begin();const btn=lastBtn;lastBtn='';
  const kind=Object.keys(MS).find(k=>MS[k]===msgs)||'prop',est=estOf(kind),t0=Date.now(),g=$('#gen'),b=$('#genB'),bar=b.parentNode;
  g.classList.add('on');$('#v-studio .studio').classList.add('busy');document.documentElement.classList.add('glock');
  $$('#stepBox .btn').forEach(x=>{x.disabled=true;if(x.id&&/^do/.test(x.id))x.innerHTML='<span class="spin"></span> Le studio dessine…'});
  $('#genT').textContent='Le studio dessine…';$('#genGal').hidden=!galN;$('#genE').textContent=`En général, environ ${est} secondes`;
  let last='';
  const iv=setInterval(()=>{const s=(Date.now()-t0)/1000,r=s/est,late=r>1.6;bar.classList.toggle('ind',late&&!kProg);
    if(late)$('#genE').textContent='Un peu plus long que d’habitude, on continue. Tout est gardé.';
    if(kProg){const n=kProg.st.length,d=kProg.st.filter(x=>x==='done'||x==='fail').length;b.style.width=Math.max(4,Math.min(100,(d+kProg.st.filter(x=>x==='check'||x==='retry').length*.6)/n*100))+'%';const c=$('#kTime');if(c)c.textContent=Math.round(s)+' s';return}
    const n=kind==='prop'?Math.min(3,HKGen.done()):0;
    b.style.width=Math.max(n/3*100,90*(1-Math.exp(-1.7*r)))+'%';
    const m=n?`${n} proposition${n>1?'s':''} sur 3 prête${n>1?'s':''}`:msgs[Math.min(msgs.length-1,Math.floor(Math.min(1,r)*msgs.length))];if(m!==last)$('#genS').textContent=last=m},200);
  try{await job(true);estSave(kind,(Date.now()-t0)/1000)}
  catch(e){if(e&&e.code==='PAYWALL'){openPay();return}const stop=e&&e.name==='AbortError';if(!stop)console.warn(e);genErr={stop,msg:stop?'Génération arrêtée.':HKGen.explain(e),retry:()=>{const x=btn&&$('#'+btn);if(x&&!x.disabled)x.click();else runGen(msgs,job)}}}
  finally{clearInterval(iv);kProg=null;g.classList.remove('on');bar.classList.remove('ind');$('#v-studio .studio').classList.remove('busy');document.documentElement.classList.remove('glock');b.style.width='0';$('#genS').textContent='';busy=false;save();renderStudio();
    if(genErr){const x=$('#genErr');if(x)x.scrollIntoView({block:'center',behavior:'smooth'})}else if(innerWidth<900&&studioOn())scrollTo({top:0})}}
const errHTML=()=>genErr?`<div class="gerr" id="genErr" role="alert"><b>${genErr.stop?'C’est arrêté':'Ça n’a pas marché cette fois'}</b><p>${esc(genErr.msg)}</p><p class="note">${S.gen.prop?'Ta tenue est restée comme avant et ce que tu as saisi est gardé.':'Tout ce que tu as saisi est gardé.'}</p><div class="qbtns"><button type="button" class="btn sm nx" id="errRetry">Réessayer</button><button type="button" class="btn g sm nx" id="errClose">Fermer</button></div></div>`:'';
const spPending=()=>sponsorsAll().length&&S.spRights&&!S.gen.sp&&S.gen.prop&&HKGen.isReal()&&!S.demoImgs;
const go=n=>{genErr=null;if(n>5){const w=sizeIssue();if(w){n=5;toast(w.msg)}}if(n>3&&sponsorsAll().length&&!S.gen.sp)n=3;const auto=n===3&&S.step!==3&&spPending();S.step=n;S.max=Math.max(S.max,n);save();renderStudio();scrollTo({top:0,behavior:'smooth'});if(auto)setTimeout(()=>{const b=$('#doSp');if(b&&!b.disabled){toast('On replace tes logos sur ta tenue modifiée');b.click()}},300)};
/* nom de team : emplacements au choix (zéro autorisé), proposés selon les pièces choisies */
const TEAMPOS=[['maillot','Maillot',['Devant du maillot','Haut du dos','Bas du dos','Manche gauche','Manche droite','Col']],['pantalon','Pantalon',['Cuisse gauche','Cuisse droite','Arrière du pantalon','Ceinture arrière','Bas des jambes']],['gants','Accessoires',['Gants']]];
const teamGroups=c=>TEAMPOS.filter(g=>(c||S).pieces.includes(g[0]));
const teamSpots=c=>{c=c||S;const ok=teamGroups(c).flatMap(g=>g[2]);return(c.teamPos||[]).filter(x=>ok.includes(x))};
const teamWhere=()=>{const G=teamGroups();return `<div><b style="font-size:14px">Nom de ta team : où&nbsp;?</b><p class="note" style="margin:2px 0 0">Touche un ou plusieurs emplacements, ou aucun : « <span id="teamTxt">${esc(S.brand.trim().toUpperCase())}</span> » n’apparaîtra que là.</p>${G.length?G.map(g=>`<span class="note" style="display:block;margin-top:8px">${g[1]}</span>${chips(g[2],S.teamPos,'teamPos')}`).join(''):'<p class="note">Choisis au moins un maillot, un pantalon ou des gants.</p>'}</div>`};
const needTxt=()=>S.wantName||S.wantNum||!!S.brand.trim();
const chips=(list,sel,key)=>`<div class="chips" data-key="${key}">${list.map(t=>`<button type="button" class="chip${sel.includes(t)?' on':''}" data-v="${esc(t)}" aria-pressed="${sel.includes(t)}">${esc(t)}</button>`).join('')}</div>`;
const back=n=>`<button class="btn g sm nx" type="button" data-go="${n}">Retour</button>`;

/* les packs de générations payés sont déduits de la commande */
function genCreditAvail(){const c=Object.assign({used:0,paid:0,packs:0,deducted:0},store.get('hk1_cred',{}));return Math.max(0,(c.packs||0)*(C.GEN_PACK_PRICE||5)-(c.deducted||0))}
/* prix des articles d'une tenue : le pack compte pour un seul article, comme dans Shopify (checkout.js) */
const unitPrices=ps=>{const pk=PACK.every(k=>ps.includes(k));return (pk?[C.PACK_PRICE]:[]).concat(ps.filter(k=>!(pk&&PACK.includes(k))).map(k=>piece(k)[2]))};
const shopOn=()=>!!(window.HKCheckout&&HKCheckout.on);
function total(c){c=c||S;const sub=c.pieces.reduce((a,k)=>a+piece(k)[2],0);const pack=PACK.every(k=>c.pieces.includes(k));const disc=pack?packFull-C.PACK_PRICE:0;const one=sub-disc;const bat=pack?0:C.BAT_PRICE;/* BAT déjà compris dans le pack */
  const sib=(Array.isArray(c.sibs)?c.sibs:(c.sib&&c.sib.on?[c.sib]:[])).length*unitPrices(c.pieces).reduce((a,v)=>a+Math.floor(v*(1-C.SECOND_KIT_DISCOUNT)),0);const ship=(C.SHIPPING[c.addr.country]||C.SHIPPING.FR)[1];const ex=c.express&&EXP?EXP.price:0;const gen=Math.min(c.genDed!=null?c.genDed:(c===S&&!shopOn()?genCreditAvail():0),one+sib+bat);const gift=Math.min(c.giftDed!=null?c.giftDed:(c===S&&!shopOn()&&window.HKGift?HKGift.value(c.gift):0),one+sib+bat+ship+ex-gen);return{sub,disc,one,sib,bat,ship,ex,gen,gift,tot:one+sib+bat+ship+ex-gen-gift}}
const thumbOf=c=>(c.img&&(c.img.final||(c.gen.sp&&c.img.sp)||(c.gen.txt&&c.img.txt)||c.img.base))||(c.gen.sp?'img/final.jpg':c.gen.txt?'img/number.jpg':PROPS[c.choice].img);

function stepHTML(){
  const s=S.step;
  if(s===0){const ph=(S.demoInspo?[['img/inspo.jpg','d']]:[]).concat(S.photos.map((p,i)=>[p,i]));
    if(S.copy)return `<h2 class="h0">La même tenue, exactement</h2>
    <div class="mode" role="group" aria-label="Comment tu pars"><button type="button" data-cmode="0">J’ai une idée</button><button type="button" class="on" data-cmode="1" aria-pressed="true">J’ai déjà la tenue</button></div>
    <div class="box comp"><p class="note" style="margin:0">Envoie une ou plusieurs photos de la tenue (de face, de dos, le pantalon), une capture trouvée sur internet ou le fichier de ton club : on la reproduit telle quelle, sans 3 propositions.</p>
    <div class="inrow">${ph.map(([p,i])=>`<div class="ith"><img src="${p}" alt="Tenue à reproduire"><button type="button" data-rmi="${i}" aria-label="Retirer">✕</button></div>`).join('')}${ph.length<4?`<label class="drop iadd${ph.length?'':' wide'}" data-kind="in"><span class="plus">+</span><span>${ph.length?'Photo':'Ajouter la photo ou le fichier de la tenue'}</span><input type="file" id="inFile" accept="image/*" multiple></label>`:''}</div>
    <textarea id="copyNote" rows="2" aria-label="Une précision" placeholder="Une précision ? ex. Le même mais avec le pantalon tout noir">${esc(S.copyNote)}</textarea>
    <p class="note" style="margin:0">Jamais de contrefaçon : les marques et logos de la photo sont retirés, tout le reste est reproduit au plus près. Tu ajoutes ensuite ton prénom, ton numéro et tes propres sponsors (club, garage…).</p>
    <button class="btn full" type="button" id="doCopy">Reproduire cette tenue</button></div>
    <div class="box"><div><b>Ton pilote</b><p class="note" style="margin:2px 0 0">Facultatif ici : tu pourras aussi le mettre à l’étape Personnalisation.</p></div>
    <div class="three"><label class="f">Prénom <input type="text" id="name" maxlength="14" value="${esc(S.name)}" autocomplete="off" placeholder="ex. Noah"></label><label class="f">Nom (facultatif) <input type="text" id="last" maxlength="16" value="${esc(S.last)}" autocomplete="off" placeholder="ex. Leroy"></label><label class="f">Numéro <input type="text" inputmode="numeric" id="num" maxlength="3" value="${esc(S.num)}" autocomplete="off" placeholder="ex. 24"></label></div></div>`;
    return `<h2 class="h0">Imagine ta tenue idéale</h2>
    <div id="quizBox">${quizHTML()}</div>
    <div class="box comp${qz?' dim':''}">
    <div class="inrow">${ph.map(([p,i])=>`<div class="ith"><img src="${p}" alt="Inspiration"><button type="button" data-rmi="${i}" aria-label="Retirer">✕</button></div>`).join('')}${ph.length<4?`<label class="drop iadd${ph.length?'':' wide'}" data-kind="in"><span class="plus">+</span><span>${ph.length?'Photo':'Ajouter une photo d’inspiration'}</span><input type="file" id="inFile" accept="image/*" multiple></label>`:''}</div>
    <textarea id="inText" rows="3" aria-label="Ton idée" placeholder="Ton idée : Star Wars côté obscur, sabre laser rouge, noir et rouge…">${esc(S.text)}</textarea>
    <div class="chips one" aria-label="Thèmes" data-key="themes">${THEMES.map(t=>`<button type="button" class="chip${S.themes.includes(t)?' on':''}" data-v="${esc(t)}" aria-pressed="${S.themes.includes(t)}">${esc(t)}</button>`).join('')}</div>
    <details class="fold cfold" data-d="cols"${dOpen('cols')}><summary>${S.cols.length?`Mes couleurs ${S.cols.map(v=>`<i class="cdot" style="--c:${HKColors.hex(v)}"></i>`).join('')}`:'+ Imposer mes couleurs'}</summary>${HKColors.picker('c')}</details>
    <button class="btn full" type="button" id="doProp">Créer mes 3 propositions</button><button type="button" class="cpy" data-cmode="1"><b>Tu as déjà la tenue&nbsp;?</b> Envoie sa photo, on la reproduit ›</button></div>
    <div class="box"><div><b>Ton pilote</b><p class="note" style="margin:2px 0 0">Facultatif ici : tu pourras aussi le mettre à l’étape Personnalisation.</p></div>
    <div class="three"><label class="f">Prénom <input type="text" id="name" maxlength="14" value="${esc(S.name)}" autocomplete="off" placeholder="ex. Noah"></label><label class="f">Nom (facultatif) <input type="text" id="last" maxlength="16" value="${esc(S.last)}" autocomplete="off" placeholder="ex. Leroy"></label><label class="f">Numéro <input type="text" inputmode="numeric" id="num" maxlength="3" value="${esc(S.num)}" autocomplete="off" placeholder="ex. 24"></label></div>
    <div class="two"><label class="f">Drapeau au col <select id="flag">${FLAGS.map(([k,l])=>`<option value="${k}"${k===S.flag?' selected':''}>${l}</option>`).join('')}</select></label><label class="f">Nom de team (facultatif) <input type="text" id="brand" maxlength="16" value="${esc(S.brand)}" autocomplete="off" placeholder="ex. MX Team 77"></label></div></div>`}
  if(s===1){const nV=(S.vers[S.choice]||[]).length,many=propList().length>1;
    return `<h2>${S.copied?'Ta tenue reproduite':'Choisis ton design'}</h2><p class="sub">${S.copied?'Compare avec ta photo. Un détail à corriger ? Touche « Je souhaite la modifier », on ne change que ça.':'Fais glisser l’image pour passer d’une proposition à l’autre. Celle qui est affichée est celle que tu choisis.'}</p>
    ${many?`<div class="props">${PROPS.map((p,i)=>!S.demoImgs&&HKGen.isReal()&&S.img.props.length&&!S.img.props[i]?'':`<button type="button" class="prop${i===S.choice?' on':''}" data-p="${i}" aria-pressed="${i===S.choice}"><img src="${pImg(i)}" data-lay="${i}" alt="Proposition ${propName(i)}"><span>${propName(i)}</span></button>`).join('')}</div>`:''}
    <div class="nav2 pick"><button class="btn" type="button" data-go="2">Je choisis cette tenue</button><button class="btn g nx" type="button" id="modGo" aria-expanded="${modOn}">Je souhaite la modifier</button></div>
    <div class="ptools">${many?'<button type="button" data-compare="1">Comparer</button>':''}<button type="button" data-full="1">Plein écran</button><button type="button" data-fav="1"><i>♡</i> Favori</button><button type="button" data-share="1">Partager</button></div>
    <div id="quizBox">${quizHTML()}</div>
    ${nV>1?`<div class="box"><b>Tes versions</b><p class="note" style="margin:0">Une modification ne te plaît pas ? Touche une version d’avant pour y revenir.</p><div class="inrow vers">${S.vers[S.choice].map((im,k)=>`<button type="button" class="ver${(S.vcur[S.choice]??nV-1)===k?' on':''}" data-ver="${k}" aria-pressed="${(S.vcur[S.choice]??nV-1)===k}"><img src="${im}" alt="Version ${k+1}"><span>${k?'V'+(k+1):'Originale'}</span></button>`).join('')}</div></div>`:''}
    ${window.layTools?layTools():''}
    ${modOn?`<div class="box" id="modBox"><div class="bhead"><b class="d" style="font-size:24px">Modifier ma tenue</b><button type="button" class="lnk" id="modX">Fermer</button></div>
    <label class="f">Que veux-tu changer&nbsp;? <textarea id="retouch" placeholder="ex. Plus de bleu sur les manches, des palmiers aussi sur le pantalon.">${esc(S.retouch)}</textarea></label>
    <div class="chips one">${['Plus de couleur','Plus sobre','Plus de noir','Plus de motifs','Ajouter des flammes','Camo','Damier','Col différent','Pantalon assorti'].map(q=>`<button type="button" class="chip" data-quick="${esc(q)}">+ ${esc(q)}</button>`).join('')}</div>
    <details class="fold" data-d="rcols"${dOpen('rcols')}><summary>Changer les couleurs ${S.rCols.map(v=>`<i class="cdot" style="--c:${HKColors.hex(v)}"></i>`).join('')}</summary>${HKColors.picker('r')}</details>
    <details class="fold" data-d="rph"${dOpen('rph')}><summary>Ajouter des photos d’inspiration${S.rPhotos.length?' ('+S.rPhotos.length+')':''}</summary><div class="inrow" style="margin-top:6px">${S.rPhotos.map((p,i)=>`<div class="ith"><img src="${p}" alt="Inspiration ajoutée"><button type="button" data-rmr="${i}" aria-label="Retirer">✕</button></div>`).join('')}${S.rPhotos.length<4?`<label class="drop iadd${S.rPhotos.length?'':' wide'}" data-kind="rin"><span class="plus">+</span><span>${S.rPhotos.length?'Photo':'Ajouter une photo'}</span><input type="file" id="rFile" accept="image/*" multiple></label>`:''}</div></details>
    <button class="btn full" type="button" id="doRetouch">Appliquer mes changements</button>
    <p class="note" style="margin:0">Ici, tu modifies ton design avant de commander. Après la commande, l’atelier t’envoie la maquette de fabrication : ${C.MAX_BAT_REVISIONS} corrections y sont incluses.</p></div>`:''}
    ${S.retouches.length?`<p class="note" style="margin:0 0 10px">Modifications appliquées : ${S.retouches.map(esc).join(' · ')}</p>`:''}
    <div class="qbtns">${back(0)}</div>`}
  if(s===2)return `<h2>Personnalisation</h2><p class="sub">${S.lettered?'Le prénom et le numéro sont déjà sur ta tenue. Tu peux changer la police, la couleur ou le texte : l’aperçu se met à jour en direct, puis on l’applique.':'Tape ton prénom, ton nom et ton numéro, choisis une police pour chacun : l’aperçu se met à jour en direct, puis on l’applique sur ta tenue.'}</p>
    <div class="box typo"><div class="jwrap" id="jprev">${jerseyBack()}</div>
    <div class="three"><label class="f">Prénom <input type="text" id="name" maxlength="14" value="${esc(S.name)}" autocomplete="off" placeholder="ex. Noah"></label><label class="f">Nom <input type="text" id="last" maxlength="16" value="${esc(S.last)}" autocomplete="off" placeholder="ex. Leroy"></label><label class="f">Numéro <input type="text" inputmode="numeric" id="num" maxlength="3" value="${esc(S.num)}" autocomplete="off" placeholder="ex. 24"></label></div>
    <label class="f">Nom de team (facultatif) <input type="text" id="brand" maxlength="16" value="${esc(S.brand)}" autocomplete="off" placeholder="ex. MX Team 77"></label>
    <div class="yn"><label class="sib"><input type="checkbox" id="wantName"${S.wantName?' checked':''}> <span>Prénom et nom sur la tenue</span></label><label class="sib"><input type="checkbox" id="wantNum"${S.wantNum?' checked':''}> <span>Numéro sur la tenue</span></label></div>
    ${fontPicker()}
    <div><b style="font-size:14px">Couleur du texte</b><div class="swatches">${COLORS.map(c=>`<button type="button" class="sw${S.color===c[1]?' on':''}" data-color="${c[1]}" style="--c:${c[1]}" aria-label="${c[0]}" title="${c[0]}" aria-pressed="${S.color===c[1]}"></button>`).join('')}<label class="sib" style="margin-left:8px"><input type="checkbox" id="outline"${S.outline?' checked':''}> <span>Contour</span></label></div></div>
    ${S.wantName?`<div><b style="font-size:14px">Prénom : où&nbsp;?</b>${chips(['Dos du maillot','Arrière du pantalon','Devant du maillot','Gants'],S.namePos,'namePos')}</div>`:''}
    ${S.wantNum?`<div><b style="font-size:14px">Numéro : où&nbsp;?</b>${chips(['Dos','Devant','Manches','Hanche'],S.numPos,'numPos')}</div>`:''}
    ${S.brand.trim()?teamWhere():''}</div>
    <div class="nav2">${back(1)}${needTxt()?`<button class="btn${S.gen.txt?' g':''}" type="button" id="doTxt">${S.gen.txt?'Actualiser ma tenue':'Appliquer sur la tenue'}</button>`:''}<button class="btn${needTxt()?' g':''}" type="button" data-go="3" ${needTxt()&&!S.gen.txt?'disabled':''}>Suivant</button></div>`;
  if(s===3){const all=sponsorsAll();return `<h2>Tes sponsors</h2><p class="sub">Les logos du club, du garage, de la famille. PNG à fond transparent ou SVG pour un rendu net : l'atelier les reçoit chacun en fichier séparé.</p>
    <div class="box"><label class="drop" data-kind="sp">Déposer des logos (PNG, SVG, JPG)<input type="file" id="spFile" accept="image/png,image/svg+xml,image/jpeg,image/webp" multiple></label>
    <div class="spl">${all.map((sp,i)=>`<div class="sp"><div class="th"><img src="${sp.src}" alt=""></div><div><b>${esc(sp.name)}</b><small class="${sp.ok?'ok':'ko'}">${sp.ok?'Fond transparent : parfait':'Fond opaque : l’atelier le détourera'}</small><select data-spot="${i}" aria-label="Emplacement du logo ${esc(sp.name)}">${SPOTS.map(z=>`<option${z===sp.spot?' selected':''}>${z}</option>`).join('')}</select></div><button class="x" type="button" data-rms="${i}" aria-label="Retirer ${esc(sp.name)}">✕</button></div>`).join('')||'<p class="note">Aucun logo : pas de souci, la tenue sera sans sponsor.</p>'}</div>${brandOn()?`<p class="note">Tes sponsors passent en premier : le logo ${C.SITE||C.BRAND} prend la place laissée libre, ici ${({'Poitrine':'la poitrine','Manche gauche':'la manche gauche','Manche droite':'la manche droite','Haut du dos':'le haut du dos','Cuisse (pantalon)':'la cuisse','Gants':'les gants','Col':'le col'})[brandSpot(true)]}.</p>`:''}
    ${all.length?`<div class="decl"><b>Autorisation des sponsors</b><p>Tu peux mettre les vrais logos de tes sponsors, même de grandes marques (KTM, ton garage, ton club…), si ton pilote est réellement sponsorisé par eux. Pour ça, on te demande de le déclarer :</p>
    <p class="decl-t">« Je déclare être autorisé(e) par chacun des sponsors ci-dessus à reproduire leur logo sur cette tenue, pour l’usage de mon pilote. Je le prouverai si ${esc(C.SITE||C.BRAND)} ou l’atelier me le demande, et je prends à ma charge toute réclamation d’un titulaire de ces logos. Sans cette autorisation, la tenue ne peut pas être fabriquée avec ces logos. »</p>
    <label class="f">Ton prénom et ton nom (signature) <input type="text" id="spSign" maxlength="60" autocomplete="name" value="${esc(S.spSign)}" placeholder="ex. Camille Leroy"></label>
    <label class="consent"><input type="checkbox" id="spRights"${S.spRights?' checked':''}> Je signe cette déclaration.</label></div>`:''}</div>
    <div class="nav2">${back(2)}${all.length?`<button class="btn${S.gen.sp?' g':''}" type="button" id="doSp">${S.gen.sp?'Replacer':'Placer les logos'}</button>`:''}<button class="btn${all.length?' g':''}" type="button" data-go="4" ${all.length&&!S.gen.sp?'disabled':''}>${all.length?'Suivant':'Continuer sans sponsor'}</button></div>`}
  if(s===4)return tryStep();
  if(s===5)return sizeStep();
  return payStep();
}

/* ---------- tenue portée : sur un mannequin fictif (sans photo) ou sur ton pilote (avec photos) ---------- */
const MAN=[['who','Pilote',{'Garçon':'boy','Fille':'girl'}],['age','Âge',{'5 ans':'about 5 years old','8 ans':'about 8 years old','11 ans':'about 11 years old','14 ans':'about 14 years old, teenager','16 ans':'about 16 years old, teenager'}],
  ['build','Silhouette',{'Fine':'slim build','Moyenne':'average build','Costaude':'sturdy, stocky build'}],['skin','Peau',{'Claire':'fair skin','Mate':'olive skin','Brune':'brown skin','Noire':'black skin'}],['hair','Cheveux',{'Blonds':'blond hair','Bruns':'brown hair','Roux':'red hair','Noirs':'black hair'}]];
const manEN=m=>`a ${MAN[0][2][m.who]||'boy'}, `+MAN.slice(1).map(([k,,o])=>o[m[k]]||Object.values(o)[1]).join(', ');
const tryRefs=()=>S.tryMode==='photo'?kids:[],tryPrompt=(fix,shot)=>S.tryMode==='photo'?P.kid(kids.length,fix,shot):P.man(S.man,fix,shot);
function tryStep(){const ph=S.tryMode==='photo',real=HKGen.isReal(),done=S.gen.kid,K=S.img.kids||[],ready=!ph||kids.length>0;
  return `<h2>Découvre ta tenue portée</h2><p class="sub">Facultatif et offert. Trois images : au paddock, de dos casque sur la tête, et en piste.</p>
    ${done&&K.length>1?`<div class="box"><b>Tes ${K.length} images</b><div class="kthumbs" id="kthumbs">${K.map((im,n)=>`<button type="button" class="${n?'':'on'}" data-kgo="${n}"><img src="${im}" alt="${KCAP[n]||'Image '+(n+1)}"><span>${['Paddock','De dos','En piste'][n]||n+1}</span></button>`).join('')}</div>
      <div class="trya"><button type="button" class="btn g sm nx" data-share="worn">Partager ou télécharger</button><button type="button" class="lnk" id="delKid">Supprimer ces images</button></div></div>`:''}
    <div class="box"><div class="tryt" role="group" aria-label="Qui porte la tenue ?"><button type="button" data-try="man" class="${ph?'':'on'}" aria-pressed="${!ph}"><b>Sur un mannequin</b><span>Aucune photo à donner</span></button><button type="button" data-try="photo" class="${ph?'on':''}" aria-pressed="${ph}"><b>Sur mon pilote</b><span>Avec 2 ou 3 photos</span></button></div>
    ${ph?`<label class="consent"><input type="checkbox" id="kidConsent"${S.kidConsent?' checked':''}> <span>Je suis le parent ou le représentant légal (ou le pilote majeur) et j’accepte que ces photos servent uniquement à créer ces images.</span></label>
    <label class="drop" data-kind="kid">Ajouter 2 ou 3 photos<input type="file" id="kidFile" accept="image/*" multiple></label>
    <div class="thumbs">${kids.map((p,i)=>`<div><img src="${p}" alt=""><button type="button" data-rmk="${i}" aria-label="Retirer">✕</button></div>`).join('')}</div>
    <details class="fold"><summary>Que deviennent les photos ?</summary><ul class="note"><li><b>Pourquoi :</b> le studio a besoin du visage et de la silhouette, visage bien visible, de face.</li><li><b>Envoi :</b> ${real?'elles sont transmises à notre prestataire technique, Google, pour dessiner ces images. Google les traite selon les conditions de son service.':'dans cette démo, aucune photo n’est envoyée.'}</li><li><b>Conservation :</b> notre site ne les enregistre pas. Elles disparaissent dès que tu fermes ou recharges la page.</li><li><b>Images obtenues :</b> elles restent sur ton téléphone, jamais publiées. Tu les effaces avec « Supprimer ces images ».</li></ul></details>`
    :`${MAN.map(([k,l,o])=>`<div class="manr"><span>${l}</span><div class="chips">${Object.keys(o).map(v=>`<button type="button" class="chip${S.man[k]===v?' on':''}" data-man="${k}" data-v="${v}" aria-pressed="${S.man[k]===v}">${v}</button>`).join('')}</div></div>`).join('')}<p class="note" style="margin:0">Ce pilote n’existe pas : le studio l’invente.</p>`}
    <p class="note" style="margin:0">Images d’illustration : seule la maquette à valider (BAT) fait référence pour la fabrication.</p></div>
    <div class="nav2">${back(3)}${ready?`<button class="btn${done?' g':''}" type="button" id="doKid">${done?'Refaire les images':ph?'Découvrir mon pilote en tenue':'Voir la tenue portée'}</button>`:''}<button class="btn${done||!ready?'':' g'}" type="button" data-go="5">${done?'Suivant':'Passer cette étape'}</button></div>`}

const sibsOf=c=>Array.isArray(c.sibs)?c.sibs:(c.sib&&c.sib.on?[c.sib]:[]);
const sizeSel=(id,val,label)=>`<label class="f">${label} <select id="${id}">${val?'':'<option value="" selected>Choisis</option>'}${SIZES.map(z=>`<option${z===val?' selected':''}>${z}</option>`).join('')}</select></label>`;
/* taille d'une pièce : maillot, pantalon, gants et vestes se choisissent séparément */
const szOf=(c,k)=>noSize(k)?'unique':k==='gants'?c.glove:k==='pantalon'?(c.pSize||c.size):k==='maillot'?c.size:(c.vSize||c.size);
const noSize=k=>PLUS.some(p=>p[0]===k&&!p[4]);
const topOf=c=>c.pieces.filter(k=>!PACK.includes(k)&&!noSize(k)),hasVest=c=>topOf(c).length>0;
/* ce qui empêche de commander : null si tout est bon */
function sizeIssue(){if(!S.pieces.length)return{msg:'Choisis au moins une pièce'};
  if(tooTall(S.height))return{id:'height',msg:`Au-delà de ${MAX_CM} cm, il faut une taille adulte : pas encore disponible`};
  if(tooSmall(S.height))return{id:'height',msg:'Vérifie la taille de ton pilote, en cm'};
  const m=[['maillot','size','du maillot'],['pantalon','pSize','du pantalon'],['gants','glove','des gants']].find(([k,f])=>S.pieces.includes(k)&&!S[f])||(hasVest(S)&&!S.vSize?['','vSize','de la veste']:null);
  if(m)return{id:m[1],msg:`Choisis la taille ${m[2]}`};
  const i=sibsOf(S).findIndex(x=>!x.name.trim());if(i>=0)return{sib:['name',i],msg:`Indique le prénom pour la tenue ${i+2}`};
  const j=sibsOf(S).findIndex(x=>!x.size);if(j>=0)return{sib:['size',j],msg:`Choisis la taille de la tenue ${j+2}`};
  return null}
const MEAS=[['chest','Tour de poitrine','sous les bras, mètre bien à plat'],['waist','Tour de taille','au-dessus du nombril, sans serrer'],['inseam','Entrejambe','de l’entrejambe au sol, pieds nus'],['arm','Longueur du bras','de l’épaule au poignet, bras légèrement plié'],['hand','Longueur de la main','du pli du poignet au bout du majeur']];
function sizeStep(){const tall=tooTall(S.height),hint=sizeFor(S.height)&&!tooSmall(S.height)?sizeFor(S.height):null,t=total(),sb=sibsOf(S),P=k=>S.pieces.includes(k),used=[P('maillot')&&S.size,P('pantalon')&&S.pSize,hasVest(S)&&S.vSize].filter(v=>v!==false);
  return `<h2>Tes pièces et tes tailles</h2><p class="sub">Donne la taille de ton pilote en cm : on te conseille la taille de chaque pièce.</p>
    <div class="box"><b>Pièces</b><div class="pieces">${PIECES.map(p=>`<label><input type="checkbox" data-pc="${p[0]}"${S.pieces.includes(p[0])?' checked':''}> ${p[1]}<span>${eur(p[2])}</span></label>`).join('')}</div>
    <p class="note" style="margin:0">${PACK.every(k=>S.pieces.includes(k))?`<span class="ok">Pack maillot + pantalon + gants : tu économises ${eur(t.disc)}, maquette (BAT) incluse</span>`:`Maillot + pantalon + gants ensemble : ${eur(C.PACK_PRICE)}, BAT inclus. Sans le pack, le BAT est à ${eur(C.BAT_PRICE)} par commande.`}</p></div>
    <div class="box"><div class="bhead"><b>Tailles</b><button type="button" class="lnk" data-sizeguide>Guide des tailles</button></div>
      <label class="f">Taille de ton pilote, en cm <input type="number" inputmode="numeric" id="height" min="90" max="185" value="${esc(S.height)}" placeholder="ex. 138"></label>
      ${tall?`<div class="gerr" role="alert"><b>Taille adulte : pas encore disponible</b><p>Nos tenues vont aujourd’hui jusqu’à ${MAX_CM} cm. Pour ${esc(S.height)} cm, aucune taille ne conviendrait : on préfère bloquer la commande plutôt que de t’envoyer une tenue trop petite. Ton design est gardé.</p><div class="wl"><input type="email" id="wlMail" autocomplete="email" placeholder="Ton e-mail" aria-label="Ton e-mail" value="${esc(S.mail)}"><button type="button" class="btn sm nx" id="wlGo">Me prévenir</button></div></div>`:`
      <p class="note" id="sizeHint" style="margin:0">${tooSmall(S.height)?'<span class="ko">Vérifie la mesure : elle doit être en cm, à partir de '+MIN_CM+'.</span>':hint?`Pour ${esc(S.height)} cm, on conseille le <b>${hint}</b>.${used.some(v=>v!==hint)?` <button type="button" class="lnk" id="useHint">Tout mettre en ${hint}</button>`:' ✓'}`:'Mesure ton pilote pieds nus, dos au mur.'} <b>Entre deux tailles, prends la plus grande</b> : elle tiendra une saison de plus.</p>
      <div class="two">${P('maillot')?sizeSel('size',S.size,'Maillot'):''}${P('pantalon')?sizeSel('pSize',S.pSize,'Pantalon'):''}${P('gants')?`<label class="f">Gants <select id="glove">${S.glove?'':'<option value="" selected>Choisis</option>'}${GLOVES.map(z=>`<option${z===S.glove?' selected':''}>${z}</option>`).join('')}</select></label>`:''}${hasVest(S)?sizeSel('vSize',S.vSize,topOf(S).map(k=>k==='veste'?'Veste':piece(k)[1]).join(', ')):''}</div>`}
      <details class="meas"${MEAS.some(m=>S.meas[m[0]])?' open':''}><summary>Ajouter ses mensurations (facultatif, l’atelier vérifie la taille)</summary>
        <div class="three">${MEAS.map(([k,l,h])=>`<label class="f">${l} (cm) <input type="number" inputmode="numeric" min="30" max="140" data-meas="${k}" value="${esc(S.meas[k])}" placeholder="—"><small class="note">${h}</small></label>`).join('')}</div></details></div>
    <div class="box" id="sibBox"><div class="bhead"><b>Même tenue pour un frère, une sœur, un coéquipier</b>${sb.length<5?`<button type="button" class="btn g sm nx" id="sibAdd">+ Dupliquer</button>`:''}</div>
      <p class="note" style="margin:0">Même design, avec son prénom, son numéro et sa taille.${C.SECOND_KIT_DISCOUNT?` −${Math.round(C.SECOND_KIT_DISCOUNT*100)} % sur chaque tenue en plus.`:''}${C.CLUB_TIERS&&C.CLUB_TIERS.length?` À partir de ${C.CLUB_TIERS[0][0]} pilotes, demande plutôt un <a href="#clubs">devis club</a>.`:''}</p>
      ${sb.map((x,i)=>`<div class="sibrow"><label class="f">Prénom <input type="text" data-sib="name" data-i="${i}" maxlength="14" value="${esc(x.name)}" placeholder="ex. Léa" autocomplete="off"></label><label class="f">Numéro <input type="text" inputmode="numeric" maxlength="3" data-sib="num" data-i="${i}" value="${esc(x.num)}" placeholder="ex. 7" autocomplete="off"></label><label class="f">Taille <select data-sib="size" data-i="${i}">${x.size?'':'<option value="" selected>Choisis</option>'}${SIZES.map(z=>`<option${z===x.size?' selected':''}>${z}</option>`).join('')}</select></label><button type="button" class="x" data-sibrm="${i}" aria-label="Retirer la tenue ${i+2}">✕ <span>Retirer</span></button></div>`).join('')}</div>
    <div class="nav2">${back(4)}<button class="btn" type="button" id="toPay"${tall?' disabled':''}>${tall?'Taille non disponible':'Voir le récapitulatif'}</button></div>`}

const payPills=()=>`<div class="pills" aria-label="Moyens de paiement">${(C.PAY_METHODS||[]).map(m=>`<span>${esc(m)}</span>`).join('')}<span class="lock">Paiement sécurisé</span></div>`;
function payStep(){const shop=shopOn(),t=total(),a=S.addr,race=S.race,sb=sibsOf(S),gs=S.pieces.includes('gants'),tops=S.pieces.filter(k=>k!=='pantalon'&&k!=='gants');
  return `<h2>Livraison et paiement</h2><p class="sub">Sans compte, sans inscription. Tu vérifies, tu paies, et l’atelier t’envoie la maquette à valider avant fabrication (BAT) ${batTxt()}. Rien n’est fabriqué sans ta validation.</p>
    ${window.HKEquip?HKEquip():''}<div class="box recap" id="recap"><div class="rhead"><img src="${thumbOf(S)}" alt=""><div><b>${esc(S.wantName&&S.name.trim()?S.name:'Sans prénom')} ${S.wantNum&&S.num.trim()?'#'+esc(S.num):''}</b><small>${esc(propName(S.choice))} · ${sponsorsAll().length} sponsor${sponsorsAll().length>1?'s':''}</small></div><button type="button" class="lnk" data-go="5">Modifier</button></div>
      ${S.pieces.map(k=>`<div><span>${piece(k)[1]} · ${esc(k==='gants'?S.glove.split(' ')[0]:szOf(S,k))}</span><span>${eur(piece(k)[2])}</span></div>`).join('')}${t.disc?`<div><span>Sous-total</span><span>${eur(t.sub)}</span></div><div class="ds"><span>Réduction pack maillot + pantalon + gants</span><span>−${eur(t.disc)}</span></div>`:''}
      ${sb.map((x,i)=>`<div><span>Tenue ${i+2} · ${esc(x.name||'prénom à saisir')}${x.num?' #'+esc(x.num):''} · ${esc(x.size)}${C.SECOND_KIT_DISCOUNT?` (−${Math.round(C.SECOND_KIT_DISCOUNT*100)} %)`:''}</span><span>${eur(t.sib/sb.length)}</span></div>`).join('')}
      <div><span>BAT, la maquette à valider</span><span>${t.bat?eur(t.bat):'inclus'}</span></div>
      <div class="shiprow"><label for="a_country">Livraison</label><select id="a_country">${Object.entries(C.SHIPPING).map(([k,v])=>`<option value="${k}"${k===a.country?' selected':''}>${v[0]} · ${v[1]?eur(v[1]):'offerte'}</option>`).join('')}</select><span>${t.ship?eur(t.ship):'offerte'}</span></div>
      ${EXP?`<label class="sib exp"><input type="checkbox" id="express"${S.express?' checked':''}> <span><b>Express</b> : ${EXP.days} jours plus tôt</span><span>+${eur(EXP.price)}</span></label>`:''}
      ${t.gen?`<div class="ds"><span>Code reçu avec tes générations</span><span>−${eur(t.gen)}</span></div>`:''}${t.gift?`<div class="ds"><span>Carte cadeau ${esc(S.gift)}</span><span>−${eur(t.gift)}</span></div>`:''}
      <div class="tt"><span>Total TTC, livraison comprise</span><span>${eur(t.tot)}</span></div>${t.disc?`<p class="ok" style="margin:0">Tu économises ${eur(t.disc)} avec le pack.</p>`:''}
      <p class="eta" style="margin:0">Réception estimée <b>${etaTxt(null,S.express)}</b></p></div>
    <div class="box"><b>Quand vas-tu la recevoir&nbsp;?</b>
      <div class="frise"><div><b>Maquette (BAT)</b><span>${batTxt()}</span></div><div><b>Ta validation</b><span>en 1 clic</span></div><div><b>Fabrication</b><span>${D.fabMin} à ${D.fabMax} jours</span></div><div><b>Livraison</b><span>${D.shipMin} à ${D.shipMax} jours</span></div></div>
      <label class="f">Date de ta prochaine course (facultatif) <input type="date" id="race" value="${esc(race)}"></label>
      ${race?`<p class="eta" style="margin:0">${etaMin(null,S.express)>new Date(race)?`<span class="ko">Trop tard pour la course du ${fmtDay(race)} : vise la suivante</span>`:etaMax(null,S.express)>new Date(race)?`<span class="ko">Juste pour la course du ${fmtDay(race)} : valide le BAT dès réception</span>`:`<span class="ok">À temps pour la course du ${fmtDay(race)}</span>`}</p>`:''}</div>
${shop?'':`    <div class="box"><b>Adresse de livraison</b>
      <div class="two"><label class="f">Prénom <input type="text" id="a_first" autocomplete="given-name" value="${esc(a.first)}"></label><label class="f">Nom <input type="text" id="a_last" autocomplete="family-name" value="${esc(a.last)}"></label></div>
      <label class="f">Adresse <input type="text" id="a_line" autocomplete="street-address" value="${esc(a.line)}"></label>
      <div class="two"><label class="f">Code postal <input type="text" id="a_zip" inputmode="numeric" autocomplete="postal-code" value="${esc(a.zip)}"></label><label class="f">Ville <input type="text" id="a_city" autocomplete="address-level2" value="${esc(a.city)}"></label></div>
      <p class="note" style="margin:0">Pays : ${esc(C.SHIPPING[a.country][0])}${Object.keys(C.SHIPPING).length>1?' (à changer dans le récapitulatif)':''}.</p>
      <div class="two"><label class="f">E-mail (pour recevoir le BAT) <input type="email" id="mail" autocomplete="email" value="${esc(S.mail)}"></label><label class="f">Téléphone (livreur, facultatif) <input type="tel" id="a_phone" autocomplete="tel" value="${esc(a.phone)}"></label></div></div>
    <div class="box"><label class="sib"><input type="checkbox" id="invOn"${S.inv.on?' checked':''}> <span><b>Facture au nom d'une entreprise ou d'un club</b><br><small>Par exemple un sponsor qui offre la tenue.</small></span></label>${S.inv.on?`<div class="two"><label class="f">Raison sociale <input type="text" id="invRs" maxlength="60" value="${esc(S.inv.rs)}"></label><label class="f">N° de TVA (facultatif) <input type="text" id="invTva" maxlength="20" value="${esc(S.inv.tva)}"></label></div>`:''}
      <div class="giftrow"><label class="f">Carte cadeau (facultatif) <input type="text" id="giftCode" maxlength="20" value="${esc(S.gift)}" placeholder="ex. MAAX-ABCD-1234" autocomplete="off" autocapitalize="characters"></label><button type="button" class="btn g sm nx" id="giftApply">Appliquer</button></div></div>
`}    <div class="box"><b>Paiement</b>${shop?`<p class="note" style="margin:0">Ton adresse, ton e-mail et ton moyen de paiement se saisissent sur la page suivante, sécurisée par Shopify. Tu as une carte cadeau ou un code&nbsp;? Tu pourras aussi le saisir là.</p>${C.ACCOUNT&&C.ACCOUNT.CLIENT_ID?'<p class="note" style="margin:0">Pas besoin de compte. Pour suivre ta commande ensuite, connecte-toi à « Mon compte » avec le même e-mail.</p>':''}${cred().real>0?`<p class="ok" style="margin:0"><b>Pense à ton code de ${eur(C.GEN_PACK_PRICE||5)}</b>, reçu par e-mail avec tes générations : saisis-le sur la page de paiement pour le déduire.</p>`:''}`:`<div class="paym">${[['card','Carte bancaire'],['apple','Apple Pay'],['paypal','PayPal']].map(([k,l])=>`<label class="${S.pay===k?'on':''}"><input type="radio" name="pay" value="${k}"${S.pay===k?' checked':''}> ${l}</label>`).join('')}</div>`}
      ${payPills()}
      <p class="note" style="margin:0">Remboursé si le BAT ne te convient pas après les corrections. Une question&nbsp;? <a href="#contact" target="_blank" rel="noopener">Contacte-nous</a>.</p>
      <label class="consent"><input type="checkbox" id="cgv"${S.cgv?' checked':''}> <span>J'ai vérifié l'orthographe du prénom, le numéro et les tailles. J'accepte les <a href="#cgv" target="_blank" rel="noopener">conditions de vente</a> (pièce personnalisée, sans droit de rétractation).</span></label></div>
    ${shop?'':`<div class="demo">Démo : aucun paiement réel, aucune donnée bancaire demandée. L'envoi à l'atelier est simulé.</div>`}
    <div class="nav2">${back(5)}<button class="btn" type="button" id="pay">${shop?'Passer au paiement':'Payer'} · ${eur(t.tot)}</button></div>`}

/* ---------- galerie de toutes les générations (IndexedDB, reste sur l'appareil) ---------- */
const GDB=(()=>{let db;const open=()=>db||(db=new Promise((ok,ko)=>{const r=indexedDB.open('hk1_gal',1);r.onupgradeneeded=()=>r.result.createObjectStore('g',{keyPath:'id',autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}));
  const tx=async(m,f)=>{const d=await open();return new Promise((ok,ko)=>{const t=d.transaction('g',m),st=t.objectStore('g'),r=f(st);t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>ko(t.error)})};
  return{add:(img,label)=>tx('readwrite',st=>st.add({img,label,t:Date.now()})).catch(()=>{}),all:()=>tx('readonly',st=>st.getAll()).catch(()=>[]),put:o=>tx('readwrite',st=>st.put(o)).catch(()=>{}),clear:()=>tx('readwrite',st=>st.clear()).catch(()=>{})}})();
let galN=0;GDB.all().then(a=>{galN=(a||[]).length;galBadge()});
const addGal=(img,label)=>{if(!img||!/^data:/.test(img))return;galN++;galBadge();GDB.add(img,label)};
function galBadge(){const b=$('#galBtn');if(b){b.textContent=`Galerie (${galN})`;b.hidden=!galN}}
let galFav=false;
async function openGal(){const all=((await GDB.all())||[]).reverse(),nf=all.filter(g=>g.fav).length;if(!nf)galFav=false;const a=galFav?all.filter(g=>g.fav):all;let m=$('#galModal');if(!m){m=document.createElement('div');m.id='galModal';m.className='gmodal';document.body.appendChild(m)}
  m.innerHTML=`<div class="gbox" role="dialog" aria-modal="true" aria-label="Ta galerie"><div class="ghead"><b>Ta galerie</b><span>${a.length} création${a.length>1?'s':''}</span><button type="button" class="lnk" id="galClose">Fermer</button></div>
  ${nf?`<div class="chips" style="margin:0 0 10px"><button type="button" class="chip${galFav?'':' on'}" data-galf="0">Toutes</button><button type="button" class="chip${galFav?' on':''}" data-galf="1">♥ Favoris (${nf})</button></div>`:''}
  ${a.length?`<p class="note" style="margin:0 0 10px">${busy?'Ta nouvelle tenue se dessine pendant ce temps. Tu pourras reprendre une création dès qu’elle est prête.':'Touche une tenue pour la reprendre et continuer avec.'}</p><div class="ggrid">${a.map(g=>`<button type="button" class="gitem" data-gal="${g.id}"><img src="${g.img}" alt="${esc(g.label)}" loading="lazy"><span>${g.fav?'♥ ':''}${esc(g.label)} · ${new Date(g.t).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}</span></button>`).join('')}</div>`:'<p class="note">Tes créations apparaîtront ici.</p>'}</div>`;
  m.classList.add('on')}
async function pickGal(id){if(busy){toast('Attends la fin du dessin en cours pour la reprendre');return}const g=((await GDB.all())||[]).find(x=>x.id===id);if(!g)return;$('#galModal').classList.remove('on');
  if(!S.img.props.length)S.img.props=[g.img,null,null];S.img.props[S.choice]=g.img;S.img.base=g.img;S.gen.prop=true;S.img.txt=null;S.gen.txt=false;S.lettered=false;S.gen.sp=S.gen.kid=false;
  const V=S.vers[S.choice]=(S.vers[S.choice]||[]);V.push(g.img);S.vcur[S.choice]=V.length-1;S.step=1;S.max=Math.max(S.max,1);save();renderStudio();scrollTo({top:0,behavior:'smooth'});toast('Tenue reprise')}
document.addEventListener('click',e=>{const t=e.target.closest('#galBtn,#genGal,#galClose,[data-gal],[data-galf],.gmodal');if(!t)return;
  if(t.dataset.galf){galFav=t.dataset.galf==='1';openGal();return}
  if(t.id==='galBtn'||t.id==='genGal'){openGal();return}if(t.id==='galClose'||t.classList.contains('gmodal')&&e.target===t){$('#galModal').classList.remove('on');return}
  if(t.dataset.gal){pickGal(+t.dataset.gal)}});

/* ---------- compteur de générations et paywall ---------- */
const PAYOFF=!!C.PAYWALL_OFF&&!new URLSearchParams(location.search).get('free');
const FREE=(()=>{const q=+(new URLSearchParams(location.search).get('free')||0);return q>0?q:(C.FREE_IMAGES||33)})();
/* crédit en images : used = dessinées ; paid = achat simulé ; real = packs payés, selon le studio */
const cred=()=>Object.assign({used:0,paid:0,real:0},store.get('hk1_cred',{}));
const credLeft=()=>{const c=cred();return FREE+Math.max(c.paid,c.real)-c.used};
HKGen.onImage=(used,paid)=>{const c=cred();if(used==null)c.used++;else{c.used=used;c.real=paid}store.set('hk1_cred',c);credBadge()};
const useCredit=()=>credBadge(); /* chaque image est déjà comptée par HKGen.onImage */
function credBadge(){const b=$('#credTxt');if(!b)return;b.parentNode.classList.toggle('off',PAYOFF);if(PAYOFF){b.textContent='';b.classList.remove('low');return}const l=Math.max(0,Math.ceil(credLeft()/3));b.textContent=`Encore ${l} création${l>1?'s':''}`;b.classList.toggle('low',l<=2)}
function credit(){if(!HKGen.isReal()||PAYOFF||credLeft()>0)return true;openPay();return false}
const realPack=()=>!!(window.HKCheckout&&HKCheckout.buyPack);
function openPay(){
  let m=$('#payModal');if(!m){m=document.createElement('div');m.id='payModal';m.className='gmodal';document.body.appendChild(m)}
  m.innerHTML=`<div class="gbox pw" role="dialog" aria-modal="true" aria-label="Continuer à créer"><b class="pwt">Déjà ${cred().used} créations, tu es lancé !</b><p>Tes créations offertes sont utilisées. Continue avec <b>${C.GEN_PACK||10} générations de plus</b> pour <b>${eur(C.GEN_PACK_PRICE||5)}</b>, ou choisis une de tes créations dans ta galerie.</p><p class="ok" style="margin:0"><b>Ces ${eur(C.GEN_PACK_PRICE||5)} te sont rendus sur ta tenue.</b> Après le paiement, tu reçois par e-mail un code de ${eur(C.GEN_PACK_PRICE||5)} à saisir quand tu commandes.</p><p class="note" style="margin:0">Le code sert uniquement à commander une tenue, pas à racheter des générations.</p>
    <button type="button" class="btn full" id="payGen">Continuer · ${eur(C.GEN_PACK_PRICE||5)}</button><button type="button" class="btn g full" id="payGal">Choisir dans ma galerie</button><button type="button" class="lnk" id="payClose">Plus tard</button>${realPack()?'':'<p class="note" style="margin:0">Démo : paiement simulé.</p>'}</div>`;
  m.classList.add('on')}
document.addEventListener('click',e=>{const t=e.target.closest('#payGen,#payGal,#payClose');if(!t)return;const m=$('#payModal');m.classList.remove('on');
  if(t.id==='payGen'&&realPack())Promise.resolve(HKCheckout.buyPack()).catch(e=>{console.warn(e);toast('Le paiement n’a pas pu s’ouvrir : réessaie dans un instant')});
  else if(t.id==='payGen'){const c=cred();c.paid+=C.GEN_PACK_IMAGES||30;c.packs=(c.packs||0)+1;store.set('hk1_cred',c);credBadge();toast(`${C.GEN_PACK||10} générations ajoutées`)}
  if(t.id==='payGal')openGal()});

let resumeAsked=false,modOn=false;
/* sections dépliables : l'état ouvert survit au réaffichage de l'étape */
const DO=new Set(),dOpen=k=>DO.has(k)?' open':'';
document.addEventListener('toggle',e=>{const k=e.target.dataset&&e.target.dataset.d;if(k)DO[e.target.open?'add':'delete'](k)},true);
function renderQuiz(){const b=$('#quizBox');if(b)b.innerHTML=quizHTML();const cp=$('#stepBox .comp');if(cp)cp.classList.toggle('dim',!!qz);const q=$('#quizBox .quiz');if(q&&qz)q.scrollIntoView({behavior:'smooth',block:'nearest'})}
const hasDraft=()=>S.step>0||S.gen.prop||S.photos.length||S.text.trim()||S.name.trim();
function newKit(){qz=null;genErr=null;modOn=false;fbFix=[];const keep={addr:S.addr,mail:S.mail};S=Object.assign(clone(DEF),keep);kids=[];fTab='first';resumeAsked=true;save();renderStudio();scrollTo({top:0,behavior:'smooth'});toast('Nouvelle tenue : c’est parti')}
function progHTML(){$('#progT').innerHTML=`<b>Étape ${S.step+1} sur ${STEPN.length}<em> · ${STEPN[S.step]}</em></b><span>${hasDraft()?'✓ Enregistré automatiquement':''}</span>`;
  $('#prog').innerHTML=STEPN.map((n,i)=>`<button type="button" class="${i<S.step?'done':i===S.step?'cur':''}" data-go="${i}" ${i>S.max?'disabled':''} ${i===S.step?'aria-current="step"':''} aria-label="Étape ${i+1} : ${n}${i<S.step?', terminée':''}"><span>${i<S.step?'✓ ':''}${n}</span></button>`).join('')}
function renderStudio(){
  /* page rechargée : les images reviennent dans un instant, on n'affiche surtout pas d'exemple à la place */
  if(S.gen.prop&&!imgReady&&HKGen.isReal()&&!S.demoImgs){progHTML();$('#stageImg').innerHTML='<p class="empty-st"><span class="spin"></span> On retrouve ta tenue…</p>';$('#stepBox').innerHTML='';return}
if(imgReady&&S.gen.kid&&HKGen.isReal()&&!S.demoImgs&&(!S.img.kidKit||S.img.kidKit!==curImg(3)||!(S.img.kids&&S.img.kids.length)))S.gen.kid=false;if(!resumeAsked&&!hasDraft())resumeAsked=true;if(!resumeAsked&&hasDraft()){resumeAsked=true;$('#resume').innerHTML=`<div class="resume"><div><b>Tu as une tenue en cours</b><small>${esc([S.name.trim(),S.text.trim()].filter(Boolean).join(' · ').slice(0,60)||'étape '+(S.step+1))}</small></div><button type="button" class="btn sm" id="rsGo">Reprendre</button><button type="button" class="btn g sm" id="rsNew">Nouvelle tenue</button></div>`}else if(resumeAsked&&!$('#resume .resume'))$('#resume').innerHTML='';
  credBadge();galBadge();$('#newBtn').hidden=!hasDraft();$('#galBtn').hidden=!galN;const bb=$('#backBtn');if(bb)bb.style.visibility=S.step>0?'visible':'hidden';$('#v-studio .studio').classList.toggle('s0',S.step===0);$('#v-studio .studio').classList.toggle('s6',S.step===6);$('#v-studio .studio').classList.toggle('s1',S.step===1);
  progHTML();
  $('#stepBox').innerHTML=errHTML()+stepHTML();
  renderStage();if(window.HKAfterRender)HKAfterRender();
}
const MS={copy:['Lecture de ta tenue…','Couleurs et motifs, à l’identique…','Maillot, manches et pantalon…','Rendu à plat…'],prop:['Analyse de ton inspiration…','Recherche de ton univers graphique…','Création de tes premières propositions…','Finalisation de tes visuels…'],
  ret:['Lecture de ta retouche…','Modification du design…','Nouveau rendu…'],
  txt:['Chargement de la police…','Placement du prénom dans le dos…','Numéro façon plaque…','Rendu…'],
  sp:['Détourage des logos…','Placement aux emplacements choisis…','Rendu final…'],
  kid:['Analyse des photos…','Habillage avec ta tenue…','Photo au paddock…','Photo de dos, casque sur la tête…','En piste…','Vérification de la tenue…']};


/* ---------- vrai générateur : prompts ---------- */
const full=()=>(S.name.trim()+' '+S.last.trim()).trim().toUpperCase();
const first=()=>{const n=S.name.trim();return n.charAt(0).toUpperCase()+n.slice(1).toLowerCase()};
/* marquage : le nom de team s'il existe ; la marque du site seulement en marquage de démo, tant que la tenue n'est pas personnalisée */
const teamTxt=()=>S.brand.trim().toUpperCase();
const personal=()=>!!(teamTxt()||S.wantName&&(S.name.trim()||S.last.trim()));
const brandTxt=()=>teamTxt()||(personal()?'':C.BRAND.toUpperCase());
/* logo de la marque (logo 3 « Empilé » MAAX / RACING.COM) : toujours sur la tenue, une seule fois.
   Les sponsors sont prioritaires : la marque prend le 1er emplacement (dans l'ordre d'importance de SPOTS) laissé libre par les sponsors. */
const brandOn=()=>!!C.BRAND_LOGO;
const brandSpot=(spOn=S.gen&&S.gen.sp)=>{const used=spOn?sponsorsAll().map(x=>x.spot||'Poitrine'):[];return SPOTS.find(z=>!used.includes(z))||'Col'};
const brandWhere=spOn=>{const z=brandSpot(spOn);return z==='Col'?'small on the jersey collar':spWhere(z)};
const brandWords=()=>(C.BRAND_WORDS||[C.BRAND.toUpperCase()]);
const LOGO_DESC=()=>`the MAAX brand logo (${brandWords().map(w=>'"'+w+'"').join(' stacked above ')}, both lines exactly the same width, heavy capitals slanted to the right like racing italics)`;
/* vue de face : la manche gauche du pilote est à droite de l'image (et inversement) */
const SLEEVE={g:"the rider's LEFT sleeve only (on the jersey front view it is the sleeve on the right side of the image, on the jersey back view the sleeve on the left side of the image)",d:"the rider's RIGHT sleeve only (on the jersey front view it is the sleeve on the left side of the image, on the jersey back view the sleeve on the right side of the image)"};
const TEAM_EN={'Devant du maillot':'across the jersey front chest','Haut du dos':'on the upper jersey back, above the rider name','Bas du dos':'on the lower jersey back, below the number','Manche gauche':'down '+SLEEVE.g,'Manche droite':'down '+SLEEVE.d,'Col':'small on the jersey collar','Cuisse gauche':"down the pants LEFT thigh only (rider's left leg, on the right side of the pants front view)",'Cuisse droite':"down the pants RIGHT thigh only (rider's right leg, on the left side of the pants front view)",'Arrière du pantalon':'across the pants back (seat area, pants back view)','Ceinture arrière':'small on the back waistband of the pants','Bas des jambes':'small on the lower part of both pants legs, near the ankles','Gants':'small on the back of both gloves'};
const TEAM_NOT={'Devant du maillot':'the jersey front','Haut du dos':'the upper jersey back','Bas du dos':'the lower jersey back','Manche gauche':"the rider's left sleeve",'Manche droite':"the rider's right sleeve",'Col':'the collar','Cuisse gauche':'the left thigh','Cuisse droite':'the right thigh','Arrière du pantalon':'the pants back','Ceinture arrière':'the waistband','Bas des jambes':'the lower pants legs','Gants':'the gloves'};
/* règle prioritaire sur le marquage : team uniquement aux emplacements choisis, plus aucun marquage de démo */
const WMRULE=()=>{const tm=teamTxt(),out=[];
  if(tm){const sp=teamSpots(),no=Object.keys(TEAM_NOT).filter(k=>!sp.includes(k)).map(k=>TEAM_NOT[k]);
    out.push(sp.length?` TEAM NAME RULE (highest priority, stronger than any creative freedom, any reference image and any old version of the kit): the team name "${tm}" is printed ONLY ${sp.map(k=>TEAM_EN[k]).join('; ')}. Exactly once at each of these places and nowhere else: never on ${no.join(', ')}, and never as a repeated pattern. Remove any other occurrence of "${tm}". If it overlaps the name, the number or a sponsor logo, make it smaller or rearrange it inside the same place, never move it to another place.`
      :` TEAM NAME RULE (highest priority): the team name "${tm}" must NOT appear anywhere on the kit. Remove every occurrence of it.`)}
  if(personal()&&!brandOn())out.push(` OLD MARKINGS: remove every ${brandWords().map(w=>'"'+w+'"').join(' or ')} lettering (the brand logo) and any other wordmark or team text that is not requested here, from the jersey, sleeves, pants, waistband and gloves. Where a marking is removed, continue the kit's own colours and graphics there, never put other text.`);
  return out.join('')};
const theme=()=>[S.text.trim(),S.themes.join(', ')].filter(Boolean).join(' — ')||'free creative';
const BOARD=()=>`one single image on a dark textured carbon-fibre background showing 4 flat views of the same kit: top-left jersey front, top-right jersey back, bottom-left pants front, bottom-right pants back${S.pieces.includes('gants')?', with the matching gloves placed small between the pants':''}. Premium sublimated all-over racing graphics with sharp brush-stroke shapes, realistic technical fabric, collars, cuffs, belt, knee panels. Small view labels only: no title, heading or year at the top.`;
const LETTERS=(tx)=>{const L=[];
  const lastN=(S.last.trim()||S.name.trim()).toUpperCase();
  const hasN=S.wantName&&S.name.trim(),hasNum=S.wantNum&&S.num.trim(),NP=S.namePos||[],UP=S.numPos||[];
  if(hasN&&NP.includes('Dos du maillot'))L.push(`Jersey back: rider name "${lastN}" in big capitals at the top`);
  if(hasNum&&UP.includes('Dos'))L.push(`huge number "${S.num}" in the centre of the jersey back with a contrasting outline`);
  if(hasNum&&UP.includes('Devant'))L.push(`the same number "${S.num}" on the jersey front (chest side, medium size)`);
  if(hasNum&&UP.includes('Manches'))L.push(`the same number "${S.num}" on both sleeves`);
  if(hasNum&&UP.includes('Hanche'))L.push(`the same number "${S.num}" small on the pants hip`);
  if(S.flag)L.push(`a small ${FLAG_EN[S.flag]} flag at the back collar`);
  if(teamTxt())teamSpots().forEach(k=>L.push(`team name "${teamTxt()}" ${TEAM_EN[k]}`));
  if(brandOn())L.push(`${LOGO_DESC()} printed exactly ONCE on the whole kit, ${brandWhere()}${brandSpot()==='Poitrine'?' (big, in the centre of the jersey chest)':''}, and nowhere else (remove any other copy of it), in one solid colour that contrasts with the kit (white on dark areas, black on light areas). Every print of the logo shows BOTH lines together, always the whole logo: never "MAAX" alone, never "RACING.COM" alone, never split or rearranged on one line. Add no other letter, initial or big decorative letter shape anywhere`);
  else if(!personal())L.push(`wordmark "${brandTxt()}" under the number, big across the jersey chest, down both sleeves and down the pants thighs`);
  if(hasN&&NP.includes('Arrière du pantalon'))L.push(`the first name "${first()}" ${tx?' in large lettering, in the FIRST NAME typeface of the sheet (not the old script)':' in large script lettering'} on the pants back yoke`);
  if(hasN&&NP.includes('Devant du maillot'))L.push(`the first name "${first()}" on the jersey front chest`);
  if(hasN&&NP.includes('Gants'))L.push(`the first name "${first()}" small on the glove cuffs`);
  return L.join('; ')+'.'};
/* même police partout ? */
const sameFont=()=>{const f=S.fonts;return f.first===f.last&&f.last===f.num};
/* 3 directions volontairement opposées : le parent doit avoir un vrai choix */
const VAR=[
 'DIRECTION 1 "ICONIC": the most faithful and recognisable take on the theme, in its signature colours, bold all-over graphics with the theme’s most famous symbols, shapes and scenery clearly visible on every panel (not just abstract stripes). This must look clearly different from a clean or a white kit.',
 'DIRECTION 2 "CLEAN": the opposite of direction 1. Mostly WHITE or very light base kit, minimal premium racing layout, large flat colour blocks and sharp diagonal stripes, the theme shown only through 2 accent colours and one or two subtle motifs. Must not reuse the dark all-over look.',
 'DIRECTION 3 "EXTREME": the wildest version. Unexpected neon or fluo colour palette that clashes with the theme’s usual colours, one giant theme illustration wrapping the jersey front and back, heavy graffiti or comic-book energy (graffiti = shapes and spray strokes only, never extra letters, tags or fake words). Polarising on purpose.'];
/* parent exigeant guidé : ses réponses priment, les 3 directions restent dans son brief */
const VARB=[
 'DIRECTION 1 "FAITHFUL": the most faithful answer to the PARENT BRIEF, the theme obvious at first glance on every panel.',
 'DIRECTION 2 "CLEANER": same colours, base and mood as the PARENT BRIEF, but a cleaner, more minimal premium layout with larger solid colour areas and fewer graphics.',
 'DIRECTION 3 "BOLDER": same colours, base and mood as the PARENT BRIEF, but a bolder, more spectacular composition, e.g. one large theme illustration wrapping the jersey. Never switch to neon/fluo colours, graffiti or comic style unless the brief asks for it, and add no extra letters or words.'];
/* aucun chiffre inventé : seul le numéro demandé a le droit d'apparaître */
/* emplacements des logos (vue de face : la manche gauche du pilote est à droite de l'image) */
const SP_EN={'Poitrine':'on the jersey front chest','Manche gauche':'down '+SLEEVE.g,'Manche droite':'down '+SLEEVE.d,'Haut du dos':'on the upper jersey back, above the rider name','Cuisse (pantalon)':'on the front of one pants thigh (pants front view)','Gants':'on the back of the gloves'};
const spWhere=spot=>SP_EN[spot]||SP_EN.Poitrine;
const NUMRULE=(spOn=S.gen&&S.gen.sp)=>{const n=S.wantNum&&S.num.trim(),lg=(spOn?' Digits that are part of a sponsor logo (for example a company name with a number) are allowed inside that logo only.':'')+(/\d/.test(teamTxt())?` Digits written in the team name "${teamTxt()}" are part of it and allowed there only.`:'');return (n?` DIGITS RULE: the only digits allowed anywhere on the kit are "${n}" (exactly this number, nothing added before or after). Never add any other number, digit, year or code anywhere (not on the pants, sleeves, collar, gloves or background), and never copy a number from a reference image.`:` DIGITS RULE: no number, digit, year or code may appear anywhere on the kit, and never copy a number from a reference image.`)+lg};
/* aucun texte inventé : seuls ces mots ont le droit d'être imprimés, la consigne n'est jamais du texte à imprimer */
const TEXTRULE=(spOn=S.gen&&S.gen.sp)=>{const W=[];if(brandOn())W.push(...brandWords());if((teamTxt()||!brandOn())&&brandTxt()&&!(teamTxt()&&!teamSpots().length))W.push(brandTxt());if(S.wantName&&S.name.trim()){W.push((S.last.trim()||S.name.trim()).toUpperCase(),first())}if(S.wantNum&&S.num.trim())W.push(S.num.trim());
  return WMRULE()+` TEXT RULE: ${W.length?`the only words printed on the garments are ${W.map(w=>'"'+w+'"').join(', ')}${spOn?' and the sponsor logos':''}`:`no word or letter is printed on the garments${spOn?' except inside the sponsor logos':''}`}. Everything else in this request is an instruction for you, never text to print: do not write any instruction, colour name, theme name, French word or label on the kit. Small view labels on the background are fine.${W.some(w=>/[^\x00-\x7F]/.test(w))?' Keep every accent and special letter exactly as written (for example É, È, Ë, Ï, Ç, Œ): never drop or replace an accent.':''}`};
/* « Je veux exactement cette tenue » : reproduire une tenue existante à partir de photos.
   Décision d'Emmanuel (21/12) : jamais de contrefaçon. On retire toutes les marques, logos et signatures
   graphiques protégées de la photo, et on rend la tenue la plus proche possible, mais légale. */
const COPYLOGO=()=>' NO COUNTERFEIT: remove every logo, brand mark, brand name, manufacturer name, sponsor badge, word, name and number visible in the photos, and every distinctive graphic that identifies a brand (brand icons, mascots, signature emblems): continue the kit\'s own colours and pattern where they were. Keep everything else as close as possible: colours, colour blocks, stripes, shapes and generic patterns. The parent adds their own name, number and sponsor logos later.';
const P_COPY=()=>`The first attached image shows ONLY the presentation format and quality to follow; do not copy its colours, motifs, names, numbers or logos.${brandOn()?` The second attached image is the brand logo, black on white: it is ${LOGO_DESC()}. Print it on the kit exactly as drawn, once, in one solid contrasting colour; its white background is not part of it.`:''} The ${brandOn()?'attached images after the logo':'other attached images'} are photos or files of an EXISTING motocross kit that the parent wants reproduced EXACTLY.
Recreate this same kit as a design board: ${BOARD()}
FIDELITY IS THE ONLY GOAL: same base colours and exact shades, same colour blocks at the same places, same stripes, shapes, patterns and graphic motifs on the jersey front, back, sleeves, collar, cuffs, pants and gloves. Do not reinterpret, modernise, simplify or add anything. If a part is not visible in the photos, continue the same design logically and discreetly.${S.copyNote.trim()?` Parent's remark in French (instruction only, never text to print): ${S.copyNote.trim().replace(/["«»]/g,'')}.`:''}${COPYLOGO()}
${LETTERS()}${NUMRULE()}${TEXTRULE()} Absolutely no real clothing or motocross brand logos (no Alpinestars, Fox, Troy Lee, Shift or similar marks).`;
const P={
  props:(i)=>`The first attached image shows ONLY the presentation format and quality to follow; do not copy their colours, motifs, names, numbers or logos.${brandOn()?` The second attached image is the brand logo, black on white: it is ${LOGO_DESC()}. Print it on the kit exactly as drawn (same letters, same stacked layout, same proportions, same italic heavy style), never redrawn in another typeface, and recoloured in one solid contrasting colour; its white background is not part of it.`:''}${S.photos.length?` The ${brandOn()?'attached images after the logo':keepImg?'next attached images':'other attached images'} are the parent's inspiration: use them for theme, colours and motifs.`:''}${keepImg?` The LAST attached image is the parent's current favourite design: keep only what the brief says to keep from it, and fix what they rejected.`:''}
Create a NEW custom youth motocross kit design board: ${BOARD()}
THEME (most important, it must dominate the graphics on every panel, clearly recognisable at first glance): "${theme()}".${S.brief?`
PARENT BRIEF (follow it closely): ${S.brief}.`:''}${S.cols.length?`
IMPOSED COLOURS (highest priority, stronger than the direction below): main colour ${colEN(S.cols[0])}${S.cols[1]?', secondary colour '+colEN(S.cols[1]):''}${S.cols[2]?', accent colour '+colEN(S.cols[2]):''}. The main colour covers at least half of the jersey AND of the pants and is their background colour, in every direction, even a clean or minimal one: never a white, cream or black kit with only accents in the main colour, unless that is the main colour itself. The kit uses only these colours plus small touches of black or white. No other dominant colour.`:''}
${LETTERS()}
No other logos or sponsor badges.${NUMRULE()}${TEXTRULE()} Absolutely no real clothing or motocross brand logos (no Alpinestars, Fox, Troy Lee, Shift or similar marks). Spell every text exactly as written, letter by letter.
${(S.brief?VARB:VAR)[i]}`,
  retouch:(r,cols,n)=>`Edit the motocross kit design board in image 1. Keep exactly the same 4 views, layout, texts and overall concept.${cols.length?` Recolour the kit so its main colours are ${cols.map(c=>colEN(c)).join(', ')}.`:''}${n?` Images 2 to ${n+1} are new inspiration from the parent: blend their motifs, mood and colours into the design.`:''}${r?` Also apply this change, described by the parent in French (it is an instruction to follow, never text to print): ${r.replace(/["«»]/g,'')}.`:''} Keep everything else identical, with the same clean, sharp, realistic render quality as a first design (no added artefacts or extra text). No real brand logos.${NUMRULE()}${TEXTRULE()}`,
  txt:()=>{const col=(COLORS.find(c=>c[1]===S.color)||['white'])[0];
    return `Edit the motocross kit design board in image 1. Keep the design, colours and the 4 views identical, but redo the lettering: ${LETTERS(1)} Each of these texts appears only at the places listed, once per place.
Image 2 is a typography sheet with 3 labelled lines. ${sameFont()?'All 3 lines use ONE single typeface: use exactly this typeface for every name and every number on the kit, identical on the front and on the back.':'Copy each typeface exactly for its own text: line "FIRST NAME" for every first name, line "LAST NAME" for the name on the jersey back, line "NUMBER" for every number. Do not mix the typefaces.'} Every occurrence of the same text must look identical wherever it appears (front, back, sleeves, hip, gloves): same typeface, same style, same colour. Redraw any old lettering of the name or number in this typeface and remove it from places not listed above. Colour ${col}${S.outline?', with a contrasting outline':''}. ${teamTxt()?'The team name keeps its own lettering style: do not apply the sheet typefaces to it.':''} Spell everything exactly as written, letter by letter.${NUMRULE()}${TEXTRULE()}`},
  sp:sp=>`Edit the motocross kit design board in image 1. Add exactly ${sp.length} sponsor logo${sp.length>1?'s':''} as printed graphics. Every logo below is mandatory: none may be left out, merged with another or replaced by text.
${sp.map((x,i)=>`- logo ${i+1} = image ${i+2}: ${spWhere(x.spot)}`).join('\n')}
Reproduce each logo faithfully from its own image and add no word around it (the file names are not text to print): same shapes, colours, text and proportions (never stretch, recolour, simplify or redraw it).${brandOn()?` BRAND LOGO: the sponsors take priority over the brand. ${LOGO_DESC()} (image ${sp.length+2}) must stay on the kit exactly once, ${brandWhere(true)}: if it is currently at a sponsor's place, remove it from there and print it at its new place, the same logo, in one solid contrasting colour; never cover it, never drop it, never repeat it.`:''} A logo on a plain background can be printed as a neat patch. Each logo is printed exactly ONCE, only at its own place: never repeat a logo as a pattern or a row, never mirror it onto the other sleeve, the other side or another panel (a sleeve or a chest seen in two views is the same single print). If two logos share an area, make them smaller and stack them. Keep everything else identical: design, colours, name, number${teamTxt()?', team name':''}.${NUMRULE(true)}${TEXTRULE(true)}`,
  spFix:sp=>`Edit the motocross kit design board in image 1. Some sponsor logos are missing or at the wrong place. Fix only these ${sp.length} logo${sp.length>1?'s':''}: first remove every copy of each of them from the kit (continue the kit's own design there), then print each exactly ONCE at its place:
${sp.map((x,i)=>`- logo ${i+1} = image ${i+2}: ${spWhere(x.spot)}`).join('\n')}
Reproduce each logo faithfully from its own image (same shapes, colours, text and proportions) and add no word around it. Keep the MAAX brand logo${brandOn()?' '+brandWhere(true):''} and every other logo, the design, colours, name, number${teamTxt()?', team name':''} exactly as they are.${NUMRULE(true)}${TEXTRULE(true)}`,
  man:(m,fix,shot=0)=>`Image 1 is the design board of the EXACT motocross kit to wear (flat views of the jersey front, jersey back, pants front and pants back).
Create a photorealistic picture of a FICTIONAL motocross rider who does not exist and does not resemble any real or famous person: ${manEN(m)}. Age-appropriate, natural, fully dressed in the riding kit, sporty and confident.
THE KIT IS THE MOST IMPORTANT PART: the rider wears exactly the kit of image 1, copied faithfully, not a new or similar design: same base colour and colour placement, same graphic motifs and illustrations at the same places, same wordmark if there is one, same name and same number in the same typeface and colours, same pants and gloves. Do not invent or change any graphics, colours or texts, and do not add any brand logo to the boots, helmet or bike.
${KIDSHOTS[shot]} Natural, realistic photo.${fix?` A previous attempt was rejected because the kit did not match image 1 (${fix}). Fix this: the kit must match image 1.`:''}`,
  kid:(n,fix,shot=0)=>`Image 1 is the design board of the EXACT motocross kit this person must wear (flat views of the jersey front, jersey back, pants front and pants back). Images 2 to ${n+1} are photos of the person.
Create a photorealistic picture of the exact person shown in images 2 to ${n+1}. Keep them exactly as they are: same face, same apparent age, same body build, height proportions, hair and skin tone. Never make them look younger or childlike: if the person is an adult, they stay an adult with adult proportions; if it is a child, they stay that child.
THE KIT IS THE MOST IMPORTANT PART: they wear exactly the kit of image 1, copied faithfully, not a new or similar design: same base colour and colour placement, same graphic motifs and illustrations at the same places, same wordmark, same name and same number in the same typeface and colours, same pants and gloves. Do not invent or change any graphics, colours or texts. The kit is tailored to their own body size.
${KIDSHOTS[shot]} Natural, realistic photo.${fix?` A previous attempt was rejected because the kit did not match image 1 (${fix}). Fix this: the kit must match image 1.`:''}`};
async function genCopy(){S.demoImgs=false;const refs=STYLE_REFS.concat(brandOn()?[C.BRAND_LOGO]:[]).concat(S.photos.slice(0,4));let img,last;
  for(let k=0;k<3&&!img;k++){try{if(k)await new Promise(z=>setTimeout(z,k*2500));img=await HKGen.generate({prompt:P_COPY(),images:refs})}catch(e){last=e;if(HKGen.final(e))break}}
  if(!img)throw last;S.img.props=[img,null,null];S.copied=true;S.nGen=(S.nGen||0)+1;useCredit();addGal(img,'Ta tenue reproduite');S.vers={0:[img]};S.vcur={0:0};S.choice=0;S.img.base=img;
  S.lettered=!!((!S.wantName||S.name.trim())&&(!S.wantNum||S.num.trim()));S.gen.txt=S.lettered;S.img.txt=null;S.quizSkip=true}
async function genProps(real){S.copied=false;
  S.demoImgs=false;const refs=STYLE_REFS.concat(brandOn()?[C.BRAND_LOGO]:[]).concat(S.photos.slice(0,3)).concat(keepImg?[keepImg]:[]);
  /* toujours 3 : chaque proposition ratée est relancée (jusqu'à 3 essais, avec une pause) */
  const one=async i=>{let last;for(let k=0;k<3;k++){try{if(k)await new Promise(z=>setTimeout(z,k*2500+Math.random()*1500));return await HKGen.generate({prompt:P.props(i),images:refs})}catch(e){last=e;if(HKGen.final(e))break}}throw last};
  const r=await Promise.allSettled([0,1,2].map(i=>new Promise(z=>setTimeout(z,i*600)).then(()=>one(i))));
  const ok=r.filter(x=>x.status==='fulfilled');if(!ok.length)throw r[0].reason;
  S.img.props=r.map(x=>x.status==='fulfilled'?x.value:null);if(ok.length<3)toast(`${ok.length} proposition${ok.length>1?'s':''} sur 3 générée${ok.length>1?'s':''}`);
  S.nGen=(S.nGen||0)+1;useCredit();S.img.props.forEach((im,i)=>addGal(im,'Proposition '+propName(i)));S.vers={};S.vcur={};S.img.props.forEach((im,i)=>{if(im){S.vers[i]=[im];S.vcur[i]=0}});S.choice=S.img.props.findIndex(Boolean);S.img.base=S.img.props[S.choice];S.lettered=!!((!S.wantName||S.name.trim())&&(!S.wantNum||S.num.trim()));S.gen.txt=S.lettered;S.img.txt=null}
const KIDSHOTS=[
 'Scene: standing proudly next to a dirt bike sized for them in a motocross paddock, holding a helmet, golden-hour light, the jersey front and pants clearly visible, face visible.',
 'Scene: seen from BEHIND in a three-quarter back view, walking to their dirt bike in the paddock, helmet ON, the jersey back with the name and number large and clearly readable, the pants back visible, golden-hour light.',
 'Scene: riding the dirt bike on a motocross track, helmet and goggles ON, dynamic action shot in a berm with dirt roost flying, the kit graphics, wordmark and number clearly visible on the rider, sharp focus, sports-photography style.'];
/* projection : toujours la tenue validée (image 1), contrôlée après rendu, relancée une fois si elle ne correspond pas */
/* logos sponsors : on repart toujours de la tenue lettrée + des fichiers d'origine, puis on vérifie que chaque logo est bien là.
   Logo manquant : 1 relance ciblée (seulement les manquants), puis pose directe du fichier d'origine sur l'image. */
async function checkSp(img,sp){try{const r=await HKGen.ask({prompt:`Image 1 is a motocross kit design board (jersey front top-left, jersey back top-right, pants front bottom-left, pants back bottom-right). Images 2 to ${sp.length+1} are sponsor logos (logo 1 = image 2, and so on). Expected places:
${sp.map((x,i)=>`- logo ${i+1}: ${spWhere(x.spot)}`).join('\n')}
For each logo, check the kit in image 1. Reply with exactly ${sp.length} lines, one per logo: "1: OK" if it is printed once at its expected place (a sleeve or chest seen in two views counts once), "1: WRONG" if it is printed at another place or repeated on several places, "1: MISSING" if it is not printed at all.`,images:[img].concat(sp.map(x=>x.src))});
  const m=[...r.matchAll(/(\d+)\s*[:.)-]\s*(OK|WRONG|MISSING)/gi)];if(!m.length)return{bad:[],miss:[]};
  const bad=m.filter(x=>!/OK/i.test(x[2])).map(x=>sp[+x[1]-1]).filter(Boolean),miss=m.filter(x=>/MISSING/i.test(x[2])).map(x=>sp[+x[1]-1]).filter(Boolean);return{bad,miss}}catch(e){return{bad:[],miss:[]}}}
async function boxOf(img,spot){try{const r=await HKGen.ask({prompt:`Image 1 is a motocross kit design board with 4 flat views (jersey front top-left, jersey back top-right, pants front bottom-left, pants back bottom-right). Give the bounding box of this free area where a sponsor logo should be printed: ${spWhere(spot)}. Avoid the name and the number. Reply only with JSON [ymin, xmin, ymax, xmax], values normalised from 0 to 1000.`,images:[img]});
  const n=(r.match(/-?\d+(\.\d+)?/g)||[]).slice(0,4).map(Number);return n.length===4&&n[2]>n[0]&&n[3]>n[1]?n:null}catch(e){return null}}
const loadIm=src=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=src});
async function overlaySp(img,miss){const base=await loadIm(img),c=document.createElement('canvas');c.width=base.naturalWidth;c.height=base.naturalHeight;const x=c.getContext('2d');x.drawImage(base,0,0);let n=0;
  for(const sp of miss){const b=await boxOf(img,sp.spot);if(!b)continue;let lg;try{lg=await loadIm(sp.src)}catch(e){continue}
    const bx=b[1]/1000*c.width,by=b[0]/1000*c.height,bw=(b[3]-b[1])/1000*c.width,bh=(b[2]-b[0])/1000*c.height,rot=bh>1.6*bw&&lg.naturalWidth>lg.naturalHeight;
    const W=rot?bh:bw,H=rot?bw:bh,k=Math.min(W*.85/lg.naturalWidth,H*.85/lg.naturalHeight),w=lg.naturalWidth*k,h=lg.naturalHeight*k;
    x.save();x.translate(bx+bw/2,by+bh/2);if(rot)x.rotate(-Math.PI/2);x.drawImage(lg,-w/2,-h/2,w,h);x.restore();n++}
  return n?c.toDataURL('image/jpeg',.9):img}
async function placeSponsors(){const sp=sponsorsAll();let img=await HKGen.generate({prompt:P.sp(sp),images:[curImg(2)].concat(sp.map(x=>x.src)).concat(brandOn()?[C.BRAND_LOGO]:[])});
  let ck=await checkSp(img,sp);
  if(ck.bad.length){try{img=await HKGen.generate({prompt:P.spFix(ck.bad),images:[img].concat(ck.bad.map(x=>x.src))});ck=await checkSp(img,sp)}catch(e){}}
  if(ck.miss.length)img=await overlaySp(img,ck.miss);
  return img}
const KIDCHECK='Image 1 is a motocross kit design board. Image 2 is a photo of a person wearing a motocross kit. Is the kit worn in image 2 the same design as image 1 (same main colours and their placement, same graphic motifs, same wordmark, name and number)? Small differences of perspective are fine. Reply with exactly one line: MATCH, or MISMATCH: followed by the main differences in a few English words.';
async function checkKid(kit,img){try{const r=await HKGen.ask({prompt:KIDCHECK,images:[kit,img]});return /^\W*MISMATCH/i.test(r)?(r.replace(/^\W*MISMATCH\W*/i,'').slice(0,200)||'different design'):null}catch(e){return null}}
/* progression affichée pendant la projection : une ligne par photo, avec coche */
let kProg=null;
const KSTEP={wait:['○','en attente'],gen:['','en cours…'],check:['','je vérifie que c’est bien ta tenue…'],retry:['','pas assez fidèle, je la refais…'],again:['','petit raté, je relance…'],done:['✓','prête'],fail:['✕','pas réussie cette fois']};
function kShow(){if(!kProg)return;const g=$('#genS');if(!g)return;const n=kProg.st.length,d=kProg.st.filter(x=>x==='done').length;
  $('#genT').innerHTML=`${d===n?'C’est prêt !':'Ton pilote prend la pose…'}<small style="display:block;font:500 15px Barlow,Arial;text-transform:none;color:#9a9aa5;margin-top:4px">${d?d+' photo'+(d>1?'s':'')+' sur '+n+' prête'+(d>1?'s':''):'Les '+n+' photos se dessinent en même temps'} · <span id="kTime">${kProg.t0?Math.round((Date.now()-kProg.t0)/1000):0} s</span></small>`;
  g.innerHTML=`<ul class="kprog"><li class="k-done"><i>✓</i><span>Ta tenue validée est envoyée au studio</span></li>${kProg.st.map((x,i)=>{const k=KSTEP[x]||KSTEP.wait;return `<li class="k-${x}"><i>${k[0]||'<span class="spin"></span>'}</i><span><b>Photo ${i+1}</b> · ${['au paddock','de dos, casque sur la tête','en piste'][i]} : ${k[1]}</span></li>`}).join('')}</ul>
  <div class="kready">${kProg.img.map((im,i)=>im?`<img src="${im}" alt="Photo ${i+1} prête">`:`<span>${i+1}</span>`).join('')}</div>`}
const kSet=(i,x,img)=>{if(!kProg)return;kProg.st[i]=x;if(img)kProg.img[i]=img;kShow()};
async function genKidShot(kit,shot){kSet(shot,'gen');let img=await HKGen.generate({prompt:tryPrompt(null,shot),images:[kit].concat(tryRefs()),aspect:'4:5'});
  kSet(shot,'check');const why=await checkKid(kit,img);let st=why?'retry:'+why:'ok';
  if(why){kSet(shot,'retry');try{const img2=await HKGen.generate({prompt:tryPrompt(why,shot),images:[kit].concat(tryRefs()),aspect:'4:5'});kSet(shot,'check');const why2=await checkKid(kit,img2);img=img2;st=why2?'mismatch:'+why2:'ok-retry:'+why}catch(e){st='retry-failed'}}
  kSet(shot,'done',img);return{img,st}}
/* 3 photos : de face au paddock, de dos casque sur la tête, en train de rouler (chacune contrôlée) */
async function genKid(kit){kProg={st:KIDSHOTS.map(()=>'wait'),img:KIDSHOTS.map(()=>null),t0:Date.now()};kShow();const r=await Promise.allSettled(KIDSHOTS.map((_,i)=>new Promise(z=>setTimeout(z,i*500)).then(()=>genKidShot(kit,i))));
  for(let i=0;i<r.length;i++)if(r[i].status!=='fulfilled'){kSet(i,'again');await new Promise(z=>setTimeout(z,1500));if(HKGen.final(r[i].reason)){kSet(i,'fail');continue}try{r[i]={status:'fulfilled',value:await genKidShot(kit,i)}}catch(e){kSet(i,'fail')}}
  await new Promise(z=>setTimeout(z,700));/* on laisse voir les 3 coches */
  const ok=r.filter(x=>x.status==='fulfilled').map(x=>x.value);if(!ok.length)throw r[0].reason;
  S.img.kids=ok.map(x=>x.img);S.kidCheck=ok.map(x=>x.st);if(ok.length<3)toast(ok.length+' photo'+(ok.length>1?'s':'')+' sur 3');return S.img.kids[0]}
/* échantillon typographique envoyé à l'IA comme référence */
async function typoSample(){const fs=fontsOf(S),c=document.createElement('canvas');c.width=1024;c.height=768;const x=c.getContext('2d');
  await Promise.all(FEL.map(([k])=>document.fonts.load(`${fs[k].fs} ${fs[k].fw} 100px ${fs[k].ff}`).catch(()=>{})));
  x.fillStyle=S.color==='#0b0b0d'?'#9a9aa5':'#26262e';x.fillRect(0,0,1024,768);x.textAlign='center';x.textBaseline='alphabetic';x.lineJoin='round';
  const draw=(f,t,y,sz)=>{x.font=`${f.fs} ${f.fw} ${sz}px ${f.ff}`;while(x.measureText(t).width>960&&sz>20){sz-=4;x.font=`${f.fs} ${f.fw} ${sz}px ${f.ff}`}
    if(S.outline){x.lineWidth=sz/9;x.strokeStyle=S.color==='#0b0b0d'?'#fff':'#0b0b0d';x.strokeText(t,512,y)}x.fillStyle=S.color;x.fillText(t,512,y)};
  const lab=(t,y)=>{x.font='bold 22px Arial';x.fillStyle='#8a8a96';x.fillText(t,512,y)};
  const lastN=(S.last.trim()||S.name.trim()).toUpperCase();
  if(S.wantName){lab('FIRST NAME',40);draw(fs.first,S.name.trim(),160,110);lab('LAST NAME',215);draw(fs.last,lastN,330,110)}
  if(S.wantNum){lab('NUMBER',395);draw(fs.num,S.num,650,250)}
  return c.toDataURL('image/png')}

const studioOn=()=>$('#v-studio').classList.contains('on');
document.addEventListener('click',e=>{
  if(!studioOn())return;
  const t=e.target.closest('button');if(!t)return;
  if(/^(do[A-Z]|qzDone)/.test(t.id))lastBtn=t.id;
  if(t.id==='errRetry'){const r=genErr&&genErr.retry;if(r)r();return}
  if(t.id==='errClose'){genErr=null;renderStudio();return}
  if(t.id==='genStop'){HKGen.cancel();return}
  if(t.id==='modGo'||t.id==='modX'){modOn=t.id==='modGo'?!modOn:false;renderStudio();const m=$('#modBox');if(m)m.scrollIntoView({block:'start',behavior:'smooth'});return}
  if(t.id==='wlGo'){const v=($('#wlMail')||{}).value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){toast('Vérifie ton e-mail');$('#wlMail').focus();return}
    const l=store.get('hk1_adult',[]);l.push({mail:v,cm:S.height,at:Date.now()});store.set('hk1_adult',l);
    if(C.CONTACT.email){location.href=`mailto:${C.CONTACT.email}?subject=${encodeURIComponent('Tailles adultes : me prévenir')}&body=${encodeURIComponent('Pilote de '+S.height+' cm. Mon e-mail : '+v)}`;return}
    t.closest('.wl').innerHTML='<p class="note" style="margin:0">C’est noté sur cet appareil. Site en démonstration : l’envoi d’e-mails n’est pas encore branché.</p>';return}
  if(t.dataset.go!==undefined){if(!t.disabled)go(+t.dataset.go);return}
  if(t.id==='backBtn'){if(S.step>0)go(S.step-1);return}
  if(t.id==='rsGo'){$('#resume').innerHTML='';return}
  if(t.id==='rsNew'||t.id==='newBtn'){if(t.id==='newBtn'&&hasDraft()&&!confirm('Commencer une nouvelle tenue ? La tenue en cours sera effacée (tes commandes passées restent dans « Mes commandes »).'))return;$('#resume').innerHTML='';newKit();return}
  const ch=t.closest('.chips');if(ch&&ch.dataset.key&&t.dataset.v){const k=ch.dataset.key,v=t.dataset.v;S[k]=S[k].includes(v)?S[k].filter(x=>x!==v):S[k].concat(v);if(k!=='themes')S.gen.txt=false;save();renderStudio();return}
  if(t.dataset.quick){S.retouch=(S.retouch.trim()?S.retouch.trim()+'. ':'')+t.dataset.quick;save();renderStudio();return}
  if(t.dataset.sw){const L=propList(),k=L.indexOf(S.choice)+(+t.dataset.sw);if(L[k]!==undefined)swipeTo(L[k],true);return}
  if(t.dataset.p){const i=+t.dataset.p;if($('#swipe')){swipeTo(i,true)}else{selectProp(i);renderStudio()}return}
  if(t.dataset.ftab){fTab=t.dataset.ftab;renderStudio();return}
  if(t.dataset.fmode!==undefined){S.fontSame=t.dataset.fmode==='1';if(S.fontSame){const v=S.fonts[fTab];S.fonts={first:v,last:v,num:v};toast('Même police partout')}S.gen.txt=false;save();renderStudio();return}
  if(t.dataset.font&&S.fontSame){const v=t.dataset.font;S.fonts={first:v,last:v,num:v};S.gen.txt=false;save();renderStudio();return}
  if(t.dataset.font){S.fonts[fTab]=t.dataset.font;S.gen.txt=false;save();renderStudio();return}
  if(t.id==='fSame'){const v=S.fonts[fTab];S.fonts={first:v,last:v,num:v};S.gen.txt=false;save();renderStudio();toast('Même police partout');return}
  if(t.dataset.color){S.color=t.dataset.color;S.gen.txt=false;save();renderStudio();return}
  if(t.id==='qzGo'){qz={i:0,a:{},qs:quizQs()};S.fb=null;renderQuiz();return}
  if(t.id==='fbYes'){S.fb=null;S.quizSkip=true;save();renderQuiz();toast('Top ! Tu peux encore l’affiner, ou passer à la personnalisation');return}
  if(t.id==='fbAlmost'){S.fb='almost';fbFix=[];save();renderQuiz();return}
  if(t.id==='fbNo'){const A=Object.assign({},S.qa||{});delete A.like;delete A.dislike;qz={i:0,a:A,qs:quizQs()};S.fb=null;renderQuiz();return}
  if(t.id==='fbClose'){S.fb=null;save();renderQuiz();return}
  if(t.dataset.fbf!==undefined){const v=t.dataset.fbf;fbFix=fbFix.includes(v)?fbFix.filter(x=>x!==v):fbFix.concat(v);const x=$('#fbTxt'),keep=x?x.value:'';renderQuiz();if($('#fbTxt'))$('#fbTxt').value=keep;return}
  if(t.id==='fbFixGo'){const x=($('#fbTxt')||{}).value||'';const parts=fbFix.map(v=>({'Les couleurs':'change les couleurs','Trop chargée':'simplifie, moins de motifs, plus aéré','Trop sobre':'graphismes plus forts et plus visibles','On ne voit pas le thème':'le thème doit se reconnaître au premier coup d’œil','Trop enfantine':'look plus mature, style pilote pro','Les motifs':'change les motifs','Le pantalon':'refais le design du pantalon','Le col et les manches':'refais le col et les manches'})[v]).concat(x.trim()?[x.trim()]:[]);
    if(!parts.length){toast('Touche ce qui coince, ou écris-le');return}S.retouch=parts.join('. ');S.fb='ask';fbFix=[];modOn=true;save();renderStudio();$('#doRetouch').click();return}
  if(t.id==='qzSkip'){S.quizSkip=true;save();renderQuiz();return}
  if(t.id==='qzClose'){qz=null;S.quizSkip=true;save();renderQuiz();return}
  if(t.id==='qzPrev'){qz.i=Math.max(0,qz.i-1);renderQuiz();return}
  if(t.id==='qzNext'){qz.i=Math.min(qz.qs.length-1,qz.i+1);renderQuiz();return}
  if(t.dataset.qo!==undefined&&qz){const Q=qz.qs[qz.i],v=t.dataset.qo;if(Q.multi){const A=qz.a[Q.k]||[],nn=Q.none||'Aucun motif';qz.a[Q.k]=v===nn?[v]:(A.includes(v)?A.filter(x=>x!==v):A.filter(x=>x!==nn).concat(v));renderQuiz()}else{qz.a[Q.k]=v;qz.i++;renderQuiz()}return}
  if(t.dataset.qc!==undefined&&qz){const A=qz.a.cols||[],v=t.dataset.qc;qz.a.cols=A.includes(v)?A.filter(x=>x!==v):A.concat(v).slice(-3);renderQuiz();return}
  if(t.id==='qzDone'){if(!credit())return;const i=$('#qzIdea');if(i)qz.a.idea=i.value.trim();S.qa=qz.a;S.brief=briefOf(qz.a);if(qz.a.idea&&!S.text.trim())S.text=qz.a.idea;if(qz.a.cols&&qz.a.cols.length)S.rCols=[];
    const lk=(qz.a.like||[]).filter(x=>x!=='Rien du tout');const kp=lk.length&&S.img.base?S.img.base:null;qz=null;S.quizSkip=true;S.retouches=[];save();
    runGen(MS.prop,async real=>{keepImg=kp;try{await genProps(real)}finally{keepImg=null}S.gen.prop=true;S.gen.txt=S.gen.sp=S.gen.kid=false;S.step=1;S.max=Math.max(S.max,1);S.fb='ask'});return}
  if(t.dataset.ver!==undefined){const k=+t.dataset.ver,V=S.vers[S.choice]||[];if(!V[k])return;S.vcur[S.choice]=k;S.img.base=V[k];S.img.props[S.choice]=V[k];S.img.txt=null;S.gen.txt=!!S.lettered;S.gen.sp=false;S.gen.kid=false;save();renderStudio();toast(k?'Retour à la version '+(k+1):'Retour à la version originale');return}
  if(t.dataset.rmr!==undefined){S.rPhotos.splice(+t.dataset.rmr,1);save();renderStudio();return}
  if(t.dataset.rmi!==undefined){if(t.dataset.rmi==='d')S.demoInspo=false;else S.photos.splice(+t.dataset.rmi,1);save();renderStudio();return}
  if(t.dataset.rmk!==undefined){kids.splice(+t.dataset.rmk,1);renderStudio();return}
  if(t.dataset.rms!==undefined){const i=+t.dataset.rms,nd=S.demoSp?DEMO_SP.length:0;if(i<nd){S.demoSp=false;S.sponsors=DEMO_SP.filter((_,j)=>j!==i).map(x=>Object.assign({},x)).concat(S.sponsors)}else S.sponsors.splice(i-nd,1);S.gen.sp=false;save();renderStudio();return}
  if(t.id==='useHint'){S.size=S.pSize=S.vSize=sizeFor(S.height);S.glove=gloveFor(S.size);save();renderStudio();return}
  if(t.id==='sibAdd'){if(S.sibs.length>=5)return;S.sibs.push({name:'',num:'',size:S.size});save();renderStudio();setTimeout(()=>{const n=$$('[data-sib="name"]').pop();if(n){n.focus();n.scrollIntoView({block:'center',behavior:'smooth'})}},30);return}
  if(t.dataset.sibrm!==undefined){S.sibs.splice(+t.dataset.sibrm,1);save();renderStudio();return}
  if(t.id==='giftApply'){const c=(($('#giftCode')||{}).value||'').trim().toUpperCase();S.gift=c;save();if(!c){renderStudio();return}const v=window.HKGift?HKGift.value(c):0;toast(v?`Carte cadeau de ${eur(v)} appliquée`:'Code de carte cadeau inconnu');if(!v)S.gift='';save();renderStudio();return}
  if(t.dataset.cmode!==undefined){S.copy=t.dataset.cmode==='1';qz=null;save();renderStudio();return}
  if(t.id==='doCopy'){if(!credit())return;if(!S.photos.length){toast('Ajoute une photo ou un fichier de la tenue');return}runGen(MS.copy,async real=>{await genCopy();S.gen.prop=true;S.gen.txt=S.gen.sp=S.gen.kid=false;S.step=1;S.max=Math.max(S.max,1)});return}
  if(t.id==='doProp'){if(!credit())return;if(!S.photos.length&&!S.text.trim()&&!S.themes.length){toast('Ajoute une photo, écris une idée ou touche un thème');$('#inText').focus();return}runGen(MS.prop,async real=>{await genProps(real);S.gen.prop=true;S.gen.txt=S.gen.sp=S.gen.kid=false;S.step=1;S.max=Math.max(S.max,1)});return}
  if(t.id==='doRetouch'){const r=S.retouch.trim(),cols=S.rCols.slice(),rp=S.rPhotos.slice();if(!r&&!cols.length&&!rp.length){$('#retouch').focus();toast('Ajoute une photo, une couleur ou dis ce qu’il faut changer');return}if(!credit())return;runGen(MS.ret,async real=>{if(real&&!S.demoImgs){S.nGen=(S.nGen||0)+1;const prev=S.img.base;S.img.base=await HKGen.generate({prompt:P.retouch(r,cols,rp.length),images:[S.img.base].concat(rp)});useCredit();addGal(S.img.base,'Retouche');S.img.props[S.choice]=S.img.base;const V=S.vers[S.choice]=(S.vers[S.choice]&&S.vers[S.choice].length?S.vers[S.choice]:[prev]);V.push(S.img.base);if(V.length>8)V.splice(1,1);S.vcur[S.choice]=V.length-1}S.retouches.push([r,cols.length?'couleurs '+cols.join('/'):'',rp.length?rp.length+' photo'+(rp.length>1?'s':''):''].filter(Boolean).join(', '));S.retouch='';S.rCols=[];S.photos=S.photos.concat(rp).slice(0,8);S.rPhotos=[];S.img.txt=null;S.gen.sp=false;S.gen.kid=false;toast(real&&!S.demoImgs?'Retouche appliquée':'Retouche notée (mode démo : visuel d’exemple)')});return}
  if(t.id==='doTxt'){if(S.wantName&&!S.name.trim()){$('#name').focus();toast('Indique le prénom');return}if(S.wantNum&&!S.num.trim()){$('#num').focus();toast('Indique le numéro');return}runGen(MS.txt,async real=>{S.img.txt=real&&!S.demoImgs?await HKGen.generate({prompt:P.txt(),images:[S.img.base,await typoSample()]}):'img/number.jpg';S.gen.txt=true;S.gen.sp=false;S.gen.kid=false});return}
  if(t.id==='doSp'){if(!S.spSign.trim()){toast('Signe la déclaration avec ton nom');$('#spSign').focus();return}if(!S.spRights){toast('Coche la déclaration des sponsors');$('#spRights').focus();return}runGen(MS.sp,async real=>{S.img.sp=real&&!S.demoImgs?await placeSponsors():'img/final.jpg';S.gen.sp=true;S.gen.kid=false});return}
  if(t.dataset.try){S.tryMode=t.dataset.try;save();renderStudio();return}
  if(t.dataset.man){S.man[t.dataset.man]=t.dataset.v;save();renderStudio();return}
  if(t.id==='delKid'){kids=[];S.img.kid=null;S.img.kids=[];S.img.kidKit=null;S.gen.kid=false;save();renderStudio();toast('Photos supprimées de cet appareil');return}
  if(t.id==='doKid'){const ph=S.tryMode==='photo';if(ph&&!S.kidConsent){toast('Coche l’accord parental pour continuer');$('#kidConsent').focus();return}if(ph&&HKGen.isReal()&&!S.demoImgs&&!kids.length){toast('Ajoute 2 ou 3 photos');return}if(!credit())return;runGen(MS.kid,async real=>{const kit=curImg(3);S.img.kids=[];S.img.kid=real&&!S.demoImgs?await genKid(kit):'img/kid.jpg';S.img.kidKit=kit;S.img.kidMode=S.tryMode;S.gen.kid=true});return}
  if(t.id==='toPay'){const w=sizeIssue();if(w){toast(w.msg);const f=w.id?$('#'+w.id):w.sib?$$(`[data-sib="${w.sib[0]}"]`)[w.sib[1]]:null;if(f){f.scrollIntoView({block:'center',behavior:'smooth'});f.focus({preventScroll:true})}return}go(6);return}
  if(t.id==='pay')pay();
});
const refreshPreview=()=>{const j=$('#jprev');if(j)j.innerHTML=jerseyBack();$$('#fgrid .fnt span').forEach(s=>s.textContent=elTxt(S,fTab).slice(0,fTab==='num'?3:9));$$('.ftab').forEach(b=>b.querySelector('span').textContent=elTxt(S,b.dataset.ftab).slice(0,10));const b=$('#doTxt');if(b){b.textContent='Appliquer sur la tenue';b.classList.remove('g')}const n=$$('[data-go="3"]').find(x=>!x.closest('.prog'));if(n&&needTxt())n.disabled=true};
document.addEventListener('input',e=>{if(!studioOn())return;const t=e.target,id=t.id;
  if(id==='inText')S.text=t.value;if(id==='copyNote')S.copyNote=t.value;if(id==='retouch')S.retouch=t.value;
  if(id==='name'){S.name=t.value;S.gen.txt=false;refreshPreview()}
  if(id==='last'){S.last=t.value;S.gen.txt=false;refreshPreview()}
  if(id==='brand'){const had=!!S.brand.trim();S.brand=t.value;S.gen.txt=false;
    if(S.step===2){if(had!==!!S.brand.trim()){save();renderStudio();const b=$('#brand');if(b){b.focus();b.setSelectionRange(b.value.length,b.value.length)}return}const tt=$('#teamTxt');if(tt)tt.textContent=S.brand.trim().toUpperCase();refreshPreview()}}
  if(id==='num'){t.value=t.value.replace(/\D/g,'');S.num=t.value;S.gen.txt=false;refreshPreview()}
  if(id==='height')S.height=t.value;
  if(t.dataset.sib==='name')S.sibs[+t.dataset.i].name=t.value;if(t.dataset.sib==='num'){t.value=t.value.replace(/\D/g,'');S.sibs[+t.dataset.i].num=t.value}
  if(t.dataset.meas)S.meas[t.dataset.meas]=t.value;
  if(id==='invRs')S.inv.rs=t.value;if(id==='invTva')S.inv.tva=t.value;
  if(id==='mail')S.mail=t.value.trim();if(id==='spSign'){S.spSign=t.value;if(S.spRights){S.spRights=false;S.spAt=0;const c=$('#spRights');if(c)c.checked=false}}
  if(id.startsWith('a_')&&id!=='a_country')S.addr[id.slice(2)]=t.value;
  save()});
document.addEventListener('change',e=>{if(!studioOn())return;const t=e.target;
  if(t.dataset.pc){S.pieces=t.checked?S.pieces.concat(t.dataset.pc):S.pieces.filter(x=>x!==t.dataset.pc);S.pieces.sort((a,b)=>PIECES.findIndex(p=>p[0]===a)-PIECES.findIndex(p=>p[0]===b));save();renderStudio()}
  if(t.dataset.spot!==undefined){const i=+t.dataset.spot;if(S.demoSp){S.demoSp=false;S.sponsors=DEMO_SP.map(x=>Object.assign({},x)).concat(S.sponsors)}S.sponsors[i].spot=t.value;S.gen.sp=false;save();renderStudio()}
  if(t.id==='wantName'||t.id==='wantNum'||t.id==='outline'){S[t.id]=t.checked;S.gen.txt=false;save();renderStudio()}
  if(t.id==='size'){S.size=t.value;if(!S.pSize)S.pSize=t.value;if(!S.vSize)S.vSize=t.value;S.glove=gloveFor(t.value);save();renderStudio()}
  if(t.id==='pSize'||t.id==='vSize'){S[t.id]=t.value;save();renderStudio()}
  if(t.dataset.sib==='size'){S.sibs[+t.dataset.i].size=t.value;save()}
  if(t.id==='express'){S.express=t.checked;save();renderStudio()}
  if(t.id==='glove'){S.glove=t.value;save()}
  if(t.id==='flag'){S.flag=t.value;save()}
  if(t.id==='height'){const h=tooSmall(S.height)?null:sizeFor(S.height);/* hors tailles enfant : on retire toute taille choisie avant */if(h||S.height!==''){S.size=S.pSize=S.vSize=h||'';S.glove=gloveFor(h)}save();renderStudio()}
  if(t.id==='spRights'){S.spRights=t.checked;S.spAt=t.checked?Date.now():0;save()}
  if(t.id==='kidConsent'){S.kidConsent=t.checked;save()}
  if(t.id==='sibOn'){S.sib.on=t.checked;save();renderStudio();if(t.checked)setTimeout(()=>{const n=$('#sibName');n&&n.focus()},30)}
  if(t.id==='sibSize'){S.sib.size=t.value;save()}
  if(t.id==='invOn'){S.inv.on=t.checked;save();renderStudio()}
  if(t.id==='race'){S.race=t.value;save();renderStudio()}
  if(t.id==='a_country'){S.addr.country=t.value;save();renderStudio()}
  if(t.name==='pay'){S.pay=t.value;save();renderStudio()}
  if(t.id==='cgv'){S.cgv=t.checked;save()}
  if(t.id==='rFile'){addRPhotos([...t.files]);t.value=''}
  if(t.id==='inFile'||t.id==='inFile2'){addPhotos([...t.files]);t.value=''}
  if(t.id==='spFile'){addLogos([...t.files]);t.value=''}
  if(t.id==='kidFile'){addKids([...t.files]);t.value=''}});
for(const ev of ['dragover','dragleave','drop'])document.addEventListener(ev,e=>{const d=e.target.closest&&e.target.closest('.drop');if(!d)return;e.preventDefault();d.classList.toggle('hot',ev==='dragover');
  if(ev==='drop'){const f=[...e.dataTransfer.files];({in:addPhotos,rin:addRPhotos,sp:addLogos,kid:addKids})[d.dataset.kind](f)}});
function readImg(file,max,png){return new Promise((res,rej)=>{const fr=new FileReader();fr.onerror=rej;fr.onload=()=>{const im=new Image();im.onerror=rej;im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);let tr=false;try{const d=x.getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=16)if(d[i]<250){tr=true;break}}catch(e){}res({src:png?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.8),tr})};im.src=fr.result};fr.readAsDataURL(file)})}
async function addRPhotos(fs){for(const f of fs){if(!f.type.startsWith('image/'))continue;if(S.rPhotos.length>=4){toast('4 photos maximum par retouche');break}try{S.rPhotos.push((await readImg(f,800,false)).src)}catch(e){toast('Impossible de lire '+f.name)}}save();renderStudio()}
async function addPhotos(fs){for(const f of fs){if(!f.type.startsWith('image/'))continue;if(S.photos.length>=8){toast('8 photos maximum');break}try{S.photos.push((await readImg(f,800,false)).src)}catch(e){toast('Impossible de lire '+f.name)}}save();renderStudio()}
async function addLogos(fs){for(const f of fs){if(!f.type.startsWith('image/'))continue;try{const r=await readImg(f,400,true);S.sponsors.push({name:f.name.replace(/\.[^.]+$/,'').replace(/[-_]+/g,' ').slice(0,24),src:r.src,ok:r.tr||f.type==='image/svg+xml',spot:SPOTS[Math.min(sponsorsAll().length,SPOTS.length-1)]})}catch(e){toast('Impossible de lire '+f.name)}}S.gen.sp=false;save();renderStudio()}
async function addKids(fs){for(const f of fs){if(!f.type.startsWith('image/'))continue;if(kids.length>=3){toast('3 photos suffisent');break}try{kids.push((await readImg(f,500,false)).src)}catch(e){toast('Impossible de lire '+f.name)}}renderStudio()}

/* ---------- paiement ---------- */
async function shopPay(){if(!S.cgv){toast('Coche la vérification avant de payer');$('#cgv').focus();return}
  const ov=$('#payov');ov.classList.add('on');$('#payB').style.width='70%';$('#payS').textContent='On enregistre ta tenue, puis on ouvre le paiement';
  try{await HKCheckout.start()}catch(e){console.error('Paiement Shopify',e);ov.classList.remove('on');toast('Le paiement n’a pas pu s’ouvrir. Rien n’a été débité, ta tenue est gardée : réessaie dans un instant.')}}
/* retour arrière depuis Shopify : iOS réaffiche la page telle quelle, on retire l'écran d'attente */
addEventListener('pageshow',e=>{if(e.persisted)$('#payov').classList.remove('on')});
function pay(){if(shopOn()){shopPay();return}const a=S.addr,need=[['a_first',a.first,'ton prénom'],['a_last',a.last,'ton nom'],['a_line',a.line,'l’adresse'],['a_zip',a.zip,'le code postal'],['a_city',a.city,'la ville']];
  for(const[id,v,l]of need)if(!String(v).trim()){toast('Indique '+l);$('#'+id).focus();return}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(S.mail||'')){toast('Indique un e-mail valide : le BAT y sera envoyé');$('#mail').focus();return}
  if(S.inv.on&&!S.inv.rs.trim()){toast('Indique la raison sociale');$('#invRs').focus();return}
  if(!S.cgv){toast('Coche la vérification avant de payer');$('#cgv').focus();return}
  const ov=$('#payov'),b=$('#payB');ov.classList.add('on');let k=0;const msgs=['Connexion à la banque (simulé)','Validation 3-D Secure (simulé)','Paiement accepté'];
  const iv=setInterval(()=>{k++;b.style.width=Math.min(100,k*5)+'%';$('#payS').textContent=msgs[Math.min(2,Math.floor(k/7))];if(k>=20){clearInterval(iv);ov.classList.remove('on');b.style.width='0';newOrder()}},90)}

/* ---------- commandes ---------- */
const OST=['Payée','Envoyée à l’atelier','BAT en préparation','BAT à valider','En fabrication','Expédiée','Livrée'];
let orders=store.get('hk1_orders',null),sel=null;const timers={};
const saveO=()=>{const strip=all=>orders.map((o,i)=>Object.assign({},o,{cfg:Object.assign({},o.cfg,{photos:[],img:all||i<3?o.cfg.img:{},sponsors:o.cfg.sponsors.filter(s=>!s.src||s.src.length<4000)})}));if(!store.set('hk1_orders',strip(true)))store.set('hk1_orders',strip(false))};
const nextId=()=>{const n=store.get('hk1_seq',1)+1;store.set('hk1_seq',n);return C.ORDER_PREFIX+String(n).padStart(C.ORDER_DIGITS,'0')};
const spOf=c=>(c.demoSp?DEMO_SP:[]).concat(c.sponsors||[]);
const revLeft=o=>C.MAX_BAT_REVISIONS-o.rev;

/* fiche atelier (pièces, textes exacts, logos), sans les coordonnées : sert au mail et à la commande Shopify */
function orderSheet(c){const F3=fontsOf(c),col=(COLORS.find(x=>x[1]===c.color)||['?'])[0],sp=spOf(c),L=[];
  L.push(`PIÈCES ET TAILLES`);c.pieces.forEach(k=>L.push(`- ${piece(k)[1]} : ${szOf(c,k)}`));if(c.height)L.push(`  (enfant de ${c.height} cm)`);
  const ms=c.meas||{},mt=[['chest','tour de poitrine'],['waist','tour de taille'],['inseam','entrejambe'],['arm','longueur du bras'],['hand','longueur de la main']].filter(([k])=>ms[k]).map(([k,l])=>`${l} ${ms[k]} cm`);if(mt.length)L.push(`  Mensurations données par le parent : ${mt.join(', ')}. Merci de vérifier la taille.`);
  if(c.express&&EXP)L.push(`  EXPRESS payé : ${EXP.days} jours plus tôt.`);
  sibsOf(c).forEach((x,i)=>L.push(`- Tenue ${i+2}, même design : prénom « ${x.name.trim().toUpperCase()} », numéro ${x.num||'—'}, taille ${x.size} (mêmes pièces)`));
  L.push(``,`TEXTES EXACTS (respecter l'orthographe)`);
  L.push(c.wantName?`- Prénom : « ${c.name.trim().toUpperCase()} » · ${c.namePos.join(', ')}`:'- Prénom : aucun');
  L.push(c.wantNum?`- Numéro : « ${c.num} » · ${c.numPos.join(', ')}`:'- Numéro : aucun');
  if((c.brand||'').trim()&&Array.isArray(c.teamPos)){const tp=teamSpots(c);L.push(`- Nom de team : « ${c.brand.trim().toUpperCase()} » · ${tp.length?tp.join(', '):'aucun emplacement (ne pas l’imprimer)'}`)}
  FEL.forEach(([k,l])=>L.push(`- Police ${l.toLowerCase()} : ${F3[k].fam}${F3[k].fw!==400?' '+F3[k].fw:''}${F3[k].fs==='italic'?' italique':''} (Google Fonts, gratuite : fonts.google.com/specimen/${F3[k].fam.replace(/ /g,'+')})`));
  L.push(`- Couleur des textes : ${col} ${c.color}${c.outline?' · avec contour':''}`);
  L.push(``,`LOGOS SPONSORS (fichiers séparés en PJ)`);if(sp.length){sp.forEach((s,i)=>L.push(`- Logo ${i+1} : ${s.name} · ${s.spot||'Poitrine'}${s.ok?'':' · fond opaque, à détourer'}`));L.push(c.spSign?`  Autorisation des sponsors déclarée et signée par ${c.spSign.trim()}${c.spAt?' le '+fmt(c.spAt):''}.`:'  Autorisation des sponsors cochée (exemple de démo).')}else L.push('- aucun');
  return L}
/* le mail envoyé automatiquement à l'atelier */
function orderMail(o){const c=o.cfg,a=c.addr,first=(c.name||'').trim()||'pilote',sp=spOf(c),t=total(c);
  const att=[`${o.id}_tenue-studio.jpg`,`${o.id}_visuel-HD_face.png`,`${o.id}_visuel-HD_dos.png`,`${o.id}_visuel-HD_manches.png`].concat(sp.map((s,i)=>`${o.id}_logo-${i+1}_${slug(s.name)||'sponsor'}.png`)).concat([`${o.id}_fiche-recap.pdf`]);
  const L=[];
  L.push(`Bonjour,`,``,`Voici une nouvelle commande, à fabriquer et expédier à l'unité.`,`Merci de nous répondre à ce mail avec le BAT en PDF, en gardant le numéro ${o.id} dans l'objet.`,``);
  L.push(`— COMMANDE ${o.id} —`,`Date : ${fmt(o.created)}`,`Design : proposition « ${c.propLabel||PROPS[c.choice].name} »${c.retouches&&c.retouches.length?' + retouches : '+c.retouches.join(' / '):''}`,``);
  L.push(...orderSheet(c));
  L.push(``,`LIVRAISON (envoi individuel)`,`${a.first} ${a.last}`,a.line,`${a.zip} ${a.city}`,(C.SHIPPING[a.country]||[a.country])[0]);if(a.phone)L.push(`Tél. ${a.phone}`);
  if(c.race)L.push(``,`Course prévue le ${fmtDay(c.race)} : merci d'envoyer le BAT au plus vite.`);
  L.push(``,`Pièces jointes : ${att.length} fichiers (visuels HD face, dos, manches, logos, fiche récap).`,``,`Merci !`,`${C.SITE||C.BRAND}`);
  return{from:C.SHOP_EMAIL,to:C.SUPPLIER_EMAIL,subject:`[${o.id}] Nouvelle commande · ${first}${c.wantNum?' #'+c.num:''} · taille ${c.size}`,body:L.join('\n'),att,total:t.tot}}
const followMail=(o,kind,txt)=>({from:C.SHOP_EMAIL,to:C.SUPPLIER_EMAIL,subject:kind==='fix'?`Re: [${o.id}] Correction du BAT V${o.v-1}`:`Re: [${o.id}] BAT V${o.v} validé : lancer la fabrication`,
  body:kind==='fix'?`Bonjour,\n\nLe parent demande une correction sur le BAT V${o.v-1} (correction ${o.rev}/${C.MAX_BAT_REVISIONS}) :\n« ${txt} »\n\nMerci de renvoyer le BAT V${o.v} en PDF en répondant à ce mail.\n\n${C.SITE||C.BRAND}`:`Bonjour,\n\nLe parent a validé le BAT V${o.v}. Vous pouvez lancer la fabrication de la commande ${o.id} (${D.fabMin} à ${D.fabMax} jours), puis l'expédier à l'adresse de la fiche récap.\nMerci de nous transmettre le numéro de suivi en réponse à ce mail.\n\n${C.SITE||C.BRAND}`,att:[]});
const mailHTML=(m,open)=>`<details class="mailv"${open?' open':''}><summary><span class="mh"><small>De : ${esc(m.from)} · À : ${esc(m.to)}</small><b>${esc(m.subject)}</b></span></summary>
  ${m.att&&m.att.length?`<div class="pj">${m.att.map(f=>`<span>${/\.pdf$/.test(f)?'PDF':'PNG'} · ${esc(f)}</span>`).join('')}</div>`:''}<pre>${esc(m.body)}</pre>
  <div class="mact"><button type="button" class="btn g sm nx" data-copy>Copier le mail</button><a class="btn g sm nx" href="mailto:${encodeURIComponent(m.to)}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body)}">Ouvrir dans ma messagerie</a></div></details>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(!b)return;const pre=b.closest('.mailv').querySelector('pre'),sub=b.closest('.mailv').querySelector('.mh b').textContent;
  const txt='Objet : '+sub+'\n\n'+pre.textContent;(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>toast('Mail copié'),()=>toast('Copie impossible sur ce navigateur'))});

function seed(){const t=Date.now()-36e5*30,cfg=Object.assign(clone(DEF),{size:'10 ans',pSize:'10 ans',vSize:'10 ans',glove:GLOVES[3],name:'Noah',num:'24',demoSp:true,text:'Miami néon',gen:{prop:true,txt:true,sp:true},addr:{first:'Camille',last:'Leroy',line:'12 rue des Pilotes',zip:'77000',city:'Melun',country:'FR',phone:''},mail:'parent@exemple.fr',spRights:true,height:'140'});
  const o={id:C.ORDER_PREFIX+'1'.padStart(C.ORDER_DIGITS,'0'),demo:true,created:t,step:3,v:1,rev:0,cfg,log:[]};
  o.log=[{w:'sys',t,m:`Paiement reçu : ${eur(total(cfg).tot)}.`},{w:'sys',t:t+6e4,m:'Commande envoyée automatiquement par mail à l’atelier.',mail:orderMail(o)},{w:'at',t:t+36e5*4,m:'Bien reçu, on prépare le BAT.'},{w:'at',t:t+36e5*26,m:'BAT V1 en PDF en pièce jointe. Merci de vérifier l’orthographe du prénom et les logos.'}];return o}
if(!orders||!orders.length){orders=[seed()];saveO()}
async function newOrder(){const t=Date.now(),cfg=clone(S);cfg.genDed=total(S).gen;if(cfg.genDed){const cr=Object.assign({used:0,paid:0},store.get('hk1_cred',{}));cr.deducted=(cr.deducted||0)+cfg.genDed;store.set('hk1_cred',cr)}cfg.photos=[];cfg.propLabel=propName(S.choice);const fin=curImg(3);let small=fin;try{if(fin&&/^data:/.test(fin))small=await HKGen.shrink(fin,640,.82)}catch(e){}cfg.img={final:small};const o={id:nextId(),created:t,step:1,v:1,rev:0,cfg,log:[]};
  o.log.push({w:'sys',t,m:`Paiement reçu : ${eur(total(cfg).tot)} (simulé).`});
  o.log.push({w:'sys',t,m:'Commande envoyée automatiquement par mail à l’atelier.',mail:orderMail(o)});
  orders.unshift(o);saveO();sel=o.id;
  S=Object.assign(clone(DEF),{addr:clone(S.addr),mail:S.mail});save();
  location.hash='merci/'+o.id}
function adv(o,why){if(o.step>=OST.length-1)return;o.step++;const t=Date.now();if(why)o.log.push({w:'me',t,m:why});
  const M={2:['at','Bien reçu ! On prépare le BAT.'],3:['at',`BAT V${o.v} en PDF en pièce jointe. Merci de vérifier avant fabrication.`],4:['sys',`BAT V${o.v} validé. Fabrication lancée : ${D.fabMin} à ${D.fabMax} jours.`],5:['at',`Colis expédié. Livraison en ${D.shipMin} à ${D.shipMax} jours.`],6:['sys','Colis livré. Bonne course !']};
  if(o.step===5)o.tn='LP'+Math.floor(1e8+Math.random()*9e8)+'PK';
  const m=M[o.step];if(m)o.log.push({w:m[0],t,m:m[1],mail:o.step===4?followMail(o,'ok'):undefined});saveO();if($('#v-suivi').classList.contains('on'))renderOrders();if($('#v-atelier').classList.contains('on'))renderAtelier()}
function auto(o){if(timers[o.id]||o.step<1||o.step>2)return;timers[o.id]=setTimeout(()=>{timers[o.id]=null;adv(o);auto(o)},o.step===1?2500:4000)}

function renderMerci(id){const o=orders.find(x=>x.id===id);if(!o){location.hash='suivi';return}const c=o.cfg;
  $('#merci').innerHTML=`<span class="tag">Commande ${esc(o.id)}</span><h2 style="margin-top:14px">Merci&nbsp;! La tenue de ${esc((c.name||'ton pilote').trim())} est lancée.</h2>
  <p class="sub">Paiement reçu. Ta commande vient de partir automatiquement chez l'atelier, qui t’enverra le BAT ${batTxt()} à <b>${esc(c.mail)}</b>.</p>
  <div class="box"><div class="frise"><div class="ok"><b>Payée</b><span>✓</span></div><div class="ok"><b>Envoyée à l'atelier</b><span>✓</span></div><div><b>BAT</b><span>${batTxt()}</span></div><div><b>Réception</b><span>${fmtDay(etaMin(o.created,c.express))} – ${fmtDay(etaMax(o.created,c.express))}</span></div></div></div>
  <div class="box"><span class="lbl">Le mail reçu par l'atelier</span>${mailHTML(o.log.find(l=>l.mail).mail,true)}<p class="note" style="margin:0">Démo : le mail n'est pas réellement envoyé. L'adresse de l'atelier se règle dans <code>config.js</code>.</p></div>
  <div class="nav2"><a class="btn g sm nx" href="#studio">Créer une autre tenue</a><a class="btn" href="#suivi">Suivre ma commande</a></div>`;
  auto(o)}

function renderOrders(){
  if(!sel||!orders.find(o=>o.id===sel))sel=orders[0].id;
  $('#olist').innerHTML=orders.map(o=>`<button type="button" class="oi${o.id===sel?' on':''}" data-o="${o.id}"><img src="${thumbOf(o.cfg)}" alt=""><div><b>${esc(o.cfg.wantName?o.cfg.name:'Sans prénom')} ${o.cfg.wantNum?'#'+esc(o.cfg.num):''}</b><small>${o.id}${o.demo?' (exemple)':''} · ${OST[o.step]}</small></div></button>`).join('');
  const o=orders.find(x=>x.id===sel),c=o.cfg;let body='';
  if(o.step<3)body=`<h3>${o.step===2?'L’atelier prépare ton BAT':'Envoi à l’atelier…'}</h3><p class="eta" style="margin:0">BAT promis ${batTxt()} · réception estimée <b>${etaTxt(o.created,c.express)}</b></p><p style="color:#cfcfd6">L'atelier a reçu par mail la commande ${o.id} : les visuels HD (face, dos, manches), chaque logo en fichier séparé et la fiche récap. Il prépare les panneaux pour l'impression et te renvoie le BAT en PDF.</p><div class="bar"><i style="width:${o.step===2?60:25}%"></i></div>`;
  else if(o.step===3)body=`<h3>Ta maquette à valider est arrivée (BAT V${o.v})</h3><p class="note" style="margin:0">Reçu de l’atelier en PDF · <a href="img/bat.jpg" target="_blank" rel="noopener">Ouvrir le PDF</a> (démo : image)</p><img class="batimg" src="img/bat.jpg" alt="BAT : panneaux de la tenue à plat"><div class="two"><figure style="margin:0"><img src="${thumbOf(c)}" alt="La tenue validée dans le studio"><figcaption class="note">Ta tenue dans le studio</figcaption></figure><p class="note">Démo : le BAT affiché est un exemple. En vrai, c’est le PDF envoyé par l’atelier pour ta tenue.</p></div>
    <div class="two"><div class="chk"><b>À vérifier</b><ul><li>Prénom : <b>${c.wantName?esc(c.name.trim().toUpperCase()):'aucun'}</b></li><li>Numéro : <b>${c.wantNum?esc(c.num):'aucun'}</b></li><li>Polices : ${esc(fontsTxt(c))}</li><li>Taille : <b>${esc(c.size)}</b>${c.pieces.includes('pantalon')?' · pantalon <b>'+esc(c.pSize||c.size)+'</b>':''}${hasVest(c)?' · veste <b>'+esc(c.vSize||c.size)+'</b>':''}${c.pieces.includes('gants')?' · gants '+esc(c.glove.split(' ')[0]):''}</li>${sibsOf(c).map((x,i)=>`<li>Tenue ${i+2} : <b>${esc(x.name.trim().toUpperCase())}</b> #${esc(x.num||'—')} · ${esc(x.size)}</li>`).join('')}<li>${spOf(c).length} logo${spOf(c).length>1?'s':''} sponsor${spOf(c).length>1?'s':''}</li></ul></div>
    <div><button class="btn" type="button" id="ok">Je valide le BAT</button>
    ${revLeft(o)>0?`<label class="f" style="margin-top:16px">Demander une correction <textarea id="req" placeholder="ex. Le logo Turbo Garage un peu plus grand."></textarea></label><button class="btn g sm" type="button" id="fix" style="margin-top:8px">Envoyer la correction</button><p class="note">${revLeft(o)===C.MAX_BAT_REVISIONS?`${C.MAX_BAT_REVISIONS} corrections incluses`:`Il te reste ${revLeft(o)} correction${revLeft(o)>1?'s':''}`}.</p>`
      :`<p class="note" style="margin-top:14px">Tu as utilisé tes ${C.MAX_BAT_REVISIONS} corrections incluses. Si le BAT ne te convient toujours pas, <a href="mailto:${esc(C.SHOP_EMAIL)}?subject=${encodeURIComponent('['+o.id+'] BAT')}">écris-nous</a> : on trouve une solution ou on te rembourse.</p>`}</div></div>`;
  else if(o.step===4)body=`<h3>En fabrication</h3><p style="color:#cfcfd6">Impression par sublimation, découpe, couture et contrôle qualité, d’après le BAT V${o.v} validé. Compte ${D.fabMin} à ${D.fabMax} jours, puis ${D.shipMin} à ${D.shipMax} jours de livraison.</p><p class="eta" style="margin:0">Réception estimée <b>${etaTxt(o.created,c.express)}</b></p><div class="bar"><i style="width:55%"></i></div>`;
  else if(o.step===5)body=`<h3>Expédiée</h3><div class="two"><div><span class="lbl">Suivi</span><p class="d" style="font-size:30px">${esc(o.tn)}</p></div><div><span class="lbl">Livraison estimée</span><p class="d" style="font-size:30px">${D.shipMin} à ${D.shipMax} jours</p></div></div><p class="note">Numéro et transporteur fictifs.</p>`;
  else body=`<h3>Livrée. Bonne course ${esc((c.name||'').trim())}&nbsp;!</h3><img src="img/hero.jpg" alt=""><div><a class="btn" href="#studio">Créer une autre tenue</a></div>`;
  $('#odetail').innerHTML=`<div class="card"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:end"><div><span class="note">Commande ${o.id}${o.demo?' (exemple)':''} · ${fmt(o.created)}</span><h2 style="font-size:42px">${esc(c.wantName?c.name:'Sans prénom')} ${c.wantNum?'#'+esc(c.num):''}</h2></div><span class="d" style="font-size:30px">${eur(total(c).tot)}</span></div>
    <div class="tl">${OST.map((s,i)=>`<div class="${i<o.step?'done':i===o.step?'cur':''}">${s}</div>`).join('')}</div>${body}
    <div><span class="lbl">Historique et échanges avec l’atelier</span><div class="log" style="margin-top:8px">${o.log.map(l=>`<div class="msg ${l.w}"><small>${l.w==='at'?'Atelier':l.w==='me'?'Toi':'Suivi'} · ${fmt(l.t)}</small>${esc(l.m)}${l.mail?mailHTML(l.mail,false):''}</div>`).join('')}</div></div>
    <div class="demo" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">Démo : <button class="btn sm" type="button" id="nextSt" ${o.step>=OST.length-1||o.step===3?'disabled':''}>Simuler l’étape suivante</button><a href="#atelier">Voir la boîte mail de l’atelier</a></div></div>`;
  const g=id=>document.getElementById(id);
  g('nextSt').addEventListener('click',()=>{clearTimeout(timers[o.id]);timers[o.id]=null;adv(o)});
  g('ok')&&g('ok').addEventListener('click',()=>{adv(o,`BAT V${o.v} validé.`);toast('BAT validé, fabrication lancée')});
  g('fix')&&g('fix').addEventListener('click',()=>{const r=g('req').value.trim();if(!r){g('req').focus();toast('Décris la correction');return}o.rev++;o.v++;o.step=2;const t=Date.now();
    o.log.push({w:'me',t,m:`Correction ${o.rev}/${C.MAX_BAT_REVISIONS} demandée : ${r}`});o.log.push({w:'sys',t,m:'Correction transmise automatiquement à l’atelier.',mail:followMail(o,'fix',r)});saveO();renderOrders();auto(o)});
  auto(o);
}
$('#olist').addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(b){sel=b.dataset.o;renderOrders()}});

function renderAtelier(){
  $('#atList').innerHTML=orders.map(o=>{const m=o.log.find(l=>l.mail).mail,f=o.log.filter(l=>l.mail).slice(1);
    return `<div class="card mail"><div class="mhead"><div><b>${esc(o.id)}${o.demo?' (exemple)':''} · ${OST[o.step]}</b><small>${o.v>1?'BAT V'+o.v+' · ':''}${o.rev}/${C.MAX_BAT_REVISIONS} correction${o.rev>1?'s':''}</small></div>${o.step<3?`<button class="btn sm" type="button" data-bat="${o.id}">Répondre avec le BAT V${o.v} (PDF)</button>`:o.step===4?`<button class="btn sm" type="button" data-ship="${o.id}">Marquer comme expédiée</button>`:`<span class="badge g">${OST[o.step]}</span>`}</div>
      <div class="two"><img src="${thumbOf(o.cfg)}" alt="Visuel HD de la tenue"><div>${mailHTML(m,false)}${f.map(l=>mailHTML(l.mail,false)).join('')}</div></div></div>`}).join('');
}
$('#atList').addEventListener('click',e=>{const b=e.target.closest('[data-bat],[data-ship]');if(!b)return;const id=b.dataset.bat||b.dataset.ship,o=orders.find(x=>x.id===id);clearTimeout(timers[o.id]);timers[o.id]=null;
  if(b.dataset.bat){o.step=2;adv(o);toast('BAT envoyé : le parent le valide sur le site')}else{adv(o);toast('Expédiée : le parent voit le suivi')}sel=o.id;renderAtelier()});

/* ---------- routage ---------- */
function route(){const h=(location.hash||'#accueil').slice(1),[v,arg]=h.split('/');
  const known=['studio','suivi','atelier','merci','clubs','cgv','mentions','contact','cadeau'];const view=known.includes(v)?v:'accueil';
  $$('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+view));
  $$('nav a[data-r]').forEach(a=>a.classList.toggle('on',a.dataset.r===view));
  if(view==='studio')renderStudio();if(view==='suivi')renderOrders();if(view==='atelier')renderAtelier();if(view==='cgv'||view==='mentions')$('#v-legal').classList.add('on');if(view==='merci')renderMerci(arg);
  if(view!=='accueil')scrollTo(0,0);else if(h&&h!=='accueil'){const t=document.getElementById(h);t&&t.scrollIntoView()}}
addEventListener('hashchange',route);
if(new URLSearchParams(location.search).get('guide')){S.quizSkip=false;qz={i:0,a:{},qs:quizQs()};if(!/studio/.test(location.hash))location.hash='studio'}
route();

/* ---------- réglages IA ---------- */
function aiBadge(){const m=HKGen.mode(),b=$('#aiBtn');if(!b)return;b.hidden=m==='proxy';/* réglage technique : inutile aux clients */b.textContent=m==='demo'?'Réglages':'Studio en direct';b.classList.toggle('on',m!=='demo')}
function openAI(off){const m=$('#aiModal');$('#aiT').textContent=off?'Le studio n’est pas encore branché sur ce site':'Réglages du studio';$('#aiKey').value=HKGen.getKey();$('#aiState').textContent=HKGen.mode()==='proxy'?'Le site utilise le serveur configuré dans config.js : rien à saisir ici.':HKGen.getKey()?'Une clé est enregistrée sur cet appareil.':'Aucune clé : le studio montre des visuels d’exemple.';m.classList.add('on');setTimeout(()=>$('#aiKey').focus(),40)}
document.addEventListener('click',e=>{const t=e.target.closest('[data-aiset],#aiBtn');if(t){e.preventDefault();openAI()}});
$('#aiModal').addEventListener('click',e=>{if(e.target.id==='aiModal'||e.target.id==='aiClose')$('#aiModal').classList.remove('on')});
$('#aiForm').addEventListener('submit',async e=>{e.preventDefault();const k=$('#aiKey').value.trim();if(!k){toast('Colle ta clé Gemini');return}HKGen.setKey(k);$('#aiState').textContent='Test de la clé…';
  try{await HKGen.generate({prompt:'A small red motocross number plate with the number 1, flat icon, plain background.'});$('#aiState').textContent='Clé OK : le studio dessine en direct.';toast('Studio en direct activé');S.demoImgs=false;save();
    setTimeout(()=>{$('#aiModal').classList.remove('on');aiBadge();if(studioOn())renderStudio()},700)}
  catch(err){$('#aiState').textContent=HKGen.explain(err);if(err.status===400||err.status===401||err.status===403)HKGen.setKey('')}aiBadge()});
$('#aiDel').addEventListener('click',()=>{HKGen.setKey('');$('#aiKey').value='';aiBadge();$('#aiState').textContent='Clé supprimée de cet appareil.';if(studioOn())renderStudio()});
aiBadge();
addEventListener('keydown',e=>{if(e.key==='Escape')$('#aiModal').classList.remove('on')});

/* ---------- nouvelle version du site publiée ? on recharge une fois (iPhone garde l'ancienne page en cache) ---------- */
(()=>{const s=document.querySelector('script[src*="app.js"]'),cur=s&&(s.getAttribute('src').match(/v=(\w+)/)||[])[1];if(!cur)return;
  fetch(location.pathname+'?nocache='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{const m=t.match(/app\.js\?v=(\w+)/);
    if(m&&m[1]!==cur&&sessionStorage.getItem('hk_rl')!==m[1]){sessionStorage.setItem('hk_rl',m[1]);const q=new URLSearchParams(location.search);q.set('v',m[1]);location.replace(location.pathname+'?'+q+location.hash)}}).catch(()=>{})})();
