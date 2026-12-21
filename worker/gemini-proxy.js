/* Cloudflare Worker : relais vers Google Gemini qui garde la clé API secrète.
   Déploiement : voir worker/README.md. */
import { saveDesign, readDesign } from './designs.js';

const ALLOWED_MODELS = ['gemini-3.1-flash-image-preview', 'gemini-3.1-flash-image', 'gemini-2.5-flash-image'];

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const ok = allowed.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': ok ? origin : 'null',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin'
    };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const { pathname } = new URL(req.url);
    if (req.method === 'GET' && pathname.startsWith('/design/')) return readDesign(pathname, env);
    if (req.method !== 'POST' || !ok) return new Response('Forbidden', { status: 403, headers: cors });

    if (pathname === '/design') return saveDesign(req, env, cors);

    const body = await req.json().catch(() => null);
    if (!body || !ALLOWED_MODELS.includes(body.model)) {
      return new Response(JSON.stringify({ error: { message: 'Modèle non autorisé' } }), { status: 404, headers: { ...cors, 'Content-Type': 'application/json' } });
    }
    const { model, ...payload } = body;
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify(payload)
    });
    return new Response(r.body, { status: r.status, headers: { ...cors, 'Content-Type': 'application/json' } });
  }
};
