/* Fabriqué par i18n/build.js, ne pas modifier. Traduit les textes de config.js, qui reste commun aux deux langues. */
(()=>{const M={
 "img/logo-maax-racing-print.png": "../img/logo-maax-racing-print.png",
 "img/logo-maax-racing-une-encre.png": "../img/logo-maax-racing-une-encre.png",
 "Maillot": "Jersey",
 "Pantalon": "Pants",
 "Gants assortis": "Matching gloves",
 "Veste sans manches": "Sleeveless vest",
 "Coupe-vent": "Windbreaker",
 "T-shirt paddock": "Paddock T-shirt",
 "Sweat à capuche": "Hoodie",
 "Casquette": "Cap",
 "Tapis de moto": "Bike mat",
 "Housse de moto": "Bike cover",
 "Kit décoration moto": "Bike graphics kit",
 "Sac personnalisé": "Custom bag",
 "Gourde personnalisée": "Custom water bottle",
 "Carte bancaire": "Card",
 "fr-FR": "en-US"
};
const w=o=>{for(const k in o){const v=o[k];if(typeof v==='string'){if(M[v]!==undefined)o[k]=M[v]}else if(v&&typeof v==='object')w(v)}};w(window.HK_CONFIG);
const u=/^(\d+)\/(\d+)\/(\d+)$/.exec(window.HK_CONFIG.LEGAL.updated);if(u)window.HK_CONFIG.LEGAL.updated=new Date(+u[3],u[2]-1,+u[1]).toLocaleDateString('en-US',{day:'numeric',month:'long',year:'numeric'});
/* mesures rangées par taille : la clé change aussi */
const K={"4 ans":"Age 4","5 ans":"Age 5","6 ans":"Age 6","8 ans":"Age 8","10 ans":"Age 10","11 ans":"Age 11","12 ans":"Age 12","14 ans":"Age 14","16 ans":"Age 16","25 ans":"Age 25","35 ans":"Age 35","45 ans":"Age 45","55 ans":"Age 55"},m=window.HK_CONFIG.SIZE_MEASURES;for(const k in K)if(m&&m[k]){m[K[k]]=m[k];delete m[k]}})();
