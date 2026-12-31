# MAAXRACING.COM : tenues motocross 100 % sur mesure (V1 démo)

Site de démonstration d'une marque de tenues motocross personnalisées pour enfants (4-16 ans).
V1 volontairement centrée sur **une seule chose : la tenue**, de l'idée jusqu'au colis.
Nom de marque provisoire ; prix et délais de démonstration, à valider avec l'atelier.

## Voir le site
- **En ligne** (GitHub Pages) : `https://emmanuelpetit-commits.github.io/holeshot-tenues/`
- **En local** : télécharger le repo, ouvrir `index.html`. Rien à installer.

## Parcours
1. **Inspiration** : photos, captures de jeu, description, thèmes.
2. **3 propositions**, puis retouches : une phrase libre qui ne parle que de texte ou de place (« ajoute ma team dans le bas du dos ») bouge un calque, sans redessiner. Changer une couleur et mélanger les propositions se font aussi sans nouvelle génération.
3. **Personnalisation** : prénom, nom, surnom, numéro, team ; police, couleur, contour, taille, inclinaison, effet et emplacements réglables pour chacun.
4. **Sponsors** : logos d'origine posés tels quels, un ou plusieurs emplacements, taille, rotation, fond uni retirable, déclaration signée.
5. **Essayage** (facultatif, offert) : 2-3 photos de l'enfant (ou de soi côté adulte), accord parental, photos jamais enregistrées ; ou un mannequin, sans photo. On peut y joindre 1 à 3 photos de la vraie moto (`bikes`, jamais enregistrées non plus), gardée d'origine ou refaite aux couleurs de la tenue (`S.bikeMode`, consigne `P.bike`). Annoncé en haut de l'accueil (`#projection`), à l'étape Design et juste avant de payer (`tryCard` dans `app.js`). Les exemples (`img/essai/`) montrent des pilotes inventés, jamais un client.
6. **Pièces et tailles** : pack à 129,90 € jusqu'au 15 février 2027 (gants offerts, `LAUNCH` dans config.js), puis 149,90 €, BAT inclus, taille conseillée d'après la taille en cm, taille des gants, tenue complète en plus, même design, à 129 €.
7. **Livraison et paiement** (simulé) : adresse, e-mail pour le BAT, date de réception avant de payer, alerte date de course, facture entreprise.
8. **Envoi automatique à l'atelier** : un mail avec un numéro unique dans l'objet (`[HK-0002] …`), visuels HD face/dos/manches, chaque logo en fichier séparé, fiche récap (pièces, tailles, police, couleurs, textes exacts, adresse). Le mail est affiché, copiable et ouvrable dans sa messagerie.
9. **BAT** : l'atelier répond avec le BAT en PDF ; le parent valide en un clic ou demande une correction (**2 allers-retours maximum**), chaque correction part aussi par mail.
10. **Fabrication** → **envoi groupé** → **suivi** jusqu'à la livraison.

Délais : ils partent du jour où le client valide sa maquette, pas de la commande. Toutes les durées sont dans `DELAYS` (`config.js`), affichées par `etapes.js`. `bat` à `null` = pas encore connu, le site l'écrit ; `seo/build.mjs` refuse de tourner si les ventes sont ouvertes sans lui.

Une page « Boîte mail atelier (démo) » montre ce que reçoit le fabricant et permet de simuler ses réponses.

## Configuration
Tout se règle dans [`config.js`](config.js) : adresse e-mail de l'atelier (`SUPPLIER_EMAIL`), préfixe des numéros de commande, nombre de corrections, délais, prix des pièces, remises, frais de port.

## Section adulte (`/adulte/`)
Le choix est allumé et la vente adulte est ouverte. Le site enfant ne change pas : le choix « Un enfant / Un adulte » se place juste avant, une fois par visite, jamais sur un lien direct.
- La page adulte suit l'ordre de la page enfant : une partie ajoutée d'un côté s'ajoute de l'autre. Ses images d'étapes sont dans `img/adulte/etapes/`, la tenue d'exemple dans `img/adulte/exemple/`.
- En anglais : `/en/adult/`, fabriquée par `i18n/build.js` à partir de `adulte/index.html` et `adulte/adulte.js`. Studio : `/en/?pour=adulte#studio`.
- Tant que rien n'est choisi, l'accueil ne montre que les parties générales (classe `tous` : étapes, livraison, garanties, questions), puis le choix une deuxième fois en bas. `tous-o` = seulement sans choix, `tous-x` = jamais sans choix. Un lien vers une partie enfant (`#prix`, `#studio`…) ramène au choix.
- Studio adulte : `/?pour=adulte#studio`. Mêmes étapes, brouillon à part (`hk1_draft_adulte`), consignes de dessin adultes (`VARA`, `GROWN`, `CALMA` dans `app.js`), prix `ADULT` de `config.js`. Si `ADULT.OPEN` vaut false, on y choisit ses tailles mais la commande reste fermée.
- Nom et numéro sur la photo de dos : `adulte/dos.js`.
- Film du virage en haut de la page : `img/adulte/virage-l.webp` et `virage-p.webp`, lus par `film.js` comme les films de l'accueil (72 images).
- **Éteindre le choix** : enlever `class="ad-on"` sur `<html>` dans `index.html`, puis `node i18n/build.js`. Essai section éteinte : `/?adulte=1`.
- Tailles : XS à 3XL, sans tableau de correspondance. Envoyées à l'atelier sous la forme « Adulte M » (`checkout.js`), pour ne pas les confondre avec les gants enfant.
- Vendue en tenue complète seulement : pièces seules et vestes n'ont pas de prix adulte. Une tenue adulte en plus est au même prix que la première, avec le même article `MAAX-ADULTE-PACK`.
- **Vente adulte ouverte** le 28/12. La refermer : `ADULT.OPEN: false` dans `config.js`, puis les scripts de la partie suivante (`noindex` revient, `/adulte/` et `/en/adult/` sortent du plan du site). Reprendre alors les phrases « taille adulte » de l'accueil, du guide des tailles et de la page tenue personnalisée.
- Shopify : article `tenue-maax-adulte`, variante `MAAX-ADULTE-PACK`, au même prix que `ADULT` (à changer à la fin de l'offre, avec `MAAX-PACK`), visible sur le canal Headless. L'outil atelier (holeshot-studio) reconnaît cette variante.
- Essai : `/?pour=adulte#studio`, jusqu'à la page de paiement.

## Pages pour Google et les IA (`seo/`)
Neuf pages françaises et quatre pages anglaises (sous `/en/`) en vrai HTML, `sitemap.xml` et `robots.txt`. Les textes sont dans `seo/pages.mjs` et `seo/pages-en.mjs`, le modèle dans `seo/build.mjs`. Une page et sa traduction se citent par `twin`.
Après un changement de prix, de délai, de tailles ou de texte : `node i18n/build.js`, `node seo/build.mjs`, puis encore `node i18n/build.js` (les pages anglaises lisent `en/etapes.js`, et l'accueil anglais est tiré de `index.html`). Le script met aussi à jour, dans `index.html`, le titre, l'aperçu de partage et le contenu écrit d'habitude par le JavaScript.
Tant que `SHOPIFY.OPEN` vaut false, les pages disent que les commandes ouvrent bientôt et aucune offre n'est déclarée aux moteurs. Aucun avis ni note dans les données structurées sans vrais avis.

## Vrai générateur IA
Le générateur (`gen.js`, Google Gemini) ne peint que le **dessin** de la tenue, sans aucun texte, sur un gabarit vierge fixe (`img/template-blank.jpg`). Il sert aussi à la projection de l'enfant dans sa tenue.

## « J'ai déjà la tenue » (`copie.js`)

1. Les photos sont lues avant tout dessin : côtés visibles, textes, logos.
2. L'écran de vérification demande la photo qui manque, ou « Je n'ai pas cette photo » (même style ou uni).
3. Chaque côté est recopié séparément, comparé à sa photo, et corrigé seulement si la correction est vraiment meilleure.
4. Textes et logos font partie du dessin : `layers.js` ne les pose pas une deuxième fois.

Logos : ils suivent la déclaration signée de `preuves.js`, obligatoire avant de payer. Tenue achetée en magasin : les logos de la marque sont retirés, sauf si le client déclare avoir son autorisation (et la signe).

## Calques (`layers.js`)
Textes, numéro, logos sponsors, drapeau et logo du site sont posés par le code, à des places fixes. Une seule configuration (`S`) sert à l'écran, à la commande et à la fiche atelier : mêmes réglages = même image, au pixel près.
- Poitrine : une zone sans dessin, réservée aux textes (`chestRows` : la team en grand, puis le numéro et les sponsors sur une même ligne). Le générateur reçoit le plan de ces places (`LAY.plan`) et dessine autour. Si le dessin monte trop, les textes se resserrent, puis le dessin entier glisse dessous (`refit`). Un texte n'efface jamais un dessin.
- Logo du site : petite signature aux mêmes endroits sur tous les maillots (`BRAND_SIGN` dans config.js : une ou plusieurs places parmi col, nuque et bas ; aujourd'hui col et nuque), en grand seulement si la poitrine n'a ni team ni sponsor. Un petit logo est toujours à l'arrière du pantalon, où rien d'autre n'est permis (`NOZONE`).
- Un seul numéro au plus sur le devant du maillot (`oneFront`), quel que soit le réglage.
- Sans choix du client, les textes sont noirs ou blancs selon la tenue. `HKColors.advise` propose 2 à 4 couleurs lisibles.
- « Adapter le design autour de mes textes » (`genAdapt`) redonne ses proportions au dessin resserré. Toute retouche passe par `safeEdit` : liste des éléments par vue, contrôle avant/après (un sujet principal ne disparaît jamais, un motif répété peut perdre des exemplaires), 3 essais au plus, sinon la tenue reste comme avant.
- Logos des sponsors : toujours visibles. `LAY.fabric` lit le tissu sous le logo, `LAY.sponsorArt` ajoute un contour (tissu uni) ou un fond découpé à la forme du logo (tissu dessiné). Le fichier du client n'est jamais modifié. Fonctions réutilisables pour tout vêtement.
- `EL_ZONES` : emplacements (repère 1024 × 1024 du gabarit). Changer le gabarit impose de refaire ces coordonnées et `img/template-mask.png`.
- Drapeau au col : `drapeaux.js` (243 pays et territoires, recherche sans accents) et `img/drapeaux/` (tirés de Noto Color Emoji, licence SIL OFL 1.1).
- Après chaque dessin, un contrôle cherche texte, logo ou couleur non demandés, et corrige une fois au plus.
- Annuler / rétablir, avant / après, version originale et copie dans la galerie.

- **Démo (propriétaire)** : bouton « IA : mode démo » dans le studio → coller une clé de [aistudio.google.com/apikey](https://aistudio.google.com/apikey). Elle reste dans le navigateur, jamais dans le repo.
- **Production** : relais Cloudflare qui garde la clé secrète, voir [`worker/README.md`](worker/README.md), puis `AI_PROXY_URL` dans `config.js`.
- Sans clé ni relais : visuels d'exemple pré-générés (Noah #24).

## Paiement Shopify
`checkout.js` crée un panier Shopify et envoie le parent sur la page de paiement, avec pièces, tailles, prénom, numéro, pays et lien vers le design. Réglages : `SHOPIFY` dans `config.js`. Tant qu'une valeur manque ou que `OPEN` vaut false, le paiement reste simulé ; `?paiement=1` dans l'adresse ouvre le vrai paiement pour un essai. Si le prix Shopify diffère de celui du studio, le paiement ne s'ouvre pas.

## Compte du parent
`compte.html` et `compte.js` : connexion par les comptes clients Shopify (code reçu par e-mail), commandes, avancement de l'atelier, newsletter, demande de suppression. Toujours facultatif. Réglages : `ACCOUNT` dans `config.js` ; tant que `OPEN` vaut `false`, aucun lien n'apparaît sur le site, seule l'adresse directe `compte.html` marche (essais). Dans Shopify, canal Headless > Customer Account API : client **Public**, origine `https://maaxracing.com`, retour et déconnexion `https://maaxracing.com/compte.html`.

## Ce qui est simulé
- Paiement, envoi du mail, réponses de l'atelier, suivi : simulés. Brouillon et commandes stockés dans le navigateur (localStorage).

## Pour une vraie version
- Backend : génération d'images, paiement (Stripe…), envoi réel des mails avec pièces jointes HD, réception du BAT par mail.
- Commandes envoyées à l'unité (le minimum de 3 kits par envoi n'est pas garanti au démarrage).
- RGPD : consentement parental, suppression des photos d'enfants, hébergement UE.
- Vérifier le nom de marque et les droits sur les logos sponsors.

## Fichiers
`index.html` (pages), `style.css`, `config.js` (réglages), `gen.js` (générateur), `layers.js` (textes et logos posés sur la tenue), `copie.js` (recopie d'une tenue existante), `worker/` (relais IA pour la production), `app.js` (studio, paiement, commandes, mails, atelier), `img/` (visuels IA).

## Plusieurs tenues dans une commande
`panier.js` : enfant et adulte dans la même commande, chacun avec son design. À l'étape Livraison, « + Tenue enfant », « + Tenue adulte » ou « Reprendre ce design » enregistre la tenue finie (comme avant un paiement) et ouvre le studio pour la suivante. Une ligne Shopify de quantité 1 par tenue, numérotée (`Tenue`), avec son propre lien `_Design`. Aucun article Shopify en plus, aucune remise : un autre design est au prix normal, le même design enfant garde `SECOND_PACK_PRICE`. La maquette est comprise dès qu'une tenue complète est dans la commande. L'outil atelier (holeshot-studio) range un dessin par tenue.

## Version anglaise (`/en/`)

Le français reste la source : on écrit dans `index.html`, `app.js`, `shop.js`… Le dossier `en/` est fabriqué, ne pas le modifier à la main.

1. Change un texte français.
2. `node i18n/build.js` : s'il manque une traduction, la liste s'affiche. Ajoute la phrase dans `i18n/en.json` (`texts` : à traduire ; `keep` et `data` : à laisser tel quel ; `files` : traduction propre à un fichier), puis relance.
3. `node seo/build.mjs` remet le sitemap à jour.

`node i18n/build.js --check` sort en erreur si un texte n'est pas traduit ou si `en/` est en retard. Les prix et délais viennent toujours de `config.js`, commun aux deux langues. Le choix de langue est dans `langue.js`.

## Mesure des visites (`mesure.js`)
Maison, sans cookie ni prestataire publicitaire : étapes atteintes, lien suivi (`/?l=nom-du-lien`), type d'appareil. Jamais de photo, de prénom ni de texte tapé. Chargé en premier sur toutes les pages. `app.js` appelle `mesure(...)`, `checkout.js` joint le nom du lien à la commande (`_Lien`). Si `mesure.js` manque ou tombe en panne, le site marche pareil. `?mesure=non` : ne plus compter cet appareil, comme la case de la page confidentialité. Si on ajoute une information envoyée, mettre à jour « Mesure des visites » dans `shop.js`.

## Sauvegarder une tenue sans commander

`sauver.js` (studio) et la liste de `compte.js`. Le visiteur se connecte à son compte, sa tenue part vers le Worker `maax-atelier` (`src/tenues.js`), et il la rouvre depuis « Mon compte » sur n'importe quel appareil. Le Worker doit être en ligne avant le site. Jamais de photo de pilote dans ce qui part (`HKRefaire.etat`). Durée : 180 jours, écrite aussi dans la confidentialité (`shop.js`).
