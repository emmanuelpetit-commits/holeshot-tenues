/* Fonctions pures : numéros de commande, lecture des réponses de l'atelier, fiche traduite en anglais.
   Ce que contient un mail reçu est toujours une donnée à classer, jamais une consigne à exécuter. */

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';           // le même que newRef() du site : ni I, O, 0, 1
export const REF = /^MAAX-[A-HJ-NP-Z2-9]{8}$/;
export const newRef = () => 'MAAX-' + [...crypto.getRandomValues(new Uint8Array(8))].map(x => ALPHA[x % 32]).join('');
export const token = () => [...crypto.getRandomValues(new Uint8Array(20))].map(x => x.toString(16).padStart(2, '0')).join('');

const flat = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
/* numéros connus présents dans un texte, même écrits « maax 7k3f 9qx2 » ou collés à autre chose */
export const findRefs = (text, refs) => { const f = flat(text); return refs.filter(r => f.includes(r.slice(5))); };
/* un numéro presque juste (une lettre fausse) : proposé à l'humain, jamais rattaché tout seul */
export function nearRefs(text, refs) {
  const out = new Set();
  for (const m of String(text || '').toUpperCase().matchAll(/MAAX[^A-Z0-9]{0,3}((?:[A-Z0-9][ -]?){7,9})/g)) {
    const c = flat(m[1]);
    for (const r of refs) for (const n of [7, 8, 9]) if (distance1(c.slice(0, n), r.slice(5))) out.add(r);
  }
  return [...out];
}
function distance1(a, b) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.length === b.length ? a.slice(i + 1) === b.slice(i + 1) : a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

/* ce que l'atelier vient d'écrire, sans l'historique recopié dessous */
export function freshText(t) {
  const out = [], lines = String(t || '').replace(/\r/g, '').split('\n');
  for (const [i, l] of lines.entries()) {
    if (/^\s*>/.test(l) || /^\s*-{2,}\s*(original|forwarded) message/i.test(l) || /^_{10,}$/.test(l.trim())) break;
    if (/^\s*(on|le)\b.{6,200}(wrote|a écrit)\s*:?\s*$/i.test(l) || /^\s*(on|le)\b.*\d{4}.*[<@]/i.test(l)) break;
    if (/^\s*(on|le)\b.*\d/i.test(l) && /(wrote|a écrit)\s*:\s*$/i.test(lines[i + 1] || '')) break;      // Gmail coupe cette ligne en deux
    if (/^\s*from:\s.+@/i.test(l) && out.length) break;
    out.push(l);
  }
  return out.join('\n').trim();
}
export const htmlToText = h => String(h || '').replace(/<(style|script|head)[\s\S]*?<\/\1>/gi, '').replace(/<blockquote[\s\S]*$/i, '').replace(/<(br|\/p|\/div|\/tr|\/li|\/h\d)[^>]*>/gi, '\n').replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim();

const CARRIERS = [['DHL', /\bDHL\b/i], ['FedEx', /\bfed\s?ex\b/i], ['UPS', /\bUPS\b/i], ['TNT', /\bTNT\b/i], ['Aramex', /\baramex\b/i], ['EMS / Pakistan Post', /\b(EMS|pakistan post)\b/i], ['Leopards', /\bleopards?\b/i], ['TCS', /\bTCS\b/i]];
/* numéro de suivi : seulement sur une ligne qui parle d'envoi (ou la suivante), pour ne pas prendre un téléphone */
export function findTracking(text) {
  const lines = String(text || '').split('\n'), word = /\b(shipped|shipment|dispatch(ed)?|track(ing)?|awb|courier|consignment|parcel|sent (it|today|by)|dhl|fed\s?ex|ups|tnt|aramex|ems)\b/i;
  const carrier = (CARRIERS.find(([, r]) => r.test(text)) || [''])[0];
  for (let i = 0; i < lines.length; i++) {
    if (!word.test(lines[i])) continue;
    for (const l of [lines[i], lines[i + 1] || '']) {
      if (/\b(phone|tel|mobile|whats\s?app|cell)\b/i.test(l)) continue;
      const s = l.toUpperCase().replace(/MAAX[- ]?[A-Z0-9]{8}/g, ' ').replace(/(\+|\b00)[\d ()-]{8,}/g, ' ');
      const m = s.match(/\b1Z[0-9A-Z]{16}\b/) || s.match(/\b[A-Z]{2}\s?\d{3}\s?\d{3}\s?\d{3}\s?[A-Z]{2}\b/) || s.match(/\b\d(?:[ -]?\d){9,14}\b/);
      if (m && !/^03\d{9}$/.test(m[0].replace(/\D/g, ''))) return { number: m[0].replace(/[ -]/g, ''), carrier };
    }
  }
  return null;
}
/* de quoi parle la réponse */
export function kindOf(text, files) {
  const first = text.split('\n').slice(0, 3).join(' '), pdf = files.some(f => f.kind === 'pdf'), img = files.some(f => f.kind === 'img' && f.size > 30000);
  if (/^\W*question/i.test(first)) return 'question';
  if (/\bshipped\b/i.test(first) || findTracking(text)) return 'shipped';
  if (pdf || (img && /\b(BAT|mock\s?-?up|proof|design|layout|artwork)\b/i.test(text)) || (img && !text)) return 'bat';
  if (/\?/.test(text)) return 'question';
  return 'message';
}

/* type réel d'un fichier d'après ses premiers octets : le nom et le type annoncés par le mail ne comptent pas */
export function sniff(b) {
  const h = String.fromCharCode(...b.slice(0, 12));
  if (h.startsWith('%PDF-')) return { kind: 'pdf', type: 'application/pdf', ext: 'pdf' };
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { kind: 'img', type: 'image/jpeg', ext: 'jpg' };
  if (h.startsWith('\x89PNG')) return { kind: 'img', type: 'image/png', ext: 'png' };
  if (h.startsWith('RIFF') && h.slice(8) === 'WEBP') return { kind: 'img', type: 'image/webp', ext: 'webp' };
  return { kind: 'autre', type: 'application/octet-stream', ext: '' };
}
export function pdfWarn(b) {
  const s = new TextDecoder('latin1').decode(b);
  return /\/(JavaScript|JS|Launch|EmbeddedFile|RichMedia)\b/.test(s);
}
export const safeName = n => String(n || 'fichier').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^[-.]+/, '').slice(-90) || 'fichier';

/* ---------- lignes de la commande Shopify → tenues ---------- */
const GARMENT = /^MAAX-(?:PLUS-)?(PACK|MAILLOT|PANTALON|GANTS|VESTE|COUPEVENT)$/;
export function readOrder(o) {
  const attrs = Object.fromEntries((o.note_attributes || []).map(a => [a.name, String(a.value || '')])), kits = [];
  for (const l of o.line_items || []) {
    const m = GARMENT.exec(String(l.sku || '').toUpperCase()); if (!m) continue;
    const p = Object.fromEntries((l.properties || []).map(a => [a.name, String(a.value || '')]));
    attrs.Référence = attrs.Référence || p._Référence; attrs.Design = attrs.Design || p._Design;
    const kit = +p.Tenue || 1;
    let k = kits.find(x => x.kit === kit); if (!k) kits.push(k = { kit, name: p.Prénom || '', num: p.Numéro || '', qty: l.quantity || 1, items: [] });
    const all = p.Taille || '', add = (what, size) => k.items.push([what, size || all || '?']);
    if (m[1] === 'PACK' || m[1] === 'MAILLOT') add('Jersey', p['Taille maillot'] || p['Taille haut']);
    if (m[1] === 'PACK' || m[1] === 'PANTALON') add('Pants', p['Taille pantalon']);
    if (m[1] === 'PACK' || m[1] === 'GANTS') add('Gloves', p['Taille gants']);
    if (m[1] === 'VESTE') add('Sleeveless jacket', p['Taille veste'] || p['Taille haut']);
    if (m[1] === 'COUPEVENT') add('Windbreaker', p['Taille veste'] || p['Taille haut']);
  }
  kits.sort((a, b) => a.kit - b.kit);
  const id = /\/design\/([0-9a-f]{32})(?:$|[?#/])/.exec(attrs.Design || '');
  return { ref: REF.test(attrs.Référence || '') ? attrs.Référence : '', design: id ? id[1] : '', race: (attrs['Prochaine course'] || '').slice(0, 20), kits, sheet: String(o.note || '').slice(0, 20000) };
}
export const sizeEN = s => String(s).replace(/(\d+)(?:-(\d+))?\s*ans/g, (_, a, b) => `${a}${b ? '-' + b : ''} years`);

/* ---------- la fiche du site, traduite ligne par ligne ---------- */
const EN = [
  ['TEXTES EXACTS (respecter l\'orthographe)', 'EXACT TEXTS TO PRINT (keep the spelling)'], ['LOGOS SPONSORS (fichiers séparés en PJ)', 'SPONSOR LOGOS (separate files)'], ['PIÈCES ET TAILLES', 'ITEMS AND SIZES'],
  ['Rien d’autre ne doit être imprimé : ni numéro, ni texte, ni marque en plus.', 'Print nothing else: no extra number, text or brand.'],
  ['petit logo sur l’arrière du pantalon, sous la ceinture (rien d’autre à cet endroit)', 'small logo on the back of the pants, below the belt (nothing else there)'],
  ['Mensurations données par le parent', 'Body measurements'], ['Merci de vérifier la taille.', 'Please check the size.'], ['tour de poitrine', 'chest'], ['tour de taille', 'waist'], ['entrejambe', 'inseam'], ['longueur du bras', 'arm length'], ['longueur de la main', 'hand length'],
  ['en grand sur la poitrine', 'large on the chest'], ['petite signature', 'small signature'], ['(mêmes pièces)', '(same items)'], ['même design', 'same design'], ['aucun emplacement (ne pas l’imprimer)', 'no position (do not print it)'], ['pas encore placé', 'position to confirm'],
  ['fond opaque, à détourer', 'opaque background, please cut it out'], ['Couleur du lettrage', 'Lettering colour'], ['avec contour', 'with outline'], ['sans contour', 'no outline'], ['contour', 'outline'], ['double outline', 'double outline'], ['ombre portée', 'drop shadow'], ['inclinaison', 'slant'], ['effet', 'effect'],
  ['Google Fonts, gratuite', 'free Google Font'], ['italique', 'italic'], ['Nom de team', 'Team name'], ['Drapeau au col, au dos', 'Flag on the back of the collar'], ['Drapeau au col', 'Collar flag'],
  ['Devant du maillot', 'Jersey front'], ['Dos du maillot', 'Jersey back'], ['Arrière du pantalon', 'Back of the pants'], ['Haut du dos', 'Upper back'], ['Bas du dos', 'Lower back'], ['Manche gauche', 'Left sleeve'], ['Manche droite', 'Right sleeve'], ['Cuisse gauche', 'Left thigh'], ['Cuisse droite', 'Right thigh'], ['Cuisse (pantalon)', 'Thigh (pants)'], ['Ceinture arrière', 'Back waistband'], ['Bas des jambes', 'Lower legs'],
  ['Veste sans manches', 'Sleeveless jacket'], ['Coupe-vent', 'Windbreaker'], ['Gants assortis', 'Gloves'], ['Pantalon', 'Pants'], ['pantalon', 'pants'], ['Maillot', 'Jersey'], ['Poitrine', 'Chest'], ['Manches', 'Sleeves'], ['Hanche', 'Hip'], ['Gants', 'Gloves'], ['Devant', 'Front'], ['Dos', 'Back'], ['Col', 'Collar'],
  ['Prénom', 'First name'], ['prénom', 'first name'], ['Numéro', 'Number'], ['numéro', 'number'], ['Nom', 'Last name'], ['Tenue', 'Kit'], ['Police', 'Font'], ['police', 'font'], ['couleur', 'colour'], ['taille', 'size'], ['aucun', 'none'],
  ['Blanc', 'White'], ['Noir', 'Black'], ['Rouge', 'Red'], ['Jaune fluo', 'Fluo yellow'], ['Rose néon', 'Neon pink'], ['Or', 'Gold'], ['Jaune', 'Yellow'], ['Bleu', 'Blue'], ['Vert', 'Green'], ['Gris', 'Grey'], ['Rose', 'Pink'], ['Violet', 'Purple']
].sort((a, b) => b[0].length - a[0].length);
const RX = new RegExp('(?<![\\p{L}\\p{N}])(' + EN.map(([f]) => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![\\p{L}\\p{N}])', 'gu'), MAP = new Map(EN);
/* « … » = texte à imprimer : jamais traduit. Le nom d'un parent (autorisation des sponsors), un mail ou un téléphone ne partent pas. */
export function sheetEN(sheet) {
  const lines = String(sheet || '').replace(/\r/g, '').split('\n').filter(l => !/autorisation|signée? par/i.test(l));
  return lines.map(l => l.split(/(« [^»]* »)/).map((p, i) => i % 2 ? '"' + p.slice(2, -2) + '"' : sizeEN(p.replace(/^(\s*- Logo \d+ : )(.*?)( · )/, (_, a, b, c) => a + '\u0001' + b + '\u0002' + c)).replace(/\(enfant de (\d+) cm\)/, '(rider height: $1 cm)').split(/(\u0001[^\u0002]*\u0002)/).map(q => q[0] === '\u0001' ? q.slice(1, -1) : q.replace(RX, m => MAP.get(m))).join('').replace(/ : /g, ': ').replace(/ ; /g, '; ')).join(''))
    .join('\n').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[removed]').replace(/(?:\+33|\b0)[1-9](?:[ .-]?\d{2}){4}\b/g, '[removed]').trim();
}
