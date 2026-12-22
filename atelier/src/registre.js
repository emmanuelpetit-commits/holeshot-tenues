import { DurableObject } from 'cloudflare:workers';
import PostalMime from 'postal-mime';
import { REF, newRef, token, findRefs, nearRefs, freshText, htmlToText, findTracking, kindOf, sniff, pdfWarn, safeName, readOrder } from './texte.js';
import { orderMail, fixMail, goMail, freeMail, remindMail, cancelMail } from './mails.js';
import * as P from './pages.js';

const H = 36e5, DAY = 24 * H, CHUNK = 1e6;
const MAX_FIX = 2;                        // corrections du BAT incluses (comme MAX_BAT_REVISIONS du site)
const WAIT = { envoyee: 3, correction_envoyee: 3, fabrication: 11 };     // jours sans nouvelle de l'atelier avant relance automatique
const MINE = ['a_envoyer', 'bat_recu', 'correction', 'bat_valide', 'expediee', 'recue'];   // c'est à nous de jouer
const KEEP_CLOSED = 90, KEEP_RAW = 60, FULL = 8e8;      // jours de conservation ; octets avant de refuser les gros fichiers d'inconnus
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const addr = s => { let [u, d] = String(s || '').trim().toLowerCase().split('@'); if (!d) return ''; if (d === 'googlemail.com') d = 'gmail.com'; if (d === 'gmail.com') u = u.split('+')[0].replace(/\./g, ''); return u + '@' + d; };
const days = t => Math.floor((Date.now() - t) / DAY);

export class Registre extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.db = ctx.storage.sql;
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY, v TEXT);
      CREATE TABLE IF NOT EXISTS orders(ref TEXT PRIMARY KEY, shop_id TEXT UNIQUE, shop_no TEXT, created INTEGER, status TEXT, since INTEGER, kits TEXT, sheet TEXT, race TEXT,
        design TEXT, images TEXT DEFAULT '', img_try INTEGER DEFAULT 0, mail TEXT DEFAULT '', test INTEGER DEFAULT 0, live INTEGER DEFAULT 0, tok_client TEXT UNIQUE, tok_atelier TEXT UNIQUE,
        v INTEGER DEFAULT 0, fixes INTEGER DEFAULT 0, fix_text TEXT DEFAULT '', wait_since INTEGER DEFAULT 0, reminders INTEGER DEFAULT 0, nudged INTEGER DEFAULT 0, tracking TEXT DEFAULT '', client_tracking TEXT DEFAULT '', unread INTEGER DEFAULT 0, alert TEXT DEFAULT '', purged INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY, ref TEXT, dir TEXT, at INTEGER, who TEXT DEFAULT '', subject TEXT DEFAULT '', body TEXT DEFAULT '', full TEXT DEFAULT '', mid TEXT DEFAULT '', raw TEXT DEFAULT '',
        state TEXT DEFAULT '', reason TEXT DEFAULT '', near TEXT DEFAULT '', tries INTEGER DEFAULT 0, next INTEGER DEFAULT 0, payload TEXT DEFAULT '');
      CREATE TABLE IF NOT EXISTS files(id TEXT PRIMARY KEY, ref TEXT, msg INTEGER, role TEXT, v INTEGER DEFAULT 0, shared INTEGER DEFAULT 0, name TEXT, kind TEXT, type TEXT, size INTEGER, warn INTEGER DEFAULT 0, at INTEGER);
      CREATE TABLE IF NOT EXISTS chunks(file TEXT, n INTEGER, data BLOB, PRIMARY KEY(file, n));
      CREATE TABLE IF NOT EXISTS shop(id TEXT PRIMARY KEY, no TEXT, at INTEGER, ref TEXT, note TEXT);
      CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY, until INTEGER);
      CREATE TABLE IF NOT EXISTS logins(ip TEXT, at INTEGER);
      CREATE INDEX IF NOT EXISTS m_ref ON messages(ref); CREATE INDEX IF NOT EXISTS m_mid ON messages(mid); CREATE INDEX IF NOT EXISTS f_ref ON files(ref);`);
    ctx.blockConcurrencyWhile(async () => { if (await ctx.storage.getAlarm() == null) await ctx.storage.setAlarm(Date.now() + 6e4); });
  }

  /* ---------- outils ---------- */
  all(q, ...a) { return this.db.exec(q, ...a).toArray(); }
  one(q, ...a) { return this.all(q, ...a)[0]; }
  get(k, d = '') { const r = this.one('SELECT v FROM settings WHERE k=?', k); return r ? r.v : d; }
  set(k, v) { this.db.exec('INSERT INTO settings VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', k, String(v)); }
  order(ref) { const o = this.one('SELECT * FROM orders WHERE ref=?', ref); if (o) o.kits = JSON.parse(o.kits); return o; }
  up(ref, o) { const k = Object.keys(o); this.db.exec(`UPDATE orders SET ${k.map(x => x + '=?').join(',')} WHERE ref=?`, ...Object.values(o), ref); }
  log(ref, body) { this.db.exec("INSERT INTO messages(ref,dir,at,body) VALUES(?,'sys',?,?)", ref, Date.now(), body); }
  status(o, s, body, extra = {}) { this.up(o.ref, { status: s, since: Date.now(), nudged: 0, reminders: 0, wait_since: WAIT[s] ? Date.now() : 0, ...extra }); if (body) this.log(o.ref, body); }
  soon(ms = 500) { return this.ctx.storage.setAlarm(Date.now() + ms); }
  put(bytes, f) {
    const id = token(), b = new Uint8Array(bytes);
    this.ctx.storage.transactionSync(() => {
      for (let n = 0; n * CHUNK < b.length || !n; n++) this.db.exec('INSERT INTO chunks VALUES(?,?,?)', id, n, b.slice(n * CHUNK, (n + 1) * CHUNK));
      this.db.exec('INSERT INTO files(id,ref,msg,role,v,name,kind,type,size,warn,at) VALUES(?,?,?,?,?,?,?,?,?,?,?)', id, f.ref || null, f.msg || null, f.role, f.v || 0, f.name, f.kind, f.type, b.length, f.warn ? 1 : 0, Date.now());
    });
    return id;
  }
  bytes(id) {
    const rows = this.all('SELECT data FROM chunks WHERE file=? ORDER BY n', id), out = new Uint8Array(rows.reduce((s, r) => s + r.data.byteLength, 0));
    let p = 0; for (const r of rows) { out.set(new Uint8Array(r.data), p); p += r.data.byteLength; }
    return out;
  }
  drop(id) { this.db.exec('DELETE FROM chunks WHERE file=?', id); this.db.exec('DELETE FROM files WHERE id=?', id); }

  /* ---------- qui reçoit quoi ----------
     Mode essai, ou commande d'essai : tout ce qui est destiné à l'atelier va au responsable. L'atelier ne reçoit rien.
     Le choix est figé au premier envoi (live) : une commande partie en essai ne se met pas à écrire à l'atelier en cours de route. */
  real(o) { return !o.test && (o.status === 'a_envoyer' ? this.get('mode') === 'reel' : !!o.live); }
  workshop(o) { return this.real(o) ? this.get('atelier') : this.env.OWNER_EMAIL; }
  replyTo(ref) { const [u, d] = this.get('adresse').split('@'); return ref ? `${u}+${ref}@${d}` : `${u}@${d}`; }

  /* tout envoi passe par cette file : gardé tant qu'il n'est pas parti, réessayé, signalé s'il échoue */
  queue(o, mail, files = []) {
    this.db.exec("INSERT INTO messages(ref,dir,at,who,subject,body,state,payload) VALUES(?,'out',?,?,?,?,'attente',?)", o.ref, Date.now(), this.real(o) ? 'Atelier' : 'Atelier (essai : envoyé à toi)', mail.subject, mail.text, JSON.stringify({ files, real: this.real(o) }));
    this.soon();
  }
  notify(subject, text, ref, path) {
    this.db.exec("INSERT INTO messages(ref,dir,at,who,subject,body,state,payload) VALUES(?,'avis',?,'Toi',?,?,'attente',?)", ref || null, Date.now(), subject, text + `\n\n${this.get('url')}${path || (ref ? '/c/' + ref : '/')}`, '{}');
    this.soon();
  }
  async flush() {
    for (const m of this.all("SELECT * FROM messages WHERE state='attente' AND next<=? ORDER BY id LIMIT 20", Date.now())) {
      const avis = m.dir === 'avis', o = m.ref && this.order(m.ref), real = !avis && JSON.parse(m.payload).real;
      try {
        const to = real ? this.get('atelier') : this.env.OWNER_EMAIL, from = this.get('adresse');
        if (!to || !from) throw new Error('adresse non réglée');
        const msg = { from: { name: avis ? 'Suivi MAAX' : 'MAAX Racing', email: from }, to, replyTo: avis ? from : this.replyTo(m.ref), subject: (avis || real ? '' : '[ESSAI] ') + m.subject, text: m.body };
        if (avis) msg.headers = { 'Auto-Submitted': 'auto-generated' };
        else if (m.tries < 2) {
          const prev = this.one("SELECT mid FROM messages WHERE ref=? AND mid<>'' AND dir IN('in','out') ORDER BY id DESC LIMIT 1", m.ref);
          if (prev) msg.headers = { 'In-Reply-To': `<${prev.mid}>`, References: `<${prev.mid}>` };
          let left = 15e6; const at = [];
          for (const id of JSON.parse(m.payload).files || []) { const f = this.one('SELECT * FROM files WHERE id=?', id); if (f && f.size <= left) { left -= f.size; at.push({ disposition: 'attachment', filename: f.name, type: f.type, content: this.bytes(id) }); } }
          if (at.length) msg.attachments = at;
        }                                   // 3e essai : sans pièces jointes, le lien vers les fichiers est déjà dans le texte
        const r = await this.env.EMAIL.send(msg);
        this.db.exec("UPDATE messages SET state='parti', mid=?, at=?, tries=tries+1, reason='' WHERE id=?", String(r && r.messageId || '').replace(/[<>]/g, ''), Date.now(), m.id);
      } catch (e) {
        const n = m.tries + 1, why = String(e && (e.code || e.message) || e).slice(0, 200), end = n >= 8;
        console.error('envoi', m.id, why);
        this.db.exec('UPDATE messages SET tries=?, next=?, state=?, reason=? WHERE id=?', n, Date.now() + Math.min(2 ** n, 60) * 6e4, end ? 'echec' : 'attente', why, m.id);
        if (end && o) { this.up(o.ref, { alert: 'Un mail à l’atelier n’est pas parti' }); this.notify(`${o.ref} : un mail à l'atelier n'est pas parti`, `Après 8 essais, le mail « ${m.subject} » n'est pas parti (${why}). Ouvre la commande pour le renvoyer.`, o.ref); }
      }
    }
  }

  async alarm() {
    const step = async (name, f) => { try { await f(); } catch (e) { console.error(name, e); } };
    await step('images', () => this.fetchImages());
    await step('envois', () => this.flush());
    await step('relances', () => this.remind());
    await step('ménage', () => this.clean());
    const next = this.one("SELECT MIN(next) t FROM messages WHERE state='attente'").t, img = this.one("SELECT 1 x FROM orders WHERE images='attente'");
    await this.soon(Math.max(2e3, Math.min(H, next == null ? H : next - Date.now(), img ? 12e4 : H)));
  }

  /* ---------- 1. la commande payée arrive de Shopify ---------- */
  async shopify(req) {
    const raw = await req.arrayBuffer(), secret = this.get('shopify');
    if (!secret) return new Response('Clé Shopify non réglée', { status: 503 });
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    let sig; try { sig = Uint8Array.from(atob(req.headers.get('X-Shopify-Hmac-Sha256') || ''), c => c.charCodeAt(0)); } catch { sig = new Uint8Array(); }
    if (!await crypto.subtle.verify('HMAC', key, sig, raw)) return new Response('Signature refusée', { status: 401 });
    const topic = req.headers.get('X-Shopify-Topic') || '', o = JSON.parse(new TextDecoder().decode(raw));
    this.set('shopify_vu', Date.now());
    if (String(o.id).startsWith('8209829119461545')) return new Response('ok');          // la fausse commande du bouton « Envoyer un test » de Shopify
    if (topic === 'orders/paid') this.paid(o);
    else if (topic === 'orders/cancelled') this.cancelled(String(o.id));
    return new Response('ok');
  }
  paid(o) {
    const id = String(o.id), no = String(o.name || o.order_number || '');
    if (this.one('SELECT 1 x FROM shop WHERE id=?', id)) return;                    // Shopify peut envoyer deux fois la même commande
    const r = readOrder(o), test = !!o.test;
    if (!r.kits.length) { this.db.exec('INSERT INTO shop VALUES(?,?,?,?,?)', id, no, Date.now(), '', 'pas de tenue (pack de générations…)'); return; }
    this.ctx.storage.transactionSync(() => {
      const ref = this.create({ ...r, shopId: id, no, mail: String(o.contact_email || o.email || '').slice(0, 200), test });
      this.db.exec('INSERT INTO shop VALUES(?,?,?,?,?)', id, no, Date.now(), ref, '');
    });
  }
  create({ ref, design, race, kits, sheet, shopId, no, mail, test, quiet }) {
    if (!REF.test(ref) || this.one('SELECT 1 x FROM orders WHERE ref=?', ref)) ref = newRef();
    this.db.exec('INSERT INTO orders(ref,shop_id,shop_no,created,status,since,kits,sheet,race,design,images,mail,test,tok_client,tok_atelier) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
      ref, shopId || null, no, Date.now(), 'a_envoyer', Date.now(), JSON.stringify(kits), sheet, race, design, design ? 'attente' : 'manque', mail, test ? 1 : 0, token(), token());
    this.log(ref, `Commande ${no} reçue${test ? ' (essai)' : ''}.`);
    if (!design && !quiet) this.ready(ref);
    this.soon();
    return ref;
  }
  cancelled(id) {
    const x = this.one('SELECT ref FROM orders WHERE shop_id=?', id), o = x && this.order(x.ref);
    if (!o || o.status === 'annulee') return;
    const sent = o.status !== 'a_envoyer';
    this.status(o, 'annulee', 'Commande annulée dans Shopify.');
    if (sent) this.queue(o, cancelMail(o));
    this.notify(`${o.ref} : commande annulée`, `La commande ${o.shop_no} vient d'être annulée dans Shopify.${sent ? " L'atelier reçoit un mail pour tout arrêter." : " L'atelier n'avait encore rien reçu."}`, o.ref);
  }
  /* les images de la tenue et les logos, copiés depuis le studio */
  async fetchImages() {
    for (const o of this.all("SELECT ref, design, img_try FROM orders WHERE images='attente' LIMIT 5")) {
      const got = []; let fail = '';
      for (let n = 0; n < 24; n++) {
        let r; try { r = await this.env.STUDIO.fetch(`https://studio/design/${o.design}/${n}`); } catch (e) { fail = String(e); break; }
        if (r.status === 404) break;
        if (!r.ok) { fail = 'studio ' + r.status; break; }
        const b = new Uint8Array(await r.arrayBuffer()), t = sniff(b);
        if (t.kind !== 'img') continue;
        const cd = /filename="([^"]+)"/.exec(r.headers.get('Content-Disposition') || '');
        got.push([b, t, safeName(cd ? cd[1] : `${o.ref}_${n}.${t.ext}`)]);
      }
      if (!got.length || fail) {
        const end = o.img_try >= 5 || (!fail && !got.length);
        this.up(o.ref, { img_try: o.img_try + 1, images: end ? 'manque' : 'attente' });
        if (end) this.ready(o.ref);
        continue;
      }
      if (!this.one("SELECT 1 x FROM orders WHERE ref=? AND images='attente'", o.ref)) continue;
      for (const [b, t, name] of got) this.put(b, { ref: o.ref, role: 'design', name, kind: t.kind, type: t.type });
      this.up(o.ref, { images: 'ok' });
      this.ready(o.ref);
    }
  }
  /* commande complète : envoi automatique si c'est réglé ainsi, sinon elle attend un clic */
  ready(ref) {
    const o = this.order(ref);
    if (!o || o.status !== 'a_envoyer') return;
    const size = o.kits.some(k => k.items.some(([, z]) => z === '?'));
    if (size) this.up(ref, { alert: 'Une taille manque : demande-la au client avant d’envoyer' });
    if (o.images === 'ok' && !size && this.get('auto') === '1') { this.sendOrder(o); this.notify(`${ref} : nouvelle commande envoyée à l'atelier`, `La commande ${o.shop_no} est payée. Le mail est parti à l'atelier.`, ref); return; }
    if (o.images === 'manque') this.up(ref, { alert: 'Images de la tenue introuvables' + (size ? ', et une taille manque' : '') });
    this.notify(`${ref} : nouvelle commande à envoyer`, `La commande ${o.shop_no} est payée.${o.images === 'manque' ? ' Attention : les images de la tenue sont introuvables.' : ''}${size ? ' Attention : une taille manque.' : ''} Relis le mail, puis envoie-le à l'atelier.`, ref);
  }
  sendOrder(o) {
    const files = this.all("SELECT id,name FROM files WHERE ref=? AND role='design' ORDER BY rowid", o.ref);
    this.queue(o, orderMail(o, files, `${this.get('url')}/o/${o.tok_atelier}`), files.map(f => f.id));
    this.status(o, 'envoyee', this.real(o) ? 'Commande envoyée à l’atelier.' : 'Essai : mail de commande envoyé à toi, pas à l’atelier.', { alert: '', live: this.real(o) ? 1 : 0 });
  }

  /* ---------- 2. un mail arrive ---------- */
  async mail(raw, from, to) {
    /* a. enregistré d'abord, lu ensuite : une erreur de lecture ne fait perdre aucun mail */
    const known = addr(from) === addr(this.get('atelier')) || addr(from) === addr(this.env.OWNER_EMAIL);
    const cut = !known && this.db.databaseSize > FULL && raw.byteLength > 2e5;
    const file = this.put(cut ? raw.slice(0, 2e5) : raw, { role: 'mail', name: 'mail.eml', kind: 'autre', type: 'application/octet-stream' });
    this.db.exec("INSERT INTO messages(dir,at,who,raw,state,reason) VALUES('in',?,?,?,'cote','Mail pas encore lu')", Date.now(), from, file);
    const id = this.one('SELECT last_insert_rowid() id').id;
    try { await this.read(id, raw, from, to); } catch (e) {
      console.error('lecture', e);
      this.db.exec("UPDATE messages SET state='cote', reason='Mail illisible : ouvre le fichier d’origine' WHERE id=?", id);
      this.aside(id);
    }
  }
  async read(id, raw, from, to) {
    const p = await PostalMime.parse(raw), head = k => p.headers.filter(h => h.key === k).map(h => h.value);
    const sender = (p.from && p.from.address) || from, full = (p.text || htmlToText(p.html)).slice(0, 2e5), text = freshText(full).slice(0, 2e4);
    const files = (p.attachments || []).slice(0, 40).map(a => {
      const b = typeof a.content === 'string' ? new TextEncoder().encode(a.content) : new Uint8Array(a.content), t = sniff(b);
      let name = safeName(a.filename || 'fichier'); if (t.ext && !new RegExp(`\\.(${t.ext}|jpeg)$`, 'i').test(name)) name += '.' + t.ext;
      return { b, ...t, size: b.length, name, orig: String(a.filename || ''), inline: a.disposition === 'inline' || a.related, warn: t.kind === 'pdf' && pdfWarn(b) };
    });
    const mid = String(p.messageId || '').replace(/[<>\s]/g, '');
    if (mid && this.one("SELECT 1 x FROM messages WHERE mid=? AND dir='in'", mid)) { this.db.exec("UPDATE messages SET state='doublon', reason='Déjà reçu', mid='' WHERE id=?", id); return; }
    this.db.exec('UPDATE messages SET who=?, subject=?, body=?, full=?, mid=? WHERE id=?', sender, (p.subject || '').slice(0, 500), text, full === text ? '' : full, mid, id);
    for (const f of files) f.id = this.put(f.b, { msg: id, role: 'recu', name: f.name, kind: f.kind, type: f.type, warn: f.warn });

    /* b. à quelle commande ? l'adresse de réponse et le fil d'abord, l'objet et le texte ensuite */
    const refs = this.all('SELECT ref FROM orders').map(r => r.ref), set = new Set();
    findRefs([to, ...head('to'), ...head('cc')].join(' '), refs).forEach(r => set.add(r));
    const ids = [...head('in-reply-to'), ...head('references')].join(' ').match(/<[^>]+>/g) || [];
    for (const m of ids.slice(-30)) { const x = this.one("SELECT ref FROM messages WHERE mid=? AND ref IS NOT NULL", m.slice(1, -1).trim()); if (x) set.add(x.ref); }
    const said = new Set(findRefs([p.subject, text, ...files.map(f => f.orig)].join('\n'), refs)), both = new Set([...set, ...said]);
    let reason = '';
    if (both.size > 1) reason = 'Plusieurs commandes citées : ' + [...both].join(', ');
    else if (!both.size) reason = 'Aucun numéro de commande reconnu';
    const ref = both.size === 1 ? [...both][0] : null, o = ref && this.order(ref);

    /* c. vient-il bien de l'atelier ? */
    const auth = (head('authentication-results')[0] || '') + ' ' + (head('arc-authentication-results')[0] || '');
    const auto = head('auto-submitted').some(v => !/^no\b/i.test(v)) || /^(mailer-daemon|postmaster)@/i.test(sender) || head('x-failed-recipients').length;
    if (auto) reason = 'Réponse automatique ou mail non remis';
    else if (/\bdmarc=fail\b/i.test(auth)) reason = 'Expéditeur non authentifié (peut-être une usurpation)';
    else if (o && addr(sender) !== addr(this.workshop(o))) reason = 'Expéditeur inconnu : ' + sender;
    if (!o || reason) {
      const near = [...both, ...nearRefs([p.subject, text, ...files.map(f => f.orig)].join('\n'), refs)];
      this.db.exec("UPDATE messages SET state='cote', reason=?, near=? WHERE id=?", reason, [...new Set(near)].join(','), id);
      this.aside(id, auto && addr(sender) === addr(this.env.OWNER_EMAIL));
      return;
    }
    this.attach(id, o);
  }
  aside(id, quiet) {
    const m = this.one('SELECT * FROM messages WHERE id=?', id), n = +this.one("SELECT COUNT(*) n FROM messages WHERE dir='avis' AND ref IS NULL AND at>?", Date.now() - DAY).n;
    if (quiet || n >= 20) return;                 // plafond contre le spam et les boucles : la page de suivi les montre tous
    this.notify('Un mail est à classer', `Mis de côté : ${m.reason}.\nDe : ${m.who}\nObjet : ${m.subject || '(vide)'}`, null, '/a-classer');
  }
  /* rattache un mail à une commande et en tire les conséquences. Rien ici ne valide un BAT ni ne lance une fabrication. */
  attach(id, o) {
    const m = this.one('SELECT * FROM messages WHERE id=?', id), files = this.all('SELECT * FROM files WHERE msg=? ORDER BY rowid', id), kind = kindOf(m.body, files);
    this.db.exec("UPDATE messages SET ref=?, state='ok', reason=?, near='' WHERE id=?", o.ref, kind, id);
    this.db.exec('UPDATE files SET ref=? WHERE msg=? OR id=?', o.ref, id, m.raw);
    const upd = { unread: o.unread + 1 }; if (o.wait_since) { upd.wait_since = Date.now(); upd.reminders = 0; }
    this.up(o.ref, upd);
    let subject = 'message de l’atelier', extra = '';
    if (kind === 'question') subject = 'question de l’atelier';
    if (kind === 'bat') {
      if (['envoyee', 'correction', 'correction_envoyee', 'bat_recu', 'bat_client'].includes(o.status)) {
        const v = o.v + 1;
        for (const f of files) if (f.kind === 'pdf' || (f.kind === 'img' && f.size > 30000)) this.db.exec("UPDATE files SET role='bat', v=? WHERE id=?", v, f.id);
        this.status(o, 'bat_recu', `BAT V${v} reçu de l’atelier.`, { v });
        subject = `BAT V${v} reçu`; extra = '\n\nVérifie-le, puis montre-le au client.';
      } else { this.up(o.ref, { alert: 'Un fichier est arrivé alors que le BAT était déjà validé' }); subject = 'fichier reçu après validation du BAT'; }
    }
    if (kind === 'shipped') {
      const t = findTracking(m.body);
      if (t && o.status === 'fabrication') { this.status(o, 'expediee', `Colis parti de l’atelier. Suivi : ${t.carrier} ${t.number}`.trim(), { tracking: `${t.carrier} ${t.number}`.trim() }); subject = 'colis parti de l’atelier'; }
      else { this.up(o.ref, { alert: t ? `L’atelier annonce un envoi (${t.carrier} ${t.number}) alors que la fabrication n’est pas lancée` : 'L’atelier annonce un envoi, sans numéro de suivi lisible' }); subject = 'envoi annoncé, à vérifier'; }
    }
    this.notify(`${o.ref} : ${subject}`, `${m.body.slice(0, 1500)}${files.length ? `\n\n${files.length} fichier(s) joint(s).` : ''}${extra}`, o.ref);
  }

  /* ---------- 3. relances ---------- */
  remind() {
    for (const o of this.all("SELECT * FROM orders WHERE status NOT IN('livree','annulee')")) {
      const late = o.wait_since && Date.now() - o.wait_since > WAIT[o.status] * DAY;
      if (late && o.reminders < 2) {
        this.queue(o, remindMail(o, days(o.since))); this.up(o.ref, { wait_since: Date.now(), reminders: o.reminders + 1 });
        this.log(o.ref, `Relance ${o.reminders + 1} envoyée à l’atelier.`);
      } else if (late && o.reminders === 2) {
        this.up(o.ref, { reminders: 3, alert: 'L’atelier ne répond pas après 2 relances' });
        this.notify(`${o.ref} : l'atelier ne répond pas`, "Deux relances sont parties sans réponse. Contacte-le par téléphone ou WhatsApp.", o.ref);
      }
      const wait = MINE.includes(o.status) ? 1 : o.status === 'bat_client' ? 4 : 0;
      if (wait && Date.now() - Math.max(o.since, o.nudged) > wait * DAY * (o.nudged ? 2 : 1)) {
        this.up(o.ref, { nudged: Date.now() });
        this.notify(`${o.ref} : en attente depuis ${days(o.since)} jour(s)`, o.status === 'bat_client' ? 'Le client n’a pas encore répondu pour son BAT. Relance-le.' : `Étape : ${P.STATUS[o.status]}. C'est à toi de jouer.`, o.ref);
      }
    }
  }
  clean() {
    if (Date.now() - +this.get('menage', 0) < DAY) return;
    this.set('menage', Date.now());
    this.db.exec('DELETE FROM sessions WHERE until<?', Date.now()); this.db.exec('DELETE FROM logins WHERE at<?', Date.now() - DAY);
    this.db.exec("DELETE FROM messages WHERE dir='avis' AND state='parti' AND at<?", Date.now() - 30 * DAY);
    /* commandes terminées : mail du client, textes, images et échanges effacés. Restent le numéro, les dates et l'état. */
    for (const o of this.all("SELECT ref FROM orders WHERE status IN('livree','annulee') AND purged=0 AND since<?", Date.now() - KEEP_CLOSED * DAY)) {
      for (const f of this.all('SELECT id FROM files WHERE ref=?', o.ref)) this.drop(f.id);
      this.db.exec("DELETE FROM messages WHERE ref=? AND dir<>'sys'", o.ref);
      this.up(o.ref, { mail: '', sheet: '', kits: '[]', fix_text: '', tracking: '', client_tracking: '', purged: 1 });
    }
    for (const f of this.all("SELECT f.id, f.msg FROM files f WHERE role='mail' AND at<? AND NOT EXISTS(SELECT 1 FROM messages m WHERE m.raw=f.id AND m.state='cote')", Date.now() - KEEP_RAW * DAY)) { this.drop(f.id); this.db.exec("UPDATE messages SET raw='' WHERE raw=?", f.id); }
    for (const m of this.all("SELECT id FROM messages WHERE state IN('ignore','doublon') AND at<?", Date.now() - 30 * DAY)) { for (const f of this.all('SELECT id FROM files WHERE msg=? OR id=(SELECT raw FROM messages WHERE id=?)', m.id, m.id)) this.drop(f.id); this.db.exec('DELETE FROM messages WHERE id=?', m.id); }
    const full = this.db.databaseSize; if (full > 7e8) this.notify('Suivi MAAX : espace bientôt plein', `${Math.round(full / 1e6)} Mo utilisés sur 1000. Classe ou ignore les vieux mails, ou préviens Claude.`);
  }

  /* ---------- 4. pages ---------- */
  async fetch(req) {
    const url = new URL(req.url), path = url.pathname, post = req.method === 'POST';
    try {
      if (path === '/shopify' && post) return await this.shopify(req);
      if (post && req.headers.get('Origin') !== url.origin) return P.text('Demande refusée', 403);      // un autre site ne peut pas cliquer à notre place
      let m;
      if ((m = /^\/bat\/([0-9a-f]{40})(?:\/([0-9a-f]{40}))?$/.exec(path))) return await this.client(req, m[1], m[2], post);
      if ((m = /^\/o\/([0-9a-f]{40})(?:\/([0-9a-f]{40}))?$/.exec(path))) return this.atelier(m[1], m[2]);
      if (path === '/robots.txt') return P.text('User-agent: *\nDisallow: /');
      if (!this.env.ADMIN_PASSWORD || this.env.ADMIN_PASSWORD.length < 12 || !this.env.OWNER_EMAIL) return P.setup(this.env);
      if (path === '/connexion') return await this.login(req, post, url);
      if (!await this.session(req)) return P.redirect('/connexion');
      if (this.get('url') !== url.origin) this.set('url', url.origin);
      return await this.admin(req, url, path, post);
    } catch (e) { console.error(path, e); return P.text('Erreur, réessaie dans un instant.', 500); }
  }
  async session(req) {
    const c = /(?:^|;\s*)s=([0-9a-f]{40})/.exec(req.headers.get('Cookie') || '');
    return !!c && !!this.one('SELECT 1 x FROM sessions WHERE hash=? AND until>?', await sha(c[1]), Date.now());
  }
  async login(req, post, url) {
    if (!post) return P.login();
    const ip = req.headers.get('CF-Connecting-IP') || '?', n = this.one('SELECT COUNT(*) n FROM logins WHERE ip=? AND at>?', ip, Date.now() - 9e5).n;
    if (n >= 8) return P.login('Trop d’essais. Attends 15 minutes.', 429);
    this.db.exec('INSERT INTO logins VALUES(?,?)', ip, Date.now());
    const pw = String((await req.formData()).get('mdp') || '');
    if (await sha(pw) !== await sha(this.env.ADMIN_PASSWORD)) return P.login('Mot de passe incorrect.', 401);
    this.db.exec('DELETE FROM logins WHERE ip=?', ip);
    const t = token(); this.db.exec('INSERT INTO sessions VALUES(?,?)', await sha(t), Date.now() + 30 * DAY);
    return P.redirect('/', { 'Set-Cookie': `s=${t}; Path=/; Max-Age=${30 * 86400}; HttpOnly; SameSite=Lax${url.protocol === 'https:' ? '; Secure' : ''}` });
  }
  file(f, dl) { return f ? P.file(f, this.bytes(f.id), dl) : P.text('Fichier introuvable', 404); }

  /* page de l'atelier : les fichiers de la commande, rien sur le client */
  atelier(tok, fid) {
    const o = this.one('SELECT * FROM orders WHERE tok_atelier=? AND purged=0', tok);
    if (!o || o.status === 'annulee') return P.text('Not found', 404);
    if (fid) return this.file(this.one("SELECT * FROM files WHERE id=? AND ref=? AND role='design'", fid, o.ref));
    o.kits = JSON.parse(o.kits);
    return P.atelier(o, this.all("SELECT * FROM files WHERE ref=? AND role='design' ORDER BY rowid", o.ref));
  }

  /* page du client : son BAT, « je valide » ou « je demande une correction » */
  async client(req, tok, fid, post) {
    const x = this.one('SELECT ref FROM orders WHERE tok_client=? AND purged=0', tok), o = x && this.order(x.ref);
    if (!o) return P.text('Page introuvable', 404);
    const files = this.all('SELECT * FROM files WHERE ref=? AND shared=1 AND v=? ORDER BY rowid', o.ref, o.v), design = this.one("SELECT * FROM files WHERE ref=? AND role='design' ORDER BY rowid LIMIT 1", o.ref);
    if (fid) return this.file([...files, design].find(f => f && f.id === fid));
    if (post) {
      const d = await req.formData();
      if (o.status !== 'bat_client' || +d.get('v') !== o.v) return P.redirect(`/bat/${tok}`);      // page ouverte avant un nouveau BAT
      if (d.get('choix') === 'ok' && d.get('lu')) {
        this.status(o, 'bat_valide', `BAT V${o.v} validé par le client.`);
        this.notify(`${o.ref} : BAT validé par le client`, 'Le client a validé son BAT. Donne le feu vert pour lancer la fabrication.', o.ref);
      } else if (d.get('choix') === 'fix' && o.fixes < MAX_FIX) {
        const t = String(d.get('texte') || '').trim().slice(0, 2000);
        if (t) {
          this.status(o, 'correction', `Correction ${o.fixes + 1}/${MAX_FIX} demandée par le client : « ${t} »`, { fixes: o.fixes + 1, fix_text: t });
          this.notify(`${o.ref} : correction demandée`, `Le client demande une correction sur le BAT V${o.v} :\n« ${t} »\n\nRelis-la et envoie-la à l'atelier.`, o.ref);
        }
      }
      return P.redirect(`/bat/${tok}`);
    }
    return P.client(o, files, design, MAX_FIX);
  }

  async admin(req, url, path, post) {
    let m;
    const d = post ? await req.formData() : null, back = p => P.redirect(p);
    const shared = { cote: this.one("SELECT COUNT(*) n FROM messages WHERE state='cote'").n, mode: this.get('mode'), ok: !!this.get('adresse') };
    if (path === '/') return P.home(this.all('SELECT * FROM orders ORDER BY created DESC').map(o => ({ ...o, kits: JSON.parse(o.kits) })), { ...shared, holes: this.holes(), mine: MINE, shop: this.all("SELECT * FROM shop WHERE ref='' ORDER BY at DESC LIMIT 10") });
    if (path === '/deconnexion' && post) { const c = /(?:^|;\s*)s=([0-9a-f]{40})/.exec(req.headers.get('Cookie')); this.db.exec('DELETE FROM sessions WHERE hash=?', await sha(c[1])); return back('/connexion'); }
    if (path === '/commandes.csv') return P.csv(this.all('SELECT * FROM orders ORDER BY created'));
    if (path === '/a-classer') return P.aside(this.all("SELECT * FROM messages WHERE state='cote' ORDER BY id DESC LIMIT 100").map(x => ({ ...x, files: this.all('SELECT * FROM files WHERE msg=?', x.id) })), this.all("SELECT ref, shop_no, kits FROM orders WHERE status NOT IN('livree','annulee') ORDER BY created DESC"), shared);
    if ((m = /^\/a-classer\/(\d+)$/.exec(path)) && post) {
      const x = this.one("SELECT * FROM messages WHERE id=? AND state='cote'", +m[1]), o = this.order(d.get('ref'));
      if (x && d.get('do') === 'ignorer') this.db.exec("UPDATE messages SET state='ignore' WHERE id=?", x.id);
      else if (x && o) { this.attach(x.id, o); return back('/c/' + o.ref); }
      return back('/a-classer');
    }
    if ((m = /^\/f\/([0-9a-f]{40})$/.exec(path))) return this.file(this.one('SELECT * FROM files WHERE id=?', m[1]), url.searchParams.has('dl'));
    if (path === '/reglages') {
      if (!post) return P.settings({ ...shared, adresse: this.get('adresse'), atelier: this.get('atelier'), auto: this.get('auto'), livraison: this.get('livraison'), shopify: !!this.get('shopify'), vu: +this.get('shopify_vu', 0), owner: this.env.OWNER_EMAIL, url: url.origin, size: this.db.databaseSize }, url.searchParams.get('m'));
      const mail = k => { const v = String(d.get(k) || '').trim(); return v === '' || /^[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}$/i.test(v) ? v : null; }, a = mail('adresse'), b = mail('atelier');
      if (a === null || b === null) return back('/reglages?m=mail');
      if (d.get('mode') === 'reel' && (!b || !d.get('livraison') || (this.get('mode') !== 'reel' && !d.get('sur')))) return back('/reglages?m=reel');
      this.set('adresse', a); this.set('atelier', b); this.set('livraison', String(d.get('livraison') || '').trim().slice(0, 600));
      this.set('auto', d.get('auto') ? '1' : ''); this.set('mode', d.get('mode') === 'reel' ? 'reel' : 'essai');
      if (d.get('shopify')) this.set('shopify', String(d.get('shopify')).trim());
      return back('/reglages?m=ok');
    }
    if (path === '/essai' && post) return back('/c/' + await this.demo());
    if ((m = /^\/c\/(MAAX-[A-Z0-9]{8})$/.exec(path))) {
      const o = this.order(m[1]); if (!o) return P.text('Commande introuvable', 404);
      if (post) { const e = this.act(o, String(d.get('do')), d); return back(`/c/${o.ref}${e ? '?m=' + e : ''}`); }
      if (o.unread) this.up(o.ref, { unread: 0 });
      const files = this.all("SELECT * FROM files WHERE ref=? AND role<>'mail' ORDER BY rowid", o.ref);
      const design = files.filter(f => f.role === 'design'), preview = o.status === 'a_envoyer' && !o.purged ? orderMail(o, design, `${url.origin}/o/${o.tok_atelier}`) : null;
      return P.order(o, this.all("SELECT * FROM messages WHERE ref=? AND dir<>'avis' ORDER BY at DESC, id DESC", o.ref), files, { ...shared, preview, url: url.origin, ship: this.get('livraison'), max: MAX_FIX, to: this.real(o) ? 'l’atelier' : 'toi (mode essai)' }, url.searchParams.get('m'));
    }
    return P.text('Page introuvable', 404);
  }
  /* les actions de la page d'une commande : chacune part d'un clic humain et n'est possible qu'à la bonne étape */
  act(o, a, d) {
    const t = String(d.get('texte') || '').trim().slice(0, 5000), at = (...s) => s.includes(o.status);
    if (!this.get('adresse') && ['envoyer', 'corriger', 'lancer', 'ecrire'].includes(a)) return 'adresse';
    if (a === 'envoyer' && at('a_envoyer')) { if (o.images === 'attente') return 'images'; this.sendOrder(o); }
    else if (a === 'montrer' && at('bat_recu')) {
      const ids = d.getAll('fichier').map(String), ok = this.all("SELECT id FROM files WHERE ref=? AND role='bat' AND v=? AND kind IN('pdf','img')", o.ref, o.v).filter(f => ids.includes(f.id));
      if (!ok.length) return 'fichier';
      this.db.exec('UPDATE files SET shared=0 WHERE ref=?', o.ref); ok.forEach(f => this.db.exec('UPDATE files SET shared=1 WHERE id=?', f.id));
      this.status(o, 'bat_client', `BAT V${o.v} vérifié, prêt à être montré au client.`);
    }
    else if (a === 'corriger' && at('bat_recu', 'correction')) { if (!t) return 'texte'; this.queue(o, fixMail(o, t)); this.status(o, 'correction_envoyee', `Correction du BAT V${o.v} envoyée à l’atelier.`, { fix_text: '' }); }
    else if (a === 'valide' && at('bat_client') && d.get('sur')) this.status(o, 'bat_valide', `BAT V${o.v} validé par le client par un autre moyen (noté par toi).`);
    else if (a === 'lancer' && at('bat_valide') && d.get('sur')) {
      const ship = this.get('livraison'), files = this.all('SELECT * FROM files WHERE ref=? AND shared=1 AND v=?', o.ref, o.v);
      if (!ship) return 'livraison'; if (!files.length) return 'fichier';
      this.queue(o, goMail(o, files, ship), files.map(f => f.id)); this.status(o, 'fabrication', `Feu vert donné : fabrication lancée d’après le BAT V${o.v}.`);
    }
    else if (a === 'recue' && at('expediee')) this.status(o, 'recue', 'Tenue reçue chez MAAX, à contrôler puis à envoyer.');
    else if (a === 'partie' && at('recue')) this.status(o, 'envoyee_client', `Tenue contrôlée et envoyée au client.${d.get('suivi') ? ' Suivi : ' + String(d.get('suivi')).slice(0, 80) : ''}`, { client_tracking: String(d.get('suivi') || '').slice(0, 80) });
    else if (a === 'livree' && at('envoyee_client')) this.status(o, 'livree', 'Livrée au client.');
    else if (a === 'ecrire') { if (!t) return 'texte'; this.queue(o, freeMail(o, t)); }
    else if (a === 'alerte') this.up(o.ref, { alert: '' });
    else if (a === 'bat') {      // un BAT non reconnu (lien, fichier annoncé comme un simple message)
      const f = this.one("SELECT * FROM files WHERE id=? AND ref=? AND role='recu' AND kind IN('pdf','img')", String(d.get('fichier')), o.ref);
      if (!f || !at('envoyee', 'correction_envoyee', 'correction', 'bat_recu', 'bat_client')) return 'fichier';
      const v = at('bat_recu') ? o.v : o.v + 1; this.db.exec("UPDATE files SET role='bat', v=? WHERE id=?", v, f.id); this.status(o, 'bat_recu', `Fichier « ${f.name} » classé comme BAT V${v}.`, { v });
    }
    else if (a === 'renvoyer') { this.db.exec("UPDATE messages SET state='attente', tries=0, next=0 WHERE id=? AND ref=? AND state='echec'", +d.get('id'), o.ref); this.up(o.ref, { alert: '' }); this.soon(); }
    else if (a === 'etat' && P.STATUS[d.get('etat')] && d.get('sur')) this.status(o, String(d.get('etat')), `État corrigé à la main : ${P.STATUS[d.get('etat')]}. Aucun mail envoyé.`);
    else return 'etape';
    return '';
  }
  /* numéros Shopify manquants dans la suite : une commande payée n'est peut-être pas arrivée */
  holes() {
    const n = this.all('SELECT no FROM shop').map(x => +String(x.no).replace(/\D/g, '')).filter(x => x > 0).sort((a, b) => a - b), out = [];
    for (let i = 1; i < n.length && out.length < 20; i++) for (let k = n[i - 1] + 1; k < n[i] && out.length < 20; k++) out.push('#' + k);
    return out;
  }
  async demo() {
    const ref = this.create({ ref: '', design: '', race: '', no: 'essai', mail: '', test: true, quiet: true, kits: [{ kit: 1, name: 'NOAH', num: '24', qty: 1, items: [['Jersey', '10 ans'], ['Pants', '10 ans'], ['Gloves', 'S (10-11 ans)']] }],
      sheet: 'PIÈCES ET TAILLES\n- Maillot : 10 ans\n  (enfant de 140 cm)\n\nTEXTES EXACTS (respecter l\'orthographe)\n- Prénom : « NOAH » · Dos du maillot, Arrière du pantalon\n- Numéro : « 24 » · Dos, Devant, Hanche\n- Couleur du lettrage : Blanc #ffffff · avec contour\n\nLOGOS SPONSORS (fichiers séparés en PJ)\n- aucun' });
    try {
      const r = await fetch(this.env.SITE + '/img/final.jpg'), b = new Uint8Array(await r.arrayBuffer()), t = sniff(b);
      if (r.ok && t.kind === 'img') { this.put(b, { ref, role: 'design', name: `${ref}_0_tenue.${t.ext}`, kind: 'img', type: t.type }); this.up(ref, { images: 'ok', alert: '' }); }
    } catch (e) { console.error('image d’essai', e); }
    return ref;
  }
}
