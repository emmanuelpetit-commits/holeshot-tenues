/* Cloudflare Worker : relais vers Google Gemini qui garde la clé API secrète.
   Déploiement : voir worker/README.md. */
import { saveDesign, readDesign } from './designs.js';
import { IMAGE, TEXT, visitor, cleanPayload } from './limits.js';
import { voteRoutes } from './vote.js';
export { Meter } from './limits.js';
export { Vote } from './vote.js';

const ALLOWED_MODELS = ['gemini-nano-banana-2.1', 'gemini-3.1-flash-image-preview', 'gemini-3.1-flash-image', 'gemini-2.5-flash-image'];

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const ok = allowed.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': ok ? origin : 'null',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin'
    };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const { pathname } = new URL(req.url);
    if (/^\/vote(\/|$)/.test(pathname)) return voteRoutes(req, env, cors, ok);
    if (req.method === 'GET' && pathname.startsWith('/design/')) return readDesign(pathname, env);
    if (req.method !== 'POST' || !ok) return new Response('Forbidden', { status: 403, headers: cors });

    if (pathname === '/design') return saveDesign(req, env, cors);

    const body = await req.json().catch(() => null);
    if (!body || !ALLOWED_MODELS.includes(body.model)) {
      return new Response(JSON.stringify({ error: { message: 'Modèle non autorisé' } }), { status: 404, headers: { ...cors, 'Content-Type': 'application/json' } });
    }
    const fail = (status, code, message) => new Response(JSON.stringify({ error: { code, message } }), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
    const clean = cleanPayload(body);
    if (!clean) return fail(400, 'BAD_REQUEST', 'Demande invalide');

    // plafonds du jour : sans compteur, on ne dessine pas (la facture passe avant)
    const who = visitor(req), units = clean.image ? IMAGE : TEXT;
    let meter, seat;
    try {
      meter = env.METER.get(env.METER.idFromName('jour'));
      seat = await meter.take(who, units, +env.DAY_MAX_IMAGES, +env.VISITOR_DAY_MAX_IMAGES);
    } catch (e) { console.error('compteur', e); return fail(503, 'METER', 'Studio momentanément indisponible'); }
    if (!seat.ok) {
      console.warn('plafond atteint', seat.why);
      return seat.why === 'visitor' ? fail(429, 'VISITOR_DAY_LIMIT', 'Limite du jour atteinte pour ce visiteur') : fail(429, 'TOTAL_DAY_LIMIT', 'Limite du jour atteinte pour le studio');
    }

    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${body.model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify(clean.payload)
    });
    if (!r.ok) await meter.giveBack(who, units, seat.day).catch(e => console.error('compteur', e));
    return new Response(r.body, { status: r.status, headers: { ...cors, 'Content-Type': 'application/json' } });
  }
};
