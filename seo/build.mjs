/* Fabrique les pages de contenu, le sitemap et le contenu lisible par les robots sur l'accueil.
   Lancer : node seo/build.mjs   (aucune installation)
   Prix, délais et tailles viennent de config.js et app.js : relancer après chaque changement. */
import {readFileSync as rd, writeFileSync, mkdirSync, existsSync} from 'node:fs';
import vm from 'node:vm';
import {pages} from './pages.mjs';

const ROOT = new URL('../', import.meta.url), file = p => new URL(p, ROOT), read = p => rd(file(p), 'utf8');
const ctx = {window: {}}; vm.runInNewContext(read('config.js'), ctx);
const C = ctx.window.HK_CONFIG, D = C.DELAYS, app = read('app.js');
const SIZE_CM = vm.runInNewContext(app.match(/const SIZE_CM=(\[\[.*?\]\]);/)[1]);
const GLOVES = vm.runInNewContext(app.match(/const GLOVES=(\[.*?\]);/)[1]);
const AGE = vm.runInNewContext(read('extras.js').match(/const AGE=(\[.*?\]);/)[1]);
const SITE = 'https://' + read('CNAME').trim();
const NB = '\u00a0';
const eur = n => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ',')) + NB + '€';
const gloves = i => GLOVES[Math.min(5, i)].split(' ')[0];

const F = {
  C, D, eur, SIZE_CM, open: C.SHOPIFY.OPEN,
  pack: eur(C.PACK_PRICE), rev: C.MAX_BAT_REVISIONS, bat: `sous ${D.bat * 24}${NB}h`,
  fab: `${D.fabMin} à ${D.fabMax} jours`, ship: `${D.shipMin} à ${D.shipMax} jours`, weeks: D.totalTxt,
  price: k => eur(C.PIECES.find(p => p[0] === k)[2]),
  sum: ks => eur(ks.reduce((t, k) => t + C.PIECES.find(p => p[0] === k)[2], 0)),
  maxCm: SIZE_CM.at(-1)[1] - 1,
  sizeFor: cm => SIZE_CM.find(r => cm >= r[0] && cm < r[1])[2],
  sizes: `<table><thead><tr><th>Taille</th><th>Enfant</th><th>Âge</th><th>Gants</th></tr></thead><tbody>${SIZE_CM.map((r, i) => `<tr><td><b>${r[2]}</b></td><td>${i ? `${r[0]} à ${r[1] - 1} cm` : `jusqu’à ${r[1] - 1} cm`}</td><td>${AGE[i]}</td><td>${gloves(i)}</td></tr>`).join('')}</tbody></table>`,
  // Tant que SHOPIFY.OPEN vaut false : on le dit, et aucune offre n'est déclarée aux moteurs.
  soon: C.SHOPIFY.OPEN ? '' : '<p class="g-soon">Les commandes ouvrent bientôt. Le studio, lui, est déjà ouvert.</p>'
};

const org = {'@type': 'Organization', '@id': SITE + '/#maax', name: C.BRAND, alternateName: ['MAAX Racing', 'maaxracing.com'], url: SITE + '/', logo: SITE + '/img/logo-maax-carre.png'};
const ld = g => `<script type="application/ld+json">${JSON.stringify({'@context': 'https://schema.org', '@graph': g}).replace(/</g, '\\u003c')}</script>`;
const og = (t, d, u) => `<meta property="og:type" content="website"><meta property="og:site_name" content="MAAX"><meta property="og:locale" content="fr_FR">
<meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><meta property="og:url" content="${u}">
<meta property="og:image" content="${SITE}/img/partage.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Un jeune pilote de motocross saute dans une tenue aux motifs de lave">
<meta name="twitter:card" content="summary_large_image">`;
const attr = s => s.replace(/"/g, '&quot;');
const frDate = d => new Date(d + 'T12:00:00Z').toLocaleDateString('fr-FR', {day: 'numeric', month: 'long', year: 'numeric'});

/* une offre n'est déclarée que si on peut vraiment l'acheter ; jamais de note ni d'avis inventé */
const product = {'@type': 'Product', '@id': SITE + '/prix-et-delais/#tenue', name: 'Tenue motocross enfant personnalisée MAAX : maillot, pantalon et gants', description: 'Tenue de motocross pour enfant de 4 à 16 ans, dessinée à la demande, avec prénom, numéro et logos des sponsors.', image: [SITE + '/img/final.jpg'], brand: {'@type': 'Brand', name: C.BRAND},
  offers: {'@type': 'Offer', url: SITE + '/prix-et-delais/', price: C.PACK_PRICE, priceCurrency: 'EUR', availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', seller: {'@id': SITE + '/#maax'},
    shippingDetails: Object.entries(C.SHIPPING).map(([cc, v]) => ({'@type': 'OfferShippingDetails', shippingDestination: {'@type': 'DefinedRegion', addressCountry: cc}, shippingRate: {'@type': 'MonetaryAmount', value: v[1], currency: 'EUR'}, deliveryTime: {'@type': 'ShippingDeliveryTime', handlingTime: {'@type': 'QuantitativeValue', minValue: D.totalMin - D.shipMin, maxValue: D.totalMax - D.shipMax, unitCode: 'DAY'}, transitTime: {'@type': 'QuantitativeValue', minValue: D.shipMin, maxValue: D.shipMax, unitCode: 'DAY'}}})),
    hasMerchantReturnPolicy: {'@type': 'MerchantReturnPolicy', applicableCountry: Object.keys(C.SHIPPING), returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted'}}};

const nav = pages(F);
for (const p of nav) {
  const url = `${SITE}/${p.slug}/`, title = attr(p.title), desc = attr(p.desc);
  const g = [org, {'@type': 'Article', headline: p.h1, description: p.desc, inLanguage: 'fr', datePublished: p.published, dateModified: p.updated, mainEntityOfPage: url, author: {'@id': org['@id']}, publisher: {'@id': org['@id']}, image: SITE + '/img/partage.jpg'},
    {'@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: 'Accueil', item: SITE + '/'}, {'@type': 'ListItem', position: 2, name: p.nav, item: url}]}];
  if (p.product && F.open) g.push(product);
  const html = `<!DOCTYPE html>
<html lang="fr">
<!-- Page fabriquée par seo/build.mjs : modifier le texte dans seo/pages.mjs, pas ici. -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#15110d">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
${og(title, desc, url)}
<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/seo/pages.css">
${ld(g)}
</head>
<body>
<header>
  <div class="wrap">
    <a class="logo" href="/" aria-label="MAAXRACING.COM, accueil"><img src="/img/logo-maaxracing-blanc.svg" alt="MAAXRACING.COM" width="96" height="58"></a>
    <nav>
      <a href="/" class="hm">Accueil</a>
      <a href="/creer-sa-tenue/" class="hm">Comment ça marche</a>
      <a href="/prix-et-delais/" class="hm">Tarifs</a>
      <a href="/clubs/" class="hm">Clubs</a>
      <a class="btn sm" href="/#studio">Créer ta tenue</a>
    </nav>
  </div>
</header>
<main class="g-main">
  <article class="wrap narrow">
    <p class="g-bc"><a href="/">Accueil</a> › ${p.nav}</p>
    <h1>${p.h1}</h1>
    <p class="g-lead">${p.lead}</p>
    ${p.body.trim()}
    <p class="g-cta"><a class="btn" href="${p.cta[1]}">${p.cta[0]}</a></p>
    <p class="note">Page mise à jour le ${frDate(p.updated)} par l'équipe MAAX.</p>
  </article>
  <aside class="wrap narrow g-more"><h2>À lire aussi</h2><ul>${nav.filter(x => x !== p).map(x => `<li><a href="/${x.slug}/">${x.h1}</a></li>`).join('')}</ul></aside>
</main>
<footer>
  <div class="wrap">
    <div><a class="logo" href="/" aria-label="MAAXRACING.COM, accueil"><img src="/img/logo-maaxracing-blanc.svg" alt="MAAXRACING.COM" width="96" height="58"></a></div>
    <div><a href="/#studio">Créer ta tenue</a>${nav.map(x => `<a href="/${x.slug}/">${x.nav}</a>`).join('')}</div>
    <div><a href="/#contact">Contact</a><a href="/#cgv">Conditions de vente</a><a href="/#mentions">Mentions légales</a></div>
  </div>
</footer>
</body>
</html>
`.replace(/ ([?!:;»])/g, NB + '$1').replace(/« /g, '«' + NB);
  mkdirSync(file(p.slug), {recursive: true});
  writeFileSync(file(p.slug + '/index.html'), html);
}

/* ---------- accueil : ce que le JavaScript écrit est aussi présent dans le HTML ---------- */
let h = read('index.html');
const put = (re, txt) => { if (!re.test(h)) throw new Error('Introuvable dans index.html : ' + re); h = h.replace(re, (m, a, b) => a + txt + b) };
const T = 'Tenue motocross enfant personnalisée, prénom et numéro | MAAX';
const DS = attr(`Crée la tenue de motocross de ton enfant : design unique, prénom, numéro, sponsors. Maillot, pantalon et gants de 4 à 16 ans, ${eur(C.PACK_PRICE)}. Maquette à valider.`);
put(/(<title>)[^<]*(<\/title>)/, T);
put(/(<meta name="description" content=")[^"]*(">)/, DS);
const block = `<!-- seo:debut (seo/build.mjs) -->\n${og(T, DS, SITE + '/')}\n${ld([org, {'@type': 'WebSite', '@id': SITE + '/#site', url: SITE + '/', name: 'MAAX', alternateName: 'MAAX Racing', publisher: {'@id': org['@id']}, inLanguage: 'fr'}])}\n<!-- seo:fin -->`;
if (h.includes('<!-- seo:debut')) h = h.replace(/<!-- seo:debut[\s\S]*?<!-- seo:fin -->/, () => block); else h = h.replace('</head>', () => block + '\n</head>');
h = h.replace(/(<(b|h2)\b[^>]*class="[^"]*\bpxPack\b[^"]*"[^>]*>)[^<]*(<\/\2>)/g, (m, a, t, b) => a + eur(C.PACK_PRICE) + b);
put(/(<span class="dBatPx">)[^<]*(<\/span>)/, eur(C.BAT_PRICE));
put(/(<ul class="rows2" id="pxRows">)[\s\S]*?(<\/ul>)/, C.PIECES.map(p => `<li><span>${p[1]}</span><b>${eur(p[2])}</b></li>`).join(''));
put(/(<div class="sizes" id="sizeTable">)[\s\S]*?(<\/div>)/, F.sizes);
const stepsSrc = app.match(/const STEPS=(\[\[[\s\S]*?\]\]);/)[1];
const steps = vm.runInNewContext(stepsSrc, {C, D, batTxt: () => F.bat});
put(/(<ol id="steps">)[\s\S]*?(<\/ol>)/, steps.map(s => `<li><b>${s[0]}</b><p>${s[1]}</p><small>${s[2]}</small></li>`).join(''));
/* pied de page : de vrais liens vers les pages, à la place des ancres de l'accueil */
const foot = {comment: 'creer-sa-tenue', prix: 'prix-et-delais', tailles: 'guide-des-tailles', clubs: 'clubs'};
h = h.replace(/<footer>[\s\S]*?<\/footer>/, f => {
  for (const [k, v] of Object.entries(foot)) f = f.replace(`href="#${k}"`, `href="/${v}/"`);
  return f.includes('/debuter-motocross-enfant/') ? f : f.replace('<a href="#faq">', '<a href="/debuter-motocross-enfant/">Débuter en motocross</a><a href="#faq">');
});
writeFileSync(file('index.html'), h);

/* ---------- sitemap ---------- */
const last = nav.map(p => p.updated).sort().at(-1);
const urls = [[SITE + '/', last], ...(existsSync(file('en/index.html')) ? [[SITE + '/en/', last]] : []), ...nav.map(p => [`${SITE}/${p.slug}/`, p.updated])];
writeFileSync(file('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `  <url><loc>${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log(nav.length + ' pages, sitemap de ' + urls.length + ' adresses');
