/* Faux studio pour les essais : une tenue (n° 0) et un logo (n° 1) ; le design « ffff… » n'existe pas. */
const PNG = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='), c => c.charCodeAt(0));
export default { fetch(req) {
  const m = /^\/design\/([0-9a-f]{32})\/(\d+)$/.exec(new URL(req.url).pathname);
  if (!m || +m[2] > 1 || /^f+$/.test(m[1])) return new Response('introuvable', { status: 404 });
  return new Response(PNG, { headers: { 'Content-Type': 'image/png', 'Content-Disposition': `inline; filename="X_${m[2]}_${+m[2] ? 'logo-Garage' : 'tenue'}.png"` } });
} };
