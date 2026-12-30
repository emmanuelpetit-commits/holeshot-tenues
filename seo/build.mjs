/* Fabrique les pages de contenu, le sitemap et le contenu lisible par les robots sur l'accueil.
   Lancer : node seo/build.mjs   (aucune installation)
   Prix, délais et tailles viennent de config.js et app.js : relancer après chaque changement. */
import {readFileSync as rd, writeFileSync, mkdirSync, existsSync} from 'node:fs';
import vm from 'node:vm';
import {pages} from './pages.mjs';
import {pagesEn} from './pages-en.mjs';

const ROOT = new URL('../', import.meta.url), file = p => new URL(p, ROOT), read = p => rd(file(p), 'utf8');
const ctx = {window: {}}; vm.runInNewContext(read('config.js'), ctx);
/* LAN = l'offre de lancement si elle court encore aujourd'hui, sinon null : les pages donnent toujours la date de fin et le prix d'après,
   pour rester vraies même si personne ne relance ce script le lendemain */
const C = ctx.window.HK_CONFIG, LAN = C.LAUNCH, LEN = LAN && new Date(LAN.END + 'T12:00:00Z').toLocaleDateString('en-US', {day: 'numeric', month: 'long', year: 'numeric'}), D = C.DELAYS, app = read('app.js');
if (C.SHOPIFY.OPEN && !D.before) throw new Error('Ventes ouvertes sans délai de maquette : remplir DELAYS.bat dans config.js (obligatoire avant l’achat).');
/* les étapes après la commande, les mêmes que sur l'accueil (etapes.js) ; l'anglais vient de en/, fabriqué par i18n/build.js */
const etapes = f => { const x = {window: {HK_CONFIG: C}}; vm.runInNewContext(read(f), x); return x.window.HKEtapes };
const ET = etapes('etapes.js'), ETEN = etapes('en/etapes.js');
const SIZE_CM = vm.runInNewContext(app.match(/const SIZE_CM=(\[\[.*?\]\]);/)[1]);
const GLOVES = vm.runInNewContext(app.match(/const GLOVES=(\[.*?\]);/)[1]);
const AGE = vm.runInNewContext(read('extras.js').match(/const AGE=(\[.*?\]);/)[1]);
const SITE = 'https://' + read('CNAME').trim();
const NB = '\u00a0';
const eur = n => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ',')) + NB + '€';
const gloves = i => GLOVES[Math.min(5, i)].split(' ')[0];

const THEMES = vm.runInNewContext(read('extras.js').match(/const CDC=(\[[\s\S]*?\]\]);/)[1]);
const gallery = (list, alt) => `<div class="g-gal">${list.map(t => `<figure><img src="/img/cdc/${t[0]}.webp" alt="${alt(t[1].replace(' :', ''))}" loading="lazy" width="720" height="720"><figcaption><h3>${t[1]}</h3><p>${t[2]}</p></figcaption></figure>`).join('')}</div>`;

const F = {
  C, D, eur, SIZE_CM, open: C.SHOPIFY.OPEN,
  pack: eur(C.PACK_PRICE), now: LAN ? `${eur(C.PACK_PRICE)} jusqu'au ${LAN.TXT} (${eur(LAN.AFTER)} ensuite)` : eur(C.PACK_PRICE), later: LAN && eur(LAN.AFTER), launch: LAN && LAN.TXT, adulte: LAN ? `${eur(C.ADULT.LAUNCH_PRICE)} jusqu'au ${LAN.TXT} (${eur(C.ADULT.PACK_PRICE)} ensuite)` : eur(C.ADULT.PACK_PRICE), rev: C.MAX_BAT_REVISIONS,
  after: `${D.afterMin} à ${D.afterMax} jours`, etapes: `<div class="g-et">${ET.list()}<h3>Le calcul</h3>${ET.sum()}</div>`,
  price: k => eur(C.PIECES.find(p => p[0] === k)[2]),
  sum: ks => eur(ks.reduce((t, k) => t + C.PIECES.find(p => p[0] === k)[2], 0)),
  maxCm: SIZE_CM.at(-1)[1] - 1,
  sizeFor: cm => SIZE_CM.find(r => cm >= r[0] && cm < r[1])[2],
  sizes: `<table><thead><tr><th>Taille</th><th>Enfant</th><th>Âge</th><th>Gants</th></tr></thead><tbody>${SIZE_CM.map((r, i) => `<tr><td><b>${r[2]}</b></td><td>${i ? `${r[0]} à ${r[1] - 1} cm` : `jusqu’à ${r[1] - 1} cm`}</td><td>${AGE[i]}</td><td>${gloves(i)}</td></tr>`).join('')}</tbody></table>`,
  // Tant que SHOPIFY.OPEN vaut false : on le dit, et aucune offre n'est déclarée aux moteurs.
  themes: THEMES, gallery: gallery(THEMES, n => 'Tenue de motocross enfant, idée ' + n + ' : maillot, pantalon et gants, face et dos'),
  few: gallery(THEMES.slice(0, 6), n => 'Tenue de motocross personnalisée pour enfant, idée ' + n + ', face et dos'),
  soon: C.SHOPIFY.OPEN ? '' : '<p class="g-soon">Les commandes ouvrent bientôt. Le studio, lui, est déjà ouvert.</p>'
};

/* mêmes données en anglais ; les mots viennent d'i18n/en.json, comme sur le site */
const EN = JSON.parse(read('i18n/en.json')), en = s => { const t = EN.texts[s] ?? EN.data[s] ?? (EN.keep.includes(s) ? s : undefined); if (t === undefined) throw new Error('Sans traduction dans i18n/en.json : ' + s); return t };
const eurEn = n => '€' + (Number.isInteger(n) ? n : n.toFixed(2)), ft = cm => { const i = Math.round(cm / 2.54); return `${Math.floor(i / 12)}′${i % 12}″` };
const themesEn = THEMES.map(t => [t[0], en(t[1]), en(t[2])]), countries = Object.keys(C.SHIPPING);
if (C.SHIPPING.FR === undefined || countries.length > 1) console.warn('Livraison ouverte ailleurs qu’en France : relire la phrase « soon » de build.mjs et pages-en.mjs.');
const FE = {
  ...F, eur: eurEn, ft, pack: eurEn(C.PACK_PRICE), now: LAN ? `${eurEn(C.PACK_PRICE)} until ${LEN} (${eurEn(LAN.AFTER)} after that)` : eurEn(C.PACK_PRICE), later: LAN && eurEn(LAN.AFTER), launch: LEN, after: `${D.afterMin} to ${D.afterMax} days`, etapes: `<div class="g-et">${ETEN.list()}<h3>The math</h3>${ETEN.sum()}</div>`,
  price: k => eurEn(C.PIECES.find(p => p[0] === k)[2]), sizeFor: cm => en(F.sizeFor(cm)).replace('Age', 'size'),
  sizes: `<table><thead><tr><th>Size</th><th>Height</th><th>In cm</th><th>Gloves</th></tr></thead><tbody>${SIZE_CM.map((r, i) => `<tr><td><b>${en(r[2])}</b></td><td>${i ? `${ft(r[0])} to ${ft(r[1] - 1)}` : `up to ${ft(r[1] - 1)}`}</td><td>${i ? `${r[0]} to ${r[1] - 1}` : `up to ${r[1] - 1}`}</td><td>${gloves(i)}</td></tr>`).join('')}</tbody></table>`,
  themes: themesEn, gallery: gallery(themesEn, n => 'Youth motocross gear idea, ' + n + ': jersey, pants and gloves, front and back'),
  soon: `<p class="g-soon">${C.SHOPIFY.OPEN ? '' : 'Orders open soon. The design studio is already open. '}For now, we only deliver to France.</p>`
};

const org = {'@type': 'Organization', '@id': SITE + '/#maax', name: 'MAAX RACING', alternateName: ['MAAX', 'maaxracing.com'], url: SITE + '/', logo: SITE + '/img/logo-maax-carre.png'};
const ld = g => `<script type="application/ld+json">${JSON.stringify({'@context': 'https://schema.org', '@graph': g}).replace(/</g, '\\u003c')}</script>`;
const og = (t, d, u, en) => `<meta property="og:type" content="website"><meta property="og:site_name" content="MAAX RACING"><meta property="og:locale" content="${en ? 'en_US' : 'fr_FR'}">
<meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><meta property="og:url" content="${u}">
<meta property="og:image" content="${SITE}/img/partage.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${en ? 'A young motocross rider in pink, orange and turquoise custom gear' : 'Un jeune pilote de motocross dans une tenue personnalisée rose, orange et turquoise'}">
<meta name="twitter:card" content="summary_large_image">`;
const attr = s => s.replace(/"/g, '&quot;');
const frDate = d => new Date(d + 'T12:00:00Z').toLocaleDateString('fr-FR', {day: 'numeric', month: 'long', year: 'numeric'});

/* une offre n'est déclarée que si on peut vraiment l'acheter ; jamais de note ni d'avis inventé */
const product = {'@type': 'Product', '@id': SITE + '/tenue-motocross-personnalisee/#tenue', name: 'Tenue motocross enfant personnalisée MAAX : maillot, pantalon et gants', description: 'Tenue de motocross pour enfant de 4 à 16 ans, dessinée à la demande, avec prénom, numéro et logos des sponsors.', image: [SITE + '/img/final.jpg'], brand: {'@type': 'Brand', name: C.BRAND},
  offers: {'@type': 'Offer', url: SITE + '/tenue-motocross-personnalisee/', price: C.PACK_PRICE, priceCurrency: 'EUR', ...(LAN && {priceValidUntil: LAN.END}), availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', seller: {'@id': SITE + '/#maax'},
    shippingDetails: Object.entries(C.SHIPPING).map(([cc, v]) => ({'@type': 'OfferShippingDetails', shippingDestination: {'@type': 'DefinedRegion', addressCountry: cc}, shippingRate: {'@type': 'MonetaryAmount', value: v[1], currency: 'EUR'}, deliveryTime: {'@type': 'ShippingDeliveryTime', handlingTime: {'@type': 'QuantitativeValue', minValue: D.fabMin, maxValue: D.before + D.fabMax + D.departMax, unitCode: 'DAY'}, transitTime: {'@type': 'QuantitativeValue', minValue: D.shipMin + D.homeMin, maxValue: D.shipMax + D.homeMax, unitCode: 'DAY'}}})),
    hasMerchantReturnPolicy: {'@type': 'MerchantReturnPolicy', applicableCountry: Object.keys(C.SHIPPING), returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted'}}};

const T_FR = {home: '/', hm: 'Accueil', logo: 'MAAX RACING, accueil', cta: 'Créer ta tenue', more: 'À lire aussi', by: d => `Page mise à jour le ${frDate(d)} par l'équipe MAAX.`,
  top: [['/', 'Accueil'], ['/creer-sa-tenue/', 'Comment ça marche'], ['/prix-et-delais/', 'Tarifs'], ['/clubs/', 'Clubs']],
  legal: [['#contact', 'Contact'], ['#cgv', 'Conditions de vente'], ['#mentions', 'Mentions légales']]};
const T_EN = {home: '/en/', hm: 'Home', logo: 'MAAX RACING, home', cta: 'Create your gear', more: 'Read next', by: d => `Updated ${new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', {day: 'numeric', month: 'long', year: 'numeric'})} by the MAAX team.`,
  top: [['/en/', 'Home'], ['/en/custom-motocross-gear/', 'How it works'], ['/en/youth-motocross-gear-size-chart/', 'Sizes'], ['/en/#clubs', 'Teams']],
  legal: [['#contact', 'Contact'], ['#cgv', 'Terms of sale'], ['#mentions', 'Legal notice']]};
const links = (l, cls = '') => l.map(([h, t]) => `<a href="${h}"${cls}>${t}</a>`).join('');

const nav = pages(F), navEn = pagesEn(FE);
const alt = p => { // les deux langues d'une même page se citent l'une l'autre, sinon Google ignore le lien
  if (!p.twin) return '';
  const o = [...nav, ...navEn].find(x => x.slug === p.twin); if (!o || o.twin !== p.slug) throw new Error('Traduction non réciproque : ' + p.slug);
  const [f, e] = p.slug.startsWith('en/') ? [o, p] : [p, o], u = x => `${SITE}/${x.slug}/`;
  return `\n<link rel="alternate" hreflang="fr" href="${u(f)}"><link rel="alternate" hreflang="en" href="${u(e)}"><link rel="alternate" hreflang="x-default" href="${u(f)}">`;
};
for (const [list, L, isEn] of [[nav, T_FR, false], [navEn, T_EN, true]]) for (const p of list) {
  const url = `${SITE}/${p.slug}/`, title = attr(p.title), desc = attr(p.desc);
  const g = [org, {'@type': 'Article', headline: p.h1, description: p.desc, inLanguage: isEn ? 'en' : 'fr', datePublished: p.published, dateModified: p.updated, mainEntityOfPage: url, author: {'@id': org['@id']}, publisher: {'@id': org['@id']}, image: SITE + '/img/partage.jpg'},
    {'@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: L.hm, item: SITE + L.home}, {'@type': 'ListItem', position: 2, name: p.nav, item: url}]}];
  if (p.product && F.open) g.push(product);
  const other = p.twin ? `/${p.twin}/` : isEn ? '/' : '/en/';
  let html = `<!DOCTYPE html>
<html lang="${isEn ? 'en' : 'fr'}">
<!-- Page fabriquée par seo/build.mjs : modifier le texte dans seo/pages${isEn ? '-en' : ''}.mjs, pas ici. -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#15110d">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">${alt(p)}
${og(title, desc, url, isEn)}
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/img/favicon.svg?v=2" sizes="any" type="image/svg+xml">
<link rel="icon" href="/img/favicon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/seo/pages.css">
${ld(g)}
<script src="/mesure.js?v=20270217" defer></script>
</head>
<body>
<header>
  <div class="wrap">
    <a class="logo" href="${L.home}" aria-label="${L.logo}"><img src="/img/logo-maax-racing.svg" alt="MAAX RACING" width="124" height="35"></a>
    <nav>
      ${links(L.top, ' class="hm"')}
      <span class="lg" role="group" aria-label="${isEn ? 'Language' : 'Langue'}">${[['fr', 'Français'], ['en', 'English']].map(([l, t]) => `<a href="${(l === 'en') === isEn ? '/' + p.slug + '/' : other}"${(l === 'en') === isEn ? ' aria-current="true"' : ''} hreflang="${l}" lang="${l}" title="${t}">${l.toUpperCase()}</a>`).join('')}</span>
      <a class="btn sm" href="${L.home}#studio">${L.cta}</a>
    </nav>
  </div>
</header>
<main class="g-main">
  <article class="wrap narrow">
    <p class="g-bc"><a href="${L.home}">${L.hm}</a> › ${p.nav}</p>
    <h1>${p.h1}</h1>
    <p class="g-lead">${p.lead}</p>
    ${p.body.trim()}
    <p class="g-cta"><a class="btn" href="${p.cta[1]}">${p.cta[0]}</a></p>
    <p class="note">${L.by(p.updated)}</p>
  </article>
  <aside class="wrap narrow g-more"><h2>${L.more}</h2><ul>${list.filter(x => x !== p).map(x => `<li><a href="/${x.slug}/">${x.h1}</a></li>`).join('')}</ul></aside>
</main>
<footer>
  <div class="wrap">
    <div><a class="logo" href="${L.home}" aria-label="${L.logo}"><img src="/img/logo-maax-racing.svg" alt="MAAX RACING" width="124" height="35"></a></div>
    <div><a href="${L.home}#studio">${L.cta}</a>${links(list.map(x => [`/${x.slug}/`, x.nav]))}</div>
    <div>${links(L.legal.map(([h, t]) => [L.home + h, t]))}</div>
  </div>
</footer>
</body>
</html>
`;
  if (!isEn) html = html.replace(/ ([?!:;»])/g, NB + '$1').replace(/« /g, '«' + NB);
  mkdirSync(file(p.slug), {recursive: true});
  writeFileSync(file(p.slug + '/index.html'), html);
}

/* ---------- accueil : ce que le JavaScript écrit est aussi présent dans le HTML ---------- */
let h = read('index.html');
const put = (re, txt) => { if (!re.test(h)) throw new Error('Introuvable dans index.html : ' + re); h = h.replace(re, (m, a, b) => a + txt + b) };
const T = 'Tenue motocross enfant personnalisée, prénom et numéro | MAAX';
const DS = attr(`Crée la tenue de motocross de ton enfant : design, prénom, numéro, sponsors. De 4 à 16 ans. ${LAN ? `${eur(C.PACK_PRICE)}, gants offerts jusqu'au ${LAN.TXT}, puis ${eur(LAN.AFTER)}.` : `Maillot, pantalon et gants, ${eur(C.PACK_PRICE)}.`}`);
put(/(<title>)[^<]*(<\/title>)/, T);
put(/(<meta name="description" content=")[^"]*(">)/, DS);
const block = `<!-- seo:debut (seo/build.mjs) -->\n${og(T, DS, SITE + '/')}\n${ld([org, {'@type': 'WebSite', '@id': SITE + '/#site', url: SITE + '/', name: 'MAAX RACING', alternateName: ['MAAX', 'maaxracing.com'], publisher: {'@id': org['@id']}, inLanguage: 'fr'}])}\n<!-- seo:fin -->`;
if (h.includes('<!-- seo:debut')) h = h.replace(/<!-- seo:debut[\s\S]*?<!-- seo:fin -->/, () => block); else h = h.replace('</head>', () => block + '\n</head>');
h = h.replace(/(<(b|h2)\b[^>]*class="[^"]*\bpxPack\b[^"]*"[^>]*>)[^<]*(<\/\2>)/g, (m, a, t, b) => a + eur(C.PACK_PRICE) + b);
if (LAN) h = h.replace(/(<span class="lanEnd">)[^<]*/g, (m, a) => a + LAN.TXT).replace(/(<span class="pxAfter">)[^<]*/g, (m, a) => a + eur(LAN.AFTER));
put(/(<span class="dBatPx">)[^<]*(<\/span>)/, eur(C.BAT_PRICE));
put(/(<b class="dSib">)[^<]*(<\/b>)/, eur(C.SECOND_PACK_PRICE));
put(/(<b class="dAdu">)[^<]*(<\/b>)/, eur(C.LAUNCH ? C.ADULT.LAUNCH_PRICE : C.ADULT.PACK_PRICE));
put(/(<ul class="rows2" id="pxRows">)[\s\S]*?(<\/ul>)/, C.PIECES.map(p => `<li><span>${p[1]}</span><b>${eur(p[2])}</b></li>`).join(''));
put(/(<div class="sizes" id="sizeTable">)[\s\S]*?(<\/div>)/, F.sizes);
const stepsSrc = app.match(/const STEPS=(\[\[[\s\S]*?\]\]);/)[1];
const steps = vm.runInNewContext(stepsSrc, {C, D, afterTxt: () => F.after});
put(/(<ol id="steps">)[\s\S]*?(<\/ol>)/, steps.map(s => `<li><b>${s[0]}</b><p>${s[1]}</p><small>${s[2]}</small></li>`).join(''));
put(/(<div id="etList">)[\s\S]*?(<\/div>\n\s*<div class="et-c">)/, ET.list());
put(/(<div id="etSum">)[\s\S]*?(<\/div><\/div>\n)/, ET.sum());
h = h.replace(/(<(i|span) class="dAfter[^"]*">)[^<]*(<\/\2>)/g, (m, a, t, b) => a + F.after + b);
/* pied de page : de vrais liens vers les pages, à la place des ancres de l'accueil */
const foot = {comment: 'creer-sa-tenue', prix: 'prix-et-delais', tailles: 'guide-des-tailles', clubs: 'clubs'};
h = h.replace(/<footer>[\s\S]*?<\/footer>/, f => {
  for (const [k, v] of Object.entries(foot)) f = f.replace(`href="#${k}"`, `href="/${v}/"`);
  for (const [k, t] of [['tenue-motocross-personnalisee', 'Tenue personnalisée'], ['maillot-motocross-personnalise', 'Maillot personnalisé'], ['idees-tenue-motocross', 'Idées de tenues'], ['debuter-motocross-enfant', 'Débuter en motocross']])
    if (!f.includes(`/${k}/`)) f = f.replace(/(<a href="\/debuter-motocross-enfant\/">|<a href="#faq">)/, `<a href="/${k}/">${t}</a>$1`);
  return f;
});
writeFileSync(file('index.html'), h);

/* ---------- page adulte : cachée aux moteurs tant que la vente adulte est fermée ---------- */
const ADU = C.ADULT.OPEN, NOIDX = '<meta name="robots" content="noindex">\n';
let ad = read('adulte/index.html').replace(NOIDX, '');
if (!ADU) ad = ad.replace('<meta name="viewport"', NOIDX + '<meta name="viewport"');
/* fiche produit adulte, à son prix à elle, seulement si on peut l'acheter */
const productAd = {...product, '@id': SITE + '/adulte/#tenue', name: 'Tenue motocross adulte personnalisée MAAX : maillot, pantalon et gants', description: 'Tenue de motocross pour adulte, du XS au 3XL, dessinée à la demande, avec nom, numéro et logos des sponsors.', image: [SITE + '/img/adulte/plein-gaz.webp'],
  offers: {...product.offers, url: SITE + '/adulte/', price: LAN ? C.ADULT.LAUNCH_PRICE : C.ADULT.PACK_PRICE}};
ad = ad.replace(/<script type="application\/ld\+json">.*?<\/script>\n/s, '');
if (ADU && C.SHOPIFY.OPEN) ad = ad.replace('</head>', () => ld([productAd]) + '\n</head>');
if (ad.includes(NOIDX) === ADU) throw new Error('adulte/index.html : « noindex » pas réglé');
writeFileSync(file('adulte/index.html'), ad);

/* ---------- sitemap ---------- */
const last = [...nav, ...navEn].map(p => p.updated).sort().at(-1);
const urls = [[SITE + '/', last], ...(existsSync(file('en/index.html')) ? [[SITE + '/en/', last]] : []), ...(ADU ? [[SITE + '/adulte/', last], [SITE + '/en/adult/', last]] : []), ...[...nav, ...navEn].map(p => [`${SITE}/${p.slug}/`, p.updated])];
writeFileSync(file('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `  <url><loc>${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log(nav.length + navEn.length + ' pages, sitemap de ' + urls.length + ' adresses');
