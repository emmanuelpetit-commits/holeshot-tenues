# MAAXRACING.COM : tenues motocross 100 % sur mesure (V1 démo)

Site de démonstration d'une marque de tenues motocross personnalisées pour enfants (4-16 ans).
V1 volontairement centrée sur **une seule chose : la tenue**, de l'idée jusqu'au colis.
Nom de marque provisoire ; prix et délais de démonstration, à valider avec l'atelier.

## Voir le site
- **En ligne** (GitHub Pages) : `https://emmanuelpetit-commits.github.io/holeshot-tenues/`
- **En local** : télécharger le repo, ouvrir `index.html`. Rien à installer.

## Parcours
1. **Inspiration** : photos, captures de jeu, description, thèmes.
2. **3 propositions IA**, puis retouches illimitées (texte libre ou raccourcis).
3. **Prénom, numéro, police** : aperçu vectoriel en direct du dos du maillot, 5 polices, 7 couleurs, contour, emplacements.
4. **Sponsors** : logos déposés, emplacement par logo, accord des sponsors.
5. **« Voir mon pilote avec »** (facultatif, offert) : 2-3 photos de l'enfant, accord parental, photos jamais enregistrées.
6. **Pièces et tailles** : pack à 139 €, BAT inclus, taille conseillée d'après la taille en cm, taille des gants, tenue en plus au même prix.
7. **Livraison et paiement** (simulé) : adresse, e-mail pour le BAT, date de réception avant de payer, alerte date de course, facture entreprise.
8. **Envoi automatique à l'atelier** : un mail avec un numéro unique dans l'objet (`[HK-0002] …`), visuels HD face/dos/manches, chaque logo en fichier séparé, fiche récap (pièces, tailles, police, couleurs, textes exacts, adresse). Le mail est affiché, copiable et ouvrable dans sa messagerie.
9. **BAT** : l'atelier répond avec le BAT en PDF ; le parent valide en un clic ou demande une correction (**2 allers-retours maximum**), chaque correction part aussi par mail.
10. **Fabrication** (6-9 j) → **expédition** (6-9 j) → **suivi** jusqu'à la livraison.

Une page « Boîte mail atelier (démo) » montre ce que reçoit le fabricant et permet de simuler ses réponses.

## Configuration
Tout se règle dans [`config.js`](config.js) : adresse e-mail de l'atelier (`SUPPLIER_EMAIL`), préfixe des numéros de commande, nombre de corrections, délais, prix des pièces, remises, frais de port.

## Vrai générateur IA
Le studio génère réellement les tenues avec **Google Gemini « Nano Banana 2 »** (`gen.js`) : 3 propositions à partir des inspirations, retouches, ajout du prénom et du numéro (une image de la police choisie est envoyée comme référence), pose des logos sponsors (chaque logo envoyé en référence), et projection de l'enfant dans sa tenue.
- **Démo (propriétaire)** : bouton « IA : mode démo » dans le studio → coller une clé de [aistudio.google.com/apikey](https://aistudio.google.com/apikey). Elle reste dans le navigateur, jamais dans le repo.
- **Production** : relais Cloudflare qui garde la clé secrète, voir [`worker/README.md`](worker/README.md), puis `AI_PROXY_URL` dans `config.js`.
- Sans clé ni relais : visuels d'exemple pré-générés (Noah #24).

## Paiement Shopify
`checkout.js` crée un panier Shopify et envoie le parent sur la page de paiement, avec pièces, tailles, prénom, numéro, pays et lien vers le design. Réglages : `SHOPIFY` dans `config.js`. Tant qu'une valeur manque ou que `OPEN` vaut false, le paiement reste simulé ; `?paiement=1` dans l'adresse ouvre le vrai paiement pour un essai. Si le prix Shopify diffère de celui du studio, le paiement ne s'ouvre pas.

## Compte du parent
`compte.html` et `compte.js` : connexion par les comptes clients Shopify (code reçu par e-mail), commandes, avancement de l'atelier, newsletter, demande de suppression. Toujours facultatif. Réglages : `ACCOUNT` dans `config.js` ; tant que `CLIENT_ID` est vide, rien n'apparaît sur le site. Dans Shopify, canal Headless > Customer Account API : client **Public**, origine `https://maaxracing.com`, retour et déconnexion `https://maaxracing.com/compte.html`.

## Ce qui est simulé
- Paiement, envoi du mail, réponses de l'atelier, suivi : simulés. Brouillon et commandes stockés dans le navigateur (localStorage).

## Pour une vraie version
- Backend : génération d'images, paiement (Stripe…), envoi réel des mails avec pièces jointes HD, réception du BAT par mail.
- Commandes envoyées à l'unité (le minimum de 3 kits par envoi n'est pas garanti au démarrage).
- RGPD : consentement parental, suppression des photos d'enfants, hébergement UE.
- Vérifier le nom de marque et les droits sur les logos sponsors.

## Fichiers
`index.html` (pages), `style.css`, `config.js` (réglages), `gen.js` (générateur IA), `worker/` (relais IA pour la production), `app.js` (studio, paiement, commandes, mails, atelier), `img/` (visuels IA).
