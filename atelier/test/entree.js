/* Entrée réservée aux essais : le vrai outil, plus deux portes pour vieillir une commande et lire la file d'envoi. */
import { Registre as Vrai } from '../src/registre.js';
import outil from '../src/index.js';
export class Registre extends Vrai {
  vieillir(ref, jours) { this.db.exec('UPDATE orders SET since=since-?1, wait_since=CASE wait_since WHEN 0 THEN 0 ELSE wait_since-?1 END, nudged=CASE nudged WHEN 0 THEN 0 ELSE nudged-?1 END WHERE ref=?2', jours * 864e5, ref); this.remind(); }
  async nettoyer() { this.set('menage', 0); this.clean(); }
  async file2() { this.db.exec("UPDATE messages SET next=0 WHERE state='attente'"); await this.flush(); }
  oubli() { this.db.exec('DELETE FROM logins'); }
  envois() { return this.all("SELECT dir, ref, subject, state, tries, reason FROM messages WHERE dir IN('out','avis')"); }
}
export default { ...outil, async fetch(req, env) {
  const u = new URL(req.url), r = env.REGISTRE.getByName('maax');
  if (u.pathname === '/_vieillir') { await r.vieillir(u.searchParams.get('ref'), +u.searchParams.get('j')); return new Response('ok'); }
  if (u.pathname === '/_oubli') { await r.oubli(); return new Response('ok'); }
  if (u.pathname === '/_nettoyer') { await r.nettoyer(); return new Response('ok'); }
  if (u.pathname === '/_file') { await r.file2(); return Response.json(await r.envois()); }
  return outil.fetch(req, env);
} };
