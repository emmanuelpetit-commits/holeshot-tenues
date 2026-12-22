/* Liens de vote : un parent partage ses 2 ou 3 propositions, ses proches votent sans compte.
   POST /vote                { images:["data:image/jpeg;base64,…"] }  → { id, key, exp }   (key : pour effacer, gardée par le parent)
   GET  /vote/<id>           → { n, counts, exp }
   GET  /vote/<id>/<n>       → l'image n
   POST /vote/<id>           { choice, voter }  → { counts }   (un vote par appareil, modifiable)
   POST /vote/<id>/delete    { key }  → { ok }
   Chaque lien est un objet Cloudflare à part, rangé dans l'Union européenne (jurisdiction « eu »).
   Il ne contient que les images et les votes : ni nom, ni e-mail, ni adresse IP. Tout s'efface seul après KEEP_DAYS. */
import { DurableObject } from 'cloudflare:workers';
import { visitor } from './limits.js';

const KEEP_DAYS = 30, MAX_IMAGE = 700e3, MAX_VOTERS = 500, DAY_LINKS = 500, VISITOR_LINKS = 10;
const HEX = /^[0-9a-f]{32}$/;
const rnd = () => crypto.randomUUID().replace(/-/g, '');
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');

export class Vote extends DurableObject {
  async create(images, keyHash) {
    const exp = Date.now() + KEEP_DAYS * 864e5, kv = this.ctx.storage;
    await kv.setAlarm(exp); // d'abord l'effacement : jamais d'image sans date de fin
    for (let i = 0; i < images.length; i++) await kv.put('i' + i, images[i]);
    await kv.put('m', { n: images.length, keyHash, exp });
    await kv.put('v', {});
    return exp;
  }
  async meta() {
    const m = await this.ctx.storage.get('m');
    return m && m.exp > Date.now() ? m : null;
  }
  counts(m, v) { const c = Array(m.n).fill(0); for (const k in v) c[v[k]]++; return c; }
  async read() {
    const m = await this.meta();
    return m && { n: m.n, exp: m.exp, counts: this.counts(m, await this.ctx.storage.get('v') || {}) };
  }
  async image(i) { return await this.meta() ? await this.ctx.storage.get('i' + i) : null; }
  vote(choice, voter) {
    return this.ctx.blockConcurrencyWhile(async () => {
      const m = await this.meta(), v = await this.ctx.storage.get('v') || {};
      if (!m) return { why: 'gone' };
      if (choice >= m.n) return { why: 'bad' };
      if (!(voter in v) && Object.keys(v).length >= MAX_VOTERS) return { why: 'full' };
      v[voter] = choice;
      await this.ctx.storage.put('v', v);
      return { counts: this.counts(m, v) };
    });
  }
  async erase(keyHash) {
    const m = await this.ctx.storage.get('m');
    if (!m) return true;
    if (m.keyHash !== keyHash) return false;
    await this.alarm();
    return true;
  }
  async alarm() { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
}

const box = (env, id) => { const eu = env.VOTES.jurisdiction('eu'); return eu.get(eu.idFromName(id)); };

function jpeg(src) {
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(src));
  if (!m || m[1].length > MAX_IMAGE * 4 / 3) return null;
  try {
    const b = Uint8Array.from(atob(m[1]), c => c.charCodeAt(0));
    return b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF ? b : null;
  } catch { return null; }
}

/* corps JSON lu avec une limite réelle, même si Content-Length ment */
async function read(req, max) {
  if (+req.headers.get('Content-Length') > max || !req.body) return null;
  const parts = [], r = req.body.getReader(); let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > max) { await r.cancel(); return null; } parts.push(value); }
  try { return JSON.parse(await new Blob(parts).text()); } catch { return null; }
}

export async function voteRoutes(req, env, cors, ok) {
  const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  const [, , id, sub] = new URL(req.url).pathname.split('/');
  const gone = () => json({ error: { code: 'GONE', message: 'Ce lien n’existe plus' } }, 404), bad = () => json({ error: { code: 'BAD_REQUEST', message: 'Demande invalide' } }, 400);

  if (req.method === 'GET') {
    if (!HEX.test(id)) return gone();
    if (sub === undefined) { const d = await box(env, id).read(); return d ? json(d) : gone(); }
    if (!/^[0-2]$/.test(sub)) return gone();
    const im = await box(env, id).image(+sub);
    if (!im) return gone();
    // pas de cache partagé : une image effacée ne doit plus être servie
    return new Response(im, { headers: { 'Content-Type': 'image/jpeg', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'private, no-store', 'Content-Security-Policy': "default-src 'none'" } });
  }
  if (req.method !== 'POST' || !ok) return json({ error: { code: 'FORBIDDEN', message: 'Interdit' } }, 403);

  if (id === undefined) {
    const b = await read(req, 3 * MAX_IMAGE * 4 / 3 + 1000);
    if (!b || !Array.isArray(b.images) || b.images.length < 2 || b.images.length > 3) return bad();
    const images = b.images.map(jpeg);
    if (images.some(x => !x)) return bad();
    const seat = await env.METER.get(env.METER.idFromName('votes')).take(visitor(req), 1, DAY_LINKS, VISITOR_LINKS);
    if (!seat.ok) return json({ error: { code: 'DAY_LIMIT', message: 'Trop de liens créés aujourd’hui' } }, 429);
    const nid = rnd(), key = rnd(), exp = await box(env, nid).create(images, await sha(key));
    return json({ id: nid, key, exp });
  }
  if (!HEX.test(id)) return gone();
  const b = await read(req, 1000);
  if (!b) return bad();
  if (sub === 'delete') return HEX.test(b.key) && await box(env, id).erase(await sha(b.key)) ? json({ ok: true }) : json({ error: { code: 'FORBIDDEN', message: 'Interdit' } }, 403);
  if (sub !== undefined || !Number.isInteger(b.choice) || b.choice < 0 || !HEX.test(b.voter)) return bad();
  const r = await box(env, id).vote(b.choice, b.voter);
  return r.counts ? json(r) : r.why === 'gone' ? gone() : r.why === 'full' ? json({ error: { code: 'FULL', message: 'Le vote est complet' } }, 429) : bad();
}
