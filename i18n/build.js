#!/usr/bin/env node
/* Fabrique la version anglaise du site dans en/ à partir du site français.
   Le français reste écrit où il est (index.html, app.js…). i18n/en.json donne la traduction de chaque phrase.
     node i18n/build.js          fabrique en/ et i18n/paires.js
     node i18n/build.js --check  vérifie que tout est traduit et que en/ est à jour (code 1 sinon)
   Une phrase française nouvelle ou modifiée sans traduction arrête le script et s'affiche : l'ajouter dans i18n/en.json.
   Dans en.json : "texts" = phrases ; "data" = choix enregistrés dans le brouillon du parent (tailles, emplacements…),
   convertis quand il change de langue ; "keep" = textes à laisser tels quels ; "files" = traduction propre à un fichier.
   ${0}, ${1}… = valeurs insérées par le code, dans l'ordre où elles apparaissent en français. */
const fs=require('fs'),path=require('path'),acorn=require('./vendor/acorn.js');
const ROOT=path.join(__dirname,'..'),OUT='en',CHECK=process.argv.includes('--check'),LIST=process.argv.includes('--list');
const D=JSON.parse(fs.readFileSync(path.join(__dirname,'en.json'),'utf8'));
const KEEP=new Set(D.keep),ALL=Object.assign({},D.texts,D.data);
/* pages et scripts traduits ; config.js reste commun aux deux langues (prix, délais), voir langueConfig() */
const PAGES=['index.html','vote.html','compte.html','commande.html','preuve.html','adulte/index.html'].filter(f=>fs.existsSync(path.join(ROOT,f)));
const SHARED=['config.js','langue.js'];
/* la page adulte a son dossier : adulte/ en français, en/adult/ en anglais */
const ADULTE='adulte/index.html',dest=f=>`${OUT}/${f.replace(/^adulte\//,'adult/')}`;
const used=new Set(),missing=new Map();
const PH=0xE000,phRe=/[\uE000-\uF8FF]/g;                                   // une valeur ${…} = un caractère privé
const isPh=c=>c>='\uE000'&&c<='\uF8FF';
const hasWord=s=>/[A-Za-zÀ-ÿ]{2}/.test(s.replace(/&[a-z]+;|&#\d+;/g,' '));
const looksFr=s=>/[À-ÿœ’«»]/.test(s)||/^\s*[A-ZÀ-Ý]?[a-zà-ÿ'’-]+(\s+\S+)+/.test(s)||/^\s*[A-ZÀ-Ý][a-zà-ÿ-]+[ .:!?…,]*$/.test(s);
const norm=s=>s.replace(/&nbsp;|\u00a0|\u202f/g,' ').replace(/\s+/g,' ').trim();

/* texte (avec valeurs numérotées) → traduction, ou null s'il n'y a rien à traduire */
function tr(raw,file,strict){
  const lead=raw.match(/^\s*/)[0],tail=raw.slice(lead.length).match(/\s*$/)[0],core=raw.slice(lead.length,raw.length-tail.length);
  if(!core)return null;
  const ph=[...core.matchAll(phRe)].map(m=>m[0]);let n=0;const key=norm(core.replace(phRe,()=>'${'+(n++)+'}'));
  const own=(D.files[file]||{})[key];
  /* un nombre écrit en dur (délais déjà posés dans index.html) : la phrase avec ${0}, ${1}… suffit, rien à retraduire quand config.js change */
  if(own===undefined&&ALL[key]===undefined&&!ph.length&&/\d/.test(key)){const nb=[];const k=key.replace(/\d+/g,x=>'${'+(nb.push(x)-1)+'}');if(ALL[k]!==undefined){used.add(k);return lead+ALL[k].replace(/\$\{(\d+)\}/g,(m,i)=>nb[i])+tail}}
  if(own===undefined&&ALL[key]===undefined&&!hasWord(core))return / :(?=\s|$)/.test(raw)&&!/[?{;]/.test(raw)?raw.replace(/ :(?=\s|$)/g,':'):null;                 // « nom : valeur » sans espace avant les deux-points
  if(own!==undefined)used.add(file+'|'+key);
  else if(ALL[key]===undefined){
    if(KEEP.has(key)){used.add(key);return null}
    if(strict||looksFr(core))missing.has(key)||missing.set(key,file);
    return null}
  else used.add(key);
  const en=own!==undefined?own:ALL[key];
  const out=en.replace(/\$\{(\d+)\}/g,(m,i)=>{if(ph[i]===undefined)throw new Error('valeur inconnue '+m+' dans : '+key);return ph[i]});
  return(lead===' '&&/^[:,.%]/.test(out)?'':lead)+out+tail}

/* morceaux traduisibles d'un fragment HTML : [début, fin, dans une balise ?] */
const ATTR=/\b(alt|title|placeholder|aria-label|content)=("([^"]*)"|'([^']*)')/g;
function pieces(s){const out=[];let i=0;
  while(i<s.length){
    if(s[i]==='<'&&/[a-z/!]/i.test(s[i+1]||'')){let j=i+1,q='';while(j<s.length&&(q||s[j]!=='>')){if(q){if(s[j]===q)q=''}else if((s[j]==='"'||s[j]==="'")&&s[j-1]==='=')q=s[j];j++}
      const tag=s.slice(i,j+1);if(!/^<meta(?![^>]*(name="description"|property="og:(title|description|image:alt)"|name="twitter:(title|description)"))/i.test(tag))for(const m of tag.matchAll(ATTR)){const v=m[3]!==undefined?m[3]:m[4],a=i+m.index+m[1].length+2;out.push([a,a+v.length])}
      i=j+1}
    else{let j=i;while(j<s.length&&!(s[j]==='<'&&/[a-z/!]/i.test(s[j+1]||'')))j++;out.push([i,j]);i=j}}
  return out}
function html(s,file,strict){let r='',at=0;for(const[a,b]of pieces(s)){const t=tr(s.slice(a,b),file,strict);if(t!==null){r+=s.slice(at,a)+t;at=b}}return r+s.slice(at)}
const isHTML=s=>/<\/?[a-z][^<]*>|<[a-z]+ [^>]*$|^[^<]*>/i.test(s)&&/[<>]/.test(s);

const IMG=/^(\.\/)?img\//;
/* un script : chaque chaîne et chaque gabarit est relu par l'analyseur, le code autour ne bouge pas */
function js(src,file){
  const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script'});
  const put=(node)=>{                                                       // → code réécrit de ce nœud
    const reps=[];
    const visit=(n,parent,key)=>{
      if(!n||typeof n.type!=='string')return;
      if(n.type==='Literal'){
        if(typeof n.value!=='string')return;
        const isKey=parent&&parent.type==='Property'&&key==='key'&&!parent.computed;
        if(isKey&&D.data[n.value]===undefined&&(D.files[file]||{})[n.value]===undefined)return;
        let v=n.value;
        if(IMG.test(v))v='../'+v.replace(/^\.\//,'');
        else{const t=isHTML(v)?html(v,file):tr(v,file);if(t!==null)v=t;v=v.replace(/(src|href)="img\//g,'$1="../img/')}
        if(v!==n.value)reps.push([n.start,n.end,quote(v,src[n.start])]);
        return}
      if(n.type==='TemplateLiteral'){
        const ex=n.expressions;if(ex.length>6000)throw new Error('gabarit trop long');
        const cooked=n.quasis.map((q,i)=>q.value.cooked+(i<ex.length?String.fromCharCode(PH+i):'')).join('');
        let t=isHTML(cooked)?html(cooked,file):tr(cooked,file);
        if(t===null)t=cooked;
        t=t.replace(/(src|href)="img\//g,'$1="../img/').replace(IMG,'../img/');
        const codes=ex.map(put);
        const out='`'+[...t].map(c=>isPh(c)?'${'+codes[c.charCodeAt(0)-PH]+'}':c==='`'||c==='\\'?'\\'+c:c).join('').replace(/\$\{/g,(m,o,all)=>m)+'`';
        reps.push([n.start,n.end,t===cooked&&codes.every((c,i)=>c===src.slice(ex[i].start,ex[i].end))?src.slice(n.start,n.end):out]);
        return}
      if(n.type==='TaggedTemplateExpression')throw new Error('gabarit étiqueté non géré dans '+file);
      if(n.type==='Property'&&!n.computed&&!n.shorthand&&n.key.type==='Identifier'&&D.data[n.key.name]!==undefined&&D.data[n.key.name]!==n.key.name&&/^[A-ZÀ-Ý]/.test(n.key.name)){used.add(n.key.name);reps.push([n.key.start,n.key.end,JSON.stringify(D.data[n.key.name])]);visit(n.value,n,'value');return}
      for(const k in n){if(k==='type'||k==='start'||k==='end'||k==='regex'||k==='raw')continue;const v=n[k];
        if(Array.isArray(v))v.forEach(x=>x&&visit(x,n,k));else if(v&&typeof v==='object'&&typeof v.type==='string')visit(v,n,k)}};
    visit(node,null,'');
    reps.sort((a,b)=>a[0]-b[0]);let r='',at=node.start;for(const[a,b,t]of reps){r+=src.slice(at,a)+t;at=b}return r+src.slice(at,node.end)};
  return src.slice(0,ast.start)+put(ast)+src.slice(ast.end)}
const quote=(v,q)=>{const Q=q==='"'?'"':"'";return Q+v.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/\r/g,'\\r').replace(/\t/g,'\\t').split(Q).join('\\'+Q)+Q};

/* config.js est commun : ses textes sont traduits au chargement */
function langueConfig(){const src=fs.readFileSync(path.join(ROOT,'config.js'),'utf8'),map={},sizeKeys=Object.entries(D.data).filter(([k])=>/^\d+ ans$/.test(k));
  const ast=acorn.parse(src,{ecmaVersion:'latest'});
  const w=n=>{if(!n||typeof n!=='object')return;if(Array.isArray(n)){n.forEach(w);return}
    if(n.type==='Property'){w(n.value);return}
    if(n.type==='Literal'&&typeof n.value==='string'){const t=IMG.test(n.value)?'../'+n.value:tr(n.value,'config.js');if(t!==null&&t!==n.value)map[n.value]=t;return}
    for(const k in n)if(n[k]&&typeof n[k]==='object')w(n[k])};w(ast);
  return `/* Fabriqué par i18n/build.js, ne pas modifier. Traduit les textes de config.js, qui reste commun aux deux langues. */
(()=>{const M=${JSON.stringify(map,null,1)};
const w=o=>{for(const k in o){const v=o[k];if(typeof v==='string'){if(M[v]!==undefined)o[k]=M[v]}else if(v&&typeof v==='object')w(v)}};w(window.HK_CONFIG);
const u=/^(\\d+)\\/(\\d+)\\/(\\d+)$/.exec(window.HK_CONFIG.LEGAL.updated);if(u)window.HK_CONFIG.LEGAL.updated=new Date(+u[3],u[2]-1,+u[1]).toLocaleDateString('en-US',{day:'numeric',month:'long',year:'numeric'});
/* mesures rangées par taille : la clé change aussi */
const K=${JSON.stringify(Object.fromEntries(sizeKeys))},m=window.HK_CONFIG.SIZE_MEASURES;for(const k in K)if(m&&m[k]){m[K[k]]=m[k];delete m[k]}})();
`}

const HEAD='Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici.';
/* page française → page anglaise équivalente, ou ancre de l'accueil quand elle n'existe pas en anglais */
const LIENS={'creer-sa-tenue':'/en/custom-motocross-gear/','flocage-ou-sublimation':'/en/custom-motocross-gear/','guide-des-tailles':'/en/youth-motocross-gear-size-chart/','maillot-motocross-personnalise':'/en/custom-motocross-jersey/','idees-tenue-motocross':'/en/motocross-gear-ideas/','prix-et-delais':'#prix',clubs:'#clubs'};
function page(f){let s=fs.readFileSync(path.join(ROOT,f),'utf8');
  /* la fiche produit adulte reste sur la page française, comme celle de l'enfant */
  if(f===ADULTE)s=s.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n/,'');
  /* on met de côté scripts, styles et commentaires */
  const box=[];const hold=x=>{box.push(x);return '\u0000'+(box.length-1)+'\u0000'};
  s=s.replace(/<!--[\s\S]*?-->/g,hold)
    .replace(/<style[\s\S]*?<\/style>/g,hold)
    .replace(/<script([^>]*)>([\s\S]*?)<\/script>/g,(m,a,c)=>{
      if(/ld\+json/.test(a))return hold(`<script${a}>${ld(c,f)}</script>`);
      if(c.trim())return hold(`<script${a}>${js(c,f)}</script>`);
      return hold(m.replace(/src="([\w-]+\.js)(\?[^"]*)?"/,(x,n,q='')=>SHARED.includes(n)||/^i18n/.test(n)?`src="../${n}${q}"`:`src="${n}${q}"`).replace('src="i18n/','src="../i18n/').replace(/(<script src="\.\.\/config\.js(\?[^"]*)?"><\/script>)/,(x,y,q='')=>`${y}\n<script src="config-en.js${q}"></script>`))});
  s=html(s,f,true);
  if(f===ADULTE)return adulte(s).replace(/\u0000(\d+)\u0000/g,(m,i)=>adulte(box[i])).replace(/<!DOCTYPE html>/i,m=>`${m}\n<!-- ${HEAD} -->`);
  s=s.replace(/<html lang="fr"/,'<html lang="en"')
    .replace(/(src|href)="(img\/|style\.css|favicon)/g,'$1="../$2').replace(/srcset="([^"]*)"/g,(m,v)=>`srcset="${v.replace(/(^|,\s*)img\//g,'$1../img/')}"`).replace(/href="adulte\//g,'href="adult/')
    .replace(/content="fr_FR"/g,'content="en_US"')
    .replace(/(<link rel="canonical" href="https:\/\/[^/"]+\/)/,'$1en/')
    .replace(/(<meta property="og:url" content="https:\/\/[^/"]+\/)/,'$1en/')
    /* pages de contenu, en français seulement pour l'instant : l'accueil anglais garde ses ancres */
    .replace(/<a href="\/(?:debuter-motocross-enfant|tenue-motocross-personnalisee)\/">[^<]*<\/a>/g,'').replace(/href="\/([a-z-]+)\/"/g,(m,k)=>LIENS[k]?`href="${LIENS[k]}"`:m)
    .replace(/(\d+(?:,\d+)?)(?: |\u00a0|&nbsp;)€/g,(m,n)=>'€'+n.replace(',','.'))
    /* sélecteur : la langue en cours et l'autre échangent leur rôle */
    .replace(/<a ([^>]*)data-lang="(fr|en)"([^>]*)>/g,(m,a,l,b)=>{const at=(a+b).replace(/\s*aria-current="true"/,'').replace(/\s*href="[^"]*"/,'');const p=f==='index.html'?'':f;
      return `<a href="${l==='fr'?'../'+p:'./'+p}" data-lang="${l}"${l==='en'?' aria-current="true"':''} ${at.trim()}>`});
  s=s.replace(/\u0000(\d+)\u0000/g,(m,i)=>box[i]);
  return s.replace(/<!DOCTYPE html>/i,m=>`${m}\n<!-- ${HEAD} -->`)}
/* chemins de la page adulte, un dossier plus bas : images, styles et réglages communs à la racine, scripts traduits dans en/ */
function adulte(s){return s.replace(/<html lang="fr"/,'<html lang="en"')
  .replace(/(src|href)="\.\.\/(img\/|style\.css|favicon|config\.js|langue\.js)/g,'$1="../../$2').replace(/srcset="([^"]*)"/g,(m,v)=>`srcset="${v.replace(/(^|,\s*)\.\.\/img\//g,'$1../../img/')}"`)
  .replace(/(src|href)="(adulte\.css|dos\.js)/g,'$1="../../adulte/$2').replace('src="config-en.js','src="../config-en.js')
  .replace(/(<link rel="canonical" href="https:\/\/[^/"]+\/)adulte\//,'$1en/adult/')
  .replace(/(\d+(?:,\d+)?)(?: |\u00a0|&nbsp;)€/g,(m,n)=>'€'+n.replace(',','.'))
  .replace(/<a ([^>]*)data-lang="(fr|en)"([^>]*)>/g,(m,a,l,b)=>`<a href="${l==='fr'?'../../adulte/':'./'}" data-lang="${l}"${l==='en'?' aria-current="true"':''} ${(a+b).replace(/\s*aria-current="true"/,'').replace(/\s*href="[^"]*"/,'').trim()}>`)}
/* données structurées : mêmes règles, sur les valeurs */
function ld(c,f){const w=o=>{for(const k in o){if(typeof o[k]==='string'){if(k==='inLanguage'){o[k]='en';continue}if(/^(@|url|logo|image|sameAs)/.test(k))continue;const t=tr(o[k],f,true);if(t!==null)o[k]=t}else if(o[k]&&typeof o[k]==='object')w(o[k])}return o};return JSON.stringify(w(JSON.parse(c)))}

const out={};
const scripts=new Set();
for(const f of PAGES){out[dest(f)]=page(f);if(f===ADULTE)continue;for(const m of fs.readFileSync(path.join(ROOT,f),'utf8').matchAll(/<script src="([\w-]+\.js)/g))if(!SHARED.includes(m[1]))scripts.add(m[1])}
for(const f of scripts){const s=js(fs.readFileSync(path.join(ROOT,f),'utf8'),f);new Function(s);out[`${OUT}/${f}`]=`/* ${HEAD} */\n`+s}
{const f='adulte/adulte.js',s=js(fs.readFileSync(path.join(ROOT,f),'utf8'),f).replace(/'\.\.\/img\//g,"'../../img/");new Function(s);out[dest(f)]=`/* ${HEAD} */\n`+s}
out[`${OUT}/config-en.js`]=langueConfig();
out['i18n/paires.js']=`/* Fabriqué par i18n/build.js, ne pas modifier. Choix enregistrés dans le brouillon : [français, anglais]. */\nwindow.HK_PAIRES=${JSON.stringify(Object.entries(D.data).filter(([a,b])=>a!==b))};\n`;

const rev={};for(const[a,b]of Object.entries(D.data)){if(rev[b])throw new Error(`« ${rev[b]} » et « ${a} » ont la même traduction : ${b}`);rev[b]=a}
if(LIST){console.log(JSON.stringify([...missing].map(([k,f])=>[f,k]),null,0));process.exit()}
if(missing.size){console.error(`${missing.size} texte(s) sans traduction, à ajouter dans i18n/en.json :`);for(const[k,f]of missing)console.error(`  ${f} : ${JSON.stringify(k)}`);process.exit(1)}
const dead=[...Object.keys(D.texts),...D.keep].filter(k=>!used.has(k));if(dead.length)console.log(`${dead.length} entrée(s) de en.json ne servent plus (ou attendent une autre branche).`+(process.argv.includes('--dead')?'\n'+dead.join('\n'):''));
let stale=0;
for(const[f,c]of Object.entries(out)){const p=path.join(ROOT,f),old=fs.existsSync(p)?fs.readFileSync(p,'utf8'):null;if(old===c)continue;stale++;if(CHECK)console.error('pas à jour : '+f);else{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,c)}}
if(CHECK&&stale){console.error('Lancer : node i18n/build.js');process.exit(1)}
console.log(CHECK?'Version anglaise à jour.':`Version anglaise fabriquée : ${stale} fichier(s) modifié(s).`);
