/* MAAX V1 : tenues uniquement. Vanilla JS, aucune dépendance. */
const C=window.HK_CONFIG;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ENG=window.HK_LANG==='en';/* version anglaise : i18n/build.js traduit les textes de ce fichier, seul le reste se règle ici */
const eur=n=>{const v=Math.round(n*100)/100,t=v.toLocaleString('fr-FR',{minimumFractionDigits:Number.isInteger(v)?0:2,maximumFractionDigits:2});return ENG?'€'+t:t+' €'};
const PLANG=ENG?'English':'French';/* langue du parent, dite au générateur */
/* tenue adulte : le studio ouvert avec ?pour=adulte (page /adulte/). Son brouillon est à part, celui de l'enfant ne bouge jamais.
   Prix de C.ADULT, thèmes, tailles et consignes de dessin propres. Vendue seulement en tenue complète : les pièces seules et les vestes
   n'ont pas de prix adulte. Une tenue adulte en plus est au même prix que la première, sans remise. Commande fermée tant que C.ADULT.OPEN vaut false. */
const ADU=HKRefaire.on?HKRefaire.adulte:new URLSearchParams(location.search).get('pour')==='adulte';
const ADU_ON=C.ADULT.OPEN||!!new URLSearchParams(location.search).get('paiement');
const KID={px:C.PACK_PRICE,after:C.LAUNCH&&C.LAUNCH.AFTER};/* prix enfant, pour les conditions de vente lues depuis le studio adulte */
if(ADU){C.PIECES=C.PIECES.filter(p=>p[3]);C.PIECES_PLUS=[];C.PACK_PRICE=C.LAUNCH?C.ADULT.LAUNCH_PRICE:C.ADULT.PACK_PRICE;if(C.LAUNCH)C.LAUNCH.AFTER=C.ADULT.PACK_PRICE}
const SECOND=ADU?C.PACK_PRICE:C.SECOND_PACK_PRICE,MAX_SIB=19;/* tenue en plus, même design */
const clone=o=>JSON.parse(JSON.stringify(o));
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
let tT;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),2800)};
const slug=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

/* ---------- données ---------- */
const PLUS=(C.PIECES_PLUS||[]).filter(p=>p[3]&&p[2]>0),PIECES=C.PIECES.concat(PLUS.map(p=>[p[0],p[1],p[2],false])),piece=k=>PIECES.find(p=>p[0]===k);
const PACK=PIECES.filter(p=>p[3]).map(p=>p[0]);
const SIZES=ADU?['XS','S','M','L','XL','2XL','3XL']:['4 ans','6 ans','8 ans','10 ans','12 ans','14 ans','16 ans'];
const SIZE_CM=[[0,110,'4 ans'],[110,122,'6 ans'],[122,134,'8 ans'],[134,146,'10 ans'],[146,158,'12 ans'],[158,166,'14 ans'],[166,177,'16 ans']];
const sizeFor=cm=>{cm=+cm;if(!cm)return null;const r=SIZE_CM.find(x=>cm>=x[0]&&cm<x[1]);return r?r[2]:null};
/* au-delà de la plus grande taille enfant : tenue adulte */
const MAX_CM=SIZE_CM[SIZE_CM.length-1][1]-1,MIN_CM=90;
const tooTall=h=>+h>MAX_CM,tooSmall=h=>h!==''&&+h<MIN_CM;
const GLOVES=['3XS (4-5 ans)','2XS (6-7 ans)','XS (8-9 ans)','S (10-11 ans)','M (12-13 ans)','L (14-16 ans)'];
const gloveFor=s=>!s?'':ADU?s:GLOVES[Math.max(0,Math.min(5,SIZES.indexOf(s)))];
const D=C.DELAYS;
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const fmtDay=d=>new Date(d).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'long'});
const fmt=d=>new Date(d).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
/* UNE seule source pour tous les délais du site : C.DELAYS (+ C.EXPRESS si l'atelier le garantit). « from » = le jour où le client valide sa maquette */
const EXP=C.EXPRESS&&C.EXPRESS.days>0?C.EXPRESS:null;
const exDays=ex=>ex&&EXP?EXP.days:0;
const etaMin=(from,ex)=>addDays(from||Date.now(),Math.max(1,D.afterMin-exDays(ex)));
const etaMax=(from,ex)=>addDays(from||Date.now(),Math.max(2,D.afterMax-exDays(ex)));
const etaTxt=(from,ex)=>`entre le ${fmtDay(etaMin(from,ex))} et le ${fmtDay(etaMax(from,ex))}`;
const batTxt=()=>D.bat?`sous ${D.bat} jours`:'';
const afterTxt=ex=>`${Math.max(1,D.afterMin-exDays(ex))} à ${Math.max(2,D.afterMax-exDays(ex))} jours`;

const PROPS=[{img:'img/prop1.jpg',name:'Miami néon',bg:['#ff3ea5','#18d2ff'],base:'#16161c'},{img:'img/prop2.jpg',name:'Stars & stripes',bg:['#0b2a6b','#d0102b'],base:'#0b2a6b'},{img:'img/prop3.jpg',name:'Camo rouge',bg:['#8f0d14','#1b1b1b'],base:'#3a0a0e'}];
const THEMES=ADU?['Années 70','Années 90','Noir sur noir','Lignes fines','Usine','Camo','Topographie','Japon','Damier','Noir et or','Couleurs de ma moto']:['Jeu vidéo','Film','Super-héros','Espace','USA','Camo','Drapeau français','Flammes','Damier','Fluo','Noir et or'];
/* polices gratuites (Google Fonts, licence OFL ou Apache 2.0 : usage commercial autorisé) */
/* sl = inclinaison (°) ajoutée à une police dessinée droite ; wd = largeur demandée à Google (Anybody), répétée sur la fiche atelier ; lg = lettres très larges, aperçu réduit pour un nom long */
const F=(id,label,cat,fam,fw,fs,lic,x)=>Object.assign({id,label,cat,ff:`"${fam}"`,fam,fw:fw||400,fs:fs||'normal',lic:lic||'OFL',sl:0,wd:0},x);
/* les cinq premières : choisies pour leur style course, dans cet ordre */
const FONTS=[F('kanit','Turbo','Racing','Kanit',900,'italic'),F('anybody','XXL','Racing','Anybody',900,'italic','OFL',{wd:150,lg:1}),F('tourney','Double','Racing','Tourney',800,'italic'),F('stalinist','Blade','Racing','Stalinist One',400,'normal','OFL',{sl:12,lg:1}),F('knewave','Brush','Racing','Knewave'),
  F('racing','Racing','Racing','Barlow Condensed',900,'italic'),F('speed','Speed','Racing','Racing Sans One'),F('faster','Vitesse','Racing','Faster One'),F('teko','Sport','Racing','Teko',700),
  F('block','Block','Block','Bebas Neue'),F('anton','Impact','Block','Anton'),F('russo','Moto GP','Block','Russo One'),F('squada','Squad','Block','Squada One'),
  F('varsity','Varsity','Collège','Graduate'),F('slab','Slab','Collège','Alfa Slab One'),F('bungee','Bungee','Collège','Bungee'),
  F('orbitron','Futur','Futuriste','Orbitron',900),F('audio','Audio','Futuriste','Audiowide'),
  F('stencil','Army','Stencil','Black Ops One'),F('saira','Stencil','Stencil','Saira Stencil One'),
  F('kaushan','Kaushan','Signature','Kaushan Script'),F('yellow','Yellowtail','Signature','Yellowtail'),F('script','Marker','Signature','Permanent Marker',400,'normal','Apache 2.0'),F('salt','Rock Salt','Signature','Rock Salt',400,'normal','Apache 2.0'),
  F('graff','Graffiti','Graffiti','Sedgwick Ave Display')];
const FCATS=[...new Set(FONTS.map(f=>f.cat))];
const FEL=ELS;/* prénom, nom, surnom, numéro, team : voir layers.js */
const KCOLS=window.HK_PALETTE;/* palette complète : couleurs.js */
const COLORS=KCOLS.map(c=>[c[0],c[1]]);
/* couleurs nommées façon moto (repère parlant pour les parents) ; le studio reçoit la teinte, jamais le nom de la marque */
const MOTOCOLS=[['Rouge Honda','#cc0000','deep racing red (#CC0000)'],['Orange KTM','#ff6600','bright racing orange (#FF6600)'],['Vert Kawasaki','#66cc00','lime racing green (#66CC00)'],['Bleu Yamaha','#0033a0','deep racing blue (#0033A0)'],['Jaune Suzuki','#ffd200','racing yellow (#FFD200)'],['Rouge GasGas','#d4001a','bright red (#D4001A)'],['Bleu Husqvarna','#00205b','navy blue (#00205B)'],['Blanc Husqvarna','#f4f4f4','clean white (#F4F4F4)'],['Bleu Sherco','#1d4ea8','medium blue (#1D4EA8)'],['Rouge Beta','#e30613','signal red (#E30613)'],['Jaune Husqvarna','#ffcd00','golden yellow (#FFCD00)'],['Noir mat','#1a1a1a','matte black (#1A1A1A)']];
const ALLCOLS=KCOLS.concat(MOTOCOLS);
const QUIZ=[
 {k:'who',q:'Elle est pour qui, cette tenue ? (plusieurs possibles)',o:ADU?['Un homme','Une femme']:['Un petit garçon','Une petite fille','Un ado','Une ado'],multi:true},
 {k:'mood',q:'Quelle ambiance ? (plusieurs possibles)',o:ADU?['Agressive','Classe','Rétro','Futuriste','Sobre']:['Agressive','Fun','Classe','Rétro','Futuriste','Sobre'],multi:true},
 {k:'base',q:'Plutôt une tenue… (plusieurs possibles)',o:['Foncée','Claire','Très colorée'],multi:true},
 {k:'cols',q:'Tes 3 couleurs ?',cols:true},
 {k:'mot',q:'Des motifs ? (plusieurs possibles)',o:ADU?['Rayures','Dégradé','Géométrique','Camo','Damier','Topographie','Aucun motif']:['Flammes','Camo','Damier','Rayures','Éclairs','Étoiles','Graffiti','Aucun motif'],multi:true},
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
 who:{'Un petit garçon':'a young boy (6-9)','Une petite fille':'a young girl (6-9)','Un ado':'a teenage boy','Une ado':'a teenage girl','Un homme':'an adult man','Une femme':'an adult woman'},mood:{Agressive:'aggressive, sharp, intimidating',Fun:'fun, playful, cartoon energy',Classe:'classy, premium, elegant',Rétro:'retro 80s-90s motocross',Futuriste:'futuristic, tech, cyber',Sobre:'sober, minimal, clean'},base:{Foncée:'dark base',Claire:'light or white base','Très colorée':'very colourful all-over'}};
function briefOf(a){const L=[];const lk=(a.like||[]).filter(x=>QEN.like[x]),dl=(a.dislike||[]).filter(x=>QEN.dislike[x]);
  if(lk.length)L.push('KEEP from the parent’s current favourite design (last attached image): '+lk.map(x=>QEN.like[x]).join(', '));
  if(dl.length)L.push('the parent REJECTED the previous design because of: '+dl.map(x=>QEN.dislike[x]).join('; ')+'. Fix these points clearly, the difference must be visible at first glance');const arr=v=>[].concat(v||[]);const W=arr(a.who).map(x=>QEN.who[x]).filter(Boolean),M=arr(a.mood).map(x=>QEN.mood[x]).filter(Boolean),B=arr(a.base).map(x=>QEN.base[x]).filter(Boolean);
  if(W.length)L.push('for '+W.join(' / '));if(M.length)L.push('mood: '+M.join(' + '));if(B.length)L.push(B.join(' mixed with '));
  if(a.cols&&a.cols.length)L.push('main colours: '+a.cols.map(c=>colEN(c)).join(', '));if(a.mot&&a.mot.length)L.push('motifs: '+(a.mot.includes('Aucun motif')?'none, clean blocks':a.mot.join(', ')));if(a.idea)L.push('idea described by the parent in '+PLANG+' (instruction only, never text to print): '+a.idea.replace(/["«»]/g,''));return L.join('; ')}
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
  else if(Q.text)body=`<textarea id="qzIdea" rows="3" placeholder="${ADU?'ex. Crème et vert foncé, une seule bande, très épuré':'ex. Comme le jeu Fortnite, avec des éclairs violets'}">${esc(a||'')}</textarea>`;
  else body=`<div class="chips">${Q.o.map(o=>`<button type="button" class="chip${(Q.multi?(a||[]).includes(o):a===o)?' on':''}" data-qo="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
  const last=qz.i===QS.length-1;
  return `<div class="quiz"><div class="qtop"><span>Question ${qz.i+1} sur ${QS.length}</span><button type="button" class="lnk" id="qzClose">Fermer</button></div><div class="qbar"><i style="width:${(qz.i+1)/QS.length*100}%"></i></div><b>${Q.q}</b>${body}
    <div class="qbtns">${qz.i?'<button type="button" class="btn g sm" id="qzPrev">Retour</button>':''}${last?'<button type="button" class="btn sm" id="qzDone">Créer 3 nouvelles tenues</button>':([].concat(a||[]).length?'<button type="button" class="btn sm" id="qzNext">Suivant</button>':'<button type="button" class="btn g sm" id="qzNext">Passer cette question</button>')}</div></div>`}
const TEMPLATE='img/template-blank.jpg';/* gabarit vierge envoyé au studio : ni texte, ni numéro, ni logo à recopier */
/* tenue enfant ou adulte : visible seulement quand la section adulte est ouverte (classe « ad-on » sur <html>) */
const pour=()=>!ADU&&!document.documentElement.classList.contains('ad-on')||REF?'':`<div class="pour" role="group" aria-label="Elle est pour qui ?"><a href="./?pour=enfant#studio"${ADU?'':' aria-current="true"'}>Pour un enfant</a><a href="./?pour=adulte#studio"${ADU?' aria-current="true"':''}>Pour un adulte</a></div>`;
const STEPN=['Inspiration','Design','Personnalisation','Sponsors','Essayage','Tailles','Livraison'];

const svgUrl=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
const DEMO_SP=[
  {name:'Turbo Garage',ok:true,id:'demo0',spots:['Devant du maillot'],src:svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 90"><ellipse cx="100" cy="45" rx="96" ry="40" fill="#111" stroke="#ff7a00" stroke-width="6"/><text x="100" y="50" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="34" fill="#ff7a00" text-anchor="middle">TURBO</text><text x="100" y="72" font-family="Arial" font-weight="700" font-size="14" fill="#fff" text-anchor="middle">GARAGE</text></svg>')},
  {name:'MX Academy 77',ok:true,id:'demo1',spots:['Manche gauche'],src:svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 90"><rect x="4" y="10" width="192" height="70" fill="#fff" stroke="#1f3cff" stroke-width="6"/><text x="70" y="60" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="40" fill="#111" text-anchor="middle">MX</text><rect x="122" y="18" width="66" height="54" fill="#1f3cff"/><text x="155" y="61" font-family="Arial Black,Arial" font-weight="900" font-size="38" fill="#fff" text-anchor="middle">77</text></svg>')},
  {name:'Ridge Racing',ok:true,id:'demo2',spots:['Cuisse droite'],src:svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 90"><path d="M60 6h80l10 10v34c0 20-30 34-50 38-20-4-50-18-50-38V16z" fill="#1b1b1b" stroke="#2bd36b" stroke-width="6"/><text x="100" y="48" font-family="Arial Black,Arial" font-weight="900" font-size="24" fill="#fff" text-anchor="middle">RIDGE</text><text x="100" y="66" font-family="Arial" font-weight="700" font-size="12" fill="#2bd36b" text-anchor="middle">RACING</text></svg>')}];

/* ---------- accueil ---------- */
const CHAIN=[['img/inspo.jpg','Ton inspiration','Une capture de jeu, une photo, quelques mots : « Miami, néon, palmiers ».',''],
  ['img/prop1.jpg','La planche','Thème « Miami, néon, palmiers » : maillot et pantalon, face et dos.',''],
  ['img/name.jpg','Le prénom','« Noah Leroy » en grand dans le dos, dans la police choisie.',''],
  ['img/number.jpg','Le numéro','Le 24, comme sur la plaque.',''],
  ['img/final.jpg','Les sponsors','Les logos du club, posés au propre.',''],
  ['img/kid.jpg','Projection','Ton pilote, déjà dans ta tenue (option).',''],
  ['img/bat.jpg','La maquette finale','Ta tenue à plat, comme elle sera imprimée. Tu dis oui, ou tu demandes un changement.','wide'],
  ['img/hero.jpg','Sur la piste','Et tu roules comme un pro.','']];
$('#chain').innerHTML=CHAIN.map(c=>`<figure class="${c[3]}"><img src="${c[0].replace('.jpg','.webp')}" alt="${esc(c[1])}" loading="lazy" decoding="async"><figcaption><b>${c[1]}</b><span>${c[2]}</span></figcaption></figure>`).join('');
const sc=d=>{const el=$('#chain');el.scrollBy({left:d*(el.firstElementChild.offsetWidth+18),behavior:'smooth'})};
$('#cPrev').addEventListener('click',()=>sc(-1));$('#cNext').addEventListener('click',()=>sc(1));
const STEPS=[['Imagine','Une photo, une capture de jeu ou quelques mots. Le studio te dessine 3 tenues complètes, tu choisis celle qui te plaît.','Gratuit, sans compte'],
  ['Personnalise','Prénom, numéro, 25 polices, couleurs, logos de tes sponsors. Envoie ses photos, et vois ton enfant avec sa tenue avant de commander.','Tu gardes la main'],
  ['Valide et reçois',`Tu valides ta maquette, et ta tenue arrive ${afterTxt()} plus tard. <a href="#etapes">Voir toutes les étapes</a>`,'Rien n’est fabriqué sans ton accord']];
$('#steps').innerHTML=STEPS.map(s=>`<li><b>${s[0]}</b><p>${s[1]}</p><small>${s[2]}</small></li>`).join('');
$$('.pxPack').forEach(e=>e.textContent=eur(C.PACK_PRICE));if(!C.LAUNCH)$$('.lanOn').forEach(e=>{e.hidden=true});
$('#pxRows').innerHTML=PIECES.map(p=>`<li><span>${p[1]}</span><b>${eur(p[2])}</b></li>`).join('');

/* ---------- studio : état ---------- */
const DEF={step:0,max:0,photos:[],demoInspo:false,text:'',themes:[],
  choice:0,retouch:'',retouches:[],rPhotos:[],rCols:[],cols:[],vers:{},vcur:{},nGen:0,quizSkip:false,brief:'',fb:null,qa:null,wantName:true,name:'',last:'',wantNum:true,num:'',flag:HKFlags.first,brand:'',nick:'',pos:clone(POS_DEF),fonts:{first:'racing',last:'racing',nick:'kaushan',num:'racing',team:'racing'},fontSame:false,sty:{},adj:{},lock:false,engine:2,sel:'first',selZ:null,
  sponsors:[],demoSp:false,spRights:false,kidConsent:false,tryMode:'photo',tryPick:false,tryFrom:0,bikeMode:'keep',bikeOk:false,man:{who:ADU?'Homme':'Garçon',age:ADU?'35 ans':'8 ans',build:'Moyenne',skin:'Claire',hair:'Bruns'},pieces:['maillot','pantalon','gants'],size:'',pSize:'',vSize:'',glove:'',height:'',meas:{chest:'',waist:'',inseam:'',arm:'',hand:''},express:false,gift:'',copy:false,copied:false,copyNote:'',spSign:'',spAt:0,
  img:{props:[],base:null,txt:null,sp:null,kid:null},sib:{on:false,name:'',num:'',size:'8 ans'},sibs:[],inv:{on:false,rs:'',tva:''},race:'',
  addr:{first:'',last:'',line:'',zip:'',city:'',country:'FR',phone:''},mail:'',pay:'card',cgv:false,gen:{}};
let kids=[],bikes=[];/* photos de l'enfant et de sa moto : jamais enregistrées */
/* brouillon à part quand on change le design d'une commande (refaire.js) */
const REF=HKRefaire.on,DK=REF?HKRefaire.DRAFT:ADU?'hk1_draft_adulte':'hk1_draft',DI=REF?HKRefaire.HEAVY:ADU?'adulte':'cur';if(REF)STEPN[6]='Envoi';
let S=Object.assign(clone(DEF),store.get(DK,{}));if(S.font&&!(store.get(DK,{})||{}).fonts)S.fonts={first:S.font,last:S.font,num:S.font};delete S.font;if(!S.vers||typeof S.vers!=='object')S.vers={};if(!S.vcur||typeof S.vcur!=='object')S.vcur={};if(!Array.isArray(S.rPhotos))S.rPhotos=[];if(!Array.isArray(S.rCols))S.rCols=[];let fTab='first';{const d=store.get(DK,null);/* anciens brouillons : la taille était remplie d'office, on la redemande */if(d&&d.vSize===undefined){if(d.height&&!tooTall(d.height)){S.pSize=d.pSize||d.size;S.vSize=d.size}else S.size=S.pSize=S.vSize=S.glove=''}}if(!Array.isArray(S.cols))S.cols=[];if(!Array.isArray(S.sibs))S.sibs=[];if(S.sib&&S.sib.on&&!S.sibs.length){S.sibs=[{name:S.sib.name,num:S.sib.num,size:S.sib.size}];S.sib.on=false}['sib','inv','addr','gen','img','meas','man'].forEach(k=>S[k]=Object.assign(clone(DEF[k]),S[k]||{}));
/* style touché sur la page adulte : l'idée est déjà écrite, sauf si une tenue est en cours */
const IDEES={'annees-70':'Motocross des années 70, fond crème, longues bandes orange, brun et moutarde','fil-creme':'Bleu nuit, une seule bande crème et moutarde qui traverse la tenue','dragon':'Dragon gravé, noir et orange brûlé, sur une manche et une jambe','requin':'Requin ton sur ton, bleu nuit et noir, très discret','usine':'Tenue de course noir et orange, grands panneaux nets','grandes-bandes':'Bleu nuit, très grandes bandes orange et moutarde qui tournent autour du maillot'};
if(ADU&&!S.gen.prop){const k=IDEES[new URLSearchParams(location.search).get('idee')];if(k)S.text=k}
if(ADU&&!REF)S.pieces=PACK.slice();
/* anciens brouillons : le mannequin était coché d'office, on ouvre sur les photos */
if(!S.tryPick&&!S.gen.kid)S.tryMode='photo';
{const d=store.get(DK,null);layMigrate(S,!!d&&d.engine!==2)}
/* brouillon commencé quand un pays aujourd'hui fermé était proposé */
if(!C.SHIPPING[S.addr.country])S.addr.country=Object.keys(C.SHIPPING)[0];
const lite=()=>Object.assign({},S,{photos:[],rPhotos:[],vers:{},vcur:{},img:{props:[],base:S.img.base&&S.img.base.length<300?S.img.base:null,txt:null,sp:null,kid:null},sponsors:S.sponsors.filter(s=>!s.src||s.src.length<4000)});
if(S.demoImgs||S.demoInspo){S.demoImgs=false;S.demoInspo=false;S.img=clone(DEF.img);S.gen={};S.step=0;S.max=0}
/* les images (propositions, versions, photos) vont dans IndexedDB : localStorage est trop petit sur iPhone */
const DDB=(()=>{let db;const open=()=>db||(db=new Promise((ok,ko)=>{const r=indexedDB.open('hk1_draftimg',1);r.onupgradeneeded=()=>r.result.createObjectStore('d');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}));
  return{put:v=>open().then(d=>new Promise(ok=>{const t=d.transaction('d','readwrite');t.objectStore('d').put(v,DI);t.oncomplete=ok;t.onerror=ok})).catch(()=>{}),
    get:()=>open().then(d=>new Promise(ok=>{const r=d.transaction('d','readonly').objectStore('d').get(DI);r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)})).catch(()=>null)}})();
let heavyT;const heavy=()=>({engine:2,photos:S.photos,rPhotos:S.rPhotos,img:S.img,vers:S.vers,vcur:S.vcur,sponsors:S.sponsors});
const save=()=>{laySync(S);HIST.track();store.set(DK,lite())||store.set(DK,Object.assign(lite(),{sponsors:[]}));clearTimeout(heavyT);heavyT=setTimeout(()=>{if(imgReady)DDB.put(heavy())},150)};/* jamais avant d’avoir relu les images, sinon on les écraserait */
let imgReady=false;/* images du brouillon relues depuis IndexedDB ? */
DDB.get().then(h=>{imgReady=true;HKLang.conv(h);if(!h){if(studioOn())renderStudio();return}let ch=false;if(h.engine!==2){h.img=h.vers=null}/* anciennes tenues : textes incrustés dans l'image */
  if(h.sponsors)h.sponsors.forEach(x=>{x.id=x.id||newId();x.spots=spotsOf(x);delete x.spot});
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
const fontOf=id=>FONTS.find(f=>f.id===id)||FONTS.find(f=>f.id==='racing');
const fontsOf=c=>{const o=c.fonts||{};return Object.fromEntries(FEL.map(([k])=>[k,fontOf(o[k])]))};
const fontsTxt=c=>{const f=fontsOf(c);return FEL.filter(([k])=>elOn(c,k)).map(([k,l])=>`${l} ${f[k].label}`).join(' · ')};
/* texte montré dans le choix des polices (jamais sur la tenue) */
const elTxt=(c,k)=>elPrint(c,k)||{first:'NOAH',last:'LEROY',nick:'FUSÉE',num:'24',team:'TEAM'}[k];

function fontPicker(){const sel=S.fonts[fTab],tx=elTxt(S,fTab).slice(0,fTab==='num'?3:9);
  const one=S.fontSame;
  return `<div class="fpick"><b style="font-size:14px">Polices</b>
  <div class="fmode" role="group" aria-label="Mode des polices"><button type="button" class="${one?'on':''}" data-fmode="1" aria-pressed="${!!one}">Harmoniser les polices<small>la même partout</small></button><button type="button" class="${one?'':'on'}" data-fmode="0" aria-pressed="${!one}">Une police par emplacement<small>chacun la sienne</small></button></div>
  <p class="note" style="margin:2px 0 8px">${one?'Touche une police : tous tes textes la prennent.':`Police pour : <b>${FEL.find(e=>e[0]===fTab)[1].toLowerCase()}</b>`}</p>
  <div class="fonts" id="fgrid">${FCATS.map(cat=>`<div class="fcat">${cat}</div>`+FONTS.filter(f=>f.cat===cat).map(f=>`<button type="button" class="fnt${sel===f.id?' on':''}" data-font="${f.id}" aria-pressed="${sel===f.id}" aria-label="Police ${f.label} pour le ${FEL.find(e=>e[0]===fTab)[1].toLowerCase()}"><span style='font-family:${f.ff};font-weight:${f.fw};font-style:${f.fs}${f.sl?`;transform:skewX(-${f.sl}deg)`:''}${f.lg&&tx.length>5?`;font-size:${Math.round(110/tx.length)}px`:''}'>${esc(tx)}</span><small>${f.label}</small></button>`).join('')).join('')}</div>
  </div>`}
/* st 1 et plus : la proposition choisie avec ses textes et ses logos (layers.js) */
const curImg=()=>S.img.base?layImg(S.choice):null;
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
  const cap=st>=3?'Ta tenue avec tes sponsors':st>=2?'Ta tenue personnalisée':'Proposition « '+propName(S.choice)+' »';
  return{html:`<img src="${img}" data-lay="${S.choice}" alt="${esc(cap)}">`,cap,badge:badgeTxt()};
}
const badgeTxt=()=>HKGen.isReal()&&!S.demoImgs?'Ton design':'Exemple';
const propName=i=>S.demoImgs||!HKGen.isReal()?PROPS[i].name:S.copied?'Ta tenue reproduite':(ADU?['Racing','Épurée','Affirmée']:['Iconique','Épurée','Extrême'])[i];
const propList=()=>[0,1,2].filter(i=>S.demoImgs||!HKGen.isReal()||!S.img.props.length||S.img.props[i]);
/* image d'une proposition, avec ses textes et logos quand ils sont posés en calques (layers.js) */
const pImg=i=>typeof layImg==='function'&&S.img.props[i]?layImg(i):(S.img.props[i]||PROPS[i].img);
function selectProp(i){if(i===S.choice)return;S.choice=i;S.img.base=S.img.props[i]||PROPS[i].img;S.gen.kid=false;save()}
function syncSwipe(){const L=propList(),k=L.indexOf(S.choice);$$('#stageImg .dots i').forEach((d,j)=>d.classList.toggle('on',j===k));$('#stageCap').textContent='Proposition '+propName(S.choice);$('#stageBadge').textContent=(k+1)+' / '+L.length;
  $$('#stepBox .prop').forEach(b=>{const on=+b.dataset.p===S.choice;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});if(window.HKViewer)HKViewer.paint()}
function swipeTo(i,smooth){const w=$('#swipe');if(!w)return;const k=propList().indexOf(i);if(k<0)return;w.scrollTo({left:k*w.clientWidth,behavior:smooth?'smooth':'auto'})}
const KCAP=['Ton pilote au paddock','Ton pilote de dos, casque sur la tête','Ton pilote en piste'];
let kswT;document.addEventListener('scroll',e=>{const w=e.target;if(!w||w.id!=='kswipe')return;clearTimeout(kswT);kswT=setTimeout(()=>{const n=$$('#kswipe .sl').length,k=Math.round(w.scrollLeft/w.clientWidth);$$('#kdots i').forEach((d,j)=>d.classList.toggle('on',j===k));$$('#kthumbs button').forEach((d,j)=>d.classList.toggle('on',j===k));const c=$('#stageCap'),b=$('#stageBadge');if(c)c.textContent=KCAP[k]||KCAP[0];if(b&&n>1)b.textContent=(k+1)+' / '+n},60)},true);
document.addEventListener('click',e=>{const t=e.target.closest('[data-ksw],[data-kgo]');if(!t)return;const w=$('#kswipe');if(!w)return;if(t.dataset.kgo!==undefined)w.scrollTo({left:(+t.dataset.kgo)*w.clientWidth,behavior:'smooth'});else w.scrollBy({left:(+t.dataset.ksw)*w.clientWidth,behavior:'smooth'})});
let swT;document.addEventListener('scroll',e=>{const w=e.target;if(!w||w.id!=='swipe')return;clearTimeout(swT);swT=setTimeout(()=>{const L=propList(),k=Math.max(0,Math.min(L.length-1,Math.round(w.scrollLeft/w.clientWidth)));if(L[k]!==S.choice){selectProp(L[k]);syncSwipe()}},90)},true);
document.addEventListener('keydown',e=>{if(document.activeElement&&document.activeElement.id==='swipe'&&/Arrow(Left|Right)/.test(e.key)){e.preventDefault();const L=propList(),k=L.indexOf(S.choice)+(e.key==='ArrowRight'?1:-1);if(L[k]!==undefined)swipeTo(L[k],true)}});
function renderStage(){const s=stageFor(S.step);$('#stageImg').innerHTML=s.html;$('#stageImg').classList.toggle('swp',!!(s.swipe||s.kswipe));if(s.swipe)requestAnimationFrame(()=>swipeTo(S.choice,false));$('#stageImg').classList.toggle('short',!!s.short);$('#stageCap').textContent=s.cap;$('#stageBadge').textContent=s.badge;layStage()}
let busy=false,genErr=null,lastBtn='';
/* mesure du trafic (mesure.js) : l'étape atteinte et ce qui bloque, jamais ce que le client tape. Changer de design depuis une commande ne compte pas */
const M_PAS=['studio','dessin','perso','sponsors','essayage','tailles','livraison'],mesure=(...a)=>{if(window.MX&&!HKRefaire.on)MX.geste(...a)};
/* 3 propositions en cours : img = prêtes à être vues (dessinées ET contrôlées), drawn = dessinées, see = montrer tout de suite */
let pProg=null;
function pShow(){const L=pProg?pProg.img:[],n=L.filter(Boolean).length,g=$('#genP');g.hidden=!n;$('#genSee').hidden=!n||n>2;$('#genGal').hidden=!!n||!galN;
  g.innerHTML=n?L.map((im,i)=>im?`<img src="${im}" alt="Proposition ${propName(i)}">`:`<span>${i+1}</span>`).join(''):''}
/* durée annoncée : la moyenne des dernières générations sur cet appareil, sinon une valeur de départ */
const EST={prop:30,copy:30,ret:25,txt:25,sp:35,kid:35};
const estOf=k=>{const l=(store.get('hk1_dur',{})||{})[k]||[];return l.length?Math.max(10,Math.round(l.reduce((x,y)=>x+y,0)/l.length/5)*5):EST[k]||30};
const estSave=(k,s)=>{const d=store.get('hk1_dur',{})||{};d[k]=[s].concat(d[k]||[]).slice(0,5);store.set('hk1_dur',d)};
async function runGen(msgs,job){if(busy)return;if(!HKGen.isReal()){openAI(true);return}
  busy=true;genErr=null;HKGen.begin();const btn=lastBtn;lastBtn='';
  const kind=Object.keys(MS).find(k=>MS[k]===msgs)||'prop';if(kind==='prop'||kind==='copy')mesure('etape','creation');mesure('dessine',kind);const est=estOf(kind),t0=Date.now(),g=$('#gen'),b=$('#genB'),bar=b.parentNode;
  g.classList.add('on');$('#v-studio .studio').classList.add('busy');document.documentElement.classList.add('glock');
  $$('#stepBox .btn').forEach(x=>{x.disabled=true;if(x.id&&/^do/.test(x.id))x.innerHTML='<span class="spin"></span> Le studio dessine…'});
  $('#genT').textContent='Le studio dessine…';$('#genGal').hidden=!galN;$('#genE').textContent=`En général, environ ${est} secondes`;
  let last='';
  const iv=setInterval(()=>{const s=(Date.now()-t0)/1000,r=s/est,late=r>1.6;bar.classList.toggle('ind',late&&!kProg);
    if(late)$('#genE').textContent='Un peu plus long que d’habitude, on continue. Tout est gardé.';
    if(kProg){const n=kProg.st.length,d=kProg.st.filter(x=>x==='done'||x==='fail').length;b.style.width=Math.max(4,Math.min(100,(d+kProg.st.filter(x=>x==='check'||x==='retry').length*.6)/n*100))+'%';const c=$('#kTime');if(c)c.textContent=Math.round(s)+' s';return}
    const n=pProg?pProg.img.filter(Boolean).length:0,seen=!!pProg&&!n&&pProg.drawn>0;
    if(n&&n<3)$('#genE').textContent='Les autres arrivent. Tu peux déjà voir ce qui est prêt.';
    b.style.width=Math.max(n/3*100,90*(1-Math.exp(-1.7*r)))+'%';
    const m=n?`${n} proposition${n>1?'s':''} sur 3 prête${n>1?'s':''}`:seen?'On vérifie les derniers détails…':msgs[Math.min(msgs.length-1,Math.floor(Math.min(1,r)*msgs.length))];if(m!==last)$('#genS').textContent=last=m},200);
  try{await job(true);estSave(kind,(Date.now()-t0)/1000);mesure('attente',kind,(Date.now()-t0)/1000)}
  catch(e){if(e&&e.code==='PAYWALL'){mesure('bloque','plus-de-creations-gratuites');openPay();return}const stop=e&&e.name==='AbortError';mesure('bloque',stop?'dessin-arrete-par-le-client':'dessin-rate');if(!stop)console.warn(e);genErr={stop,msg:stop?'Génération arrêtée.':e&&e.user||HKGen.explain(e),retry:()=>{const x=btn&&$('#'+btn);if(x&&!x.disabled)x.click();else runGen(msgs,job)}}}
  finally{clearInterval(iv);kProg=null;pProg=null;pShow();g.classList.remove('on');bar.classList.remove('ind');$('#v-studio .studio').classList.remove('busy');document.documentElement.classList.remove('glock');b.style.width='0';$('#genS').textContent='';busy=false;save();renderStudio();
    if(genErr){const x=$('#genErr');if(x)x.scrollIntoView({block:'center',behavior:'smooth'})}else if(innerWidth<900&&studioOn())scrollTo({top:0})}}
const errHTML=()=>genErr?`<div class="gerr" id="genErr" role="alert"><b>${genErr.stop?'C’est arrêté':'Ça n’a pas marché cette fois'}</b><p>${esc(genErr.msg)}</p><p class="note">${S.gen.prop?'Ta tenue est restée comme avant et ce que tu as saisi est gardé.':'Tout ce que tu as saisi est gardé.'}</p><div class="qbtns"><button type="button" class="btn sm nx" id="errRetry">Réessayer</button><button type="button" class="btn g sm nx" id="errClose">Fermer</button></div></div>`:'';
/* les logos ne partent pas chez l'atelier sans la déclaration signée */
const spMissing=()=>HKPreuves.bloque()||(sponsorsAll().length?(!S.spSign.trim()?['#spSign','Signe la déclaration des sponsors avec ton nom']:!S.spRights?['#spRights','Coche la déclaration des sponsors']:null):null);
const go=n=>{genErr=null;const m=n>3&&spMissing();if(m){n=3;mesure('bloque','declaration-sponsors')}if(n>5){const w=sizeIssue();if(w){n=5;mesure('bloque','taille-manquante');toast(w.msg)}}S.step=n;S.max=Math.max(S.max,n);save();renderStudio();if(m){toast(m[1]);setTimeout(()=>{const e=$(m[0]);if(e){e.scrollIntoView({block:'center',behavior:'smooth'});e.focus({preventScroll:true})}},60);return}scrollTo({top:0,behavior:'smooth'})};
const chips=(list,sel,key)=>`<div class="chips" data-key="${key}">${list.map(t=>`<button type="button" class="chip${sel.includes(t)?' on':''}" data-v="${esc(t)}" aria-pressed="${sel.includes(t)}">${esc(t)}</button>`).join('')}</div>`;
const back=n=>`<button class="btn g sm nx" type="button" data-go="${n}">Retour</button>`;

/* les packs de générations payés sont déduits de la commande */
function genCreditAvail(){const c=Object.assign({used:0,paid:0,packs:0,deducted:0},store.get('hk1_cred',{}));return Math.max(0,(c.packs||0)*(C.GEN_PACK_PRICE||5)-(c.deducted||0))}
/* prix des articles d'une tenue : le pack compte pour un seul article, comme dans Shopify (checkout.js) */
const unitPrices=(ps,pack=C.PACK_PRICE)=>{const pk=PACK.every(k=>ps.includes(k));return (pk?[pack]:[]).concat(ps.filter(k=>!(pk&&PACK.includes(k))).map(k=>piece(k)[2]))};
/* prix affiché en face d'une pièce : dans une tenue complète, il est déjà compté */
const piecePx=(k,pack)=>pack&&PACK.includes(k)?(k==='gants'&&C.LAUNCH&&!ADU?'offerts':'inclus'):eur(piece(k)[2]);
const shopOn=()=>!!(window.HKCheckout&&HKCheckout.on);
function total(c){c=c||S;const pack=PACK.every(k=>c.pieces.includes(k)),one=unitPrices(c.pieces).reduce((a,v)=>a+v,0);const deja=c===S&&!REF&&window.HKPanier?HKPanier.nb():0,pan=deja?HKPanier.somme():0,bat=pack||deja&&HKPanier.pack()?0:C.BAT_PRICE;/* BAT déjà compris dans le pack ; pan : les autres tenues de la commande (panier.js) */
  const sib=(Array.isArray(c.sibs)?c.sibs:(c.sib&&c.sib.on?[c.sib]:[])).length*unitPrices(c.pieces,SECOND).reduce((a,v)=>a+v,0);const ship=(C.SHIPPING[c.addr.country]||C.SHIPPING.FR)[1];const ex=c.express&&EXP?EXP.price:0;const gen=Math.min(c.genDed!=null?c.genDed:(c===S&&!shopOn()?genCreditAvail():0),one+sib+bat);const gift=Math.min(c.giftDed!=null?c.giftDed:(c===S&&!shopOn()&&window.HKGift?HKGift.value(c.gift):0),one+sib+bat+ship+ex-gen);return{pack,one,sib,bat,ship,ex,gen,gift,deja,pan,tot:Math.round((pan+one+sib+bat+ship+ex-gen-gift)*100)/100}}
const thumbOf=c=>(c===S?curImg():c.img&&(c.img.final||c.img.base))||(c.gen.sp?'img/final.jpg':c.gen.txt?'img/number.jpg':PROPS[c.choice].img);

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
    return `<h2 class="h0">Imagine ta tenue idéale</h2>${pour()}
    <div id="quizBox">${quizHTML()}</div>
    <div class="box comp${qz?' dim':''}">
    <div class="inrow">${ph.map(([p,i])=>`<div class="ith"><img src="${p}" alt="Inspiration"><button type="button" data-rmi="${i}" aria-label="Retirer">✕</button></div>`).join('')}${ph.length<4?`<label class="drop iadd${ph.length?'':' wide'}" data-kind="in"><span class="plus">+</span><span>${ph.length?'Photo':'Ajouter une photo d’inspiration'}</span><input type="file" id="inFile" accept="image/*" multiple></label>`:''}</div>
    <textarea id="inText" rows="3" aria-label="Ton idée" placeholder="${ADU?'Ton idée : noir mat, une bande crème sur la manche, esprit années 70…':'Ton idée : Star Wars côté obscur, sabre laser rouge, noir et rouge…'}">${esc(S.text)}</textarea>
    <div class="chips one" aria-label="Thèmes" data-key="themes">${THEMES.map(t=>`<button type="button" class="chip${S.themes.includes(t)?' on':''}" data-v="${esc(t)}" aria-pressed="${S.themes.includes(t)}">${esc(t)}</button>`).join('')}</div>
    <details class="fold cfold" data-d="cols"${dOpen('cols')}><summary>${S.cols.length?`Mes couleurs ${S.cols.map(v=>`<i class="cdot" style="--c:${HKColors.hex(v)}"></i>`).join('')}`:'+ Imposer mes couleurs'}</summary>${HKColors.picker('c')}</details>
    <button class="btn full" type="button" id="doProp">Créer mes 3 propositions</button><button type="button" class="cpy" data-cmode="1"><b>Tu as déjà la tenue&nbsp;?</b> Envoie sa photo, on la reproduit ›</button></div>
    <div class="box"><div><b>Ton pilote</b><p class="note" style="margin:2px 0 0">Facultatif ici : tu pourras aussi le mettre à l’étape Personnalisation.</p></div>
    <div class="three"><label class="f">Prénom <input type="text" id="name" maxlength="14" value="${esc(S.name)}" autocomplete="off" placeholder="ex. Noah"></label><label class="f">Nom (facultatif) <input type="text" id="last" maxlength="16" value="${esc(S.last)}" autocomplete="off" placeholder="ex. Leroy"></label><label class="f">Numéro <input type="text" inputmode="numeric" id="num" maxlength="3" value="${esc(S.num)}" autocomplete="off" placeholder="ex. 24"></label></div>
    <div class="two">${HKFlags.field()}<label class="f">Nom de team (facultatif) <input type="text" id="brand" maxlength="16" value="${esc(S.brand)}" autocomplete="off" placeholder="ex. MX Team 77"></label></div></div>`}
  if(s===1){const nV=(S.vers[S.choice]||[]).length,many=propList().length>1;
    return `<h2>${S.copied?'Ta tenue reproduite':'Choisis ton design'}</h2><p class="sub">${S.copied?'Compare avec ta photo. Un détail à corriger ? Touche « Je souhaite la modifier », on ne change que ça.':'Fais glisser l’image pour passer d’une proposition à l’autre. Celle qui est affichée est celle que tu choisis.'}</p>
    ${many?`<div class="props">${PROPS.map((p,i)=>!S.demoImgs&&HKGen.isReal()&&S.img.props.length&&!S.img.props[i]?'':`<button type="button" class="prop${i===S.choice?' on':''}" data-p="${i}" aria-pressed="${i===S.choice}"><img src="${pImg(i)}" data-lay="${i}" alt="Proposition ${propName(i)}"><span>${propName(i)}</span></button>`).join('')}</div>`:''}
    <div class="nav2 pick"><button class="btn" type="button" data-go="2">Je choisis cette tenue</button><button class="btn g nx" type="button" id="modGo" aria-expanded="${modOn}">Je souhaite la modifier</button></div>
    <div class="ptools">${many?'<button type="button" data-compare="1">Comparer</button>':''}<button type="button" data-full="1">Plein écran</button><button type="button" data-fav="1"><i>♡</i> Favori</button><button type="button" data-share="1">Partager</button></div>
    ${tryCard(1)}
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
  if(s===2)return layStep2();
  if(s===3)return layStep3();
  if(s===4)return tryStep();
  if(s===5)return sizeStep();
  return REF?HKRefaire.step():payStep();
}

/* ---------- tenue portée : sur un mannequin fictif (sans photo) ou sur ton pilote (avec photos) ---------- */
const MAN=[['who','Pilote',ADU?{'Homme':'adult man','Femme':'adult woman'}:{'Garçon':'boy','Fille':'girl'}],['age','Âge',ADU?{'25 ans':'about 25 years old','35 ans':'about 35 years old','45 ans':'about 45 years old','55 ans':'about 55 years old'}:{'5 ans':'about 5 years old','8 ans':'about 8 years old','11 ans':'about 11 years old','14 ans':'about 14 years old, teenager','16 ans':'about 16 years old, teenager'}],
  ['build','Silhouette',{'Fine':'slim build','Moyenne':'average build','Costaude':'sturdy, stocky build'}],['skin','Peau',{'Claire':'fair skin','Mate':'olive skin','Brune':'brown skin','Noire':'black skin'}],['hair','Cheveux',{'Blonds':'blond hair','Bruns':'brown hair','Roux':'red hair','Noirs':'black hair'}]];
const manEN=m=>`${ADU?'an':'a'} ${MAN[0][2][m.who]||Object.values(MAN[0][2])[0]}, `+MAN.slice(1).map(([k,,o])=>o[m[k]]||Object.values(o)[1]).join(', ');
/* photos jointes, dans l'ordre : la tenue, le pilote, puis la moto */
/* des photos ou des choix ont changé depuis les dernières images : le bouton principal les relance */
let tryNew=false;
const tryKids=()=>S.tryMode==='photo'?kids:[],tryRefs=()=>tryKids().concat(bikes),tryPrompt=(fix,shot)=>(S.tryMode==='photo'?P.kid(kids.length,fix,shot):P.man(S.man,fix,shot))+(bikes.length?'\n'+P.bike(tryKids().length+2,bikes.length,S.bikeMode==='kit'):'');
/* les images portées, telles quelles, vers l'appareil. Sur téléphone, la feuille de partage est le seul chemin vers Photos ; ailleurs, un fichier par image */
const TEL=(()=>{try{return matchMedia('(pointer:coarse)').matches&&navigator.canShare({files:[new File(['x'],'x.jpg',{type:'image/jpeg'})]})}catch(e){return false}})();
async function dlKid(){
  try{const F=[];for(const[i,src]of S.img.kids.entries()){const d=/^data:([^;,]+);base64,(.*)$/.exec(src),b=d?new Blob([Uint8Array.from(atob(d[2]),c=>c.charCodeAt(0))],{type:d[1]}):await(await fetch(src)).blob();F.push(new File([b],`maax-tenue-portee-${i+1}.${b.type==='image/png'?'png':b.type==='image/webp'?'webp':'jpg'}`,{type:b.type}))}
    if(TEL&&navigator.canShare({files:F}))try{await navigator.share({files:F});return}catch(e){if(e.name==='AbortError')return}
    for(const f of F){const a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);await new Promise(r=>setTimeout(r,300))}
    toast(F.length>1?'Images téléchargées':'Image téléchargée')
  }catch(e){console.warn('dl',e);toast('Téléchargement impossible : réessaie')}}
/* exemple « sa photo + sa tenue = ton enfant avec » : pilotes inventés par le studio, jamais la photo d'un client (même bloc écrit dans index.html et adulte/index.html) */
const ESSAI=ADU?['img/essai/adulte-photo.webp','img/essai/adulte-tenue.webp','img/adulte/exemple/portee.webp']:['img/essai/enfant-photo.webp','img/essai/enfant-tenue.webp','img/kid.webp'];
const essaiHTML=()=>`<div class="ess-v"><figure><img src="${ESSAI[0]}" alt=""><figcaption>${ADU?'Ta photo':'Sa photo'}</figcaption></figure><figure class="k"><img src="${ESSAI[1]}" alt=""><figcaption>${ADU?'Ta tenue':'Sa tenue'}</figcaption></figure><figure class="r"><img src="${ESSAI[2]}" alt="${ADU?'Exemple : un pilote adulte avec sa tenue personnalisée':'Exemple : un enfant avec sa tenue personnalisée'}"><figcaption>${ADU?'Toi avec':'Ton enfant avec'}</figcaption></figure></div>`;
/* rappel de l'essayage : à l'étape Design, puis juste avant de payer. Jamais obligatoire. from : l'étape où l'on revient ensuite */
function tryCard(from){const K=S.gen.kid&&S.img.kids||[],own=S.img.kidMode==='photo';
  if(K.length)return from!==6?'':`<div class="box tryc"><b class="d">${own?(ADU?'Te voilà avec ta tenue':'Ton enfant avec sa tenue'):'Ta tenue portée'}</b><div class="trys">${K.map((im,n)=>`<img src="${im}" alt="${KCAP[n]||'Image '+(n+1)}">`).join('')}</div><button type="button" class="btn g full nx" data-go="4" data-from="6">Revoir en grand et télécharger</button></div>`;
  return `<div class="box tryc"><b class="d">${from===6?(ADU?'Avant de commander, vois-toi avec':'Avant de commander, vois ton enfant avec'):(ADU?'Vois-toi avec cette tenue':'Vois ton enfant avec cette tenue')}</b>${essaiHTML()}<p>${ADU?'Ajoute 2 ou 3 photos de toi : tu te vois au paddock, de dos et en piste, avec ta vraie moto si tu veux.':'Ajoute 2 ou 3 photos : tu vois ton enfant au paddock, de dos et en piste, avec sa vraie moto si tu veux.'} C’est offert.</p><button type="button" class="btn full nx" data-go="4" data-from="${from}">${ADU?'Me voir avec ma tenue':'Voir mon enfant avec sa tenue'}</button></div>`}
const photoFold=real=>`<details class="fold"><summary>Que deviennent les photos ?</summary><ul class="note"><li><b>Pourquoi :</b> le studio a besoin du visage et de la silhouette, visage bien visible, de face. Les photos de la moto servent à dessiner la même.</li><li><b>Envoi :</b> ${real?'elles sont transmises à notre prestataire technique, Google, pour dessiner ces images. Google les traite selon les conditions de son service.':'dans cette démo, aucune photo n’est envoyée.'}</li><li><b>Conservation :</b> notre site ne les enregistre pas. Elles disparaissent dès que tu fermes ou recharges la page.</li><li><b>Images obtenues :</b> elles restent sur ton téléphone, jamais publiées. Tu les effaces avec « Supprimer ces images ».</li></ul></details>`;
/* la vraie moto, facultative, avec un pilote en photo comme avec le mannequin */
function bikeBox(ph){const nb=bikes.length,kit=S.bikeMode==='kit';
  return `<div class="box"><div><b>${ADU||!ph?'Ajoute ta moto':'Ajoute sa moto'}</b><p class="note" style="margin:4px 0 0">Facultatif. Avec 1 à 3 photos, c’est la vraie moto sur les images. Le mieux : de côté et en entier. S’il y a quelqu’un dessus, ça marche aussi : le studio ne garde que la moto.</p></div>
    ${nb<3?`<label class="drop" data-kind="bike">${nb?'Ajouter une autre photo de la moto':'Ajouter des photos de la moto'}<input type="file" id="bikeFile" accept="image/*" multiple></label>`:''}
    ${nb?`<div class="thumbs">${bikes.map((p,i)=>`<div><img src="${p}" alt=""><button type="button" data-rmb="${i}" aria-label="Retirer">✕</button></div>`).join('')}</div>
    <div class="tryt" role="group" aria-label="Quel look pour la moto ?"><button type="button" data-bike="keep" class="${kit?'':'on'}" aria-pressed="${!kit}"><b>Garder la moto d’origine</b><span>Ses couleurs et sa déco</span></button><button type="button" data-bike="kit" class="${kit?'on':''}" aria-pressed="${kit}"><b>Personnaliser comme la tenue</b><span>Même moto, aux couleurs de la tenue</span></button></div>
    ${kit?'<p class="note" style="margin:0">C’est un aperçu : la déco de la moto n’est pas vendue avec la tenue.</p>':''}
`:''}</div>`}
/* tout en bas de l'essayage : ce qu'il manque encore, l'accord et le gros bouton qui lance les images */
const okBike=()=>`<label class="consent"><input type="checkbox" id="bikeOk"${S.bikeOk?' checked':''}> <span>J’ai le droit d’utiliser ces photos et j’accepte qu’elles servent uniquement à créer ces images. Si un enfant y apparaît, je suis son parent ou son représentant légal.</span></label>`;
function goBox(ph,lbl,g){const nb=kids.length,nm=bikes.length;if(ph&&!nb&&!nm)return'';
  if(ph&&!nb)return `<div class="box tgo"><div><b>${ADU?'Il manque tes photos':'Il manque les photos de ton enfant'}</b><p class="note" style="margin:4px 0 0">${ADU?'Ta moto est prête. Ajoute 2 ou 3 photos de toi pour lancer les images.':'Sa moto est prête. Ajoute 2 ou 3 photos de ton enfant pour lancer les images.'}${S.gen.kid?' Celles d’avant ne sont plus là : le site ne les garde pas.':''}</p></div>
    <button type="button" class="btn full nx" data-tgo="1">${lbl}</button>
    <div><b>Ou sans photo de pilote</b><p class="note" style="margin:4px 0 0">Un pilote inventé porte la tenue, avec la moto de tes photos.</p></div>${okBike()}
    <button type="button" class="btn g full nx" data-tman="1">Lancer avec un mannequin</button></div>`;
  return `<div class="box tgo">${ph?`<label class="consent"><input type="checkbox" id="kidConsent"${S.kidConsent?' checked':''}> <span>Je suis le parent ou le représentant légal (ou le pilote majeur) et j’accepte que ces photos servent uniquement à créer ces images.</span></label>`:nm?okBike():''}
    <button type="button" class="btn${g?' g':''} full nx" data-tgo="1">${lbl}</button></div>`}
function tryStep(){const ph=S.tryMode==='photo',real=HKGen.isReal(),done=S.gen.kid,K=S.img.kids||[],nb=kids.length,from=S.tryFrom,own=bikes.length?'Lancer les images':ph?(ADU?'Me voir avec ma tenue':'Voir mon enfant avec sa tenue'):'Voir la tenue sur le mannequin',add=ph&&!nb,vu=done&&!tryNew,lbl=add?(ADU?'Ajouter mes photos':'Ajouter ses photos'):vu?'Refaire les images':own,box=goBox(ph,lbl,vu),
  next=from===6?[6,'Revenir à ma commande']:from===1?(done?[2,'Continuer ma tenue']:[1,'Revenir à mon design']):[5,done?'Suivant':'Passer cette étape'];
  return `<h2>${ADU?'Vois-toi avec ta tenue':'Vois ton enfant avec sa tenue'}</h2><p class="sub">${ADU?'Ajoute 2 ou 3 photos de toi.':'Ajoute 2 ou 3 photos de ton enfant.'} Tu reçois trois images : au paddock, de dos casque sur la tête, et en piste. ${ADU?'Tu peux aussi ajouter ta moto.':'Tu peux aussi ajouter sa moto.'} C’est offert et facultatif.</p>
    ${done&&K.length?`<div class="box"><b>${K.length>1?`Tes ${K.length} images`:'Ton image'}</b><div class="kthumbs" id="kthumbs">${K.map((im,n)=>`<button type="button" class="${n?'':'on'}" data-kgo="${n}"><img src="${im}" alt="${KCAP[n]||'Image '+(n+1)}"><span>${['Paddock','De dos','En piste'][n]||n+1}</span></button>`).join('')}</div>
      <button type="button" class="btn full nx" id="dlKid">${K.length>1?'Télécharger mes images':'Télécharger mon image'}</button><p class="note" style="margin:0">Notre site ne garde pas ces images. Télécharge-les pour les conserver.${TEL?' Dans la fenêtre qui s’ouvre, choisis « Enregistrer ».':''}</p>
      <div class="trya"><button type="button" class="btn g sm nx" data-share="worn">Partager</button><button type="button" class="lnk" id="delKid">Supprimer ces images</button></div></div>`:nb||!ph?'':essaiHTML()}
    <div class="box"><div class="tryt" role="group" aria-label="Qui porte la tenue ?"><button type="button" data-try="photo" class="${ph?'on':''}" aria-pressed="${ph}"><b>${ADU?'Sur moi':'Sur mon enfant'}</b><span>Avec 2 ou 3 photos</span></button><button type="button" data-try="man" class="${ph?'':'on'}" aria-pressed="${!ph}"><b>Sur un mannequin</b><span>Aucune photo à donner</span></button></div>
    ${ph?`<label class="drop" data-kind="kid">${nb?'Ajouter une autre photo':'Ajouter 2 ou 3 photos'}<input type="file" id="kidFile" accept="image/*" multiple></label>
    ${nb?`<div class="thumbs">${kids.map((p,i)=>`<div><img src="${p}" alt=""><button type="button" data-rmk="${i}" aria-label="Retirer">✕</button></div>`).join('')}</div>`:''}
    ${photoFold(real)}`
    :`${MAN.map(([k,l,o])=>`<div class="manr"><span>${l}</span><div class="chips">${Object.keys(o).map(v=>`<button type="button" class="chip${S.man[k]===v?' on':''}" data-man="${k}" data-v="${v}" aria-pressed="${S.man[k]===v}">${v}</button>`).join('')}</div></div>`).join('')}<p class="note" style="margin:0">Ce pilote n’existe pas : le studio l’invente.</p>`}</div>
    ${bikeBox(ph)}${!ph&&bikes.length?photoFold(real):''}${box}
    <p class="note" style="margin:0">Images d’illustration : seule la maquette finale, que tu valides, fait référence pour la fabrication.</p>
    <div class="nav2">${back(from||3)}<button class="btn${vu?' g':''}${box?' dup':''}" type="button" id="${add?'kidAdd':'doKid'}">${lbl}</button><button class="btn${vu?'':' g'}" type="button" data-go="${next[0]}">${next[1]}</button></div>`}

const sibsOf=c=>Array.isArray(c.sibs)?c.sibs:(c.sib&&c.sib.on?[c.sib]:[]);
const sizeSel=(id,val,label)=>`<label class="f">${label} <select id="${id}">${val?'':'<option value="" selected>Choisis</option>'}${SIZES.map(z=>`<option${z===val?' selected':''}>${z}</option>`).join('')}</select></label>`;
/* taille d'une pièce : maillot, pantalon, gants et vestes se choisissent séparément */
const szOf=(c,k)=>noSize(k)?'unique':k==='gants'?c.glove:k==='pantalon'?(c.pSize||c.size):k==='maillot'?c.size:(c.vSize||c.size);
const noSize=k=>PLUS.some(p=>p[0]===k&&!p[4]);
const topOf=c=>c.pieces.filter(k=>!PACK.includes(k)&&!noSize(k)),hasVest=c=>topOf(c).length>0;
/* ce qui empêche de commander : null si tout est bon */
function sizeIssue(){if(!S.pieces.length)return{msg:'Choisis au moins une pièce'};
  if(ADU&&!REF&&!ADU_ON)return{id:'wlMail',msg:'Les commandes adultes ouvrent bientôt : ton design est gardé'};
  if(!ADU&&tooTall(S.height))return{id:'height',msg:`Au-delà de ${MAX_CM} cm, il faut une taille adulte : pas encore disponible`};
  if(tooSmall(S.height))return{id:'height',msg:'Vérifie la taille de ton pilote, en cm'};
  const m=[['maillot','size','du maillot'],['pantalon','pSize','du pantalon'],['gants','glove','des gants']].find(([k,f])=>S.pieces.includes(k)&&!S[f])||(hasVest(S)&&!S.vSize?['','vSize','de la veste']:null);
  if(m)return{id:m[1],msg:`Choisis la taille ${m[2]}`};
  const i=sibsOf(S).findIndex(x=>!x.name.trim());if(i>=0)return{sib:['name',i],msg:`Indique le prénom pour la tenue ${i+2}`};
  const j=sibsOf(S).findIndex(x=>!x.size);if(j>=0)return{sib:['size',j],msg:`Choisis la taille de la tenue ${j+2}`};
  return null}
const MEAS=[['chest','Tour de poitrine','sous les bras, mètre bien à plat'],['waist','Tour de taille','au-dessus du nombril, sans serrer'],['inseam','Entrejambe','de l’entrejambe au sol, pieds nus'],['arm','Longueur du bras','de l’épaule au poignet, bras légèrement plié'],['hand','Longueur de la main','du pli du poignet au bout du majeur']];
function sizeStep(){const shut=ADU&&!REF&&!ADU_ON,tall=!ADU&&tooTall(S.height),hint=sizeFor(S.height)&&!tooSmall(S.height)?sizeFor(S.height):null,t=total(),sb=sibsOf(S),P=k=>S.pieces.includes(k),used=[P('maillot')&&S.size,P('pantalon')&&S.pSize,hasVest(S)&&S.vSize].filter(v=>v!==false);
  return `<h2>Tes pièces et tes tailles</h2><p class="sub">${ADU?'Tes tailles habituelles, une pour chaque pièce.':'Donne la taille de ton pilote en cm : on te conseille la taille de chaque pièce.'}</p>
    ${REF?'':ADU?`<div class="box"><b>Tenue complète</b><p class="note" style="margin:0">Maillot, pantalon et gants : ${eur(C.PACK_PRICE)}, maquette finale incluse.</p></div>`:`<div class="box"><b>Pièces</b><div class="pieces">${PIECES.map(p=>`<label><input type="checkbox" data-pc="${p[0]}"${S.pieces.includes(p[0])?' checked':''}> ${p[1]}<span>${eur(p[2])}</span></label>`).join('')}</div>
    <p class="note" style="margin:0">${PACK.every(k=>S.pieces.includes(k))?`<span class="ok">Tenue complète : ${eur(C.PACK_PRICE)}, maquette finale incluse.${C.LAUNCH?` Gants assortis offerts jusqu’au ${C.LAUNCH.TXT}.`:''}</span>`:`Maillot + pantalon + gants ensemble : ${eur(C.PACK_PRICE)}, maquette finale incluse. Sans le pack, elle coûte ${eur(C.BAT_PRICE)} par commande.${C.LAUNCH?` Gants assortis offerts avec la tenue complète jusqu’au ${C.LAUNCH.TXT}.`:''}`}</p></div>
    ${HKVeste.cards()}`}<div class="box"><div class="bhead"><b>Tailles</b>${ADU?'':'<button type="button" class="lnk" data-sizeguide>Guide des tailles</button>'}</div>
      ${ADU?'':`<label class="f">Taille de ton pilote, en cm <input type="number" inputmode="numeric" id="height" min="90" max="185" value="${esc(S.height)}" placeholder="ex. 138"></label>${HKLang.height(S.height)}`}
      ${tall?`<div class="gerr" role="alert"><b>${C.ADULT.OPEN?'Il faut une taille adulte':'Taille adulte : pas encore disponible'}</b><p>${C.ADULT.OPEN?`Les tenues enfant vont jusqu’à ${MAX_CM} cm. Au-delà, crée une <a href="./?pour=adulte#studio">tenue adulte</a>, du XS au 3XL. Ton design d’ici est gardé.`:`Nos tenues vont aujourd’hui jusqu’à ${MAX_CM} cm. Pour ${esc(S.height)} cm, aucune taille ne conviendrait : on préfère bloquer la commande plutôt que de t’envoyer une tenue trop petite. Ton design est gardé.`}</p><div class="wl"><input type="email" id="wlMail" autocomplete="email" placeholder="Ton e-mail" aria-label="Ton e-mail" value="${esc(S.mail)}"><button type="button" class="btn sm nx" id="wlGo">Me prévenir</button></div></div>`:`
      ${ADU?'':`<p class="note" id="sizeHint" style="margin:0">${tooSmall(S.height)?'<span class="ko">Vérifie la mesure : elle doit être en cm, à partir de '+MIN_CM+'.</span>':hint?`Pour ${esc(S.height)} cm, on conseille le <b>${hint}</b>.${used.some(v=>v!==hint)?` <button type="button" class="lnk" id="useHint">Tout mettre en ${hint}</button>`:' ✓'}`:'Mesure ton pilote pieds nus, dos au mur.'} <b>Entre deux tailles, prends la plus grande</b> : elle tiendra une saison de plus.</p>`}
      <div class="two">${P('maillot')?sizeSel('size',S.size,'Maillot'):''}${P('pantalon')?sizeSel('pSize',S.pSize,'Pantalon'):''}${P('gants')?`<label class="f">Gants <select id="glove">${S.glove?'':'<option value="" selected>Choisis</option>'}${(ADU?SIZES:GLOVES).map(z=>`<option${z===S.glove?' selected':''}>${z}</option>`).join('')}</select></label>`:''}${hasVest(S)?sizeSel('vSize',S.vSize,topOf(S).map(k=>k==='veste'?'Veste':piece(k)[1]).join(', ')):''}</div>${shut?`<div class="gerr" role="status"><b>Les commandes adultes ouvrent bientôt</b><p>Ton design et tes tailles sont gardés sur cet appareil. Laisse ton e-mail, on te prévient dès que tu peux commander.</p><div class="wl"><input type="email" id="wlMail" autocomplete="email" placeholder="Ton e-mail" aria-label="Ton e-mail" value="${esc(S.mail)}"><button type="button" class="btn sm nx" id="wlGo">Me prévenir</button></div></div>`:''}`}
      <details class="meas"${ADU?' hidden':''}${MEAS.some(m=>S.meas[m[0]])?' open':''}><summary>Ajouter ses mensurations (facultatif, l’atelier vérifie la taille)</summary>
        <div class="three">${MEAS.map(([k,l,h])=>`<label class="f">${l} (cm) <input type="number" inputmode="numeric" min="30" max="140" data-meas="${k}" value="${esc(S.meas[k])}" placeholder="—"><small class="note">${h}</small></label>`).join('')}</div></details></div>
    <div class="box" id="sibBox"${REF&&!sb.length?' hidden':''}><div class="bhead"><b>${ADU?'Même tenue pour un autre adulte':'Même tenue pour un frère, une sœur, un coéquipier'}</b>${sb.length<MAX_SIB&&!REF?`<button type="button" class="btn g sm nx" id="sibAdd">+ Dupliquer</button>`:''}</div>
      <p class="note" style="margin:0">Même design, avec son prénom, son numéro et sa taille.${PACK.every(k=>S.pieces.includes(k))?` La tenue complète en plus est à ${eur(SECOND)}.`:''}${REF?'':` ${ADU?'Un autre design, ou une tenue enfant ? Tu l’ajoutes à l’étape suivante.':'Un autre design, ou une tenue adulte ? Tu l’ajoutes à l’étape suivante.'}`}${!ADU&&C.CLUB_TIERS&&C.CLUB_TIERS.length?` À partir de ${C.CLUB_TIERS[0][0]} pilotes, demande plutôt un <a href="#clubs">devis club</a>.`:''}</p>
      ${sb.map((x,i)=>`<div class="sibrow"><label class="f">Prénom <input type="text" data-sib="name" data-i="${i}" maxlength="14" value="${esc(x.name)}" placeholder="ex. Léa" autocomplete="off"></label><label class="f">Numéro <input type="text" inputmode="numeric" maxlength="3" data-sib="num" data-i="${i}" value="${esc(x.num)}" placeholder="ex. 7" autocomplete="off"></label><label class="f">Taille <select data-sib="size" data-i="${i}">${x.size?'':'<option value="" selected>Choisis</option>'}${SIZES.map(z=>`<option${z===x.size?' selected':''}>${z}</option>`).join('')}</select></label>${REF?'':`<button type="button" class="x" data-sibrm="${i}" aria-label="Retirer la tenue ${i+2}">✕ <span>Retirer</span></button>`}</div>`).join('')}</div>
    <div class="nav2">${back(4)}<button class="btn" type="button" id="toPay"${tall||shut?' disabled':''}>${tall?'Taille non disponible':shut?'Commandes bientôt ouvertes':REF?'Continuer':'Voir le récapitulatif'}</button></div>`}

const payPills=()=>`<div class="pills" aria-label="Moyens de paiement">${(C.PAY_METHODS||[]).map(m=>`<span>${esc(m)}</span>`).join('')}<span class="lock">Paiement sécurisé</span></div>`;
function payStep(){const shop=shopOn(),t=total(),a=S.addr,race=S.race,sb=sibsOf(S),gs=S.pieces.includes('gants'),tops=S.pieces.filter(k=>k!=='pantalon'&&k!=='gants');
  return `<h2>Livraison et paiement</h2><p class="sub">Sans compte, sans inscription. Tu vérifies, tu paies, et tu vois ta tenue avant qu’on la fabrique. Rien n’est fabriqué tant que tu n’as pas dit oui.</p>
    ${tryCard(6)}${HKPanier.items().length?HKPanier.liste():''}${HKVeste.todo()}${window.HKEquip?HKEquip():''}${HKPreuves.recap()}<div class="box recap" id="recap"><div class="rhead"><img src="${thumbOf(S)}" alt=""><div><b>${esc(S.wantName&&S.name.trim()?S.name:'Sans prénom')} ${S.wantNum&&S.num.trim()?'#'+esc(S.num):''}</b><small>${esc(propName(S.choice))} · ${sponsorsAll().length} sponsor${sponsorsAll().length>1?'s':''} · ${HKFlags.name(S.flag)?'drapeau '+esc(HKFlags.name(S.flag)):'sans drapeau'}</small></div><button type="button" class="lnk" data-go="5">Modifier</button></div>${HKVeste.mini()}
      ${t.pack?`<div><span>Tenue complète</span><span>${eur(C.PACK_PRICE)}</span></div>`:''}${S.pieces.map(k=>`<div><span>${piece(k)[1]} · ${esc(k==='gants'?S.glove.split(' ')[0]:szOf(S,k))}</span><span>${piecePx(k,t.pack)}</span></div>`).join('')}
      ${sb.map((x,i)=>`<div><span>Tenue ${i+2} · ${esc(x.name||'prénom à saisir')}${x.num?' #'+esc(x.num):''} · ${esc(x.size)}</span><span>${eur(t.sib/sb.length)}</span></div>`).join('')}
      <div><span>Maquette finale à valider</span><span>${t.bat?eur(t.bat):'incluse'}</span></div>
      <div class="shiprow"><label for="a_country">Livraison</label><select id="a_country">${Object.entries(C.SHIPPING).map(([k,v])=>`<option value="${k}"${k===a.country?' selected':''}>${v[0]} · ${v[1]?eur(v[1]):'offerte'}</option>`).join('')}</select><span>${t.ship?eur(t.ship):'offerte'}</span></div>
      ${EXP?`<label class="sib exp"><input type="checkbox" id="express"${S.express?' checked':''}> <span><b>Express</b> : ${EXP.days} jours plus tôt</span><span>+${eur(EXP.price)}</span></label>`:''}
      ${t.gen?`<div class="ds"><span>Code reçu avec tes générations</span><span>−${eur(t.gen)}</span></div>`:''}${t.gift?`<div class="ds"><span>Carte cadeau ${esc(S.gift)}</span><span>−${eur(t.gift)}</span></div>`:''}
      ${t.deja?`<div><span>Déjà dans ta commande · ${t.deja}</span><span>${eur(t.pan)}</span></div>`:''}<div class="tt"><span>Total TTC, livraison comprise</span><span>${eur(t.tot)}</span></div>${t.pack&&C.LAUNCH&&!ADU?`<p class="ok" style="margin:0">Offre de lancement : gants assortis offerts jusqu’au ${C.LAUNCH.TXT}.</p>`:''}
      <p class="eta" style="margin:0">Tu la reçois <b>${afterTxt(S.express)} après ta validation</b></p></div>
    ${HKPanier.plus()}<div class="box"><b>Quand vas-tu la recevoir&nbsp;?</b>
      <ol class="et-s"><li><b>Tu valides ta maquette</b><span>${D.bat?`Prête ${batTxt()} après ta commande.`:'Une vraie personne la prépare, on t’écrit dès qu’elle est prête.'} ${C.MAX_BAT_REVISIONS} corrections gratuites.</span></li><li><b>Tu reçois ta tenue</b><span>${afterTxt(S.express)} après ta validation, fabrication et livraison comprises.</span></li></ol><p class="note" style="margin:0">Plus tu réponds vite, plus vite elle arrive. <a href="#etapes" target="_blank" rel="noopener">Toutes les étapes en détail</a></p>
      <label class="f">Date de ta prochaine course (facultatif) <input type="date" id="race" value="${esc(race)}"></label>
      ${race?`<p class="eta" style="margin:0">${(x=>x.state==='non'?`<span class="ko">Trop tard pour la course du ${fmtDay(race)} : vise la suivante</span>`:x.state==='juste'?`<span class="ko">Trop juste pour la course du ${fmtDay(race)} : elle peut arriver après</span>`:`<span class="ok">Pour la course du ${fmtDay(race)}, valide ta maquette avant le ${fmtDay(x.last)}</span>`)(HKEtapes.race(race))}</p>`:''}</div>
${shop?'':`    <div class="box"><b>Adresse de livraison</b>
      <div class="two"><label class="f">Prénom <input type="text" id="a_first" autocomplete="given-name" value="${esc(a.first)}"></label><label class="f">Nom <input type="text" id="a_last" autocomplete="family-name" value="${esc(a.last)}"></label></div>
      <label class="f">Adresse <input type="text" id="a_line" autocomplete="street-address" value="${esc(a.line)}"></label>
      <div class="two"><label class="f">Code postal <input type="text" id="a_zip" inputmode="numeric" autocomplete="postal-code" value="${esc(a.zip)}"></label><label class="f">Ville <input type="text" id="a_city" autocomplete="address-level2" value="${esc(a.city)}"></label></div>
      <p class="note" style="margin:0">Pays : ${esc(C.SHIPPING[a.country][0])}${Object.keys(C.SHIPPING).length>1?' (à changer dans le récapitulatif)':''}.</p>
      <div class="two"><label class="f">E-mail (pour recevoir ta maquette) <input type="email" id="mail" autocomplete="email" value="${esc(S.mail)}"></label><label class="f">Téléphone (livreur, facultatif) <input type="tel" id="a_phone" autocomplete="tel" value="${esc(a.phone)}"></label></div></div>
    <div class="box"><label class="sib"><input type="checkbox" id="invOn"${S.inv.on?' checked':''}> <span><b>Facture au nom d'une entreprise ou d'un club</b><br><small>Par exemple un sponsor qui offre la tenue.</small></span></label>${S.inv.on?`<div class="two"><label class="f">Raison sociale <input type="text" id="invRs" maxlength="60" value="${esc(S.inv.rs)}"></label><label class="f">N° de TVA (facultatif) <input type="text" id="invTva" maxlength="20" value="${esc(S.inv.tva)}"></label></div>`:''}
      <div class="giftrow"><label class="f">Carte cadeau (facultatif) <input type="text" id="giftCode" maxlength="20" value="${esc(S.gift)}" placeholder="ex. MAAX-ABCD-1234" autocomplete="off" autocapitalize="characters"></label><button type="button" class="btn g sm nx" id="giftApply">Appliquer</button></div></div>
`}    <div class="box"><b>Paiement</b>${shop?`<p class="note" style="margin:0">Ton adresse, ton e-mail et ton moyen de paiement se saisissent sur la page suivante, sécurisée par Shopify. Tu as une carte cadeau ou un code&nbsp;? Tu pourras aussi le saisir là.</p>${C.ACCOUNT&&C.ACCOUNT.OPEN?'<p class="note" style="margin:0">Pas besoin de compte. Pour suivre ta commande ensuite, connecte-toi à « Mon compte » avec le même e-mail.</p>':''}${cred().real>0?`<p class="ok" style="margin:0"><b>Pense à ton code de ${eur(C.GEN_PACK_PRICE||5)}</b>, reçu par e-mail avec tes générations : saisis-le sur la page de paiement pour le déduire.</p>`:''}`:`<div class="paym">${[['card','Carte bancaire'],['apple','Apple Pay'],['paypal','PayPal']].map(([k,l])=>`<label class="${S.pay===k?'on':''}"><input type="radio" name="pay" value="${k}"${S.pay===k?' checked':''}> ${l}</label>`).join('')}</div>`}
      ${payPills()}
      <p class="note" style="margin:0">Remboursé si, même corrigée, la maquette finale ne te convient pas. Une question&nbsp;? <a href="#contact" target="_blank" rel="noopener">Contacte-nous</a>.</p>
      <label class="consent"><input type="checkbox" id="cgv"${S.cgv?' checked':''}> <span>J'ai vérifié l'orthographe du prénom, le numéro et les tailles. J'accepte les <a href="#cgv" target="_blank" rel="noopener">conditions de vente</a> (pièce personnalisée, sans droit de rétractation).</span></label></div>
    ${shop?'':`<div class="demo">Démo : aucun paiement réel, aucune donnée bancaire demandée. L'envoi à l'atelier est simulé.</div>`}
    <div class="nav2">${back(5)}<button class="btn" type="button" id="pay">${shop?'Passer au paiement':'Payer'} · ${eur(t.tot)}</button></div>`}

/* ---------- galerie de toutes les générations (IndexedDB, reste sur l'appareil) ---------- */
const GDB=(()=>{let db;const open=()=>db||(db=new Promise((ok,ko)=>{const r=indexedDB.open('hk1_gal',1);r.onupgradeneeded=()=>r.result.createObjectStore('g',{keyPath:'id',autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}));
  const tx=async(m,f)=>{const d=await open();return new Promise((ok,ko)=>{const t=d.transaction('g',m),st=t.objectStore('g'),r=f(st);t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>ko(t.error)})};
  return{add:(img,label,x)=>tx('readwrite',st=>st.add(Object.assign({img,label,t:Date.now()},x))).catch(()=>{}),all:()=>tx('readonly',st=>st.getAll()).catch(()=>[]),put:o=>tx('readwrite',st=>st.put(o)).catch(()=>{}),clear:()=>tx('readwrite',st=>st.clear()).catch(()=>{})}})();
let galN=0;GDB.all().then(a=>{galN=(a||[]).length;galBadge()});
/* x.base = tenue sans texte, x.cfg = textes et logos à reposer */
const addGal=(img,label,x)=>{if(!img||!/^data:/.test(img))return;galN++;galBadge();GDB.add(img,label,Object.assign({engine:2,base:img},x||{}))};
function galBadge(){const b=$('#galBtn');if(b){b.textContent=`Galerie (${galN})`;b.hidden=!galN}}
let galFav=false;
async function openGal(){const all=((await GDB.all())||[]).reverse(),nf=all.filter(g=>g.fav).length;if(!nf)galFav=false;const a=galFav?all.filter(g=>g.fav):all;let m=$('#galModal');if(!m){m=document.createElement('div');m.id='galModal';m.className='gmodal';document.body.appendChild(m)}
  m.innerHTML=`<div class="gbox" role="dialog" aria-modal="true" aria-label="Ta galerie"><div class="ghead"><b>Ta galerie</b><span>${a.length} création${a.length>1?'s':''}</span><button type="button" class="lnk" id="galClose">Fermer</button></div>
  ${nf?`<div class="chips" style="margin:0 0 10px"><button type="button" class="chip${galFav?'':' on'}" data-galf="0">Toutes</button><button type="button" class="chip${galFav?' on':''}" data-galf="1">♥ Favoris (${nf})</button></div>`:''}
  ${a.length?`<p class="note" style="margin:0 0 10px">${busy?'Ta nouvelle tenue se dessine pendant ce temps. Tu pourras reprendre une création dès qu’elle est prête.':'Touche une tenue pour la reprendre et continuer avec.'}</p><div class="ggrid">${a.map(g=>`<button type="button" class="gitem" data-gal="${g.id}"><img src="${g.img}" alt="${esc(g.label)}" loading="lazy"><span>${g.fav?'♥ ':''}${esc(g.label)} · ${new Date(g.t).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}</span></button>`).join('')}</div>`:'<p class="note">Tes créations apparaîtront ici.</p>'}</div>`;
  m.classList.add('on')}
async function pickGal(id){if(busy){toast('Attends la fin du dessin en cours pour la reprendre');return}const g=((await GDB.all())||[]).find(x=>x.id===id);if(!g)return;$('#galModal').classList.remove('on');
  if(g.engine!==2&&HKGen.isReal()){if(!credit())return;location.hash='studio';runGen(MS.ret,async()=>{const im=await HKGen.generate({prompt:P.clean(),images:[g.img,TEMPLATE]});useCredit();useKit(im)});return}/* ancienne tenue : on retire les textes incrustés */
  if(g.cfg)Object.assign(S,HKLang.conv(clone(g.cfg)));useKit(g.base||g.img);renderStudio();scrollTo({top:0,behavior:'smooth'});toast('Tenue reprise')}
function useKit(im){if(!S.img.props.length)S.img.props=[im,null,null];S.img.props[S.choice]=im;S.img.base=im;S.gen.prop=true;S.gen.kid=false;
  const V=S.vers[S.choice]=(S.vers[S.choice]||[]);V.push(im);S.vcur[S.choice]=V.length-1;S.step=1;S.max=Math.max(S.max,1);save()}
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
/* 3 images partent ensemble et reviennent dans le désordre : on garde le plus grand compte */
HKGen.onImage=(used,paid)=>{const c=cred();if(used==null)c.used++;else{c.used=Math.max(c.used,used);c.real=Math.max(c.real,paid)}store.set('hk1_cred',c);credBadge()};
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

/* question posée dans la page : l'iPhone peut bloquer la fenêtre de confirmation du navigateur sans rien dire, et le bouton semblait mort */
let askEnd=null;
function ask(title,text,yes,no='Annuler'){if(askEnd)askEnd(false);const back=document.activeElement;let m=$('#askModal');if(!m){m=document.createElement('div');m.id='askModal';m.className='gmodal';m.classList.add('ask');document.body.appendChild(m)}
  m.innerHTML=`<div class="gbox pw" role="alertdialog" aria-modal="true" aria-labelledby="askT" aria-describedby="askP"><b class="pwt" id="askT">${esc(title)}</b><p id="askP">${esc(text)}</p><button type="button" class="btn full" data-ask="1">${esc(yes)}</button><button type="button" class="btn g full" data-ask="0">${esc(no)}</button></div>`;
  m.classList.add('on');m.querySelector('[data-ask="1"]').focus();
  return new Promise(ok=>{askEnd=v=>{askEnd=null;m.classList.remove('on');if(back&&back.isConnected)back.focus({preventScroll:true});ok(v)};
    m.onclick=e=>{const b=e.target.closest('[data-ask]');if(b)askEnd&&askEnd(b.dataset.ask==='1');else if(e.target===m)askEnd&&askEnd(false)}})}
addEventListener('keydown',e=>{if(e.key==='Escape'&&askEnd)askEnd(false)});addEventListener('hashchange',()=>askEnd&&askEnd(false));
/* repartir de zéro : pas pendant un dessin, et toujours avec l'accord du client s'il a une tenue en cours */
async function askNew(title,yes,need=S.gen&&S.gen.prop){if(busy){toast('Attends la fin du dessin en cours');return false}
  return!need||ask(title,'Tes dessins restent dans ta galerie. Les textes, logos et tailles de la tenue en cours seront à refaire.',yes,'Garder ma tenue en cours')}

let resumeAsked=!!REF,modOn=false;
/* sections dépliables : l'état ouvert survit au réaffichage de l'étape */
const DO=new Set(),dOpen=k=>DO.has(k)?' open':'';
document.addEventListener('toggle',e=>{const k=e.target.dataset&&e.target.dataset.d;if(k)DO[e.target.open?'add':'delete'](k)},true);
function renderQuiz(){const b=$('#quizBox');if(b)b.innerHTML=quizHTML();const cp=$('#stepBox .comp');if(cp)cp.classList.toggle('dim',!!qz);const q=$('#quizBox .quiz');if(q&&qz)q.scrollIntoView({behavior:'smooth',block:'nearest'})}
const hasDraft=()=>S.step>0||S.gen.prop||S.photos.length||S.text.trim()||S.name.trim();
function newKit(){qz=null;genErr=null;modOn=false;fbFix=[];const keep={addr:S.addr,mail:S.mail};if(REF)for(const k of['pieces','size','pSize','vSize','glove','height','name','num','sibs'])keep[k]=S[k];S=Object.assign(clone(DEF),keep);kids=[];bikes=[];fTab='first';resumeAsked=true;HKPanier.accorde();save();renderStudio();scrollTo({top:0,behavior:'smooth'});toast('Nouvelle tenue : c’est parti')}
function progHTML(){$('#progT').innerHTML=`<b>Étape ${S.step+1} sur ${STEPN.length}<em> · ${STEPN[S.step]}</em></b><span>${hasDraft()?'✓ Enregistré<i> automatiquement</i>':''}</span>`;
  $('#prog').innerHTML=STEPN.map((n,i)=>`<button type="button" class="${i<S.step?'done':i===S.step?'cur':''}" data-go="${i}" ${i>S.max?'disabled':''} ${i===S.step?'aria-current="step"':''} aria-label="Étape ${i+1} : ${n}${i<S.step?', terminée':''}"><span>${i<S.step?'✓ ':''}${n}</span></button>`).join('')}
function renderStudio(){if(studioOn()){mesure('choix',ADU?'adulte':'enfant');mesure('etape',M_PAS[S.step])}
  /* page rechargée : les images reviennent dans un instant, on n'affiche surtout pas d'exemple à la place */
  if(S.gen.prop&&!imgReady&&HKGen.isReal()&&!S.demoImgs){progHTML();$('#stageImg').innerHTML='<p class="empty-st"><span class="spin"></span> On retrouve ta tenue…</p>';$('#stepBox').innerHTML='';return}
if(imgReady&&S.gen.kid&&HKGen.isReal()&&!S.demoImgs&&(!S.img.kidKit||S.img.kidKey!==LAY.key()||!(S.img.kids&&S.img.kids.length)))S.gen.kid=false;if(!resumeAsked&&!hasDraft())resumeAsked=true;if(!resumeAsked&&hasDraft()){resumeAsked=true;$('#resume').innerHTML=`<div class="resume"><div><b>Tu as une tenue en cours</b><small>${esc([S.name.trim(),S.text.trim()].filter(Boolean).join(' · ').slice(0,60)||'étape '+(S.step+1))}</small></div><button type="button" class="btn sm" id="rsGo">Reprendre</button><button type="button" class="btn g sm" id="rsNew">Nouvelle tenue</button></div>`}else if(resumeAsked&&!$('#resume .resume'))$('#resume').innerHTML='';
  if(REF)$('#resume').innerHTML=HKRefaire.bar();HKPanier.bandeau();credBadge();galBadge();$('#newBtn').hidden=!hasDraft();$('#galBtn').hidden=!galN;const bb=$('#backBtn');if(bb)bb.style.visibility=S.step>0?'visible':'hidden';$('#v-studio .studio').classList.toggle('s0',S.step===0);$('#v-studio .studio').classList.toggle('s6',S.step===6);$('#v-studio .studio').classList.toggle('s1',S.step===1);$('#v-studio .studio').classList.toggle('s4',S.step===4&&!S.gen.kid);
  progHTML();
  $('#stepBox').innerHTML=errHTML()+stepHTML();
  renderStage();if(window.HKAfterRender)HKAfterRender();
}
const MS={copy:['Lecture de ta tenue…','Couleurs et motifs, à l’identique…','Maillot, manches et pantalon…','Rendu à plat…'],prop:['Analyse de ton inspiration…','Recherche de ton univers graphique…','Création de tes premières propositions…','Finalisation de tes visuels…'],
  ret:['Lecture de ta retouche…','Modification du design…','Nouveau rendu…'],
  kid:['Analyse des photos…','Habillage avec ta tenue…','Photo au paddock…','Photo de dos, casque sur la tête…','En piste…','Vérification de la tenue…']};


/* ---------- vrai générateur : prompts ---------- */
/* Le studio ne dessine jamais de texte, de numéro ni de logo : ils sont posés par le code (layers.js).
   Une seule règle de marquage suffit donc, la même pour toutes les demandes. */
const theme=()=>[S.text.trim(),S.themes.join(', ')].filter(Boolean).join(' — ')||'free creative';
const BOARD=n=>`Image ${n||1} is a BLANK production template: 4 flat views of one motocross kit (jersey front top-left, jersey back top-right, pants front bottom-left, pants back bottom-right) and a pair of gloves, on a dark carbon-fibre background.`;
const GEOM='Keep the template geometry strictly unchanged: same garments, same outlines, same position and size of every view, same folds, seams, collar, cuffs, belt, knee panels and gloves, same background. Only the fabric gets printed.';
const QUALITY='QUALITY: award-winning factory-team sublimated race kit, dynamic and detailed graphics that flow across jersey, sleeves, pants and gloves, crisp edges, realistic technical fabric.';
const NOTEXT='NO TEXT AT ALL: the kit is delivered unmarked. No letter, word, number, digit, signature, graffiti tag, flag, logo, brand mark, badge, crest, shield or sponsor anywhere on the garments or the background, no view labels, and no empty frame or placeholder waiting for them. Names, numbers and logos are added later by another tool.';
/* règle d'Emmanuel (22/12) : le haut de la poitrine reste toujours libre pour la team, les sponsors et le numéro.
   Si la peinture déborde quand même, layers.js dégage la zone (clearZone). */
const CALM='LAYOUT RULE (applies to every direction, even the wildest): on the jersey FRONT, the upper half of the chest, from the collar and shoulders down to the middle of the torso, is plain fabric in the main background colour, from one sleeve seam to the other: no animal, no object, no character, no scenery, no pattern there. The illustration is placed entirely in the LOWER HALF of the jersey front: the whole subject, head and ears included, is drawn at a size that fits below mid-chest, wide and complete, never cropped, and the plain colour melts into it through speed lines, splashes or torn shapes. On the jersey BACK, the centre from the neck to two thirds down is the same plain background colour, with the graphics on the sides and at the bottom. On the pants BACK, the seat, from the waistband down to the top of the legs, is plain fabric in the main background colour: no animal, face, object, symbol, character or pattern there; graphics stay on the legs and outer sides. The plain colour is exactly the same one that continues behind and around the illustration, with no horizontal line where they meet. It must look like one flowing design: never a box, frame, panel or patch.';
/* décision d'Emmanuel (21/12) : jamais de contrefaçon */
/* « aucun autre motif » : la consigne du parent passe avant la direction artistique */
const ONLYASK=/aucun autre|rien d.autre|pas d.autre|\bno other\b|nothing else/i;
const NOFAKE='NO COUNTERFEIT: no clothing or motocross brand mark (no star, fox head, stylised A or similar icon), no official club crest, team, film or game logo, nor the figures and scenes shown on a crest (not even redrawn), and no recognisable character, face, building, hat, vehicle, weapon or signature object of a franchise (no famous castle, no winged ball): evoke the theme with original symbols, scenery, patterns and colours.';
/* règle d'Emmanuel (22/12) : on replace. Un sujet principal (main) reste toujours ; un motif répété (n>1) peut perdre des exemplaires, pas disparaître ;
   un petit détail peut partir s'il manque de la place.
   La consigne NOFAKE sert à dessiner ; en retouche elle ferait effacer des motifs déjà choisis par le parent. */
const EDITFAKE='Add no brand mark, crest, film or game logo that is not in image 1. Every illustration already drawn in image 1 was chosen by the parent and stays.';
/* gauche et droite du pilote : vues de face, elles sont inversées sur l'image. On dit au studio le côté exact */
const SIDE=r=>{const G=/\b(gauche|left)\b/i.test(r),D=/\b(droite?|right)\b/i.test(r),t=(who,img,edge)=>` The rider's ${who} sleeve or leg is the one on the ${img}-HAND SIDE of the garment as seen in the image, in the front view (${edge}).`;
  return G||D?`SIDES: "${G&&D?'left" and "right':G?'left':'right'}" in the request means the rider's own side, which is mirrored in the image.${G?t('LEFT','RIGHT','towards the middle of the board'):''}${D?t('RIGHT','LEFT','towards the outer left edge of the board'):''} Draw the element there and nowhere else, entirely inside the fabric outline.`:''};
/* places déjà prises par des textes : un élément ajouté se pose à côté, pas derrière */
const textSpots=()=>{const Z=[...new Set(LAY.shown.map(x=>x.z).filter(z=>AT[z]))].map(z=>AT[z][1]);return Z.length?` Names, numbers and logos will be printed later over: ${Z.join('; ')}. Place any new illustration of the jersey entirely outside these places, beside or below them, at a size that fits there.`:''};
const keepList=L=>L&&L.length?`
REARRANGE, DO NOT ERASE. The parent chose this kit for the illustrated elements below. The descriptions only identify them; they are not text to print:
${L.map((x,i)=>`${i+1}. ${x.main?'[MAIN] ':x.n>1?`[REPEATED, about ${x.n}] `:''}${x.what} (now: ${x.where})`).join('\n')}
${L.some(x=>x.main)?'Every [MAIN] element MUST be clearly visible in the result, complete, recognisable and prominent, in the same drawing style: moved or made smaller if needed, never deleted, hidden, merged, faded into a silhouette or replaced by a pattern. ':''}${L.some(x=>!x.main&&x.n>1)?'A [REPEATED] element must still be there, but if room is short a few copies are enough: drop some copies before shrinking a main element too much. ':''}Keep the other elements wherever they fit.`:'';
const lostNote=L=>L&&L.length?` A previous attempt was rejected because it lost: ${L.map(x=>x.what).join('; ')}. Draw ${L.length>1?'these':'this one'} big enough to be obvious.`:'';
/* S.cols : couleurs verrouillées, dans l'ordre principale, secondaire, complémentaire */
const colName=v=>typeof colEN==='function'?colEN(v):(ALLCOLS.find(k=>k[0]===v)||[v,'',v])[2];
const lockCols=()=>(S.cols||[]).filter(Boolean).slice(0,3);
const COLRULE=()=>{const c=lockCols();return c.length?`COLOUR LOCK (highest priority, identical for every direction): ${c.map((v,i)=>['main colour','secondary colour','accent colour'][i]+' '+colName(v)).join(', ')}. The main colour is the background colour of both the jersey and the pants and covers at least half of each, even in a clean design. These are the only colours allowed on the fabric, plus darker and lighter shades of them. Any other hue is an error, and white may only be used if it is listed.`
  :`COLOUR RULE (highest priority, identical for every direction): if the theme or the parent brief names colours, use only those colours on the fabric, exactly as named (gold stays metallic gold, never yellow or fluo; burgundy stays burgundy), with no other hue, and no large white area unless white is named.${S.photos.length?' "The colours of my image" means the colours seen in the inspiration images.':''} If no colour is named, use the real signature colours of the ${S.photos.length?'inspiration images':'theme'} in their real proportions and arrangement (for a sports club: its actual home colours and pattern, not those of another club). Never use neon or fluo colours unless they are asked for.`};
/* 3 directions qui se distinguent par la composition et l'énergie, jamais par des couleurs que le parent n'a pas demandées */
const VAR=[
 'DIRECTION 1 "ICONIC": the most faithful and recognisable take on the theme. Rich illustration, the most famous symbols, shapes and scenery of the theme clearly visible on the lower jersey, the sleeves and the pants.',
 'DIRECTION 2 "CLEAN": same colours, but a minimal premium racing layout: large flat colour blocks, a few razor-sharp diagonal lines, a lot of calm surface, only one or two refined motifs of the theme. It differs from the others by its restraint, never by other colours.',
 'DIRECTION 3 "EXTREME": same colours, pushed to the maximum: one huge theme illustration filling the whole lower half of the jersey from side to side, exploding onto the sleeves and running down the pants, violent contrast, torn shapes, splashes, speed effects and deep shadows. It differs by its scale and energy, never by other colours.'];
/* adulte (Emmanuel, 28/12) : « moins gamin dès le premier jet ». Repères : ce que portent les pilotes adultes, des tenues unies ou ton sur ton,
   des bandes rétro, des découpes nettes, 2 ou 3 couleurs, très peu de dessin figuratif. */
const VARA=[
 'DIRECTION 1 "FACTORY": a professional factory race kit. Two or three colours in large, sharply cut panels that follow the seams of the garment, one strong line running from the jersey through the sleeves to the pants. The theme is told by the shapes and the colours.',
 'DIRECTION 2 "CLEAN": same colours, almost plain: one dominant colour over the whole kit, one single graphic gesture (a stripe, a fine line or one contrasting panel), and at most a subtle tone-on-tone texture. The theme is only a discreet hint. It must look expensive.',
 'DIRECTION 3 "STATEMENT": same colours, the boldest of the three and still grown-up: one large-scale graphic (oversized stripes, a tone-on-tone engraving, a woodcut or topographic pattern, or a fade) wrapping the lower jersey, one sleeve and one leg. Bold by its scale and its cut, never by the number of drawings.'];
const GROWN=`WHO IT IS FOR: an ADULT rider aged 25 to 55 who buys it for himself or herself. The kit must look like the premium adult range of a serious motocross brand, next to which a children's kit would look out of place. This overrides any habit of drawing playful kids' graphics.
GROWN-UP STYLE: a restrained palette of two or three colours used in large areas, matte and slightly deep tones unless the rider asks for bright ones, generous plain fabric, graphics built from stripes, panels, fine lines, fades and tone-on-tone textures.
NEVER: cartoon or mascot style, animals or creatures with open jaws, teeth or glowing eyes, superheroes, video-game scenery, comic-book bursts, lightning bolts, paint splashes, bubbles, rainbow colours, or a scene illustrated like a poster.
If the rider names an animal, a character or an object, keep it recognisable but treat it as an adult would wear it: once, stylised, as a fine-line engraving, a tone-on-tone print, a cropped abstract pattern (scales, stripes, feathers, fins as pure shapes) or a sharp silhouette, never as a cute or ferocious illustration.`;
const QUALITYA=QUALITY.replace('dynamic and detailed graphics that flow','confident, well-proportioned graphics that flow'),CALMA=CALM.replace('through speed lines, splashes or torn shapes','through a clean cut, a fade or fine lines');
/* variantes d'une tenue aimée */
const VARK=[
 'VARIATION A: same style and same motifs as the favourite, with a new composition.',
 'VARIATION B: same style as the favourite, calmer and more refined, larger solid areas.',
 'VARIATION C: same style as the favourite, bolder: larger illustration, more speed and contrast.'];
let keepVar=false;
const safeFr=t=>String(t||'').replace(/["«»]/g,'').trim();
const COPYLOGO=()=>' NO COUNTERFEIT: remove every logo, brand mark, brand name, manufacturer name, sponsor badge, word, name and number visible in the photos, and every distinctive graphic that identifies a brand (brand icons, mascots, signature emblems): continue the kit\'s own colours and pattern where they were. Keep everything else as close as possible: colours, colour blocks, stripes, shapes and generic patterns. The parent adds their own name, number and sponsor logos later.';
const P_COPY=()=>`${BOARD()} The other attached images are photos or files of an EXISTING motocross kit that the parent wants reproduced.
Paint this same kit onto the template. ${GEOM}
FIDELITY IS THE ONLY GOAL: same base colours and exact shades, same colour blocks at the same places, same stripes, shapes, patterns and graphic motifs on the jersey front, back, sleeves, collar, cuffs, pants and gloves. Do not reinterpret, modernise, simplify or add anything. If a part is not visible in the photos, continue the same design logically and discreetly.${S.copyNote.trim()?` Parent's remark in ${PLANG} (instruction only, never text to print): ${safeFr(S.copyNote)}.`:''}${COPYLOGO()}
${NOTEXT}
${NOFAKE}`;
const rider=t=>ADU?t.replace(/\bparent\b/g,'rider').replace(/\bPARENT\b/g,'RIDER'):t;/* l'adulte crée pour lui, pas pour son enfant */
const P={
  props:i=>rider(`${BOARD()}
Image 2 is the same template with soft MAGENTA areas: they roughly mark the places where names, a number and logos will be added later by another tool. It is only a plan: no magenta in the result, and never the outline of an area, a rectangle, a frame or an empty box.
Paint a NEW custom ${ADU?'':'youth '}motocross kit design${ADU?' for an adult rider':''} onto the template of image 1. ${GEOM} Compose the design AROUND the places marked in image 2: there the fabric is plain, in the background colour of that garment, while the lines, waves, splashes and illustrations bend around them, frame them and lead the eye to them, as if the design had been made for them from the start.${S.photos.length?` The next ${Math.min(4,S.photos.length)} attached image(s) are the parent's inspiration: use them for theme, colours and motifs, never copy their texts, numbers or logos.`:''}${keepImg?` The LAST attached image is the parent's current favourite design${keepVar?': the new design must clearly belong to the same family':': keep only what the brief says to keep from it, and fix what they rejected'}.`:''}
THEME, described by the parent in ${PLANG} (instruction only, never text to print; ${ADU?'it sets the colours, the shapes and the mood':'it must be recognisable at first glance'}): "${safeFr(theme())}". If the parent excludes or limits something ("aucun", "sans", "uniquement", "no", "without", "only"), obey it literally in every direction.${S.brief?`
PARENT BRIEF (follow it closely): ${S.brief}.`:''}
${COLRULE()}
${ADU?GROWN+'\n':''}${(keepVar?VARK:ADU?VARA:VAR)[i]}${ONLYASK.test(theme())?' STRICT BRIEF, stronger than the direction above: the parent wants nothing beyond what they list. Every listed motif MUST be there, big and obvious, drawn once at the place they name (it stays below the marked places of image 2 if needed); then nothing on the sleeves, back, pants and gloves except plain colour blocks in the listed colours. The three directions then differ only by the size of the motif and the cut of the colour blocks.':''}
${ADU?QUALITYA:QUALITY} ${ADU?CALMA:CALM}
${NOTEXT}
${NOFAKE}`),
  retouch:(r,cols,n,L,lost)=>`Edit the motocross kit design in image 1. ${GEOM}
Change ONLY what is asked here and keep every other colour, motif, illustration and position identical to image 1:${cols.length?` recolour the kit so its main colours are ${cols.map(colName).join(', ')};`:''}${n?` images 2 to ${n+1} are new inspiration from the parent: blend their motifs, mood and colours into the design;`:''}${r?` apply this change, described by the parent in ${PLANG} (an instruction, never text to print): ${safeFr(r)}.`:''}${keepList(L)}${lostNote(lost)}
${r?`A colour named for an added element is the colour of that element only: the fabric around it keeps its colour. ${SIDE(r)}${textSpots()}
`:''}Never add any illustration or pattern to the upper half of the chest: it stays plain, and so does the seat of the pants. Same clean, sharp, realistic render quality.${ADU?' The kit is for an adult rider: whatever is added stays grown-up and restrained, never cartoon-like.':''}
${NOTEXT}
${r||n?NOFAKE+' ':''}${EDITFAKE}`,
  mixcol:(L,lost)=>`Image 1 and image 2 are two versions of a motocross kit on the same template. Recolour image 1 with the exact colour palette of image 2. Every motif, illustration, shape, outline and position of image 1 stays identical: only the colours change. ${GEOM}${keepList(L)}${lostNote(lost)}
${NOTEXT}`,
  clean:()=>`Image 1 is a motocross kit design. Image 2 is the blank template of the same kit. Repaint the design of image 1 onto the template of image 2, but remove every text, name, number, logo, badge, flag and view label: continue the kit's own colours and graphics where they were. Keep all colours, motifs and illustrations. ${GEOM}
${NOTEXT}
${NOFAKE}`,
  /* une seule image : montrer une tenue aux places effacées faisait recopier les trous */
  around:(L,lost,B,V)=>`Recompose the motocross kit design of image 1. This is a MOVE operation, not a delete operation. ${GEOM}${keepList(L)}${lostNote(lost)}
Names, a number and logos will be printed later by another tool at exact places, given as boxes [top, left, bottom, right] on a 0 to 1000 scale of the whole image: ${B.join('; ')}.
Recompose the design AROUND these places on the ${V.map(v=>VIEWS[v]).join(' and the ')}: inside them only calm fabric in the background colour of that garment remains, while the illustrations stand beside, above or below them, complete and at a good size, and the lines, waves and speed marks bend around the places, frame them and lead the eye to them, as if the design had been made for them from the start. Any illustration standing in a place is relocated to the free fabric next to it, scaled down only if needed.
The background flows on organically: never a hole, a rectangle, an oval, a frame, an outline or a patch showing where a place is. Do not add any new illustration. Everything outside the ${V.map(v=>VIEWS[v]).join(' and the ')} stays identical.
${NOTEXT}
${EDITFAKE}`,
  adapt:(L,lost,at)=>`Edit the motocross kit design in image 1. This is a MOVE operation, not a delete operation. ${GEOM}${keepList(L)}${lostNote(lost)}
Room is needed for texts and logos added later by another tool: ${at.join('; ')}. In those places only plain fabric in the background colour of that garment remains. Any illustration standing there is scaled down and relocated to the free fabric beside, above or below it on the same garment view; shrink and rearrange its neighbours slightly so that they fit side by side, complete, without overlapping.
The background flows around the plain places with organic lines and speed marks: never a hole, a rectangle, an oval, a frame or a patch. Do not add any new illustration. Do not touch the sleeves, the pants or the gloves.
${NOTEXT}
${EDITFAKE}`,
  /* le code a déjà glissé le dessin sous les textes, en l'aplatissant : il reste à lui rendre ses proportions */
  unsquash:(L,lost)=>`Image 1 is a motocross kit design. On the jersey FRONT, the illustration was moved down by a simple tool that flattened it vertically. Image 2 shows the original illustration with its true proportions. ${GEOM}
Redraw only the illustration of the jersey front of image 1 with the natural proportions seen in image 2: each subject becomes narrower and smaller, never taller. Nothing rises higher than in image 1: the plain chest above stays exactly as it is. Subjects stay in the same order from left to right, complete; the scenery and background pattern simply continue in the space freed between them.${keepList(L)}${lostNote(lost)}
Everything else is identical to image 1: sleeves, back, pants, gloves, colours, drawing style.
${NOTEXT}
${EDITFAKE}`,
  fix:(why,ask,L,lost)=>`Edit the motocross kit design in image 1. It was rejected by quality control for this reason: ${why}. Correct only this and keep everything else identical: where something is removed, continue the kit's own colours and graphics. If the defect is an illustration, never leave a hole: redraw it at the same place as an original one of the same kind.${ask?` The parent asked for (in ${PLANG}, an instruction, never text to print): "${safeFr(ask)}". Every motif and colour they asked for MUST stay in the result, at the same place, as big and as visible as in image 1.`:''}${keepList(L)}${L&&L.length?' The only exception is the defect itself.':''}${lostNote(lost)} ${GEOM}
${COLRULE()}
${NOTEXT}
${L&&L.length?EDITFAKE:NOFAKE}`,
  /* la vraie moto du client : from = numéro de sa première photo ; kit = plastiques et déco refaits comme la tenue */
  bike:(from,n,kit)=>`THE BIKE: ${n>1?`images ${from} to ${from+n-1} are photos`:`image ${from} is a photo`} of the rider's REAL bike. The bike in the picture is that same bike, recognisable at first glance by its owner: same make and model, same size and proportions, same frame, wheels, handlebar and seat shape. Copy it part by part and add NOTHING: every part drawn must be visible in the photos, or be the plain continuation of one that is. ${bikeFacts()} ${kit?'The photos show the bike BEFORE its makeover: use them for shapes only, not for colours. In the picture it wears a brand new graphics kit: ALL its plastics (front and rear fenders, radiator shrouds, side panels, fork guards), number plate backgrounds and stickers are in the colours and graphic motifs of the kit of image 1. Repaint every one of these parts; none keeps its old colour, stripes or old race number. Someone who sees the picture must notice at once that rider and bike wear the same design. If the kit shows a race number, the bike carries that number. The frame, wheels, mechanical parts and shapes do not change. Do not write any new word on it.':'Keep its own plastics colours, stickers, graphics and race number exactly as in the photos: do NOT recolour it and do NOT give it the colours or graphics of the kit, even if they clash.'} This paragraph overrides anything said above about the bike. Use these photos only for the bike: ignore their background and never reproduce a road registration plate. If someone sits on or stands by the bike in these photos, that person is NOT the rider of the picture: ignore their face, body, pose, helmet, clothes, gloves and boots completely, take nothing from them (the helmet of the picture never has the colours of theirs), and complete the parts of the bike they hide (seat, tank, side panels) in keeping with the rest of it. The rider's clothes come from the kit of image 1 only.`,
  man:(m,fix,shot=0)=>`Image 1 is the design board of the EXACT motocross kit to wear (flat views of the jersey front, jersey back, pants front and pants back).
Create a photorealistic picture of a FICTIONAL motocross rider who does not exist and does not resemble any real or famous person: ${manEN(m)}. Age-appropriate, natural, fully dressed in the riding kit, sporty and confident.
THE KIT IS THE MOST IMPORTANT PART: the rider wears exactly the kit of image 1, copied faithfully, not a new or similar design: same base colour and colour placement, same graphic motifs and illustrations at the same places, same wordmark if there is one, same name and same number in the same typeface and colours, same pants and gloves. Do not invent or change any graphics, colours or texts, and do not add any brand logo to the boots, helmet or bike.
${KIDSHOTS[shot]} Natural, realistic photo.${fix?` A previous attempt was rejected because of these differences with the attached references: ${fix}. Fix this: the kit must match image 1.`:''}`,
  kid:(n,fix,shot=0)=>`Image 1 is the design board of the EXACT motocross kit this person must wear (flat views of the jersey front, jersey back, pants front and pants back). Images 2 to ${n+1} are photos of the person.
Create a photorealistic picture of the exact person shown in images 2 to ${n+1}. Keep them exactly as they are: same face, same apparent age, same body build, height proportions, hair and skin tone. Never make them look younger or childlike: if the person is an adult, they stay an adult with adult proportions; if it is a child, they stay that child.
THE KIT IS THE MOST IMPORTANT PART: they wear exactly the kit of image 1, copied faithfully, not a new or similar design: same base colour and colour placement, same graphic motifs and illustrations at the same places, same wordmark, same name and same number in the same typeface and colours, same pants and gloves. Do not invent or change any graphics, colours or texts. The kit is tailored to their own body size.
${KIDSHOTS[shot]} Natural, realistic photo.${fix?` A previous attempt was rejected because of these differences with the attached references: ${fix}. Fix this: the kit must match image 1.`:''}`};
/* contrôle avant affichage : texte, chiffre, marque ou couleur non demandés. Un seul défaut = une seule correction ciblée */
async function inspect(img,colours,prev){const only=!!colours&&ONLYASK.test(colours);try{const r=await HKGen.ask({prompt:`You are the quality control of a motocross kit studio. Image 1 must be a kit WITHOUT any marking. Look at every garment and at the background.${prev?' Image 2 is the previous version, already approved: whatever is also in image 2 is accepted. Report only defects that are new in image 1.':''}
TEXT: is there any readable or fake letter, word, number, digit, graffiti lettering, label or flag?
LOGO: is there any clothing brand mark, sponsor badge${prev?' or club crest? Illustrations of any kind (characters, ships, vehicles, animals, scenery) are never a defect here':', club crest or official franchise logo? Theme illustrations (animals, scenery, lightning, patterns) are fine'}.
${colours?`COLOUR: the request was: ${safeFr(colours)}. Does the fabric use an important colour that contradicts colours explicitly named in this request? If the request names no colour, answer OK. A colour given to one element ("a purple comet on the sleeve") concerns that element only: never expect the sleeve or the garment in that colour. Judge the colours only, never the motifs, their place or their side (left or right). Ignore buckles, seams, lining and black or grey technical panels (knees, crotch, palms).`:'COLOUR: answer OK.'}${only?`
EXTRA: the parent wants no motif other than those listed in the request. Is there another motif, or a listed motif repeated somewhere it was not asked for? Plain colour blocks and simple stripes in the named colours are fine.`:''}
Reply with exactly ${only?4:3} lines: "TEXT: OK" or "TEXT: BAD, what and where"; "LOGO: OK" or "LOGO: BAD, what and where"; "COLOUR: OK" or "COLOUR: BAD, which colour and where"${only?'; "EXTRA: OK" or "EXTRA: BAD, which motif and where"':''}. Report only clear defects.`,images:prev?[img,prev]:[img]});
  return [...r.matchAll(/(TEXT|LOGO|COLOU?R|EXTRA)\W*BAD\W*([^\n]*)/gi)].map(m=>m[1].toLowerCase()+' defect: '+m[2].slice(0,160)).join('; ')}catch(e){if(e.name==='AbortError')throw e;return ''}}
const colAsk=()=>lockCols().length?'only these colours: '+lockCols().map(colName).join(', '):S.brief?S.brief+'. '+theme():theme();
/* ce qui est dessiné sur la tenue : la liste sert de consigne, puis de contrôle */
const VIEWS={jf:'jersey front',jb:'jersey back',p:'pants and gloves'},motifMemo=new Map();
const motifs=async(img,V=Object.keys(VIEWS))=>(await Promise.all(V.map(v=>motifsOf(img,v)))).flat();
async function motifsOf(src,v){const k=v+src.length+src.slice(-80);if(motifMemo.has(k))return motifMemo.get(k);const img=await LAY.crop(src,v);let last;
  for(let n=0;n<2;n++)try{const t=await HKGen.ask({prompt:`Image 1 shows the ${VIEWS[v]} of a motocross kit design. ${S.copied?'':`The client asked for (in ${PLANG}): "${safeFr(theme())}". Look first for each of these subjects, even partly hidden, then for the others. `}List every distinct illustrated element a person would notice and miss if it disappeared: animals, characters, faces, vehicles, spaceships, planets, buildings, plants, weapons, objects, symbols. One entry per KIND of element: several similar ships are one entry with their number in "count"; a different ship, bigger or of another shape, is its own entry. "main" is true for what the kit is about: the hero or central subject, a large one-of-a-kind subject, or the single drawing of something the client named. "main" is false for repeated elements, small secondary details and scenery. Do NOT list texts, plain colour blocks, stripes, splashes, sparks, stars, dots, laser or light trails, clouds, waves, small debris, textures or background patterns, nor details that belong to a bigger element. List only what you are sure to see. Fictional ships, machines and creatures count: describe their shape, do not name them. Biggest first, 8 at most.
Reply with JSON only: [{"what":"short visual description, with shape and colour","where":"position","count":1,"main":true}]. Reply [] only if there is nothing but pattern and colour.`,images:[img]});
    const m=t.match(/\[[\s\S]*\]/);if(!m)throw new Error('Liste illisible');
    const L=JSON.parse(m[0]).filter(x=>x&&x.what).slice(0,8).map(x=>({v,n:Math.max(1,parseInt(x.count)||1),main:x.main===true||x.main==='true',what:safeFr(x.what).slice(0,120),where:VIEWS[v]+', '+safeFr(x.where).slice(0,60)}));if(!L.length&&!n)continue;/* liste vide : on redemande une fois */motifMemo.set(k,L);return L}catch(e){last=e;if(HKGen.final(e))throw e}
  if(last)throw last;return[]}
/* ce que le parent demande lui-même d'enlever ou de remplacer sort de la liste */
async function toKeep(L,ask){if(!L.length||!ask)return L;
  try{const t=await HKGen.ask({prompt:`A parent edits a motocross kit design. Request (${PLANG}): "${safeFr(ask)}".
Illustrated elements of the kit:
${L.map((x,i)=>`${i+1}. ${x.what} (${x.where})`).join('\n')}
Which elements does the request explicitly ask to remove, or to replace by something else? Changing a colour, adding or moving something removes nothing. Reply with JSON only, the list of their numbers, for example [2,5], or [] if none.`});
    const G=JSON.parse((t.match(/\[[\d,\s]*\]/)||['[]'])[0]);return L.filter((x,i)=>!G.includes(i+1))}catch(e){if(HKGen.final(e))throw e;return L}}
/* éléments de la liste qui ne se voient plus. Une perte doit être vue deux fois : le contrôle se trompe parfois */
async function lostIn(img,old,L,ask){const one=(await Promise.all(Object.keys(VIEWS).map(async v=>{const l=L.filter(x=>x.v===v),a=await lostOf(img,old,l,ask,v);if(!a.length)return a;
    const b=await lostOf(img,old,l,ask,v);return a.filter(x=>b.includes(x)||x.other&&b.some(y=>y.other))})));return one.flat()}
async function lostOf(img,old,L,ask,v){if(!L.length)return[];const pair=[await LAY.crop(old,v),await LAY.crop(img,v)];let last;
  for(let n=0;n<2;n++)try{const t=await HKGen.ask({prompt:`Image 1 is the ${VIEWS[v]} of a motocross kit design BEFORE an edit, image 2 is the same kit AFTER it. The edit may move, shrink, turn or recolour the illustrated elements, and may show fewer copies of a repeated one, but must not make a kind of element disappear. For each element below, look for it over the whole of image 1, then over the whole of image 2.
${L.map((x,i)=>`${i+1}. ${x.what} (before: ${x.n>1?x.n+' copies, ':''}${x.where})`).join('\n')}
AFTER is YES if it is still there and recognisable in image 2, even smaller, elsewhere, turned or in another colour. For an element with several copies, one recognisable copy left is enough: never compare numbers. AFTER is NO if it is gone, replaced by a pattern, or cut so much that it is no longer recognisable. Do not mistake one kind for another: a big unique ship is not replaced by a small fighter.${ask?` The request behind the edit was: "${safeFr(ask)}". What this request asks to remove or replace is not a loss: never report it.`:''}
Reply with ${L.length} lines in this form: "3: BEFORE YES, AFTER NO". Then one last line: "OTHER: NONE", or "OTHER: " followed by any other large, one-of-a-kind subject clearly drawn in image 1 (animal, character, vehicle, ship, building) of which nothing remains in image 2. Ignore small details and missing copies.`,images:pair});
    const R=[...t.matchAll(/(\d+)\W+BEFORE\W+(YES|NO)\W+AFTER\W+(YES|NO)\b/gi)];if(new Set(R.map(m=>m[1])).size<L.length)throw new Error('Contrôle incomplet');
    const o=(t.match(/OTHER\W+([^\n]*)/i)||[])[1]||'',X=/^\W*(none|no\b|n\/a|$)/i.test(o)?[]:[{v,other:1,what:safeFr(o).slice(0,120),where:VIEWS[v]}];
    return X.concat(L.filter((x,i)=>R.some(m=>+m[1]===i+1&&/yes/i.test(m[2])&&/no/i.test(m[3]))))}catch(e){last=e;if(HKGen.final(e))throw e}
  throw last}
/* pertes qui comptent : un sujet principal, un motif répété disparu en entier, ou plus de la moitié de ce qui était dessiné */
const grave=(lost,L)=>lost.length*2>L.length?lost:lost.filter(x=>x.main||x.other||x.n>1);
/* tenue neuve : une seule correction, refaite si elle a fait disparaître un élément */
async function checked(img,colours,o={}){const why=await inspect(img,colours);if(!why)return img;console.info('Contrôle du studio :',why);o.bad=/text|logo/.test(why);/* texte ou marque vu, pas encore corrigé */
  let best=null,L=[],lost=[];const keep=()=>best&&!(best.n&&/^colou?r defect[^;]*$/.test(why))?best.im:img;
  try{L=await motifs(img)}catch(e){if(e.name==='AbortError')throw e}
  for(let k=0;k<2&&!o.over;k++)try{const im=await HKGen.generate({prompt:P.fix(why,colours,L,lost),images:[img]});if(!best&&o.bad){o.im=im;o.bad=false}lost=grave(await lostIn(im,img,L,'remove this defect: '+why).catch(e=>{if(e.name==='AbortError')throw e;return[]}),L);
    if(!best||lost.length<best.n)best={im,n:lost.length};o.im=keep();if(!lost.length)break;console.info('Éléments perdus :',lost.map(x=>x.what).join('; '))}catch(e){if(e.name==='AbortError')throw e;break}
  return keep()}
/* le contrôle ne retient jamais une tenue déjà dessinée : passé CHECK_MAX, on garde la meilleure image obtenue (o.im) */
const CHECK_MAX=60000,REST_MAX=90000;
const checkedIn=(img,colours,o={})=>new Promise((ok,ko)=>{o.im=img;const t=setTimeout(()=>{o.over=true;console.info('Contrôle du studio : trop long, on montre la tenue');ok(o.im)},CHECK_MAX);
  checked(img,colours,o).then(ok,ko).finally(()=>clearTimeout(t))});
/* tenue déjà choisie : le résultat n'est montré que si l'essentiel de ce qui était dessiné y est encore (grave). Sinon la tenue reste comme avant.
   draw(liste, perdus) dessine un essai ; ok(image) = résultat utile ; note(image) = défaut toléré, à réduire */
const KEPT='Le nouveau dessin aurait abîmé ta tenue. Je l’ai donc laissée comme avant.';
/* le contrôle voit parfois un défaut qui n'existe pas : en retouche, il doit le voir deux fois */
const inspect2=async(im,c,old)=>await inspect(im,c,old)&&inspect(im,c,old);
async function safeEdit(old,ask,draw,{ok=()=>true,note=()=>0,colours,tries=3,views}={}){const L=await toKeep(await motifs(old,views),ask);let lost=[],best=null;
  for(let k=0;k<tries;k++){let im;try{im=await draw(L,lost);let why=await inspect2(im,colours,old);
      if(why){console.info('Contrôle du studio :',why);im=await HKGen.generate({prompt:P.fix(why,colours,L),images:[im]});why=await inspect2(im,colours,old);if(/text|logo/.test(why))continue}
      lost=grave(await lostIn(im,old,L,ask),L);if(!lost.length&&!await ok(im)){console.info('Contrôle du studio : pas mieux');continue}}catch(e){if(best&&e.name!=='AbortError')break;if(HKGen.final(e)||k===tries-1)throw e;continue}
    if(lost.length){console.info('Éléments perdus :',lost.map(x=>x.what).join('; '));continue}
    const n=await note(im);if(!best||n<best.n)best={im,n};if(!n)break}
  if(best)return best.im;
  const e=new Error('Éléments perdus');e.user=KEPT;throw e}
const layConf=()=>clone(Object.assign({},S,{img:null,vers:null,photos:null,rPhotos:null}));
const AT={'Devant du maillot':['jf','the upper half of the jersey front'],'Haut du dos':['jb','the top of the jersey back, under the collar'],'Centre du dos':['jb','the centre of the jersey back']};/* en bas du maillot, il n'y a nulle part où déplacer le dessin : le texte se pose dessus */
/* redessine la tenue choisie autour des textes : le code montre les places à garder libres, le studio y replace tous les éléments */
async function genAdapt(){const c=layConf(),old=S.img.base,see=async im=>LAY.compose(im,c),o0=await see(old),top=L=>L.filter(x=>x.z==='Devant du maillot').length;let cur=old,err;
  if(S.lock)return genAround(c,old,see,o0);
  /* devant : le code a glissé tout le dessin sous les textes, le studio lui rend ses proportions */
  if(o0.sq<.95)try{const d=(await LAY.refit(old,c)).url;
    cur=await safeEdit(old,'',async(L,lost)=>LAY.onlyPanels(d,await HKGen.generate({prompt:P.unsquash(L,lost),images:[d,old]}),['jf']),{views:['jf'],ok:async im=>{const r=await see(im);return r.sq>.9&&top(r.over)<=top(o0.over)}})}catch(e){if(e.name==='AbortError'||!e.user)throw e;err=e}
  /* autres places du maillot : le studio déplace, seuls les panneaux concernés changent */
  const left=o0.over.filter(x=>AT[x.z]);if(left.length){const base=cur,P1=[...new Set(left.map(x=>AT[x.z][0]))],at=[...new Set(left.map(x=>AT[x.z][1]))];if(P1.includes('jf'))at.push(AT['Devant du maillot'][1]);
    try{cur=await safeEdit(old,'',async(L,lost)=>LAY.onlyPanels(base,await HKGen.generate({prompt:P.adapt(L,lost,at),images:[base]}),P1),{views:P1,ok:async im=>{const r=await see(im);return r.over.filter(x=>AT[x.z]).length<left.length&&r.sq>.8},note:async im=>(await see(im)).over.length})}catch(e){if(e.name==='AbortError'||!e.user&&cur===old)throw e;err=e}}
  if(cur===old){err=err||new Error('Rien à gagner');err.user='Je n’ai pas trouvé mieux sans perdre un élément important de ton dessin. J’ai donc gardé ta tenue comme avant : essaie un texte plus petit, ou une autre place.';throw err}
  return cur}
/* places validées : le dessin est recomposé autour des cadres exacts. Les éléments sont reposés par le code, ils ne bougent donc jamais.
   Seules les vues où un élément déplacé (sinon n'importe quel élément) gêne le dessin changent ; si rien ne gêne, le maillot est recomposé pour mettre les éléments en valeur */
async function genAround(c,old,see,o0){const vue=x=>x.cy>482?'p':x.cx<530?'jf':'jb',lim=x=>vue(x)==='jb'?.3:.2,gene=r=>r.busy.filter(x=>x.b>lim(x)),poids=r=>gene(r).filter(x=>V.includes(vue(x))).reduce((a,x)=>a+x.b-lim(x)+.1,0),g0=gene(o0),mv=g0.filter(x=>LAY.moved(c,x)),V=[...new Set((mv.length?mv:g0.length?g0:o0.busy.filter(x=>vue(x)!=='p')).map(vue))];
  if(!V.length){const e=new Error('Rien à placer');e.user='Ajoute d’abord un texte ou un logo sur ta tenue : je recréerai le dessin autour.';throw e}
  const q=v=>Math.max(0,Math.min(1000,Math.round(v/1024*1000))),B=o0.busy.filter(x=>V.includes(vue(x))).map(x=>{const t=x.rot*Math.PI/180,w=Math.abs(x.w*Math.cos(t))+Math.abs(x.h*Math.sin(t)),h=Math.abs(x.w*Math.sin(t))+Math.abs(x.h*Math.cos(t));return`${VIEWS[vue(x)]} [${q(x.cy-h/2-6)}, ${q(x.cx-w/2-6)}, ${q(x.cy+h/2+6)}, ${q(x.cx+w/2+6)}]`});
  const p0=poids(o0);return safeEdit(old,'',async(L,lost)=>LAY.onlyPanels(old,await HKGen.generate({prompt:P.around(L,lost,B,V),images:[old]}),V),{views:V,ok:async im=>{const r=await see(im);return r.sq>.7&&(g0.length?poids(r)<p0*.88:poids(r)<=p0+.1)},note:async im=>{const r=await see(im);return poids(r)<p0*.4?0:gene(r).length}})}
const genMixCol=im=>safeEdit(S.img.base,'',(L,lost)=>HKGen.generate({prompt:P.mixcol(L,lost),images:[S.img.base,im]}));
async function genCopy(){S.demoImgs=false;const refs=[TEMPLATE].concat(S.photos.slice(0,4));let img,last;
  for(let k=0;k<3&&!img;k++){try{if(k)await new Promise(z=>setTimeout(z,k*2500));img=await HKGen.generate({prompt:P_COPY(),images:refs})}catch(e){last=e;if(HKGen.final(e))break}}
  if(!img)throw last;img=await checkedIn(img);S.img.props=[img,null,null];S.copied=true;S.nGen=(S.nGen||0)+1;useCredit();addGal(img,'Ta tenue reproduite');S.vers={0:[img]};S.vcur={0:0};S.choice=0;S.img.base=img;S.quizSkip=true}
async function genProps(real){S.copied=false;
  S.demoImgs=false;const refs=[TEMPLATE,await LAY.plan(layConf())].concat(S.photos.slice(0,4)).concat(keepImg?[keepImg]:[]);
  /* toujours 3 : chaque proposition ratée est relancée (jusqu'à 3 essais, avec une pause), puis contrôlée */
  const run=pProg={img:[null,null,null],drawn:0,see:null},O=[{},{},{}];let over=false,rest;
  const one=async i=>{let last;for(let k=0;k<3;k++){try{if(k)await new Promise(z=>setTimeout(z,k*2500+Math.random()*1500));const im=await HKGen.generate({prompt:P.props(i),images:refs});if(k<2&&await LAY.hasMagenta(im))throw new Error('plan visible');run.drawn++;return await checkedIn(im,colAsk(),O[i])}catch(e){last=e;if(HKGen.final(e))break}}throw last};
  /* une proposition prête se voit et va dans la galerie tout de suite ; les autres ont encore REST_MAX, ou jusqu'au bouton « Voir » */
  const cut=new Promise(z=>{run.see=z}),show=(i,im)=>{if(over)return;run.img[i]=im;addGal(im,'Proposition '+propName(i));pShow();rest=rest||setTimeout(run.see,REST_MAX)};
  let r=await Promise.race([Promise.allSettled([0,1,2].map(i=>new Promise(z=>setTimeout(z,i*600)).then(()=>one(i)).then(im=>{show(i,im);return im}))),cut]);
  over=true;clearTimeout(rest);
  if(!r){HKGen.cancel();r=run.img.map((im,i)=>{const v=im||!O[i].bad&&O[i].im;if(!im&&v)addGal(v,'Proposition '+propName(i));return v?{status:'fulfilled',value:v}:{status:'rejected'}})}
  const ok=r.filter(x=>x.status==='fulfilled');if(!ok.length)throw r[0].reason;
  S.img.props=r.map(x=>x.status==='fulfilled'?x.value:null);if(ok.length<3)toast(`${ok.length} proposition${ok.length>1?'s':''} sur 3 générée${ok.length>1?'s':''}`);
  S.nGen=(S.nGen||0)+1;useCredit();S.vers={};S.vcur={};S.img.props.forEach((im,i)=>{if(im){S.vers[i]=[im];S.vcur[i]=0}});S.choice=S.img.props.findIndex(Boolean);S.img.base=S.img.props[S.choice]}
/* « ajoute ma team en bas du dos », « déplace le numéro » : ce n'est pas du dessin, on règle les calques sans toucher à la tenue */
const LAYASK=/num[ée]ro|pr[ée]nom|\bnom\b|surnom|team|[ée]quipe|logo|sponsor|texte|[ée]cri[srt]|lettr|chiffre|drapeau|maax|\bnumbers?\b|\b(nick)?names?\b|\btexts?\b|\bletter|\bwrit|\bdigit|\bflags?\b|[«"“]|(bas|haut|milieu|centre) du (dos|devant|maillot)|\b(lower|upper|middle|centre|center) (of the )?(back|front|jersey)\b/i,CAPS=/(^|[^A-ZÀ-Þ0-9])[A-ZÀ-Þ]{2}/;
async function splitAsk(r){const words=[S.name,S.last,S.nick,S.num,S.brand].map(x=>String(x||'').trim()).filter(x=>x.length>1);
  if(!LAYASK.test(r)&&!CAPS.test(r)&&!words.some(w=>r.toLowerCase().includes(w.toLowerCase())))return{design:r,ops:[]};
  const now=ELS.map(([k,l])=>`${k} (${l}) = "${elText(S,k)}" at ${JSON.stringify(S.pos[k])}`).join('; '),Z=[...new Set(Object.values(EL_ZONES).flat())];
  try{const t=await HKGen.ask({prompt:`A parent edits a motocross kit. Texts and numbers are separate layers, the drawing is an image. Split the parent's request (${PLANG}) into layer operations and drawing changes.
Layers now: ${now}. Allowed places: ${JSON.stringify(Z)}.
Request: "${safeFr(r)}"
Reply with JSON only: {"ops":[{"el":"first|last|nick|num|team","text":"new text, or null if unchanged","add":["places to add"],"remove":["places to remove"]}],"flag":ISO 3166 two-letter country code if the request changes the flag on the collar, "" if it removes it, else null,"logo":true if the request concerns a sponsor logo or the MAAX logo else false,"design":"the part of the request about the drawing, colours or motifs, in ${PLANG}, or empty"}. Moving = remove the old place and add the new one. Only do what is asked.`});
    const j=JSON.parse((t.match(/\{[\s\S]*\}/)||['{}'])[0]);
    const ops=(j.ops||[]).filter(o=>S.pos[o.el]).map(o=>({el:o.el,text:typeof o.text==='string'&&o.text.trim()?o.text.trim():null,add:(o.add||[]).filter(z=>EL_ZONES[o.el].includes(z)),remove:(o.remove||[]).filter(z=>S.pos[o.el].includes(z))}));
    const fl=typeof j.flag==='string'?j.flag.toUpperCase():null;
    return{design:String(j.design||'').trim(),ops,flag:fl===''||HKFlags.name(fl)?fl:null,logo:!!j.logo}}catch(e){if(e.name==='AbortError')throw e;return{design:r,ops:[]}}}
const FIELD={first:'name',last:'last',nick:'nick',num:'num',team:'brand'};
async function doRetouch(r,cols,rp){const a=r?await splitAsk(r):{design:'',ops:[]};
  for(const o of a.ops){/* texte qui n'existait pas encore : seulement à l'endroit demandé, pas en plus aux places par défaut */if(o.text&&o.add.length&&!elText(S,o.el)){S.pos[o.el]=[];o.remove=[]}
    if(o.text)S[FIELD[o.el]]=o.el==='num'?o.text.replace(/\D/g,'').slice(0,3):o.text.slice(0,18);o.remove.forEach(z=>{S.pos[o.el]=S.pos[o.el].filter(x=>x!==z);delete S.adj[o.el+'|'+z]});o.add.forEach(z=>S.pos[o.el].includes(z)||S.pos[o.el].push(z));if(o.add.length||o.text)S.sty[o.el]=Object.assign(styOf(S,o.el),{off:false})}
  const fl=typeof a.flag==='string';if(fl)S.flag=a.flag;
  const draw=a.design||cols.length||rp.length;
  if(!draw&&!a.ops.length&&!fl){toast(a.logo?'Les logos se règlent à l’étape Sponsors':'Précise ce que tu veux changer');return}
  if(draw){const old=S.img.base,want=(a.design+' '+cols.map(colName).join(', ')).trim(),im=await safeEdit(old,want,(L,lost)=>HKGen.generate({prompt:P.retouch(a.design,cols,rp.length,L,lost),images:[old].concat(rp)}),{colours:want,note:async im=>{const n=(await LAY.compose(im,layConf())).over.length;return Math.max(0,n-LAY.over.length)}});S.nGen=(S.nGen||0)+1;useCredit();pushVer(im,'Retouche');
    S.photos=S.photos.concat(rp).slice(0,8);S.rPhotos=[];S.rCols=[]}
  S.retouches.push([r,cols.length?'couleurs '+cols.join('/'):'',rp.length?rp.length+' photo'+(rp.length>1?'s':''):''].filter(Boolean).join(', '));S.retouch='';S.gen.kid=false;
  toast(draw?'Retouche appliquée':'C’est posé, le dessin n’a pas bougé')}
const KIDSHOTS=[
 'Scene: standing proudly next to a dirt bike sized for them in a motocross paddock, holding a helmet, golden-hour light, the jersey front and pants clearly visible, face visible.',
 'Scene: seen from BEHIND in a three-quarter back view, walking to their dirt bike in the paddock, helmet ON, the jersey back with the name and number large and clearly readable, the pants back visible, golden-hour light.',
 'Scene: riding the dirt bike on a motocross track, helmet and goggles ON, dynamic action shot in a berm with dirt roost flying, the kit graphics, wordmark and number clearly visible on the rider, sharp focus, sports-photography style.'];
/* projection : toujours la tenue validée (image 1), contrôlée après rendu, relancée une fois si elle ne correspond pas */
const KIDCHECK='Image 1 is a motocross kit design board. Image 2 is a photo of a person wearing a motocross kit. Is the kit worn in image 2 the same design as image 1 (same main colours and their placement, same graphic motifs, same wordmark, name and number)? Small differences of perspective are fine. Reply with exactly one line: MATCH, or MISMATCH: followed by the main differences in a few English words.';
/* la vraie moto : on relève d'abord ce qu'elle a et n'a pas (électrique ou thermique…), puis on contrôle chaque image contre ses photos */
const BPARTS={exhaust:'exhaust pipe, header or silencer',radiator:'radiator',kickstarter:'kickstarter lever',fuelcap:'fuel tank cap or fuel hose',sidestand:'side stand (kickstand)',lights:'headlight, tail light, indicators or mirrors'};
let bikeSeen={k:'',v:null};
async function readBike(){if(!bikes.length)return bikeSeen={k:'',v:null};const k=bikes.map(b=>b.length+b.slice(-60)).join();if(bikeSeen.k===k&&bikeSeen.v)return;bikeSeen={k,v:null};
  for(let n=0;n<2;n++)try{const t=await HKGen.ask({prompt:`These photos show one motocross bike, sometimes with a rider on it. Look only at the bike.
"power": "electric" if it has a battery box or closed motor casing where a petrol engine would be, no cylinder with cooling fins, no exhaust, or if a visible name belongs to an electric model; "petrol" if you see an engine cylinder, an exhaust or a radiator; otherwise "unsure".
Then for each part answer "yes" only if you clearly see it on the bike in at least one photo, "no" if the place where it would be is visible and it is not there, "hidden" if that place cannot be seen: ${Object.entries(BPARTS).map(([k,v])=>`"${k}" (${v})`).join(', ')}.
A battery box, a motor cover, a rear shock, a mudguard or the rider's boot is not an exhaust. Reply with JSON only: {"power":"","exhaust":"","radiator":"","kickstarter":"","fuelcap":"","sidestand":"","lights":""}`,images:bikes});
    const v=JSON.parse((t.match(/\{[\s\S]*\}/)||['x'])[0]);if(!v.power)throw new Error('power?');bikeSeen.v=v;return}catch(e){if(e.name==='AbortError'||HKGen.final(e))throw e}}
/* pièces que l'image ne doit jamais montrer. Une moto thermique a toujours son pot, son radiateur et son bouchon, même si la photo ne les montre pas */
function bikeNo(){const v=bikeSeen.v||{},P=['exhaust','radiator','kickstarter','fuelcap'];return Object.keys(BPARTS).filter(k=>v.power==='electric'&&P.includes(k)||v[k]!=='yes'&&!(v.power==='petrol'&&P.includes(k)&&(k!=='kickstarter'||v[k]!=='no')))}
function bikeFacts(){const v=bikeSeen.v||{},no=bikeNo().map(k=>BPARTS[k]);return `${v.power==='electric'?'It is an ELECTRIC bike: a closed battery and motor unit sits in the frame, and there is empty space where a petrol bike has its exhaust, under the seat and the rear fender. ':''}${no.length?`This bike has NO ${no.join(', NO ')}: do not draw any of these on it.`:''}${no.includes(BPARTS.sidestand)?' When nobody sits on it, it rests on a separate low paddock stand under the frame or is held upright by the rider.':''}`}
/* null si la moto est juste, sinon {part : pièces en trop, why : le reste} */
async function checkBike(kit,img){if(!bikes.length)return null;const no=bikeNo(),K=S.bikeMode==='kit',nb=bikes.length;
  try{const r=await HKGen.ask({prompt:`Image 1 is a generated picture. Images 2 to ${nb+1} are photos of the rider's real bike${K?`. Image ${nb+2} is the design board of the rider's kit`:''}. Compare the rider's bike of image 1 (the main one, not other bikes in the background) with the real bike. Ignore the people and their clothes.
PARTS: look at the bike of image 1 from front to back, above all under the seat, under the rear fender, along the frame and near the footpegs. Does it carry a mechanical part that the real bike does not have?${no.length?` The real bike has none of these: ${no.map(k=>BPARTS[k]).join('; ')}.`:''} A separate paddock stand on the ground under the bike is fine, and a part that is missing, hidden or seen from another side is fine: report only parts that were ADDED.
BIKE: is it the same model (same type, shape and proportions${K?`), and are its plastics (fenders, shrouds, side panels) repainted in the colours and motifs of the kit of image ${nb+2}? If they still show the old colours of the real bike, that is BAD: not repainted.`:`, same main colours of the plastics)?`} If the bike is mostly hidden, blurred or out of frame, answer OK.
Reply with exactly 2 lines: "PARTS: OK" or "PARTS: BAD, which extra part and where"; "BIKE: OK" or "BIKE: BAD, what differs in a few words".`,images:[img].concat(bikes,K?[kit]:[])});
    const g=k=>((r.match(new RegExp(k+'\\W*BAD\\W*([^\\n]*)','i'))||[])[1]||(new RegExp(k+'\\W*BAD','i').test(r)?'different':'')).slice(0,160),part=g('PARTS'),why=g('BIKE');return part||why?{part,why}:null}catch(e){return null}}
/* pièce en trop et rien d'autre à redire : on l'efface de l'image au lieu de tout refaire */
const unpart=p=>`Edit image 1. The motorbike of the rider carries a part that does not exist on the real bike: ${p}. Remove it completely, with its pipes, brackets and shadow, and show what is behind it: the frame, the rear wheel, the mudguard or the background, as on the real bike seen in the other images. Everything else stays strictly identical: the person, their face, their clothes, all texts and numbers, the rest of the bike, the framing, the light and the background.`;
async function checkKid(kit,img){const ask=HKGen.ask({prompt:KIDCHECK,images:[kit,img]}).then(r=>/^\W*MISMATCH/i.test(r)?(r.replace(/^\W*MISMATCH\W*/i,'').slice(0,200)||'different design'):null,()=>null);
  const[k,b]=await Promise.all([ask,checkBike(kit,img)]);if(!k&&!b)return null;return{bike:!!b,part:b&&b.part||'',only:!k&&!b.why,why:[k&&'kit: '+k,b&&b.why&&'bike: '+b.why,b&&b.part&&'extra part on the bike, not on the real one: '+b.part].filter(Boolean).join('; '),n:(k?2:0)+(b&&b.part?2:0)+(b&&b.why?1:0)}}
/* progression affichée pendant la projection : une ligne par photo, avec coche */
let kProg=null;
const KSTEP={wait:['○','en attente'],gen:['','en cours…'],check:['','je vérifie que c’est bien ta tenue…'],retry:['','pas assez fidèle, je la refais…'],again:['','petit raté, je relance…'],done:['✓','prête'],fail:['✕','pas réussie cette fois']};
function kShow(){if(!kProg)return;const g=$('#genS');if(!g)return;const n=kProg.st.length,d=kProg.st.filter(x=>x==='done').length;
  $('#genT').innerHTML=`${d===n?'C’est prêt !':'Ton pilote prend la pose…'}<small style="display:block;font:500 15px Archivo,Arial;color:#b9ac9b;margin-top:4px">${d?d+' photo'+(d>1?'s':'')+' sur '+n+' prête'+(d>1?'s':''):'Les '+n+' photos se dessinent en même temps'} · <span id="kTime">${kProg.t0?Math.round((Date.now()-kProg.t0)/1000):0} s</span></small>`;
  g.innerHTML=`<ul class="kprog"><li class="k-done"><i>✓</i><span>Ta tenue validée est envoyée au studio</span></li>${kProg.st.map((x,i)=>{const k=KSTEP[x]||KSTEP.wait;return `<li class="k-${x}"><i>${k[0]||'<span class="spin"></span>'}</i><span><b>Photo ${i+1}</b> · ${['au paddock','de dos, casque sur la tête','en piste'][i]} : ${k[1]}</span></li>`}).join('')}</ul>
  <div class="kready">${kProg.img.map((im,i)=>im?`<img src="${im}" alt="Photo ${i+1} prête">`:`<span>${i+1}</span>`).join('')}</div>`}
const kSet=(i,x,img)=>{if(!kProg)return;kProg.st[i]=x;if(img)kProg.img[i]=img;kShow()};
async function genKidShot(kit,shot){kSet(shot,'gen');let img=await HKGen.generate({prompt:tryPrompt(null,shot),images:[kit].concat(tryRefs()),aspect:'4:5'});
  kSet(shot,'check');let bad=await checkKid(kit,img),st=bad?'mismatch:'+bad.why:'ok';
  /* une correction, deux si c'est la moto qui n'est pas encore juste ; on garde toujours la meilleure image */
  for(let n=0;bad&&n<(bikes.length?2:1);n++){if(n&&!bad.bike)break;kSet(shot,'retry');try{const img2=await HKGen.generate(bad.only?{prompt:unpart(bad.part),images:[img].concat(bikes),aspect:'4:5'}:{prompt:tryPrompt(bad.why,shot),images:[kit].concat(tryRefs()),aspect:'4:5'});kSet(shot,'check');const b2=await checkKid(kit,img2);
    if(!b2||b2.n<=bad.n){st=b2?'mismatch:'+b2.why:'ok-retry:'+bad.why;img=img2;bad=b2}}catch(e){if(e.name==='AbortError')throw e;st='retry-failed:'+bad.why;break}}
  kSet(shot,'done',img);return{img,st}}
/* 3 photos : de face au paddock, de dos casque sur la tête, en train de rouler (chacune contrôlée) */
async function genKid(kit){kProg={st:KIDSHOTS.map(()=>'wait'),img:KIDSHOTS.map(()=>null),t0:Date.now()};kShow();await readBike();const r=await Promise.allSettled(KIDSHOTS.map((_,i)=>new Promise(z=>setTimeout(z,i*500)).then(()=>genKidShot(kit,i))));
  for(let i=0;i<r.length;i++)if(r[i].status!=='fulfilled'){kSet(i,'again');await new Promise(z=>setTimeout(z,1500));if(HKGen.final(r[i].reason)){kSet(i,'fail');continue}try{r[i]={status:'fulfilled',value:await genKidShot(kit,i)}}catch(e){kSet(i,'fail')}}
  await new Promise(z=>setTimeout(z,700));/* on laisse voir les 3 coches */
  const ok=r.filter(x=>x.status==='fulfilled').map(x=>x.value);if(!ok.length)throw r[0].reason;
  S.img.kids=ok.map(x=>x.img);S.kidCheck=ok.map(x=>x.st);if(ok.length<3)toast(ok.length+' photo'+(ok.length>1?'s':'')+' sur 3');return S.img.kids[0]}
const studioOn=()=>$('#v-studio').classList.contains('on');
document.addEventListener('click',e=>{
  if(!studioOn())return;
  const t=e.target.closest('button');if(!t)return;
  if(/^(do[A-Z]|qzDone)/.test(t.id))lastBtn=t.id;
  if(t.id==='errRetry'){const r=genErr&&genErr.retry;if(r)r();return}
  if(t.id==='errClose'){genErr=null;renderStudio();return}
  if(t.id==='genSee'){if(pProg&&pProg.see)pProg.see();return}
  if(t.id==='genStop'){HKGen.cancel();return}
  if(t.id==='modGo'||t.id==='modX'){modOn=t.id==='modGo'?!modOn:false;renderStudio();const m=$('#modBox');if(m)m.scrollIntoView({block:'start',behavior:'smooth'});return}
  if(t.id==='wlGo'){const v=($('#wlMail')||{}).value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){toast('Vérifie ton e-mail');$('#wlMail').focus();return}
    const l=store.get('hk1_adult',[]);l.push({mail:v,cm:S.height,at:Date.now()});store.set('hk1_adult',l);
    if(C.CONTACT.email){if(ADU){location.href=`mailto:${C.CONTACT.email}?subject=${encodeURIComponent('Tenue adulte : me prévenir')}&body=${encodeURIComponent('Prévenez-moi quand les commandes adultes ouvrent. Mon e-mail : '+v)}`;return}
      location.href=`mailto:${C.CONTACT.email}?subject=${encodeURIComponent('Tailles adultes : me prévenir')}&body=${encodeURIComponent('Pilote de '+S.height+' cm. Mon e-mail : '+v)}`;return}
    t.closest('.wl').innerHTML='<p class="note" style="margin:0">C’est noté sur cet appareil. Site en démonstration : l’envoi d’e-mails n’est pas encore branché.</p>';return}
  if(t.dataset.go!==undefined){if(!t.disabled){S.tryFrom=+t.dataset.from||0;go(+t.dataset.go)}return}
  if(t.id==='backBtn'){if(S.step>0)go(S.step===4&&S.tryFrom||S.step-1);return}
  if(t.id==='kidAdd'){$('#kidFile').click();return}
  if(t.dataset.tgo){$('#stepBox .nav2 .dup').click();return}
  if(t.dataset.tman){if(!S.bikeOk){toast('Coche l’accord pour les photos de la moto');$('#bikeOk').focus();return}S.tryMode='man';S.tryPick=true;tryNew=true;save();renderStudio();$('#doKid').click();return}
  if(t.id==='rsGo'){$('#resume').innerHTML='';return}
  if(t.id==='rsNew'||t.id==='newBtn'){askNew('Commencer une nouvelle tenue ?','Commencer une nouvelle tenue',t.id==='newBtn'&&hasDraft()).then(ok=>{if(!ok)return;$('#resume').innerHTML='';newKit()});return}
  const ch=t.closest('.chips');if(ch&&ch.dataset.key&&t.dataset.v){const k=ch.dataset.key,v=t.dataset.v;S[k]=S[k].includes(v)?S[k].filter(x=>x!==v):S[k].concat(v);save();renderStudio();return}
  if(t.dataset.quick){S.retouch=(S.retouch.trim()?S.retouch.trim()+'. ':'')+t.dataset.quick;save();renderStudio();return}
  if(t.dataset.sw){const L=propList(),k=L.indexOf(S.choice)+(+t.dataset.sw);if(L[k]!==undefined)swipeTo(L[k],true);return}
  if(t.dataset.p){const i=+t.dataset.p;if($('#swipe')){swipeTo(i,true)}else{selectProp(i);renderStudio()}return}
  const allF=v=>FEL.forEach(([k])=>S.fonts[k]=v);
  if(t.dataset.fmode!==undefined){S.fontSame=t.dataset.fmode==='1';if(S.fontSame){allF(S.fonts[fTab]);toast('Même police partout')}S.gen.kid=false;save();renderStudio();return}
  if(t.dataset.font){if(S.fontSame)allF(t.dataset.font);else S.fonts[fTab]=t.dataset.font;S.gen.kid=false;save();const y=$('#fgrid').scrollTop;renderStudio();$('#fgrid').scrollTop=y;return}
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
    runGen(MS.prop,async real=>{keepImg=kp;try{await genProps(real)}finally{keepImg=null}S.gen.prop=true;S.gen.kid=false;S.step=1;S.max=Math.max(S.max,1);S.fb='ask'});return}
  if(t.dataset.ver!==undefined){const k=+t.dataset.ver,V=S.vers[S.choice]||[];if(!V[k])return;S.vcur[S.choice]=k;S.img.base=V[k];S.img.props[S.choice]=V[k];S.gen.kid=false;save();renderStudio();toast(k?'Retour à la version '+(k+1):'Retour à la version originale');return}
  if(t.dataset.rmr!==undefined){S.rPhotos.splice(+t.dataset.rmr,1);save();renderStudio();return}
  if(t.dataset.rmi!==undefined){if(t.dataset.rmi==='d')S.demoInspo=false;else S.photos.splice(+t.dataset.rmi,1);save();renderStudio();return}
  if(t.dataset.rmb!==undefined){bikes.splice(+t.dataset.rmb,1);tryNew=true;renderStudio();return}
  if(t.dataset.bike){S.bikeMode=t.dataset.bike;tryNew=true;save();renderStudio();return}
  if(t.dataset.rmk!==undefined){kids.splice(+t.dataset.rmk,1);tryNew=true;renderStudio();return}
  if(t.dataset.rms!==undefined){const x=S.sponsors.splice(+t.dataset.rms,1)[0];if(x)Object.keys(S.adj).forEach(k=>k.startsWith('sp:'+x.id+'|')&&delete S.adj[k]);if(x)HKPreuves.retirer(x);S.gen.kid=false;save();renderStudio();return}
  if(t.id==='useHint'){S.size=S.pSize=S.vSize=sizeFor(S.height);S.glove=gloveFor(S.size);save();renderStudio();return}
  if(t.id==='sibAdd'){if(S.sibs.length>=MAX_SIB)return;S.sibs.push({name:'',num:'',size:S.size});save();renderStudio();setTimeout(()=>{const n=$$('[data-sib="name"]').pop();if(n){n.focus();n.scrollIntoView({block:'center',behavior:'smooth'})}},30);return}
  if(t.dataset.sibrm!==undefined){S.sibs.splice(+t.dataset.sibrm,1);save();renderStudio();return}
  if(t.id==='giftApply'){const c=(($('#giftCode')||{}).value||'').trim().toUpperCase();S.gift=c;save();if(!c){renderStudio();return}const v=window.HKGift?HKGift.value(c):0;toast(v?`Carte cadeau de ${eur(v)} appliquée`:'Code de carte cadeau inconnu');if(!v)S.gift='';save();renderStudio();return}
  if(t.dataset.cmode!==undefined){S.copy=t.dataset.cmode==='1';qz=null;save();renderStudio();return}
  if(t.id==='doCopy'){if(!credit())return;if(!S.photos.length){toast('Ajoute une photo ou un fichier de la tenue');return}runGen(MS.copy,async real=>{await genCopy();S.gen.prop=true;S.gen.kid=false;S.step=1;S.max=Math.max(S.max,1)});return}
  if(t.id==='doProp'){if(!credit())return;if(!S.photos.length&&!S.text.trim()&&!S.themes.length){mesure('bloque','aucune-idee-donnee');toast('Ajoute une photo, écris une idée ou touche un thème');$('#inText').focus();return}runGen(MS.prop,async real=>{await genProps(real);S.gen.prop=true;S.gen.kid=false;S.step=1;S.max=Math.max(S.max,1)});return}
  if(t.id==='doRetouch'){const r=S.retouch.trim(),cols=S.rCols.slice(),rp=S.rPhotos.slice();if(!r&&!cols.length&&!rp.length){$('#retouch').focus();toast('Ajoute une photo, une couleur ou dis ce qu’il faut changer');return}if(!credit())return;runGen(MS.ret,async()=>doRetouch(r,cols,rp));return}
  if(t.dataset.try){S.tryMode=t.dataset.try;tryNew=true;S.tryPick=true;save();renderStudio();return}
  if(t.dataset.man){S.man[t.dataset.man]=t.dataset.v;tryNew=true;save();renderStudio();return}
  if(t.id==='dlKid'){dlKid();return}
  if(t.id==='delKid'){kids=[];bikes=[];S.img.kid=null;S.img.kids=[];S.img.kidKit=null;S.gen.kid=false;save();renderStudio();toast('Photos supprimées de cet appareil');return}
  if(t.id==='doKid'){const ph=S.tryMode==='photo';if(ph&&!S.kidConsent){toast('Coche l’accord parental pour continuer');$('#kidConsent').focus();return}if(ph&&HKGen.isReal()&&!S.demoImgs&&!kids.length){toast('Ajoute 2 ou 3 photos');return}if(!ph&&bikes.length&&!S.bikeOk){toast('Coche l’accord pour les photos de la moto');$('#bikeOk').focus();return}if(!credit())return;runGen(MS.kid,async real=>{const kit=await LAY.ready();S.img.kids=[];S.img.kid=real&&!S.demoImgs?await genKid(kit):'img/kid.jpg';S.img.kidKit=kit;S.img.kidMode=S.tryMode;S.img.kidKey=LAY.key();S.gen.kid=true;tryNew=false});return}
  if(t.id==='toPay'){const w=sizeIssue();if(w){mesure('bloque','taille-manquante');toast(w.msg);const f=w.id?$('#'+w.id):w.sib?$$(`[data-sib="${w.sib[0]}"]`)[w.sib[1]]:null;if(f){f.scrollIntoView({block:'center',behavior:'smooth'});f.focus({preventScroll:true})}return}go(6);return}
  if(t.id==='pay')pay();
});
const refreshPreview=()=>$$('#fgrid .fnt span').forEach(x=>x.textContent=elTxt(S,fTab).slice(0,fTab==='num'?3:9));
document.addEventListener('input',e=>{if(!studioOn())return;const t=e.target,id=t.id;
  if(id==='inText')S.text=t.value;if(id==='copyNote')S.copyNote=t.value;if(id==='retouch')S.retouch=t.value;
  if(id==='name'){S.name=t.value;refreshPreview()}
  if(id==='last'){S.last=t.value;refreshPreview()}
  if(id==='brand'){S.brand=t.value;refreshPreview()}
  if(id==='num'){t.value=t.value.replace(/\D/g,'');S.num=t.value;refreshPreview()}
  if(id==='height')S.height=t.value;
  if(t.dataset.sib==='name')S.sibs[+t.dataset.i].name=t.value;if(t.dataset.sib==='num'){t.value=t.value.replace(/\D/g,'');S.sibs[+t.dataset.i].num=t.value}
  if(t.dataset.meas)S.meas[t.dataset.meas]=t.value;
  if(id==='invRs')S.inv.rs=t.value;if(id==='invTva')S.inv.tva=t.value;
  if(id==='mail')S.mail=t.value.trim();if(id==='spSign'){S.spSign=t.value;if(S.spRights){S.spRights=false;S.spAt=0;const c=$('#spRights');if(c)c.checked=false}}
  if(id.startsWith('a_')&&id!=='a_country')S.addr[id.slice(2)]=t.value;
  save()});
document.addEventListener('change',e=>{if(!studioOn())return;const t=e.target;
  if(t.dataset.pc){S.pieces=t.checked?S.pieces.concat(t.dataset.pc):S.pieces.filter(x=>x!==t.dataset.pc);S.pieces.sort((a,b)=>PIECES.findIndex(p=>p[0]===a)-PIECES.findIndex(p=>p[0]===b));save();renderStudio()}
  if(t.id==='size'){S.size=t.value;if(!S.pSize)S.pSize=t.value;if(!S.vSize)S.vSize=t.value;S.glove=gloveFor(t.value);save();renderStudio()}
  if(t.id==='pSize'||t.id==='vSize'){S[t.id]=t.value;save();renderStudio()}
  if(t.dataset.sib==='size'){S.sibs[+t.dataset.i].size=t.value;save()}
  if(t.id==='express'){S.express=t.checked;save();renderStudio()}
  if(t.id==='glove'){S.glove=t.value;save()}
  if(t.id==='height'){const h=tooSmall(S.height)?null:sizeFor(S.height);/* hors tailles enfant : on retire toute taille choisie avant */if(h||S.height!==''){S.size=S.pSize=S.vSize=h||'';S.glove=gloveFor(h)}save();renderStudio()}
  if(t.id==='spRights'){if(t.checked&&!S.spSign.trim()){t.checked=false;toast('Écris d’abord ton prénom et ton nom');$('#spSign').focus();return}S.spRights=t.checked;S.spAt=t.checked?Date.now():0;save()}
  if(t.id==='kidConsent'){S.kidConsent=t.checked;save()}
  if(t.id==='bikeOk'){S.bikeOk=t.checked;save()}
  if(t.id==='bikeFile'){addBikes([...t.files]);t.value=''}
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
  if(ev==='drop'){const f=[...e.dataTransfer.files];({in:addPhotos,rin:addRPhotos,sp:addLogos,kid:addKids,bike:addBikes})[d.dataset.kind](f)}});
function readImg(file,max,png){return new Promise((res,rej)=>{const fr=new FileReader();fr.onerror=rej;fr.onload=()=>{const im=new Image();im.onerror=rej;im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);let tr=false;try{const d=x.getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=16)if(d[i]<250){tr=true;break}}catch(e){}res({src:png?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.8),tr})};im.src=fr.result};fr.readAsDataURL(file)})}
/* un PDF ou une vidéo n'est jamais ignoré sans rien dire. Certains Android ne donnent pas le type du fichier : on se fie alors à son nom */
const isImg=f=>{const ok=f.type?f.type.startsWith('image/'):/\.(jpe?g|png|webp|gif|heic|heif|avif|svg|bmp)$/i.test(f.name);if(!ok)toast('Il faut une image : une photo, une capture ou un logo (JPG ou PNG)');return ok};
async function addRPhotos(fs){for(const f of fs){if(!isImg(f))continue;if(S.rPhotos.length>=4){toast('4 photos maximum par retouche');break}try{S.rPhotos.push((await readImg(f,800,false)).src)}catch(e){toast('Impossible de lire '+f.name)}}save();renderStudio()}
async function addPhotos(fs){for(const f of fs){if(!isImg(f))continue;if(S.photos.length>=4){toast('4 photos maximum');break}try{S.photos.push((await readImg(f,800,false)).src)}catch(e){toast('Impossible de lire '+f.name)}}save();renderStudio()}
/* le fichier du parent est gardé (réduit au-delà de 1200 px, fond blanc retiré, « Remettre le fond » le rend), avec son identifiant et ses emplacements */
async function addLogos(fs){for(const f of fs){if(!isImg(f))continue;try{const r=await readImg(f,1200,true),used=new Set(LAY.wanted(S).filter(x=>x.sp).map(x=>x.z)),z=SPOTS.find(q=>!used.has(q)),id=newId(),cut=r.tr?null:await autoCut(r.src);S.sponsors.push(Object.assign({id,name:f.name.replace(/\.[^.]+$/,'').replace(/[-_]+/g,' ').slice(0,24),src:cut||r.src,ok:r.tr||!!cut,spots:z?[z]:[],k:1},cut?{src0:r.src}:null));S.sel='sp:'+id;S.selZ=null;await HKPreuves.examiner(S.sponsors[S.sponsors.length-1])}catch(e){toast('Impossible de lire '+f.name)}}S.gen.kid=false;save();renderStudio()}
async function addKids(fs){for(const f of fs){if(!isImg(f))continue;if(kids.length>=3){toast('3 photos suffisent');break}try{kids.push((await readImg(f,500,false)).src)}catch(e){toast('Impossible de lire '+f.name)}}tryNew=true;renderStudio()}
async function addBikes(fs){for(const f of fs){if(!isImg(f))continue;if(bikes.length>=3){toast('3 photos suffisent');break}try{bikes.push((await readImg(f,900,false)).src)}catch(e){toast('Impossible de lire '+f.name)}}tryNew=true;renderStudio()}

/* ---------- paiement ---------- */
async function shopPay(){if(!S.cgv){mesure('bloque','conditions-pas-cochees');toast('Coche la vérification avant de payer');$('#cgv').focus();return}
  const ov=$('#payov');ov.classList.add('on');$('#payB').style.width='70%';$('#payS').textContent='On enregistre ta tenue, puis on ouvre le paiement';
  try{await HKCheckout.start()}catch(e){console.error('Paiement Shopify',e);mesure('bloque','paiement-pas-ouvert');ov.classList.remove('on');toast('Le paiement n’a pas pu s’ouvrir. Rien n’a été débité, ta tenue est gardée : réessaie dans un instant.')}}
/* retour arrière depuis Shopify : iOS réaffiche la page telle quelle, on retire l'écran d'attente */
addEventListener('pageshow',e=>{if(e.persisted)$('#payov').classList.remove('on')});
function pay(){if(!HKVeste.ready()||!HKPreuves.signee())return;if(shopOn()){shopPay();return}const a=S.addr,need=[['a_first',a.first,'ton prénom'],['a_last',a.last,'ton nom'],['a_line',a.line,'l’adresse'],['a_zip',a.zip,'le code postal'],['a_city',a.city,'la ville']];
  for(const[id,v,l]of need)if(!String(v).trim()){toast('Indique '+l);$('#'+id).focus();return}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(S.mail||'')){toast('Indique un e-mail valide : ta maquette y sera envoyée');$('#mail').focus();return}
  if(S.inv.on&&!S.inv.rs.trim()){toast('Indique la raison sociale');$('#invRs').focus();return}
  if(!S.cgv){mesure('bloque','conditions-pas-cochees');toast('Coche la vérification avant de payer');$('#cgv').focus();return}
  const ov=$('#payov'),b=$('#payB');ov.classList.add('on');let k=0;const msgs=['Connexion à la banque (simulé)','Validation 3-D Secure (simulé)','Paiement accepté'];
  const iv=setInterval(()=>{k++;b.style.width=Math.min(100,k*5)+'%';$('#payS').textContent=msgs[Math.min(2,Math.floor(k/7))];if(k>=20){clearInterval(iv);ov.classList.remove('on');b.style.width='0';newOrder()}},90)}

/* ---------- commandes ---------- */
const OST=['Payée','Envoyée à l’atelier','Maquette en préparation','Maquette à valider','En fabrication','Expédiée','Livrée'];
let orders=store.get('hk1_orders',null),sel=null;const timers={};
const saveO=()=>{const strip=all=>orders.map((o,i)=>Object.assign({},o,{cfg:Object.assign({},o.cfg,{photos:[],rPhotos:[],vers:{},vcur:{},img:all||i<3?o.cfg.img:{},sponsors:o.cfg.sponsors.filter(s=>!s.src||s.src.length<4000)})}));if(!store.set('hk1_orders',strip(true)))store.set('hk1_orders',strip(false))};
const nextId=()=>{const n=store.get('hk1_seq',1)+1;store.set('hk1_seq',n);return C.ORDER_PREFIX+String(n).padStart(C.ORDER_DIGITS,'0')};
const spOf=c=>(c.demoSp?DEMO_SP:[]).concat(c.sponsors||[]);
const revLeft=o=>C.MAX_BAT_REVISIONS-o.rev;

/* fiche atelier (pièces, textes exacts, logos), sans les coordonnées : sert au mail et à la commande Shopify */
function orderSheet(c){const sp=spOf(c),L=[];
  L.push(`PIÈCES ET TAILLES`);c.pieces.forEach(k=>L.push(`- ${piece(k)[1]} : ${ADU?'Adulte ':''}${szOf(c,k)}`));if(c.height)L.push(`  (enfant de ${c.height} cm)`);
  const ms=c.meas||{},mt=[['chest','tour de poitrine'],['waist','tour de taille'],['inseam','entrejambe'],['arm','longueur du bras'],['hand','longueur de la main']].filter(([k])=>ms[k]).map(([k,l])=>`${l} ${ms[k]} cm`);if(mt.length)L.push(`  Mensurations données par le parent : ${mt.join(', ')}. Merci de vérifier la taille.`);
  if(c.express&&EXP)L.push(`  EXPRESS payé : ${EXP.days} jours plus tôt.`);
  sibsOf(c).forEach((x,i)=>L.push(`- Tenue ${i+2}, même design : prénom « ${x.name.trim().toUpperCase()} », numéro ${x.num||'—'}, taille ${ADU?'Adulte ':''}${x.size} (mêmes pièces)`));
  L.push(``,`TEXTES EXACTS (respecter l'orthographe)`);
  L.push(...laySheet(c));
  L.push(...HKVeste.sheet(c));
  L.push(``,`LOGOS SPONSORS (fichiers séparés en PJ)`);if(sp.length)L.push('  Imprimer le contour ou le fond visible autour des logos sur la maquette.');if(sp.length){sp.forEach((s,i)=>L.push(`- Logo ${i+1} : ${s.name} · ${spotsOf(s).join(', ')||'pas encore placé'}${HKPreuves.couleur(s)}${s.ok?'':' · fond opaque, à détourer'}`));L.push(c.spSign?`  Autorisation des sponsors déclarée et signée par ${c.spSign.trim()}${c.spAt?' le '+fmt(c.spAt):''}.`:'  Autorisation des sponsors cochée (exemple de démo).')}else L.push('- aucun');
  L.push(...HKPreuves.fiche(c));
  return L}
/* le mail envoyé automatiquement à l'atelier */
function orderMail(o){const c=o.cfg,first=(c.name||'').trim()||'pilote',sp=spOf(c),t=total(c);
  const att=[`${o.id}_tenue-studio.jpg`,`${o.id}_visuel-HD_face.png`,`${o.id}_visuel-HD_dos.png`,`${o.id}_visuel-HD_manches.png`].concat(sp.map((s,i)=>`${o.id}_logo-${i+1}_${slug(s.name)||'sponsor'}.png`)).concat([`${o.id}_fiche-recap.pdf`]);
  const L=[];
  L.push(`Bonjour,`,``,`Voici une nouvelle commande, à fabriquer à l'unité.`,`Merci de nous répondre à ce mail avec la maquette finale en PDF, en gardant le numéro ${o.id} dans l'objet.`,``);
  L.push(`— COMMANDE ${o.id} —`,`Date : ${fmt(o.created)}`,`Design : proposition « ${c.propLabel||PROPS[c.choice].name} »${c.retouches&&c.retouches.length?' + retouches : '+c.retouches.join(' / '):''}`,``);
  L.push(...orderSheet(c));
  L.push(``,`LIVRAISON`,`Chez MAAX, à l'adresse habituelle : on contrôle la tenue, puis on l'envoie au client.`);
  if(c.race)L.push(``,`Course prévue le ${fmtDay(c.race)} : merci d'envoyer la maquette finale au plus vite.`);
  L.push(``,`Pièces jointes : ${att.length} fichiers (visuels HD face, dos, manches, logos, fiche récap).`,``,`Merci !`,`${C.SITE||C.BRAND}`);
  return{from:C.SHOP_EMAIL,to:C.SUPPLIER_EMAIL,subject:`[${o.id}] Nouvelle commande · ${first}${c.wantNum?' #'+c.num:''} · taille ${c.size}`,body:L.join('\n'),att,total:t.tot}}
const followMail=(o,kind,txt)=>({from:C.SHOP_EMAIL,to:C.SUPPLIER_EMAIL,subject:kind==='fix'?`Re: [${o.id}] Correction de la maquette finale V${o.v-1}`:`Re: [${o.id}] Maquette finale V${o.v} validée : lancer la fabrication`,
  body:kind==='fix'?`Bonjour,\n\nLe parent demande une correction sur la maquette finale V${o.v-1} (correction ${o.rev}/${C.MAX_BAT_REVISIONS}) :\n« ${txt} »\n\nMerci de renvoyer la maquette finale V${o.v} en PDF en répondant à ce mail.\n\n${C.SITE||C.BRAND}`:`Bonjour,\n\nLe parent a validé la maquette finale V${o.v}. Vous pouvez lancer la fabrication de la commande ${o.id} (${D.fabMin} à ${D.fabMax} jours), puis l'expédier chez MAAX.\nMerci de nous transmettre le numéro de suivi en réponse à ce mail.\n\n${C.SITE||C.BRAND}`,att:[]});
const mailHTML=(m,open)=>`<details class="mailv"${open?' open':''}><summary><span class="mh"><small>De : ${esc(m.from)} · À : ${esc(m.to)}</small><b>${esc(m.subject)}</b></span></summary>
  ${m.att&&m.att.length?`<div class="pj">${m.att.map(f=>`<span>${/\.pdf$/.test(f)?'PDF':'PNG'} · ${esc(f)}</span>`).join('')}</div>`:''}<pre>${esc(m.body)}</pre>
  <div class="mact"><button type="button" class="btn g sm nx" data-copy>Copier le mail</button><a class="btn g sm nx" href="mailto:${encodeURIComponent(m.to)}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body)}">Ouvrir dans ma messagerie</a></div></details>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(!b)return;const pre=b.closest('.mailv').querySelector('pre'),sub=b.closest('.mailv').querySelector('.mh b').textContent;
  const txt='Objet : '+sub+'\n\n'+pre.textContent;(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>toast('Mail copié'),()=>toast('Copie impossible sur ce navigateur'))});

function seed(){const t=Date.now()-36e5*30,cfg=Object.assign(clone(DEF),{size:'10 ans',pSize:'10 ans',vSize:'10 ans',glove:GLOVES[3],name:'Noah',num:'24',pos:clone(POS_DEF),fonts:{first:'racing',num:'racing'},wantName:true,wantNum:true,demoSp:true,text:'Miami néon',gen:{prop:true,txt:true,sp:true},addr:{first:'Camille',last:'Leroy',line:'12 rue des Pilotes',zip:'77000',city:'Melun',country:'FR',phone:''},mail:'parent@exemple.fr',spRights:true,height:'140'});
  const o={id:C.ORDER_PREFIX+'1'.padStart(C.ORDER_DIGITS,'0'),demo:true,created:t,step:3,v:1,rev:0,cfg,log:[]};
  o.log=[{w:'sys',t,m:`Paiement reçu : ${eur(total(cfg).tot)}.`},{w:'sys',t:t+6e4,m:'Commande envoyée automatiquement par mail à l’atelier.',mail:orderMail(o)},{w:'at',t:t+36e5*4,m:'Bien reçu, on prépare ta maquette finale.'},{w:'at',t:t+36e5*26,m:'Maquette finale en PDF en pièce jointe. Merci de vérifier l’orthographe du prénom et les logos.'}];return o}
if(!orders||!orders.length){orders=[seed()];saveO()}
async function newOrder(){const t=Date.now(),cfg=clone(S);cfg.genDed=total(S).gen;if(cfg.genDed){const cr=Object.assign({used:0,paid:0},store.get('hk1_cred',{}));cr.deducted=(cr.deducted||0)+cfg.genDed;store.set('hk1_cred',cr)}Object.assign(cfg,{photos:[],rPhotos:[],vers:{},vcur:{}});/* sinon chaque commande pèse des Mo et la suivante ne tient plus dans le navigateur */cfg.propLabel=propName(S.choice);const fin=await LAY.ready();let small=fin;try{if(fin&&/^data:/.test(fin))small=await HKGen.shrink(fin,640,.82)}catch(e){}cfg.img={final:small};const o={id:nextId(),created:t,step:1,v:1,rev:0,cfg,log:[]};
  o.log.push({w:'sys',t,m:`Paiement reçu : ${eur(total(cfg).tot)} (simulé).`});
  o.log.push({w:'sys',t,m:'Commande envoyée automatiquement par mail à l’atelier.',mail:orderMail(o)});
  orders.unshift(o);saveO();sel=o.id;
  S=Object.assign(clone(DEF),{addr:clone(S.addr),mail:S.mail});save();
  location.hash='merci/'+o.id}
function adv(o,why){if(o.step>=OST.length-1)return;o.step++;const t=Date.now();if(why)o.log.push({w:'me',t,m:why});
  const M={2:['at','Bien reçu ! On prépare ta maquette finale.'],3:['at',`Maquette finale${o.v>1?' (version '+o.v+')':''} en PDF en pièce jointe. Merci de vérifier avant fabrication.`],4:['sys',`Maquette finale validée. Fabrication lancée : ${D.fabMin} à ${D.fabMax} jours.`],5:['at',`Tenue terminée, partie de l’atelier. Elle arrive chez toi dans ${D.shipMin+D.homeMin} à ${D.shipMax+D.homeMax} jours.`],6:['sys','Colis livré. Bonne course !']};
  if(o.step===4)o.valide=t;
  if(o.step===5)o.tn='LP'+Math.floor(1e8+Math.random()*9e8)+'PK';
  const m=M[o.step];if(m)o.log.push({w:m[0],t,m:m[1],mail:o.step===4?followMail(o,'ok'):undefined});saveO();if($('#v-suivi').classList.contains('on'))renderOrders();if($('#v-atelier').classList.contains('on'))renderAtelier()}
function auto(o){if(timers[o.id]||o.step<1||o.step>2)return;timers[o.id]=setTimeout(()=>{timers[o.id]=null;adv(o);auto(o)},o.step===1?2500:4000)}

function renderMerci(id){const o=orders.find(x=>x.id===id);if(!o){location.hash='suivi';return}const c=o.cfg;
  $('#merci').innerHTML=`<span class="tag">Commande ${esc(o.id)}</span><h2 style="margin-top:14px">Merci&nbsp;! La tenue de ${esc((c.name||'ton pilote').trim())} est lancée.</h2>
  <p class="sub">Paiement reçu. Ta commande vient de partir automatiquement chez l'atelier, qui prépare ta maquette finale. Tu la recevras à <b>${esc(c.mail)}</b>.</p>
  <div class="box"><div class="frise"><div class="ok"><b>Payée</b><span>✓</span></div><div class="ok"><b>Envoyée à l'atelier</b><span>✓</span></div><div><b>Maquette finale</b><span>${batTxt()||'en préparation'}</span></div><div><b>Réception</b><span>${afterTxt(c.express)} après ta validation</span></div></div></div>
  <div class="box"><span class="lbl">Le mail reçu par l'atelier</span>${mailHTML(o.log.find(l=>l.mail).mail,true)}<p class="note" style="margin:0">Démo : le mail n'est pas réellement envoyé.</p></div>
  <div class="nav2"><a class="btn g sm nx" href="#studio">Créer une autre tenue</a><a class="btn" href="#suivi">Suivre ma commande</a></div>`;
  auto(o)}

function renderOrders(){
  if(!sel||!orders.find(o=>o.id===sel))sel=orders[0].id;
  $('#olist').innerHTML=orders.map(o=>`<button type="button" class="oi${o.id===sel?' on':''}" data-o="${o.id}"><img src="${thumbOf(o.cfg)}" alt=""><div><b>${esc(o.cfg.wantName?o.cfg.name:'Sans prénom')} ${o.cfg.wantNum?'#'+esc(o.cfg.num):''}</b><small>${o.id}${o.demo?' (exemple)':''} · ${OST[o.step]}</small></div></button>`).join('');
  const o=orders.find(x=>x.id===sel),c=o.cfg;let body='';
  if(o.step<3)body=`<h3>${o.step===2?'L’atelier prépare ta maquette finale':'Envoi à l’atelier…'}</h3><p class="eta" style="margin:0">Tu recevras ta tenue <b>${afterTxt(c.express)} après ta validation</b></p><p style="color:#d8cdbf">L'atelier a reçu par mail la commande ${o.id} : les visuels HD (face, dos, manches), chaque logo en fichier séparé et la fiche récap. Il prépare les panneaux pour l'impression et t’envoie ta maquette finale en PDF.</p><div class="bar"><i style="width:${o.step===2?60:25}%"></i></div>`;
  else if(o.step===3)body=`<h3>Ta maquette finale est arrivée${o.v>1?' (version '+o.v+')':''}</h3><p class="note" style="margin:0">Reçu de l’atelier en PDF · <a href="img/bat.jpg" target="_blank" rel="noopener">Ouvrir le PDF</a> (démo : image)</p><img class="batimg" src="img/bat.jpg" alt="Maquette finale : la tenue à plat"><div class="two"><figure style="margin:0"><img src="${thumbOf(c)}" alt="La tenue validée dans le studio"><figcaption class="note">Ta tenue dans le studio</figcaption></figure><p class="note">Démo : la maquette affichée est un exemple. En vrai, c’est le PDF envoyé par l’atelier pour ta tenue.</p></div>
    <div class="two"><div class="chk"><b>À vérifier</b><ul><li>Prénom : <b>${c.wantName?esc(c.name.trim().toUpperCase()):'aucun'}</b></li><li>Numéro : <b>${c.wantNum?esc(c.num):'aucun'}</b></li><li>Polices : ${esc(fontsTxt(c))}</li><li>Taille : <b>${esc(c.size)}</b>${c.pieces.includes('pantalon')?' · pantalon <b>'+esc(c.pSize||c.size)+'</b>':''}${hasVest(c)?' · veste <b>'+esc(c.vSize||c.size)+'</b>':''}${c.pieces.includes('gants')?' · gants '+esc(c.glove.split(' ')[0]):''}</li>${sibsOf(c).map((x,i)=>`<li>Tenue ${i+2} : <b>${esc(x.name.trim().toUpperCase())}</b> #${esc(x.num||'—')} · ${esc(x.size)}</li>`).join('')}<li>${spOf(c).length} logo${spOf(c).length>1?'s':''} sponsor${spOf(c).length>1?'s':''}</li></ul></div>
    <div><button class="btn" type="button" id="ok">Oui, on fabrique</button>
    ${revLeft(o)>0?`<label class="f" style="margin-top:16px">Demander une correction <textarea id="req" placeholder="ex. Le logo Turbo Garage un peu plus grand."></textarea></label><button class="btn g sm" type="button" id="fix" style="margin-top:8px">Envoyer la correction</button><p class="note">${revLeft(o)===C.MAX_BAT_REVISIONS?`Un détail à changer ? On la corrige, jusqu’à ${C.MAX_BAT_REVISIONS} fois, gratuitement`:`Tu peux encore demander ${revLeft(o)} correction${revLeft(o)>1?'s':''} gratuite${revLeft(o)>1?'s':''}`}.</p>`
      :`<p class="note" style="margin-top:14px">Tes ${C.MAX_BAT_REVISIONS} corrections gratuites sont faites. Si la maquette ne te convient toujours pas, <a href="mailto:${esc(C.SHOP_EMAIL)}?subject=${encodeURIComponent('['+o.id+'] Maquette finale')}">écris-nous</a> : on trouve une solution ou on te rembourse.</p>`}</div></div>`;
  else if(o.step===4)body=`<h3>En fabrication</h3><p style="color:#d8cdbf">Impression par sublimation, découpe, couture et contrôle qualité, d’après la maquette que tu as validée. Compte ${D.fabMin} à ${D.fabMax} jours, puis l’envoi groupé et la livraison.</p><p class="eta" style="margin:0">Réception estimée <b>${etaTxt(o.valide,c.express)}</b></p><div class="bar"><i style="width:55%"></i></div>`;
  else if(o.step===5)body=`<h3>Expédiée</h3><div class="two"><div><span class="lbl">Suivi</span><p class="d" style="font-size:30px">${esc(o.tn)}</p></div><div><span class="lbl">Livraison estimée</span><p class="d" style="font-size:30px">${D.shipMin+D.homeMin} à ${D.shipMax+D.homeMax} jours</p></div></div><p class="note">Numéro et transporteur fictifs.</p>`;
  else body=`<h3>Livrée. Bonne course ${esc((c.name||'').trim())}&nbsp;!</h3><img src="img/hero.jpg" alt=""><div><a class="btn" href="#studio">Créer une autre tenue</a></div>`;
  $('#odetail').innerHTML=`<div class="card"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:end"><div><span class="note">Commande ${o.id}${o.demo?' (exemple)':''} · ${fmt(o.created)}</span><h2 style="font-size:42px">${esc(c.wantName?c.name:'Sans prénom')} ${c.wantNum?'#'+esc(c.num):''}</h2></div><span class="d" style="font-size:30px">${eur(total(c).tot)}</span></div>
    <div class="tl">${OST.map((s,i)=>`<div class="${i<o.step?'done':i===o.step?'cur':''}">${s}</div>`).join('')}</div>${body}
    <div><span class="lbl">Historique et échanges avec l’atelier</span><div class="log" style="margin-top:8px">${o.log.map(l=>`<div class="msg ${l.w}"><small>${l.w==='at'?'Atelier':l.w==='me'?'Toi':'Suivi'} · ${fmt(l.t)}</small>${esc(l.m)}${l.mail?mailHTML(l.mail,false):''}</div>`).join('')}</div></div>
    <div class="demo" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">Démo : <button class="btn sm" type="button" id="nextSt" ${o.step>=OST.length-1||o.step===3?'disabled':''}>Simuler l’étape suivante</button><a href="#atelier">Voir la boîte mail de l’atelier</a></div></div>`;
  const g=id=>document.getElementById(id);
  g('nextSt').addEventListener('click',()=>{clearTimeout(timers[o.id]);timers[o.id]=null;adv(o)});
  g('ok')&&g('ok').addEventListener('click',()=>{adv(o,`Maquette finale${o.v>1?' (version '+o.v+')':''} validée.`);toast('C’est validé, fabrication lancée')});
  g('fix')&&g('fix').addEventListener('click',()=>{const r=g('req').value.trim();if(!r){g('req').focus();toast('Décris la correction');return}o.rev++;o.v++;o.step=2;const t=Date.now();
    o.log.push({w:'me',t,m:`Correction ${o.rev}/${C.MAX_BAT_REVISIONS} demandée : ${r}`});o.log.push({w:'sys',t,m:'Correction transmise automatiquement à l’atelier.',mail:followMail(o,'fix',r)});saveO();renderOrders();auto(o)});
  auto(o);
}
$('#olist').addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(b){sel=b.dataset.o;renderOrders()}});

function renderAtelier(){
  $('#atList').innerHTML=orders.map(o=>{const m=o.log.find(l=>l.mail).mail,f=o.log.filter(l=>l.mail).slice(1);
    return `<div class="card mail"><div class="mhead"><div><b>${esc(o.id)}${o.demo?' (exemple)':''} · ${OST[o.step]}</b><small>${o.v>1?'Maquette V'+o.v+' · ':''}${o.rev}/${C.MAX_BAT_REVISIONS} correction${o.rev>1?'s':''}</small></div>${o.step<3?`<button class="btn sm" type="button" data-bat="${o.id}">Répondre avec la maquette V${o.v} (PDF)</button>`:o.step===4?`<button class="btn sm" type="button" data-ship="${o.id}">Marquer comme expédiée</button>`:`<span class="badge g">${OST[o.step]}</span>`}</div>
      <div class="two"><img src="${thumbOf(o.cfg)}" alt="Visuel HD de la tenue"><div>${mailHTML(m,false)}${f.map(l=>mailHTML(l.mail,false)).join('')}</div></div></div>`}).join('');
}
$('#atList').addEventListener('click',e=>{const b=e.target.closest('[data-bat],[data-ship]');if(!b)return;const id=b.dataset.bat||b.dataset.ship,o=orders.find(x=>x.id===id);clearTimeout(timers[o.id]);timers[o.id]=null;
  if(b.dataset.bat){o.step=2;adv(o);toast('Maquette envoyée : le parent la valide sur le site')}else{adv(o);toast('Expédiée : le parent voit le suivi')}sel=o.id;renderAtelier()});

/* ---------- routage ---------- */
function route(){const h=(location.hash||'#accueil').slice(1),[v,arg]=h.split('/');
  /* ventes ouvertes : le suivi simulé laisse la place au vrai compte */
  if(v==='suivi'&&C.SHOPIFY.OPEN){location.replace('compte.html');return}
  /* boîte mail de l'atelier et carte cadeau : seulement simulées, donc fermées dès que les ventes sont ouvertes */
  const known=['studio','suivi','merci','clubs','cgv','mentions','contact',...(C.SHOPIFY.OPEN?[]:['atelier','cadeau'])];const view=known.includes(v)?v:'accueil';
  if(ADU&&view==='accueil'){location.replace((ENG?'adult/':'adulte/')+(h==='accueil'?'':'#'+h));return}/* l'accueil de l'adulte est sa page */
  document.body.classList.remove('autre');$$('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+view));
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
