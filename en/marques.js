/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* Les marques les plus présentes autour du motocross (et Liberty Rider), et de quoi les reconnaître dans un nom de logo.
   Fichier identique dans holeshot-studio/atelier/src/marques.js : modifier les deux ensemble.
   Noms en texte seulement. Les logos sont dans le dépôt privé de l'outil de suivi (atelier/src/logos), jamais ici : MAAX n'a de licence d'aucune de ces marques.
   [identifiant, nom, famille, autres écritures, mot courant ?]. « Mot courant » : le nom existe aussi ailleurs (Garage Scott…), on demande au lieu d'affirmer. */
(root=>{
const F={moto:'Manufacturer',boisson:'Drinks',huile:'Oil and care',pneu:'Tires',pot:'Exhaust',piece:'Parts and accessories',tenue:'Rider gear',app:'Rider safety'};
/* Versions d'un logo fourni par MAAX, en plus de ses couleurs d'origine : tout noir, tout blanc, puis d'une seule teinte, prise dans le fichier officiel de la marque.
   « - » : le logo d'origine est déjà tout noir. Marque absente : MAAX n'a pas encore son logo. */
const V={'100':'-',akrapovic:'rouge#dc0432',alpinestars:'-',bell:'rouge#d52f33',beta:'rouge#ed1c24',bridgestone:'rouge#e60012',castrol:'rouge#f00023,vert#009343',ducati:'rouge#e32431',dunlop:'orange#e83d23',fantic:'',fmf:'jaune#ffd100,rouge#ec0826',fox:'-',
honda:'',husqvarna:'',ipone:'rouge#e1251b',kawasaki:'',kenny:'-',ktm:'orange#f27620',libertyrider:'',maxima:'rouge#ed1c24',maxxis:'',michelin:'bleu#27509b',monster:'vert#90c03c',motul:'rouge#ed252f',oakley:'-',pirelli:'rouge#ed1c24,jaune#fee102',
polisport:'bleu#0066a6',redbull:'rouge#d2003c',renthal:'rouge#da1828',rfn:'rouge#cd332e',scott:'-',suzuki:'rouge#de0039,bleu#00368f',tld:'rouge#e8212d',triumph:'-',twinair:'orange#fb702a',wp:'rouge#e3000f',yamaha:'',yoshimura:'rouge#cf102d'};
const teintes=id=>{const v=V[id];return v===undefined?null:[...(v==='-'?[]:[['noir','#000000']]),['blanc','#ffffff'],...v.replace('-','').split(',').filter(Boolean).map(x=>{const i=x.indexOf('#');return[x.slice(0,i),x.slice(i)]})]};
const L=[
['ktm','KTM','moto',['ktm factory','ready to race']],['yamaha','Yamaha','moto',['yamalube','blu cru']],['honda','Honda','moto',['hrc','honda racing']],['kawasaki','Kawasaki','moto',['kawa','krt']],
['husqvarna','Husqvarna','moto',['husky']],['gasgas','GASGAS','moto',['gas gas']],['suzuki','Suzuki','moto',[]],['ducati','Ducati','moto',['ducati corse']],
['triumph','Triumph','moto',[],1],['beta','Beta','moto',['betamotor'],1],['fantic','Fantic','moto',[]],['rfn','RFN','moto',['rfn motors']],['tm','TM Moto','moto',['tm racing','tm'],1],
['redbull','Red Bull','boisson',['redbull']],['monster','Monster Energy','boisson',['monster'],1],['rockstar','Rockstar Energy','boisson',['rockstar'],1],
['motul','Motul','huile',[]],['motorex','Motorex','huile',[]],['ipone','Ipone','huile',[]],['castrol','Castrol','huile',[]],['maxima','Maxima','huile',['maxima racing oils'],1],
['pirelli','Pirelli','pneu',[]],['dunlop','Dunlop','pneu',[]],['michelin','Michelin','pneu',[]],['bridgestone','Bridgestone','pneu',[]],['maxxis','Maxxis','pneu',[]],
['akrapovic','Akrapovič','pot',['akra']],['fmf','FMF','pot',['fmf racing']],['procircuit','Pro Circuit','pot',['procircuit']],['yoshimura','Yoshimura','pot',['yoshi']],['hgs','HGS','pot',['hgs exhaust']],
['renthal','Renthal','piece',[]],['twinair','Twin Air','piece',['twinair']],['wp','WP Suspension','piece',['wp'],1],['polisport','Polisport','piece',[]],['athena','Athena','piece',['get athena'],1],
['fox','Fox Racing','tenue',['fox','fox head'],1],['alpinestars','Alpinestars','tenue',['alpinestar','astars']],['thor','Thor','tenue',['thor mx'],1],['fly','Fly Racing','tenue',['fly'],1],['tld','Troy Lee Designs','tenue',['tld','troy lee']],
['leatt','Leatt','tenue',[]],['oneal','O’Neal','tenue',['oneal','o neal'],1],['scott','Scott Sports','tenue',['scott'],1],['oakley','Oakley','tenue',[]],['100','100%','tenue',['100 percent','ride 100'],1],
['kenny','Kenny Racing','tenue',['kenny'],1],['shot','Shot Race Gear','tenue',['shot','shot racing'],1],['acerbis','Acerbis','tenue',[]],['airoh','Airoh','tenue',[]],['bell','Bell Helmets','tenue',['bell'],1],
['libertyrider','Liberty Rider','app',['libertyrider','liberty'],1]
].map(([id,nom,fam,alias,mot])=>({id,nom,fam,famille:F[fam],teintes:teintes(id),alias,mot:!!mot,rival:fam==='tenue'}));/* rival : vend aussi des tenues ou des protections, accord écrit de la marque elle-même exigé */
const plat=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9%]+/g,' ').trim();
const noms=m=>[m.nom,...m.alias].map(plat);
/* YAM → Yamaha. D'abord les noms qui commencent ainsi, puis ceux qui le contiennent */
const cherche=(q,max=6)=>{q=plat(q);if(!q)return[];const rang=m=>{const n=noms(m);return n.some(x=>x===q)?0:n.some(x=>x.startsWith(q))?1:n.some(x=>x.split(' ').some(w=>w.startsWith(q)))?2:q.length>2&&n.some(x=>x.includes(q))?3:9};
  return L.map(m=>[rang(m),m]).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]).slice(0,max).map(x=>x[1])};
/* nom d'un logo → { marque, sur }. sur=false : il faut poser la question au client */
const reconnait=s=>{const t=' '+plat(s)+' ',serre=t.replace(/ /g,'');let doute=null;
  for(const m of L)for(const n of noms(m)){if(!n)continue;const mot=n.split(' ').length>1||!m.mot;
    if(mot&&(t.includes(' '+n+' ')||(n.length>5&&serre.includes(n.replace(/ /g,'')))))return{marque:m,sur:true};
    if(t.includes(' '+n+' ')||(mot&&n.length>2&&serre.includes(n.replace(/ /g,''))))doute=doute||{marque:m,sur:false}}
  return doute};
const par=id=>L.find(m=>m.id===id)||null;
root.HKMarques={liste:L,cherche,reconnait,par,plat};
})(typeof window!=='undefined'?window:globalThis);
