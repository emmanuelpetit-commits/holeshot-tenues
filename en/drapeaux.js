/* Fabriqué par i18n/build.js à partir du site français : ne pas modifier ici. */
/* Drapeau au col : liste des pays, recherche au clavier (accents facultatifs) et menu déroulant.
   Dessins : img/drapeaux/<code>.webp, tirés de la police Noto Color Emoji de Google (licence SIL OFL 1.1), remis à plat.
   Chargé avant layers.js et app.js. S.flag = code du pays, ou vide pour aucun drapeau. */
window.HKFlags=(()=>{
const LIST='ADAndorra;AEUnited Arab Emirates;AFAfghanistan;AGAntigua & Barbuda;AIAnguilla;ALAlbania;AMArmenia;AOAngola;ARArgentina;ASAmerican Samoa;ATAustria;AUAustralia;AWAruba;AXÅland Islands;AZAzerbaijan;BABosnia & Herzegovina;BBBarbados;BDBangladesh;BEBelgium;BFBurkina Faso;BGBulgaria;BHBahrain;BIBurundi;BJBenin;BLSt. Barthélemy;BMBermuda;BNBrunei;BOBolivia;BQCaribbean Netherlands;BRBrazil;BSBahamas;BTBhutan;BWBotswana;BYBelarus;BZBelize;CACanada;CCCocos (Keeling) Islands;CDDR Congo;CFCentral African Republic;CGRepublic of the Congo;CHSwitzerland;CICôte d’Ivoire;CKCook Islands;CLChile;CMCameroon;CNChina;COColombia;CQSark;CRCosta Rica;CUCuba;CVCape Verde;CWCuraçao;CXChristmas Island;CYCyprus;CZCzechia;DEGermany;DJDjibouti;DKDenmark;DMDominica;DODominican Republic;DZAlgeria;ECEcuador;EEEstonia;EGEgypt;EHWestern Sahara;EREritrea;ESSpain;ETEthiopia;FIFinland;FJFiji;FKFalkland Islands;FMMicronesia;FOFaroe Islands;FRFrance;GAGabon;GBUnited Kingdom;GDGrenada;GEGeorgia;GFFrench Guiana;GGGuernsey;GHGhana;GIGibraltar;GLGreenland;GMGambia;GNGuinea;GPGuadeloupe;GQEquatorial Guinea;GRGreece;GTGuatemala;GUGuam;GWGuinea-Bissau;GYGuyana;HKHong Kong;HNHonduras;HRCroatia;HTHaiti;HUHungary;ICCanary Islands;IDIndonesia;IEIreland;ILIsrael;IMIsle of Man;INIndia;IQIraq;IRIran;ISIceland;ITItaly;JEJersey;JMJamaica;JOJordan;JPJapan;KEKenya;KGKyrgyzstan;KHCambodia;KIKiribati;KMComoros;KNSt. Kitts & Nevis;KPNorth Korea;KRSouth Korea;KWKuwait;KYCayman Islands;KZKazakhstan;LALaos;LBLebanon;LCSt. Lucia;LILiechtenstein;LKSri Lanka;LRLiberia;LSLesotho;LTLithuania;LULuxembourg;LVLatvia;LYLibya;MAMorocco;MCMonaco;MDMoldova;MEMontenegro;MGMadagascar;MHMarshall Islands;MKNorth Macedonia;MLMali;MMMyanmar;MNMongolia;MOMacao;MPNorthern Mariana Islands;MQMartinique;MRMauritania;MSMontserrat;MTMalta;MUMauritius;MVMaldives;MWMalawi;MXMexico;MYMalaysia;MZMozambique;NANamibia;NCNew Caledonia;NENiger;NFNorfolk Island;NGNigeria;NINicaragua;NLNetherlands;NONorway;NPNepal;NRNauru;NUNiue;NZNew Zealand;OMOman;PAPanama;PEPeru;PFFrench Polynesia;PGPapua New Guinea;PHPhilippines;PKPakistan;PLPoland;PMSt. Pierre & Miquelon;PNPitcairn Islands;PRPuerto Rico;PSPalestine;PTPortugal;PWPalau;PYParaguay;QAQatar;RERéunion;RORomania;RSSerbia;RURussia;RWRwanda;SASaudi Arabia;SBSolomon Islands;SCSeychelles;SDSudan;SESweden;SGSingapore;SHSt. Helena;SISlovenia;SKSlovakia;SLSierra Leone;SMSan Marino;SNSenegal;SOSomalia;SRSuriname;SSSouth Sudan;STSão Tomé & Príncipe;SVEl Salvador;SXSint Maarten;SYSyria;SZEswatini;TCTurks & Caicos Islands;TDChad;TGTogo;THThailand;TJTajikistan;TKTokelau;TLTimor-Leste;TMTurkmenistan;TNTunisia;TOTonga;TRTurkey;TTTrinidad & Tobago;TVTuvalu;TWTaiwan;TZTanzania;UAUkraine;UGUganda;USUnited States;UYUruguay;UZUzbekistan;VAVatican City;VCSt. Vincent & Grenadines;VEVenezuela;VGBritish Virgin Islands;VIU.S. Virgin Islands;VNVietnam;VUVanuatu;WFWallis & Futuna;WSSamoa;XKKosovo;YEYemen;YTMayotte;ZASouth Africa;ZMZambia;ZWZimbabwe'.split(';').map(x=>[x.slice(0,2),x.slice(2)]);
const EN=window.HK_LANG==='en',TOP=EN?['US','GB','IE','CA','AU','NZ']:['FR','BE','CH','LU'];/* en tête de liste, avant l'ordre alphabétique */
const ALT={GB:'england scotland wales great britain britain uk united kingdom northern ireland',US:'usa america united states of america us',NL:'holland',CZ:'czech republic',CD:'democratic republic of the congo zaire',CG:'republic of the congo brazzaville',AE:'dubai abu dhabi uae emirates',MK:'macedonia',CI:'cote d ivoire ivory coast',KR:'korea',VN:'vietnam',SZ:'swaziland',CV:'cape verde cabo verde',TL:'timor',BY:'belarus',VA:'holy see',MU:'mauritius island',RE:'reunion island'};
const plain=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const NAME=Object.fromEntries(LIST),name=k=>NAME[k]||'',src=k=>`../img/drapeaux/${k.toLowerCase()}.webp`;
const byName=LIST.slice().sort((a,b)=>a[1].localeCompare(b[1],'fr'));
const ORDER=TOP.map(k=>[k,NAME[k]]).concat(byName.filter(x=>!TOP.includes(x[0])));
const NONE=['','No flag'];
/* le début du nom d'abord, puis le début d'un mot, puis un autre nom courant */
function find(q){q=plain(q);if(!q)return[NONE].concat(ORDER);
  const rank=([k,n])=>{const p=plain(n);return p.startsWith(q)?0:(' '+p).includes(' '+q)?1:(' '+(ALT[k]||'')).includes(' '+q)?2:9};
  const R=byName.map(x=>[rank(x),x]).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  return['no flag','none','without'].some(w=>w.startsWith(q))?R.concat([NONE]):R}
const pic=k=>k?`<img src="${src(k)}" alt="" loading="lazy">`:'<i></i>';
const field=()=>`<div class="f flagf"><span id="flagL">Flag on the collar</span><button type="button" class="fsel" data-flag-open aria-haspopup="listbox" aria-expanded="false" aria-labelledby="flagL flagV">${pic(name(S.flag)?S.flag:'')}<span id="flagV">${esc(name(S.flag)||NONE[1])}</span></button>
  <div class="fpop" hidden><div class="fph"><b>Which flag?</b><button type="button" class="lnk" data-flag-close>Close</button></div><input type="text" id="flagQ" role="combobox" aria-expanded="true" aria-controls="flagList" aria-autocomplete="list" aria-label="Search for a country" placeholder="Type a country" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="flist" id="flagList" role="listbox" aria-label="Country"></div></div></div>`;
let at=0;
function draw(){const R=find($('#flagQ').value);
  $('#flagList').innerHTML=R.map(([k,n],i)=>`<button type="button" role="option" tabindex="-1" id="fo${i}" data-flag="${k}" aria-selected="${k===S.flag}">${pic(k)}<span>${esc(n)}</span></button>`).join('')||'<p class="note">No country found. Check the spelling.</p>';mark()}
function mark(){$$('#flagList [data-flag]').forEach((b,i)=>b.classList.toggle('at',i===at));const b=$('#fo'+at),l=$('#flagList');$('#flagQ').setAttribute('aria-activedescendant',b?b.id:'');if(!b)return;
  if(b.offsetTop<l.scrollTop)l.scrollTop=b.offsetTop;else if(b.offsetTop+b.offsetHeight>l.scrollTop+l.clientHeight)l.scrollTop=b.offsetTop+b.offsetHeight-l.clientHeight}
function open(on){const p=$('.fpop'),b=$('[data-flag-open]');if(!p||!b||p.hidden===!on)return;p.hidden=!on;b.setAttribute('aria-expanded',on);if(on){$('#flagQ').value='';at=0;draw();$('#flagQ').focus()}}
function pick(k){S.flag=k;S.gen.kid=false;save();renderStudio();const b=$('[data-flag-open]');if(b)b.focus({preventScroll:true})}
document.addEventListener('click',e=>{const o=e.target.closest('[data-flag-open]'),k=e.target.closest('[data-flag]');
  if(k){pick(k.dataset.flag);return}if(o){open($('.fpop').hidden);return}if(!e.target.closest('.fpop')||e.target.closest('[data-flag-close]'))open(false)});
document.addEventListener('input',e=>{if(e.target.id==='flagQ'){at=0;draw()}});
document.addEventListener('keydown',e=>{if(e.target.id!=='flagQ')return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const n=$$('#flagList [data-flag]').length;if(n){at=(at+(e.key==='ArrowDown'?1:-1)+n)%n;mark()}}
  else if(e.key==='Enter'){e.preventDefault();const b=$('#fo'+at);if(b)pick(b.dataset.flag)}
  else if(e.key==='Escape'){open(false);$('[data-flag-open]').focus()}
  else if(e.key==='Tab')open(false)});
/* drapeau proposé au départ */
const first=EN?(NAME[HKLang.region()]?HKLang.region():'US'):'FR';
return{first,list:LIST,name,src,find,field}})();
