# Serveur IA (production)

En démo, la clé Gemini peut être collée dans « Réglages IA » sur votre appareil.
Pour de vrais clients, la clé ne doit jamais être dans le navigateur : ce petit relais Cloudflare (gratuit jusqu'à 100 000 requêtes par jour) la garde secrète.

**Le plus simple (téléphone)** : bouton [Deploy to Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/emmanuelpetit-commits/holeshot-tenues/tree/main/worker) → connectez-vous à Cloudflare (et GitHub) → collez la clé Gemini quand elle est demandée → Deploy → copiez l'URL `…workers.dev` dans `AI_PROXY_URL` de `config.js`.

**À la main** :

1. Créez un compte sur [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Worker**.
2. Remplacez le code par le contenu de `gemini-proxy.js`, puis **Deploy**.
3. Dans **Settings → Variables and Secrets** du Worker :
   - `GEMINI_API_KEY` (type *Secret*) : votre clé de [aistudio.google.com/apikey](https://aistudio.google.com/apikey).
   - `ALLOWED_ORIGINS` (type *Text*) : `https://maaxracing.com,https://www.maaxracing.com,https://emmanuelpetit-commits.github.io`
4. Copiez l'URL du Worker (`https://….workers.dev`) dans `AI_PROXY_URL` de `config.js`.

## Paywall et sécurité

`limits.js` compte toutes les images dessinées par personne (un jeton au hasard par appareil). Au-delà de `FREE_IMAGES` plus les packs payés (KV, `pack:<jeton>`), le studio répond 402 `PAYWALL`. Interrupteur : `PAYWALL` dans `wrangler.jsonc`, à basculer avec `PAYWALL_OFF` dans `config.js` du site. `GET /solde/<jeton>` donne le crédit restant, en images.

Contre les robots, `DAY_MAX_IMAGES` et `VISITOR_DAY_MAX_IMAGES` limitent les images par jour, et les demandes que le site n'envoie pas (4K, outils payants) sont refusées. Le client ne voit qu'un message neutre. Gardez en plus un plafond mensuel et des alertes côté Google (AI Studio → Spend) : ils protègent même si la clé fuite.

## Designs des commandes

`designs.js` garde le visuel, les logos et la fiche atelier d'une commande (Cloudflare KV, `DESIGNS`, effacés après 180 jours) et renvoie un lien, que le site attache à la commande Shopify. Dans `config.js` du site : `SHOPIFY.DESIGN_URL` = l'adresse du Worker suivie de `/design`.

## Pack de générations

`packs.js` crédite 30 images par pack payé (la carte cadeau de 5 € « Pack 10 générations + 5 € sur ta tenue », variante `VARIANT` : à changer si l'article est recréé) au jeton du visiteur. Réglages, une seule fois :

1. Shopify → **Settings → Notifications → Webhooks** : événement *Order payment*, format JSON, adresse du Worker suivie de `/shopify/paid`.
2. Copier la clé de signature affichée sous les webhooks dans Cloudflare → **Settings → Variables and Secrets** du Worker : `SHOPIFY_WEBHOOK_SECRET` (type *Secret*).

Sans ce secret, la route répond 503 et ne crédite rien.

## Liens de vote

`vote.js` garde 2 ou 3 images de tenues derrière un lien impossible à deviner, dans l'Union européenne (Durable Objects, `jurisdiction('eu')`), et compte les votes. Aucun nom, e-mail ni adresse IP n'est enregistré avec le vote. Le lien et ses images s'effacent seuls après 30 jours, ou dès que le parent le demande. Dans `config.js` du site : `VOTE_URL` = l'adresse du Worker suivie de `/vote`. Tant que `VOTE_URL` est vide, le site n'envoie rien.
