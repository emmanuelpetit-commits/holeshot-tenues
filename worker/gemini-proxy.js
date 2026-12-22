/* Cloudflare Worker : relais vers Google Gemini qui garde la clé API secrète.
   Déploiement : voir worker/README.md. */
import { saveDesign, readDesign } from './designs.js';
import { orderPaid } from './packs.js';
import { IMAGE, TEXT, visitor, cleanPayload, tokenOf, paidImages } from './limits.js';
import { voteRoutes } from './vote.js';
export { Meter } from './limits.js';
export { Vote } from './vote.js';

const ALLOWED_MODELS = ['gemini-nano-banana-3', 'gemini-nano-banana-2.1', 'gemini-3.1-flash-image-preview', 'gemini-3.1-flash-image', 'gemini-2.5-flash-image'];

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const ok = allowed.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': ok ? origin : 'null',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Maax-Pack',
      'Access-Control-Expose-Headers': 'X-Maax-Used, X-Maax-Paid',
      'Vary': 'Origin'
    };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const { pathname } = new URL(req.url);
    if (/^\/vote(\/|$)/.test(pathname)) return voteRoutes(req, env, cors, ok);
    if (req.method === 'GET' && pathname.startsWith('/design/')) return readDesign(pathname, env);
    if (req.method === 'POST' && pathname === '/shopify/paid') return orderPaid(req, env);   // appelé par Shopify : pas d'origine, mais une signature
    const solde = req.method === 'GET' && ok && /^\/solde\/([0-9a-f]{32})$/.exec(pathname);
    if (solde) {
      const [used, paid] = await Promise.all([env.METER.get(env.METER.idFromName('p:' + solde[1])).used(), paidImages(env, solde[1])]);
      const offered = +env.FREE_IMAGES;
      return new Response(JSON.stringify({ used, offered, paid, left: Math.max(0, offered + paid - used) }), { headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    }
    if (req.method !== 'POST' || !ok) return new Response('Forbidden', { status: 403, headers: cors });

    if (pathname === '/design') return saveDesign(req, env, cors);

    const body = await req.json().catch(() => null);
    if (!body || !ALLOWED_MODELS.includes(body.model)) {
      return new Response(JSON.stringify({ error: { message: 'Modèle non autorisé' } }), { status: 404, headers: { ...cors, 'Content-Type': 'application/json' } });
    }
    const fail = (status, code, message) => new Response(JSON.stringify({ error: { code, message } }), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
    const clean = cleanPayload(body);
    if (!clean) return fail(400, 'BAD_REQUEST', 'Demande invalide');

    const who = visitor(req), units = clean.image ? IMAGE : TEXT;
    const token = tokenOf(req.headers.get('X-Maax-Pack')), paid = await paidImages(env, token);
    let meter, seat, wallet, credit;
    try {
      // 1. crédit de la personne (sans jeton : par adresse) ; les contrôles en texte sont offerts
      if (clean.image) {
        wallet = env.METER.get(env.METER.idFromName('p:' + (token || who)));
        credit = await wallet.spend(IMAGE, env.PAYWALL === 'on' ? +env.FREE_IMAGES + paid : null);
        if (!credit.ok) return fail(402, 'PAYWALL', 'Images offertes utilisées');
      }
      // 2. sécurité contre les robots : sans compteur, on ne dessine pas (la facture passe avant)
      meter = env.METER.get(env.METER.idFromName('jour'));
      seat = await meter.take(who, units, +env.DAY_MAX_IMAGES, +env.VISITOR_DAY_MAX_IMAGES + paid);
    } catch (e) { console.error('compteur', e); return fail(503, 'METER', 'Studio momentanément indisponible'); }
    if (!seat.ok) {
      console.warn('sécurité du jour atteinte', seat.why);
      if (wallet) await wallet.refund(IMAGE).catch(e => console.error('compteur', e));
      return fail(429, 'DAY_LIMIT', 'Studio momentanément indisponible');
    }

    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${body.model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify(clean.payload)
    });
    // refus de Google : rien n'est facturé, on rend l'image
    if (!r.ok) await Promise.all([meter.giveBack(who, units, seat.day), wallet && wallet.refund(IMAGE)]).catch(e => console.error('compteur', e));
    else if (credit) Object.assign(cors, { 'X-Maax-Used': String(credit.used), 'X-Maax-Paid': String(paid) });
    return new Response(r.body, { status: r.status, headers: { ...cors, 'Content-Type': 'application/json' } });
  }
};
