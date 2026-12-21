/* =========================================================
   CONFIGURATION — à modifier ici, nulle part ailleurs.
   Tous les prix et délais sont des valeurs de démonstration,
   à valider avec l'atelier.
   ========================================================= */
window.HK_CONFIG = {
  BRAND: 'MAAX',                     // marque (validée le 20/12)
  SITE: 'MAAXRACING.COM',            // nom affiché (logo, signature des mails)
  BRAND_WORDS: ['MAAX', 'RACING.COM'], // mots du logo imprimé sur les tenues
  BRAND_LOGO: 'img/logo-maaxracing-print.png', // logo 3 « Empilé » donné au studio pour chaque tenue marquée
  SHOP_EMAIL: 'commandes@maaxracing.demo',      // expéditeur des mails de commande
  SUPPLIER_NAME: 'BittenX Sports',
  SUPPLIER_EMAIL: 'atelier@exemple.com',      // ← adresse dédiée de l'atelier (à remplacer)
  ORDER_PREFIX: 'MAAX-',             // numéros de commande : MAAX-0001, MAAX-0002…
  ORDER_DIGITS: 4,
  MAX_BAT_REVISIONS: 2,              // allers-retours de modification inclus

  /* délais en jours */
  DELAYS: { bat: 3, fabMin: 6, fabMax: 9, shipMin: 6, shipMax: 9 },

  /* pièces : [clé, libellé, prix €, dans le pack] */
  PIECES: [
    ['maillot',   'Maillot',            69, true],
    ['pantalon',  'Pantalon',           99, true],
    ['gants',     'Gants assortis',     35, true],
    ['veste',     'Veste sans manches', 79, false],
    ['coupevent', 'Coupe-vent',         65, false]
  ],
  PACK_DISCOUNT: 0.15,               // maillot + pantalon + gants
  SECOND_KIT_DISCOUNT: 0.10,         // 2e tenue assortie

  /* Générateur d'images IA (Google Gemini « Nano Banana »).
     AI_PROXY_URL : URL du Cloudflare Worker (voir worker/README.md) qui garde
     la clé Google côté serveur. Vide = clé saisie dans « Réglages IA » sur
     l'appareil, ou à défaut visuels de démonstration pré-générés. */
  AI_PROXY_URL: 'https://holeshot-studio.emmanuelpetit-travail.workers.dev',
  AI_MODELS: ['gemini-3.1-flash-image-preview', 'gemini-3.1-flash-image', 'gemini-2.5-flash-image'],

  // Générations de design (3 propositions = 1, une retouche = 1) offertes avant le paywall.
  // À tester en A/B : on peut aussi forcer la valeur avec ?free=6 dans l'adresse.
  GEN_FREE: 10,
  // Interrupteur du paywall. true = phase de test : générations illimitées, comme si
  // le pack était payé (aucun paiement, rien déduit de la commande). Remettre à false
  // pour réactiver le paywall. Une adresse avec ?free=N le réactive aussi pour un test A/B.
  PAYWALL_OFF: true,
  // Après combien de générations on propose le guide « On voit que tu es exigeant ».
  // 1 pendant les tests avec les amis (3 prévu en prod). Lien direct : ?guide=1
  GUIDE_AT: 1,
  GEN_PACK: 10,          // générations débloquées par achat
  GEN_PACK_PRICE: 5,     // prix du pack en euros (paiement simulé pour l'instant)
  /* Clubs et teams : remise par nombre de tenues (valeurs de démo, à valider avec l'atelier) */
  CLUB_TIERS: [[5, 0.10], [10, 0.15], [20, 0.20]],
  CLUB_REPLY_H: 48,      // délai de réponse annoncé à un club, en heures
  /* Frais de port par pays : [libellé, prix €]. Valeurs de démo, à valider avec l'atelier. */
  SHIPPING: { FR: ['France', 0], BE: ['Belgique', 9.9], LU: ['Luxembourg', 9.9], CH: ['Suisse', 14.9] },
  /* Livraison express : null = pas proposée (aucun délai express garanti par l'atelier pour l'instant).
     Exemple quand l'atelier le garantit : { days: 5, price: 30 } = 5 jours gagnés pour 30 €. */
  EXPRESS: null,
  /* Paiement Shopify (voir checkout.js). Tant qu'une valeur manque, le paiement reste simulé.
     VARIANTS : numéro de chaque article dans Shopify, au prix de PIECES (pack = maillot + pantalon + gants, remise PACK_DISCOUNT comprise).
     EXTRA_VARIANTS : les mêmes au prix « tenue en plus » (remise SECOND_KIT_DISCOUNT). Un prix changé ici doit l'être aussi dans Shopify :
     en cas d'écart, le studio refuse d'ouvrir le paiement. Les frais de port se règlent dans Shopify, aux mêmes montants que SHIPPING. */
  SHOPIFY: {
    DOMAIN: '',          // ex. ma-boutique.myshopify.com
    API_VERSION: '2026-10',
    DESIGN_URL: '',      // serveur qui garde le design pour l'atelier, voir worker/README.md
    VARIANTS:       { maillot: '', pantalon: '', gants: '', veste: '', coupevent: '', pack: '' },
    EXTRA_VARIANTS: { maillot: '', pantalon: '', gants: '', veste: '', coupevent: '', pack: '' }
  },
  /* Moyens de paiement affichés (aucun paiement réel branché pour l'instant) */
  PAY_METHODS: ['Carte bancaire', 'Apple Pay', 'PayPal'],

  /* Contact affiché sur le site. Vide = non affiché (le formulaire de contact reste disponible). */
  CONTACT: { email: '', phone: '', whatsapp: '' },
  /* Mentions légales et CGV : à compléter quand la société existe. Vide = « en cours de création ». */
  LEGAL: {
    company: '',        // raison sociale, ex. MAAX SAS
    form: '',           // forme et capital, ex. SAS au capital de 1 000 €
    rcs: '',            // RCS + n°, ex. RCS Paris 123 456 789
    vat: '',            // n° de TVA intracommunautaire
    address: '',        // adresse du siège
    director: '',       // directeur de la publication (nom)
    mediator: '',       // médiateur de la consommation : nom + site (obligatoire pour vendre aux particuliers)
    updated: '21/12/2026'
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
  /* Carte cadeau : montant libre entre min et max, en euros */
  GIFT: { min: 20, max: 500 }
};
