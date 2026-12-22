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

## Garde-fou de la facture

`limits.js` compte les images dessinées chaque jour, au total (`DAY_MAX_IMAGES`) et par visiteur (`VISITOR_DAY_MAX_IMAGES`), réglables dans `wrangler.jsonc`. Au-delà, le studio répond 429 sans appeler Google. Il refuse aussi tout ce que le site n'envoie pas (4K, outils payants). Gardez en plus un plafond mensuel côté Google (AI Studio → Spend → Monthly spend cap) : il protège même si la clé fuite.

## Designs des commandes

`designs.js` garde le visuel, les logos et la fiche atelier d'une commande (Cloudflare KV, `DESIGNS`, effacés après 180 jours) et renvoie un lien, que le site attache à la commande Shopify. Dans `config.js` du site : `SHOPIFY.DESIGN_URL` = l'adresse du Worker suivie de `/design`.

## Liens de vote

`vote.js` garde 2 ou 3 images de tenues derrière un lien impossible à deviner, dans l'Union européenne (Durable Objects, `jurisdiction('eu')`), et compte les votes. Aucun nom, e-mail ni adresse IP n'est enregistré avec le vote. Le lien et ses images s'effacent seuls après 30 jours, ou dès que le parent le demande. Dans `config.js` du site : `VOTE_URL` = l'adresse du Worker suivie de `/vote`. Tant que `VOTE_URL` est vide, le site n'envoie rien.
