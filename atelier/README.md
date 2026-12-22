# Suivi des commandes avec l'atelier

L'atelier travaille uniquement par mail. Cet outil envoie chaque commande payée, range ses réponses dans la bonne commande et garde tout sur une page privée. C'est un Worker Cloudflare séparé du studio.

**Ce dépôt est public : aucune adresse mail, aucun mot de passe et aucune clé ne doit y être écrit.** Tout se règle dans Cloudflare ou dans la page Réglages.

## Le parcours

1. **Commande payée** : Shopify prévient l'outil. Il copie les images de la tenue depuis le studio.
2. **Mail à l'atelier**, en anglais : numéro, tailles, textes, logos, images. Jamais le nom, l'adresse, le mail ou le téléphone du client.
3. **Réponses** : rattachées par l'adresse de réponse (`…+MAAX-XXXXXXXX@…`), le fil de discussion, l'objet, le texte ou le nom des fichiers.
4. **BAT** : vérifié par toi, puis montré au client sur un lien secret. Il valide ou demande une correction (2 incluses).
5. **Feu vert** : toujours donné par un humain. L'atelier livre chez MAAX.
6. **Contrôle, envoi au client, livraison** : notés à la main.

Sans réponse, l'atelier est relancé après 3 jours (BAT) ou 11 jours (fabrication), deux fois au plus, puis tu es alerté.

## Ce qui évite de perdre une commande

- Un mail est enregistré avant d'être lu. S'il est illisible, sans numéro, ambigu ou d'un inconnu, il va dans « À classer » et tu es prévenu.
- Si l'outil est en panne, le mail est transféré tel quel à `OWNER_EMAIL`.
- Un envoi raté est gardé et réessayé 8 fois, puis signalé.
- Les trous dans les numéros Shopify sont affichés.
- Limite de Cloudflare : un mail de plus de 25 Mo est refusé, et l'atelier reçoit un message d'erreur.

## Installation

1. **Cloudflare > Workers & Pages > Create > Import a repository** : ce dépôt. Nom du projet `maax-atelier`, dossier racine (*Root directory*) `atelier`, commande de déploiement `npx wrangler deploy`.
2. **Dans ce Worker > Settings > Variables and Secrets**, deux « Secret » : `ADMIN_PASSWORD` (12 caractères minimum) et `OWNER_EMAIL` (ton adresse, celle confirmée à l'étape 3).
3. **Cloudflare > ton domaine > Email > Email Routing** : activer, ajouter et confirmer ton adresse de destination, puis **Catch-all address** : action *Send to a Worker*, `maax-atelier`. Tous les mails du domaine arrivent alors ici, sauf ceux d'une règle créée à part (par exemple `contact@`).
4. **Page de l'outil > Réglages** : adresse dédiée, adresse de livraison, mode essai. Créer une commande d'essai et jouer l'atelier depuis ta boîte mail.
5. **Shopify > Settings > Notifications > Webhooks**, au format JSON, vers l'adresse affichée dans Réglages : un pour *Order payment*, un pour *Order cancellation*. Copier la clé de signature affichée en bas de cette page dans Réglages.
6. **Passage en réel** : ajouter l'adresse de l'atelier dans les adresses de destination d'Email Routing. Il clique une fois sur le lien reçu. Puis Réglages > Mode réel.

L'offre gratuite de Cloudflare n'envoie qu'aux adresses de destination confirmées. C'est pourquoi le message au client part de ta propre boîte mail : l'outil le prépare.

## Données

- Stockées et traitées dans un Durable Object limité à l'Union européenne.
- 90 jours après la livraison ou l'annulation : mail du client, fiche, échanges et fichiers effacés. Restent le numéro, les dates et l'état.
- Mails bruts effacés après 60 jours, mails ignorés après 30 jours.
- Ce qui est écrit dans un mail est affiché, jamais exécuté. Seuls les vrais PDF et images s'ouvrent dans le navigateur.

## Fichiers

`src/index.js` entrée, `src/registre.js` commandes et mails, `src/texte.js` lecture et traduction, `src/mails.js` mails envoyés, `src/pages.js` pages. Si le site change le nom d'une propriété du panier (`checkout.js`) ou la fiche (`orderSheet`), adapter `texte.js`.

Essais : `npm ci && npm test` (parcours complet dans le moteur de Cloudflare, en local, sans aucun vrai mail).
