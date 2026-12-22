/* Pack de générations : Shopify prévient ici qu'une commande est payée, le pack est crédité au jeton du visiteur.
   POST /shopify/paid   webhook « Paiement de la commande » (orders/paid), signé avec SHOPIFY_WEBHOOK_SECRET
   KV pack:<jeton> = { images, packs, deducted, orders } ; lu par le compteur du studio (images permises = offertes + images). */
/* carte cadeau « Pack 10 générations + 5 € sur ta tenue » : Shopify envoie lui-même le code de 5 € par e-mail */
const VARIANT = 60488388804956, IMAGES = 30, KEEP_DAYS = 400;
const say = (text, status) => new Response(text, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

async function signed(raw, header, secret) {
  let sig; try { sig = Uint8Array.from(atob(header || ''), c => c.charCodeAt(0)); } catch { return false; }
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  return crypto.subtle.verify('HMAC', key, sig, raw);
}

export async function orderPaid(req, env) {
  /* sans secret, rien n'est crédité ; Shopify réessaie tout seul après une réponse 5xx */
  if (!env.SHOPIFY_WEBHOOK_SECRET) return say('SHOPIFY_WEBHOOK_SECRET manquant', 503);
  const raw = await req.arrayBuffer();
  if (!await signed(raw, req.headers.get('X-Shopify-Hmac-Sha256'), env.SHOPIFY_WEBHOOK_SECRET)) return say('Signature invalide', 401);
  if (req.headers.get('X-Shopify-Topic') !== 'orders/paid') return say('Ignoré', 200);
  let order; try { order = JSON.parse(new TextDecoder().decode(raw)); } catch { return say('JSON invalide', 400); }

  const bought = {};
  for (const l of order.line_items || []) {
    const token = ((l.properties || []).find(p => p.name === '_Pack') || {}).value;
    if (l.variant_id === VARIANT && l.quantity > 0 && /^[0-9a-f]{32}$/.test(token)) bought[token] = (bought[token] || 0) + l.quantity;
  }
  for (const [token, n] of Object.entries(bought)) {
    const k = `pack:${token}`, p = await env.DESIGNS.get(k, 'json') || { images: 0, packs: 0, deducted: 0, orders: [] };
    if (p.orders.includes(order.id)) continue;   // Shopify peut envoyer deux fois la même commande
    p.images += n * IMAGES; p.packs += n; p.orders.push(order.id);
    await env.DESIGNS.put(k, JSON.stringify(p), { expirationTtl: KEEP_DAYS * 86400 });
  }
  return say('OK', 200);
}
