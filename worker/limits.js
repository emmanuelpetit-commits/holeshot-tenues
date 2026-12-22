/* Garde-fou de la facture Google : compte les images dessinées chaque jour (heure UTC), au total et par visiteur.
   Un visiteur = une adresse IP, jamais enregistrée en clair : seule une empreinte avec un sel tiré au hasard
   chaque jour est gardée, et tout est effacé au premier appel du lendemain.
   Les plafonds se règlent dans wrangler.jsonc : DAY_MAX_IMAGES et VISITOR_DAY_MAX_IMAGES. */
import { DurableObject } from 'cloudflare:workers';

export const IMAGE = 1, TEXT = 0.05; // un contrôle en texte coûte bien moins de 5 % d'une image

export class Meter extends DurableObject {
  async today() {
    const day = new Date().toISOString().slice(0, 10), kv = this.ctx.storage;
    if (await kv.get('day') !== day) {
      await kv.deleteAll();
      await kv.put({ day, salt: crypto.randomUUID(), total: 0 });
    }
    return day;
  }
  async key(who) {
    const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(await this.ctx.storage.get('salt') + who));
    return 'v:' + [...new Uint8Array(h)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  /* réserve avant l'appel à Google → { ok, day } ou { ok: false, why: 'total' | 'visitor' } */
  take(who, units, maxTotal, maxVisitor) {
    return this.ctx.blockConcurrencyWhile(async () => {
      const day = await this.today(), kv = this.ctx.storage, k = await this.key(who);
      const total = await kv.get('total') || 0, mine = await kv.get(k) || 0;
      if (total + units > maxTotal) return { ok: false, why: 'total' };
      if (mine + units > maxVisitor) return { ok: false, why: 'visitor' };
      await kv.put({ total: total + units, [k]: mine + units });
      return { ok: true, day };
    });
  }
  /* Google a refusé la demande : rien n'est facturé, on rend la réservation */
  giveBack(who, units, day) {
    return this.ctx.blockConcurrencyWhile(async () => {
      if (await this.today() !== day) return;
      const kv = this.ctx.storage, k = await this.key(who);
      await kv.put({ total: Math.max(0, (await kv.get('total') || 0) - units), [k]: Math.max(0, (await kv.get(k) || 0) - units) });
    });
  }
}

/* adresse du visiteur ; en IPv6, un même foyer change sans cesse d'adresse : on garde le début (/64) */
export function visitor(req) {
  const ip = req.headers.get('CF-Connecting-IP') || 'inconnu';
  if (!ip.includes(':')) return ip;
  const [head, tail] = ip.split('::'), a = head ? head.split(':') : [], b = tail ? tail.split(':') : [];
  const full = tail === undefined ? a : [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b];
  return full.slice(0, 4).map(x => x.replace(/^0+(?=.)/, '')).join(':');
}

const MAX_PARTS = 24, MAX_TEXT = 40000;
/* ne laisse passer que ce que le site envoie : un message, du texte et des images jointes, une seule image
   en sortie à la taille par défaut (1K). Pas de 4K ni d'outil payant glissé dans la demande. → payload ou null */
export function cleanPayload(body) {
  const parts = Array.isArray(body.contents) && body.contents.length === 1 && body.contents[0] && body.contents[0].parts;
  if (!Array.isArray(parts) || !parts.length || parts.length > MAX_PARTS) return null;
  const out = []; let text = 0;
  for (const p of parts) {
    const d = p && p.inline_data;
    if (p && typeof p.text === 'string') { text += p.text.length; out.push({ text: p.text }); }
    else if (d && /^image\/(png|jpeg|webp)$/.test(d.mime_type) && typeof d.data === 'string') out.push({ inline_data: { mime_type: d.mime_type, data: d.data } });
    else return null;
  }
  if (text > MAX_TEXT) return null;
  const g = body.generationConfig || {}, image = !Array.isArray(g.responseModalities) || g.responseModalities.includes('IMAGE');
  const ratio = g.imageConfig && g.imageConfig.aspectRatio;
  const generationConfig = { responseModalities: image ? ['TEXT', 'IMAGE'] : ['TEXT'] };
  if (image && /^\d{1,2}:\d{1,2}$/.test(ratio)) generationConfig.imageConfig = { aspectRatio: ratio };
  return { image, payload: { contents: [{ role: 'user', parts: out }], generationConfig } };
}
