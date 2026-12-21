/* Designs commandés : le studio les enregistre juste avant le paiement, la commande Shopify porte le lien.
   POST /design        { ref, sheet, images:[{ name, data:"data:image/…;base64,…" }] } → { url }
   GET  /design/<id>   page pour l'atelier : images à télécharger + fiche
   GET  /design/<id>/<n>   une image
   L'adresse contient un identifiant impossible à deviner. Rangé dans Cloudflare KV, effacé tout seul après KEEP_DAYS. */
const KEEP_DAYS = 180, MAX_BYTES = 20e6, MAX_IMAGES = 24;
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const json = (o, status, cors) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

export async function saveDesign(req, env, cors) {
  if (+req.headers.get('Content-Length') > MAX_BYTES) return json({ error: 'Trop lourd' }, 413, cors);
  const raw = await req.text();
  if (raw.length > MAX_BYTES) return json({ error: 'Trop lourd' }, 413, cors);
  let b; try { b = JSON.parse(raw); } catch { return json({ error: 'JSON invalide' }, 400, cors); }
  if (!b || !/^[A-Z0-9-]{4,24}$/.test(b.ref) || !Array.isArray(b.images) || !b.images.length || b.images.length > MAX_IMAGES) return json({ error: 'Demande invalide' }, 400, cors);
  const id = crypto.randomUUID().replace(/-/g, ''), ttl = { expirationTtl: KEEP_DAYS * 86400 }, images = [];
  for (const im of b.images) {
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(im && im.data));
    if (!m) return json({ error: 'Image invalide' }, 400, cors);
    let bytes; try { bytes = Uint8Array.from(atob(m[2]), c => c.charCodeAt(0)); } catch { return json({ error: 'Image invalide' }, 400, cors); }
    images.push({ name: String(im.name || 'image').slice(0, 60), type: m[1], bytes });
  }
  await Promise.all(images.map((im, n) => env.DESIGNS.put(`${id}/${n}`, im.bytes, ttl)));
  await env.DESIGNS.put(id, JSON.stringify({ ref: b.ref, sheet: String(b.sheet || '').slice(0, 20000), at: Date.now(), images: images.map(({ name, type }) => ({ name, type })) }), ttl);
  return json({ url: `${new URL(req.url).origin}/design/${id}` }, 200, cors);
}

export async function readDesign(path, env) {
  const m = /^\/design\/([0-9a-f]{32})(?:\/(\d{1,2}))?$/.exec(path);
  const d = m && await env.DESIGNS.get(m[1], 'json');
  const base = { 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'private, max-age=3600' };
  if (!d) return new Response('Design introuvable', { status: 404, headers: { ...base, 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' } });
  const file = n => `${d.ref}_${n}_${d.images[n].name.normalize('NFD').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'image'}.${EXT[d.images[n].type]}`;
  if (m[2] != null) {
    const im = d.images[+m[2]], bytes = im && await env.DESIGNS.get(`${m[1]}/${+m[2]}`, 'arrayBuffer');
    if (!bytes) return new Response('Image introuvable', { status: 404, headers: base });
    return new Response(bytes, { headers: { ...base, 'Content-Type': im.type, 'Content-Disposition': `inline; filename="${file(+m[2])}"` } });
  }
  const html = `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(d.ref)}</title>
<style>body{font:16px/1.5 system-ui,sans-serif;margin:0 auto;padding:20px;max-width:1000px;color:#111}img{max-width:100%;max-height:80vh;border:1px solid #ccc;background:#eee}figure{margin:0 0 24px}pre{white-space:pre-wrap;background:#f4f4f4;padding:16px}</style>
<h1>${esc(d.ref)}</h1><pre>${esc(d.sheet)}</pre>
${d.images.map((im, n) => `<figure><img src="/design/${m[1]}/${n}" alt=""><figcaption>${esc(im.name)} · <a href="/design/${m[1]}/${n}" download="${esc(file(n))}">Télécharger / Download</a></figcaption></figure>`).join('\n')}</html>`;
  return new Response(html, { headers: { ...base, 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'" } });
}
