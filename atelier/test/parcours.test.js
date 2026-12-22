/* Parcours complet dans le vrai moteur de Cloudflare (workerd), en local, avec un faux studio et un faux atelier.
   Aucun mail ne sort : « wrangler dev » les simule. Lancer : npm test */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), PORT = 8799, U = `http://localhost:${PORT}`, SECRET = 'cle-shopify', dir = mkdtempSync(join(tmpdir(), 'maax-')), CONF = join(root, 'test/.local.jsonc');
const OWNER = 'manu@test.fr', SHOP = 'atelier.test@gmail.com', BOX = 'commandes@maax.test', PDF = Buffer.from('%PDF-1.4\n' + 'x'.repeat(50000) + '\n%%EOF');
let dev, out = '', cookie = '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, ms = 15000) => { const t = Date.now(); for (;;) { const r = await f(); if (r) return r; if (Date.now() - t > ms) throw new Error('délai dépassé : ' + f + '\n' + out.slice(-3000)); await sleep(150); } };
const get = async p => (await fetch(U + p, { headers: { Cookie: cookie }, redirect: 'manual' })).text();
const post = (p, o = {}, headers = {}) => fetch(U + p, { method: 'POST', redirect: 'manual', headers: { Cookie: cookie, Origin: U, ...headers }, body: new URLSearchParams(o) });
const hook = (o, topic = 'orders/paid', secret = SECRET) => { const b = JSON.stringify(o); return fetch(U + '/shopify', { method: 'POST', body: b, headers: { 'X-Shopify-Topic': topic, 'X-Shopify-Hmac-Sha256': createHmac('sha256', secret).update(b).digest('base64') } }); };
let n = 0;
function mail({ from = SHOP, to = BOX, subject = 'Re:', text = '', files = [], headers = {} }) {
  const b = 'b0und', h = { From: `Atelier <${from}>`, To: to, Subject: subject, 'Message-ID': `<m${++n}@gmail.test>`, Date: new Date().toUTCString(), 'MIME-Version': '1.0', 'Content-Type': `multipart/mixed; boundary=${b}`, ...headers };
  const parts = [`Content-Type: text/plain; charset=utf-8\r\n\r\n${text}`, ...files.map(([name, data]) => `Content-Type: application/octet-stream\r\nContent-Disposition: attachment; filename="${name}"\r\nContent-Transfer-Encoding: base64\r\n\r\n${data.toString('base64').replace(/.{76}/g, '$&\r\n')}`)];
  const raw = Object.entries(h).map(([k, v]) => `${k}: ${v}`).join('\r\n') + '\r\n\r\n' + parts.map(p => `--${b}\r\n${p}\r\n`).join('') + `--${b}--\r\n`;
  return fetch(`${U}/cdn-cgi/handler/email?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, { method: 'POST', body: raw }).then(async r => assert.equal(r.status, 200, await r.text()));
}
const order = (id, ref, over = {}) => ({ id, name: '#' + id, contact_email: 'parent@famille.fr', test: false, shipping_address: { address1: '12 rue Secrete' }, note_attributes: [{ name: 'Référence', value: ref }, { name: 'Design', value: 'https://x.dev/design/' + 'a'.repeat(32) }],
  note: "PIÈCES ET TAILLES\n- Maillot : 10 ans\n  (enfant de 140 cm)\n\nTEXTES EXACTS (respecter l'orthographe)\n- Prénom : « NOÉ » · Dos du maillot\n\nLOGOS SPONSORS (fichiers séparés en PJ)\n- Logo 1 : Garage Noir · Poitrine\n  Autorisation des sponsors déclarée et signée par Camille Leroy.",
  line_items: [{ sku: 'MAAX-PACK', quantity: 1, properties: [{ name: 'Prénom', value: 'NOÉ' }, { name: 'Numéro', value: '24' }, { name: 'Taille maillot', value: '10 ans' }, { name: 'Taille pantalon', value: '12 ans' }, { name: 'Taille gants', value: 'S (10-11 ans)' }] }], ...over });
const seen = async ref => (await get('/c/' + ref)).replace(/&#(\d+);/g, (_, c) => String.fromCharCode(c));
const stage = async ref => /class="st">([^<]+)</.exec(await seen(ref))?.[1];
const settings = o => post('/reglages', { adresse: BOX, atelier: SHOP, livraison: 'MAAX\n1 rue du Test\n75000 Paris', mode: 'essai', ...o });
const A = 'MAAX-7K3F9QX2', B = 'MAAX-BBBB2222', C = 'MAAX-CCCC3333';

before(async () => {
  writeFileSync(join(dir, 'vars'), `ADMIN_PASSWORD="motdepasse-essai"\nOWNER_EMAIL="${OWNER}"\nLOCAL="1"\n`);
  /* mêmes réglages que le vrai, avec l'entrée d'essai et des envois limités à deux adresses, comme chez Cloudflare avec les adresses vérifiées */
  writeFileSync(CONF, readFileSync(join(root, 'wrangler.jsonc'), 'utf8').replace('src/index.js', 'entree.js').replace('{ "name": "EMAIL" }', JSON.stringify({ name: 'EMAIL', allowed_destination_addresses: [OWNER, SHOP] })));
  dev = spawn(join(root, 'node_modules/.bin/wrangler'), ['dev', '-c', CONF, '-c', 'test/studio/wrangler.jsonc', '--port', PORT, '--persist-to', dir, '--env-file', join(dir, 'vars'), '--show-interactive-dev-session=false'], { cwd: root, detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false', WRANGLER_HIDE_BANNER: 'true' } });
  dev.stdout.on('data', d => out += d); dev.stderr.on('data', d => out += d);
  await until(async () => { try { return (await fetch(U + '/connexion')).ok; } catch { return false; } }, 60000);
});
after(() => { try { process.kill(-dev.pid); } catch {} rmSync(dir, { recursive: true, force: true }); rmSync(CONF, { force: true }); if (process.env.VOIR) console.log(out); });

test('accès : rien sans mot de passe, blocage après 8 essais, clic venu d’un autre site refusé', async () => {
  assert.equal((await fetch(U + '/', { redirect: 'manual' })).status, 303);
  for (let i = 0; i < 8; i++) assert.equal((await post('/connexion', { mdp: 'faux' })).status, 401);
  assert.equal((await post('/connexion', { mdp: 'motdepasse-essai' })).status, 429);
  await fetch(U + '/_oubli');
  const r = await post('/connexion', { mdp: 'motdepasse-essai' }); cookie = r.headers.get('set-cookie').split(';')[0];
  assert.match(await get('/'), /À toi de jouer/);
  assert.equal((await post('/reglages', {}, { Origin: 'https://ailleurs.fr' })).status, 403);
  assert.match((await post('/reglages', { adresse: 'pas-une-adresse' })).headers.get('location'), /m=mail/);
  await settings({ shopify: SECRET });
});
test('Shopify : signature vérifiée, doublon ignoré, achat sans tenue noté', async () => {
  assert.equal((await hook(order(1001, A), 'orders/paid', 'mauvaise')).status, 401);
  assert.equal((await hook(order(1001, A))).status, 200); assert.equal((await hook(order(1001, A))).status, 200);
  await hook(order(1004, 'MAAX-DDDD4444', { line_items: [{ sku: 'PACK-GEN', quantity: 1 }] }));
  const h = await get('/'); assert.equal(h.split('/c/' + A).length, 2); assert.match(h, /#1002, #1003|&#35;1002, &#35;1003/);
  await until(async () => (await seen(A)).includes('tenue.png'));
});
test('mail à l’atelier : anglais, tailles, textes, aucune donnée des parents', async () => {
  const p = /<summary>\[MAAX.*?<\/pre>/s.exec(await seen(A))[0];
  for (const x of ['Jersey: size 10 years', 'Pants: size 12 years', 'Gloves: size S (10-11 years)', '"NOÉ"', '"24"', 'rider height: 140 cm', 'Garage Noir · Chest', 'Jersey back', 'DO NOT START PRODUCTION']) assert.ok(p.includes(x), x + '\n' + p);
  for (const x of ['parent@', 'Camille', 'Leroy', 'Secrete', 'Autorisation']) assert.ok(!p.includes(x), x);
  assert.equal(await stage(A), 'À envoyer à l’atelier');
  await post('/c/' + A, { do: 'envoyer' }); assert.equal(await stage(A), 'BAT attendu');
  await until(async () => (await seen(A)).includes('· envoyé'));
});
test('mode essai : la réponse du faux atelier (toi) est rangée, celle d’un inconnu est mise de côté', async () => {
  await mail({ from: 'pirate@mal.test', subject: `Re: [${A}]`, text: 'BAT', files: [['bat.pdf', PDF]] });
  assert.equal(await stage(A), 'BAT attendu'); assert.match(await get('/a-classer'), /Expéditeur inconnu/);
  await mail({ from: OWNER, to: `commandes+${A}@maax.test`, subject: 'hello', text: 'Received, thank you' });
  assert.equal(await stage(A), 'BAT attendu'); assert.match(await seen(A), /Received, thank you/);
});
test('mode réel : passage confirmé, BAT rangé par l’objet mal écrit, PDF intact', async () => {
  assert.match((await settings({ mode: 'reel' })).headers.get('location'), /m=reel/); await settings({ mode: 'reel', sur: '1' });
  await mail({ subject: A, text: 'BAT', files: [['trop-tot.pdf', PDF]] }); assert.equal(await stage(A), 'BAT attendu', 'partie en essai : l’atelier n’est pas son interlocuteur');
  await post('/c/' + A, { do: 'etat', etat: 'a_envoyer', sur: '1' }); await post('/c/' + A, { do: 'envoyer' });
  await mail({ subject: 'maax 7k3f 9qx2 proof', text: 'BAT\nplease check', files: [['NOÉ bat.pdf', PDF]] });
  const h = await seen(A); assert.equal(await stage(A), 'BAT à vérifier'); assert.match(h, /BAT V1/);
  const id = /name="fichier" value="([0-9a-f]{40})"/.exec(h)[1], r = await fetch(`${U}/f/${id}`, { headers: { Cookie: cookie } });
  assert.equal(r.headers.get('content-type'), 'application/pdf'); assert.ok(Buffer.from(await r.arrayBuffer()).equals(PDF));
  assert.equal((await fetch(`${U}/f/${id}`, { redirect: 'manual' })).status, 303);
  await post('/c/' + A, { do: 'lancer', sur: '1' }); assert.equal(await stage(A), 'BAT à vérifier', 'pas de fabrication sans validation');
  await post('/c/' + A, { do: 'montrer', fichier: id }); assert.equal(await stage(A), 'Chez le client');
});
let page;
test('client : voit le BAT, demande 2 corrections au plus, valide ; une vieille page ne valide rien', async () => {
  page = /\/bat\/[0-9a-f]{40}/.exec(await seen(A))[0];
  const see = async () => (await fetch(U + page)).text(); assert.match(await see(), /Ouvrir le BAT/);
  assert.equal((await fetch(U + page.slice(0, -1) + (page.endsWith('0') ? '1' : '0'))).status, 404);
  for (let v = 1; v <= 2; v++) {
    await post(page, { v, choix: 'fix', texte: 'Logo <b>plus grand</b>' }); assert.equal(await stage(A), 'Correction à envoyer');
    assert.ok(!(await get('/c/' + A)).includes('<b>plus grand</b>'));
    await post('/c/' + A, { do: 'corriger', texte: 'Bigger logo please' }); assert.equal(await stage(A), 'BAT corrigé attendu');
    await mail({ to: `commandes+${A}@maax.test`, subject: 'new', text: 'BAT here', files: [['bat.pdf', PDF]] });
    const id = /name="fichier" value="([0-9a-f]{40})"/.exec(await get('/c/' + A))[1]; await post('/c/' + A, { do: 'montrer', fichier: id });
  }
  assert.match(await see(), /2 corrections incluses sont utilis/);
  await post(page, { v: 3, choix: 'fix', texte: 'encore' }); assert.equal(await stage(A), 'Chez le client');
  await post(page, { v: 1, choix: 'ok', lu: '1' }); assert.equal(await stage(A), 'Chez le client');
  await post(page, { v: 3, choix: 'ok' }); assert.equal(await stage(A), 'Chez le client');
  await post(page, { v: 3, choix: 'ok', lu: '1' }); assert.equal(await stage(A), 'Feu vert à donner');
});
test('feu vert humain, puis expédition lue dans le mail (sans prendre le téléphone pour un suivi)', async () => {
  await post('/c/' + A, { do: 'lancer' }); assert.equal(await stage(A), 'Feu vert à donner');
  await post('/c/' + A, { do: 'lancer', sur: '1' }); assert.equal(await stage(A), 'En fabrication');
  const h = await seen(A); assert.match(h, /BAT V3 of order MAAX-7K3F9QX2 is APPROVED/); assert.match(h, /1 rue du Test/);
  await mail({ subject: `Re: [${A}]`, text: 'We ship tomorrow\nWhatsApp +92 300 1234567' }); assert.equal(await stage(A), 'En fabrication');
  await mail({ subject: `Re: [${A}]`, text: `SHIPPED\nDHL tracking 12 3456 7890\nTel +92 300 1234567\n\nOn Mon, 21 Dec 2026 MAAX <${BOX}> wrote:\n> old ${B}` });
  assert.equal(await stage(A), 'En route vers MAAX'); assert.match(await seen(A), /DHL 1234567890/);
  await post('/c/' + A, { do: 'recue' }); await post('/c/' + A, { do: 'partie', suivi: '6A1' }); await post('/c/' + A, { do: 'livree' }); assert.equal(await stage(A), 'Livrée');
});
test('mails douteux : mis de côté, jamais perdus, rangés à la main', async () => {
  await hook(order(1002, B)); await hook(order(1003, C)); await until(async () => (await seen(B)).includes('tenue.png') && (await seen(C)).includes('tenue.png'));
  await post('/c/' + B, { do: 'envoyer' });
  await mail({ subject: 'Hello my friend', text: 'the design is ready', files: [['x.pdf', PDF]] });
  await mail({ subject: 'two orders', text: `BAT for ${B} and ${C}` });
  await mail({ subject: 'Re: MAAX-BBBB2223', text: 'typo' });
  await mail({ to: `commandes+${B}@maax.test`, subject: 'spoof', text: 'BAT', headers: { 'Authentication-Results': 'mx.cloudflare.net; dmarc=fail' } });
  await mail({ from: 'mailer-daemon@gmail.com', subject: 'Undelivered ' + B, text: 'failed', headers: { 'Auto-Submitted': 'auto-replied' } });
  const a = await get('/a-classer');
  for (const x of ['Aucun numéro', 'Plusieurs commandes', 'non authentifi', 'mail non remis']) assert.ok(a.includes(x), x);
  assert.match(a, /value="MAAX-BBBB2222" selected/); assert.equal(await stage(B), 'BAT attendu');
  const i = /Hello my friend[\s\S]*?action="(\/a-classer\/\d+)"/.exec(a)[1]; await post(i, { ref: B, do: 'ranger' }); assert.equal(await stage(B), 'BAT à vérifier');
});
test('fil de discussion : une réponse sans numéro est reconnue par son en-tête', async () => {
  await mail({ subject: 'first ' + C, text: 'ok', headers: { 'Message-ID': '<fil@gmail.test>' } });
  await mail({ subject: 'other', text: 'QUESTION what colour?', headers: { 'In-Reply-To': '<fil@gmail.test>' } }); assert.match(await seen(C), /what colour/);
});
test('fichier déguisé : jamais ouvert dans le navigateur', async () => {
  await mail({ subject: C, text: 'see', files: [['photo.jpg', Buffer.from('<html><script>alert(1)</script>')]] });
  const id = /href="\/f\/([0-9a-f]{40})">photo\.jpg/.exec(await get('/c/' + C))[1], r = await fetch(`${U}/f/${id}`, { headers: { Cookie: cookie } });
  assert.equal(r.headers.get('content-type'), 'application/octet-stream'); assert.match(r.headers.get('content-disposition'), /^attachment/);
});
test('gros mail (24 Mo) et mail illisible : enregistrés', async () => {
  await mail({ subject: B, text: 'BAT', files: [['gros.pdf', Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(17e6, 65)])]] }); assert.match(await seen(B), /gros\.pdf/);
  await fetch(`${U}/cdn-cgi/handler/email?from=${SHOP}&to=${BOX}`, { method: 'POST', body: 'Message-ID: <vide@x>\r\nFrom: ' + SHOP + '\r\nContent-Type: multipart/mixed; boundary=z\r\n\r\n--z\r\nContent-Transfer-Encoding: base64\r\n\r\n%%%' });
  assert.ok((await get('/a-classer')).split('<section').length > 6);
});
test('design introuvable et annulation : signalés', async () => {
  await hook(order(1005, 'MAAX-EEEE5555', { note_attributes: [{ name: 'Référence', value: 'MAAX-EEEE5555' }, { name: 'Design', value: 'https://x/design/' + 'f'.repeat(32) }] }));
  await until(async () => (await seen('MAAX-EEEE5555')).includes('Images de la tenue introuvables'));
  await hook({ id: 1002 }, 'orders/cancelled'); assert.equal(await stage(B), 'Annulée'); assert.match(await seen(B), /ORDER CANCELLED/);
});
test('envoi automatique, commande Shopify d’essai et commande d’essai : jamais chez l’atelier', async () => {
  await settings({ mode: 'reel', auto: '1' });
  await hook(order(1006, 'MAAX-FFFF6666', { test: true })); await until(async () => await stage('MAAX-FFFF6666') === 'BAT attendu');
  assert.match(await seen('MAAX-FFFF6666'), /Atelier \(essai : envoyé à toi\)/);
  await hook(order(1009, 'MAAX-JJJJ9999', { line_items: [{ sku: 'MAAX-MAILLOT', quantity: 1, properties: [] }] })); await until(async () => (await seen('MAAX-JJJJ9999')).includes('Une taille manque')); assert.equal(await stage('MAAX-JJJJ9999'), 'À envoyer à l’atelier');
  const r = await post('/essai'); assert.match(r.headers.get('location'), /^\/c\/MAAX-/); assert.equal(await stage(r.headers.get('location').slice(3)), 'À envoyer à l’atelier');
});

const queue = async () => (await fetch(U + '/_file')).json(), old = (ref, j) => fetch(`${U}/_vieillir?ref=${ref}&j=${j}`);
/* destinataires réels, lus dans le journal du moteur */
const sentTo = () => [...out.matchAll(/^(?:.*?)To: (.+)\n(?:.*\n){0,3}?.*Subject: (.+)$/gm)].map(m => [m[1].trim(), m[2].trim()]);
test('destinataires : en mode essai et pour les commandes d’essai, tout va au responsable', async () => {
  await queue(); const l = sentTo(); assert.ok(l.length > 20, 'journal lu : ' + l.length);
  const first = l.find(([, s]) => s.includes('New order') && s.includes(A)); assert.equal(first[0], OWNER); assert.match(first[1], /^\[ESSAI\]/);
  assert.equal(l.find(([, s]) => s.includes('New order') && s.includes(B))[0], SHOP);
  assert.equal(l.find(([, s]) => s.includes('New order') && s.includes('FFFF6666'))[0], OWNER);
  for (const [to, s] of l) assert.ok(to === OWNER || (to === SHOP && /order|BAT|APPROVED|CANCELLED|Reminder|Message/.test(s)), to + ' ' + s);
});
test('atelier muet : 2 relances puis alerte ; client muet : rappel ; pas de rafale', async () => {
  const D = 'MAAX-GGGG7777'; await hook(order(1007, D)); await until(async () => await stage(D) === 'BAT attendu');
  const count = async re => (await queue()).filter(x => x.ref === D && re.test(x.subject)).length;
  await old(D, 2); assert.equal(await count(/Reminder/), 0);
  await old(D, 2); await old(D, 0); assert.equal(await count(/Reminder/), 1);
  await old(D, 4); assert.equal(await count(/Reminder/), 2);
  await old(D, 4); await old(D, 4); assert.equal(await count(/Reminder/), 2); assert.equal(await count(/ne répond pas/), 1);
  await mail({ subject: D, text: 'BAT', files: [['b.pdf', PDF]] }); await old(D, 2); await old(D, 0); assert.equal(await count(/en attente depuis/), 1);
});
test('envoi refusé (adresse pas encore confirmée) : gardé, réessayé 8 fois, signalé, renvoyé d’un clic', async () => {
  const E = 'MAAX-HHHH8888'; await settings({ mode: 'reel', atelier: 'pasconfirme@x.test', auto: '1' }); await hook(order(1008, E)); await until(async () => await stage(E) === 'BAT attendu');
  const m = async () => (await queue()).find(x => x.ref === E && x.dir === 'out'); for (let i = 0; i < 9; i++) await m();
  const x = await m(); assert.equal(x.state, 'echec'); assert.equal(x.tries, 8); assert.match(await seen(E), /NON ENVOYÉ/);
  await settings({ mode: 'reel', atelier: SHOP }); await post('/c/' + E, { do: 'renvoyer', id: /name="id" value="(\d+)"/.exec(await get('/c/' + E))[1] });
  await until(async () => (await m()).state === 'parti');
});
test('ménage : 90 jours après la livraison, plus de mail, de prénom ni de fichier', async () => {
  await fetch(U + page); await old(A, 91); await fetch(U + '/_nettoyer'); const h = await seen(A);
  assert.ok(!/NOÉ|parent@|Garage|bat\.pdf/.test(h), h); assert.equal((await fetch(U + page)).status, 404); assert.match(h, /Livrée/);
});
