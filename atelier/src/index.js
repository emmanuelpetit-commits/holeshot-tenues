/* MAAX, suivi des commandes avec l'atelier.
   - email() : chaque mail reçu sur l'adresse dédiée est donné tel quel au registre, qui l'enregistre avant de le lire.
   - fetch() : paiement Shopify, page de suivi privée, page du client (BAT), page de l'atelier (fichiers).
   Tout le travail se fait dans le registre (registre.js), un Durable Object qui tourne et stocke en Union européenne. */
export { Registre } from './registre.js';

const registre = env => (env.LOCAL === '1' ? env.REGISTRE : env.REGISTRE.jurisdiction('eu')).getByName('maax');   // LOCAL : essais sur ordinateur, où la localisation n'existe pas

export default {
  fetch: (req, env) => registre(env).fetch(req),

  async email(message, env) {
    const raw = await new Response(message.raw).arrayBuffer();
    let err;
    for (let i = 0; i < 3; i++) {
      try { await registre(env).mail(raw, message.from, message.to); return; } catch (e) { err = e; }
    }
    /* le registre ne répond pas : le mail part tel quel chez le responsable plutôt que d'être perdu */
    console.error('registre indisponible', err);
    if (env.OWNER_EMAIL) { await message.forward(env.OWNER_EMAIL); return; }
    message.setReject('Temporary problem, please send your email again later');
  }
};
