/* =========================================================
   CONFIGURATION — à modifier ici, nulle part ailleurs.
   Tous les prix et délais sont des valeurs de démonstration,
   à valider avec l'atelier.
   ========================================================= */
window.HK_CONFIG = {
  BRAND: 'MAAX',                     // marque (validée le 20/12)
  SITE: 'MAAXRACING.COM',            // nom affiché (logo, signature des mails)
  LOGO_NAME: 'MAAX RACING',          // nom du logo, écrit sur la fiche atelier
  BRAND_WORDS: ['MAAX', 'RACING'],   // mots du logo imprimé sur les tenues
  BRAND_LOGO: 'img/logo-maax-racing-print.png', // logo en couleur (X rouge)
  BRAND_MONO: 'img/logo-maax-racing-une-encre.png', // le même à une seule encre (tout noir ou tout blanc) ; layers.js, brandPick, choisit la version la plus visible sur le tissu
  BRAND_SIGN: ['col', 'nuque'],      // logo de la marque, sur tous les maillots, en grand devant et en petit dans le dos (taille minimum dans layers.js, LOGO_MIN), une ou plusieurs places : 'col' (sous le col, devant), 'nuque' (dos, sous le drapeau) ou 'bas' (bas du maillot, devant)
  SHOP_EMAIL: 'emmanuel.p@maaxracing.com',      // adresse donnée au client pour écrire au sujet de sa commande
  SUPPLIER_NAME: 'BittenX Sports',
  SUPPLIER_EMAIL: 'atelier@exemple.com',      // ← adresse dédiée de l'atelier (à remplacer)
  ORDER_PREFIX: 'MAAX-',             // numéros de commande : MAAX-0001, MAAX-0002…
  ORDER_DIGITS: 4,
  MAX_BAT_REVISIONS: 2,              // allers-retours de modification inclus

  /* Délais, en jours : le SEUL endroit où les changer. Le délai de livraison part de la dernière validation du client
     (maquette, puis couleurs de l'échantillon), jamais de la commande.
     null = pas encore donné par l'atelier : le site écrit « durée bientôt confirmée ». À remplir avant d'ouvrir les ventes
     (seo/build.mjs refuse de tourner si OPEN vaut true et qu'il en manque un).
       bat     maquette, de la commande à son envoi au client, au plus tard (« 1 semaine », décision du 28/12)
       fab     fabrication (dit par l'atelier)
       depart  attente du prochain envoi groupé, un toutes les 2 semaines (décision du 23/12)
       ship    transport jusqu'en France (dit par l'atelier)
       home    renvoi chez le client par la poste (ESTIMATION, à confirmer) */
  DELAYS: { bat: 7, fabMin: 6, fabMax: 9, departMax: 14, shipMin: 9, shipMax: 12, homeMin: 2, homeMax: 4 },

  /* pièces : [clé, libellé, prix €, dans le pack] */
  PIECES: [
    ['maillot',   'Maillot',            49, true],
    ['pantalon',  'Pantalon',           80, true],
    ['gants',     'Gants assortis',     23, true],
    ['veste',     'Veste sans manches', 55, false],
    ['coupevent', 'Coupe-vent',         65, false]
  ],
  /* Produits à venir, invisibles tant que « on » est à false ou que le prix est null.
     [clé, libellé, prix €, en vente ?, a une taille enfant ?]. À activer seulement quand l'atelier l'a validé
     et qu'un prix est décidé ; il faut aussi créer l'article dans Shopify. */
  PIECES_PLUS: [
    ['tshirt',    'T-shirt paddock',      null, false, true],
    ['sweat',     'Sweat à capuche',      null, false, true],
    ['casquette', 'Casquette',            null, false, false],
    ['tapis',     'Tapis de moto',        null, false, false],
    ['housse',    'Housse de moto',       null, false, false],
    ['kitdeco',   'Kit décoration moto',  null, false, false],
    ['sac',       'Sac personnalisé',     null, false, false],
    ['gourde',    'Gourde personnalisée', null, false, false]
  ],
  PACK_PRICE: 149.90,                // maillot + pantalon + gants, BAT inclus (tailles enfant). Prix normal, hors offre
  /* Offre de lancement : la tenue complète au prix PRICE, gants offerts, jusqu'au jour END inclus (heure de Paris).
     Le lendemain, le site repasse seul au prix PACK_PRICE : changer aussi MAAX-PACK dans Shopify ce jour-là. null = pas d'offre. */
  LAUNCH: { PRICE: 129.90, END: '2027-02-15' },
  /* Tenue adulte (page /adulte/ et studio avec ?pour=adulte), prix décidés le 28/12. LAUNCH_PRICE court jusqu'à LAUNCH.END, puis PACK_PRICE.
     OPEN false = on crée sa tenue, on choisit ses tailles, mais on ne commande pas (sauf avec ?paiement=1 dans l'adresse, pour un essai).
     Avant de passer à true, suivre « Section adulte » dans README.md : l'article Shopify et l'outil atelier doivent être prêts. */
  ADULT: { OPEN: true, PACK_PRICE: 169.90, LAUNCH_PRICE: 149.90 },
  BAT_PRICE: 10,                     // BAT, ajouté une fois par commande sans pack
  SECOND_PACK_PRICE: 129,            // tenue complète en plus, même design. Les pièces à l'unité gardent leur prix

  /* Générateur d'images IA (Google Gemini « Nano Banana »).
     AI_PROXY_URL : URL du Cloudflare Worker (voir worker/README.md) qui garde
     la clé Google côté serveur. Vide = clé saisie dans « Réglages IA » sur
     l'appareil, ou à défaut visuels de démonstration pré-générés. */
  AI_PROXY_URL: 'https://holeshot-studio.emmanuelpetit-travail.workers.dev',
  // Moteur du site d'abord (Nano Banana 3 : environ 0,035 € l'image), puis les secours s'il est indisponible.
  // Retour à l'ancien moteur (environ 0,06 € l'image) : retirer 'gemini-nano-banana-3' de cette ligne.
  AI_MODELS: ['gemini-nano-banana-3', 'gemini-3.1-flash-image-preview', 'gemini-3.1-flash-image', 'gemini-2.5-flash-image'],
  // Contrôles en texte seul (tenue fidèle, logos en place). Jamais un moteur « nano-banana » : le 2.1 renvoie une image, facturée, même quand on demande du texte.
  AI_CHECK_MODELS: ['gemini-3.1-flash-image', 'gemini-2.5-flash-image'],
  // Autre moteur sur un seul appareil, pour comparer : adresse du site + ?moteur=ancien ou ?moteur=2.1
  AI_MODELS_TRY: { 'ancien': 'gemini-3.1-flash-image-preview', '2.1': 'gemini-nano-banana-2.1' },

  // Images offertes à chaque personne avant le paywall (environ 2 €). Toutes comptent : propositions, retouches,
  // relances, lettrage, sponsors, photos pilote. Même valeur que FREE_IMAGES dans worker/wrangler.jsonc : c'est le
  // studio qui tient le vrai compte. ?free=6 dans l'adresse force une autre valeur pour un test A/B.
  FREE_IMAGES: 33,
  // Interrupteur du paywall. true = phase de test : générations illimitées, comme si
  // le pack était payé (aucun paiement, rien déduit de la commande). Remettre à false
  // pour réactiver le paywall, en même temps que PAYWALL: "on" dans worker/wrangler.jsonc. Une adresse avec ?free=N le réactive aussi pour un test A/B.
  PAYWALL_OFF: true,
  // Après combien de générations on propose le guide « Envie d'aller encore plus loin ? ».
  // Jamais dès la première : c'était perçu comme négatif. Lien direct : ?guide=1
  GUIDE_AT: 3,
  GEN_PACK: 10,          // générations débloquées par achat, une génération = 3 propositions
  GEN_PACK_IMAGES: 30,   // soit ce nombre d'images
  GEN_PACK_PRICE: 5,     // prix du pack en euros (paiement simulé pour l'instant)
  /* Clubs et teams : [à partir de N tenues, prix € de la tenue complète], même design pour tous */
  CLUB_TIERS: [[5, 129], [10, 125], [20, 119]],
  CLUB_REPLY_H: 48,      // délai de réponse annoncé à un club, en heures
  /* Pays livrés et frais de port : [libellé, prix €]. Lancement en France seule (22/12). Pour ajouter un pays,
     activer aussi son marché dans Shopify, au même prix : sinon le paiement ne s'ouvre pas. */
  SHIPPING: { FR: ['France', 0] },
  /* Livraison express : null = pas proposée (aucun délai express garanti par l'atelier pour l'instant).
     Exemple quand l'atelier le garantit : { days: 5, price: 30 } = 5 jours gagnés pour 30 €. */
  EXPRESS: null,
  /* Liens de vote privés (images des propositions, en Europe, effacées après 30 jours, voir worker/vote.js).
     Adresse du Worker suivie de /vote. Vide = pas de lien, seulement l'image numérotée à envoyer. */
  VOTE_URL: 'https://holeshot-studio.emmanuelpetit-travail.workers.dev/vote',
  /* Paiement Shopify (voir checkout.js). Tant qu'une valeur manque, le paiement reste simulé.
     PRODUCT et EXTRA_PRODUCT : adresse (« handle ») des deux articles dans Shopify, la tenue et la tenue en plus. Leurs variantes
     sont reconnues par leur SKU : MAAX-PACK, MAAX-MAILLOT… et MAAX-PLUS-PACK, MAAX-PLUS-MAILLOT…, aux prix de PIECES et PACK_PRICE
     (MAAX-PLUS-PACK : SECOND_PACK_PRICE).
     BAT_PRODUCT : l'article BAT (MAAX-BAT, au prix BAT_PRICE).
     ADULT_PRODUCT : la tenue adulte, une seule variante MAAX-ADULTE-PACK, au prix ADULT.LAUNCH_PRICE puis ADULT.PACK_PRICE.
     Un prix changé ici doit l'être aussi dans Shopify : en cas d'écart, le studio refuse d'ouvrir le paiement.
     Les frais de port se règlent dans Shopify, aux mêmes montants que SHIPPING. */
  SHOPIFY: {
    OPEN: true,          // true = ventes ouvertes. false = commande simulée pour tout le monde, sauf avec ?paiement=1 dans l'adresse (essai)
    DOMAIN: 'gjffpc-6i.myshopify.com',
    API_VERSION: '2026-10',
    PUBLIC_TOKEN: 'ebc66053a02f25d33276a9ec18369623',    // jeton PUBLIC du canal Headless (jamais le privé) : nécessaire tant que la boutique a un mot de passe
    DESIGN_URL: 'https://holeshot-studio.emmanuelpetit-travail.workers.dev/design',      // serveur qui garde le design pour l'atelier, voir worker/README.md
    PRODUCT: 'tenue-maax-sur-mesure',
    EXTRA_PRODUCT: 'tenue-maax-en-plus',
    ADULT_PRODUCT: 'tenue-maax-adulte',
    BAT_PRODUCT: 'bat-maax',
    PACK_PRODUCT: 'pack-10-generations-5-sur-ta-tenue'   // carte cadeau au prix GEN_PACK_PRICE : Shopify envoie le code par e-mail, valable sur une tenue
  },
  /* Compte du parent (compte.html, voir compte.js), géré par les comptes clients Shopify. OPEN false = aucun lien sur le site, seule l'adresse directe compte.html marche (essais).
     CLIENT_ID : canal Headless > Customer Account API, client « Public ». Pas un secret.
     STATUS_URL : Worker maax-atelier suivi de /compte. Vide = la page montre les commandes sans l'avancement de l'atelier. */
  ACCOUNT: { OPEN: true, SHOP_ID: '108360335708', CLIENT_ID: '675b28f8-9da4-43a6-92f3-3b7f4cb3093b', STATUS_URL: 'https://maax-atelier.emmanuelpetit-travail.workers.dev/compte' },
  /* Logos des grandes marques et déclaration signée (preuves.js), Worker maax-atelier. Vide = recherche de marque éteinte */
  PREUVES_URL: 'https://maax-atelier.emmanuelpetit-travail.workers.dev/preuves',
  /* Moyens de paiement affichés : ceux activés dans Shopify, à garder égaux */
  PAY_METHODS: ['Carte bancaire', 'Apple Pay', 'Google Pay', 'PayPal', 'Klarna'],

  /* Contact affiché sur le site. Vide = non affiché (le formulaire de contact reste disponible). */
  CONTACT: { email: 'emmanuel.p@maaxracing.com', phone: '01 72 60 73 18', whatsapp: '' },
  /* Société qui vend. Affichée seulement dans les mentions légales et les CGV (obligatoire) : ne pas remettre l'adresse ailleurs.
     Vide = « à compléter ». Source : registre officiel, capital donné par le gérant, 22/12/2026. */
  LEGAL: {
    company: 'KAIROS',  // raison sociale
    form: 'SARL',       // forme juridique
    capital: '1 €',     // capital social (obligatoire)
    rcs: 'RCS Paris 101 424 646',
    vat: 'FR82101424646',  // n° de TVA intracommunautaire
    address: '196 B rue Raymond Losserand, 75014 Paris',  // siège
    director: 'Emmanuel Petit',  // directeur de la publication
    mediator: '',       // médiateur de la consommation : nom + site (obligatoire pour vendre aux particuliers)
    updated: '29/12/2026'
  },
  /* Mesures de l'atelier par taille, en cm. null = colonne masquée tant que l'atelier ne les a pas fournies. */
  SIZE_MEASURES: {
    '4 ans':  { chest: null, waist: null, inseam: null },
    '6 ans':  { chest: null, waist: null, inseam: null },
    '8 ans':  { chest: null, waist: null, inseam: null },
    '10 ans': { chest: null, waist: null, inseam: null },
    '12 ans': { chest: null, waist: null, inseam: null },
    '14 ans': { chest: null, waist: null, inseam: null },
    '16 ans': { chest: null, waist: null, inseam: null }
  },
  /* Contenus réels à fournir : tant qu'ils sont vides, la section correspondante n'est pas affichée.
     REVIEWS : [{ name: 'Karine', city: 'Melun', stars: 5, text: '…', date: '2027-03' }] (vrais avis uniquement)
     WORN_PHOTOS : [{ src: 'img/portees/1.jpg', alt: '…' }] (avec l'accord écrit des parents)
     MATERIALS : [['Maillot', 'composition, grammage…'], ['Pantalon', '…'], ['Gants', '…']] (fiche de l'atelier) */
  REVIEWS: [],
  WORN_PHOTOS: [],
  MATERIALS: [],
  /* « De ton idée à la réalité », projets réellement fabriqués (avec l'accord écrit des parents) :
     [{ title: 'Le requin de Léo', inspo: 'img/reel/1-idee.webp', design: '…', bat: '…', made: '…', worn: '…' }]
     Vide = seule la démonstration numérique est affichée. */
  REALITY: [],
  /* Carte cadeau : montant libre entre min et max, en euros */
  GIFT: { min: 20, max: 500 }
};
/* totaux calculés, ne rien écrire ici. after : de la validation de la maquette à la réception. before : la maquette, null si inconnue */
(D => {
  D.afterMin = D.fabMin + D.shipMin + D.homeMin;
  D.afterMax = D.fabMax + D.departMax + D.shipMax + D.homeMax;
  D.before = D.bat;
})(window.HK_CONFIG.DELAYS);
/* offre de lancement, calculée au chargement, ne rien écrire ici : en cours = PACK_PRICE devient le prix de l'offre, AFTER garde le prix normal,
   TXT la date de fin en toutes lettres. Finie ou absente = LAUNCH vaut null. */
(C => {
  const L = C.LAUNCH, paris = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  if (!L || paris > L.END) { C.LAUNCH = null; return; }
  L.AFTER = C.PACK_PRICE; C.PACK_PRICE = L.PRICE;
  L.TXT = new Date(L.END + 'T12:00:00Z').toLocaleDateString(window.HK_LANG === 'en' ? 'en-US' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
})(window.HK_CONFIG);
