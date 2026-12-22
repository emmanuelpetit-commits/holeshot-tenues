import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sheetEN, findTracking, nearRefs, freshText, sniff } from '../src/texte.js';

test('fiche du site (format avec textes posés par le code) traduite, textes et noms de logos intacts', () => {
  const en = sheetEN(`PIÈCES ET TAILLES
- Coupe-vent : 12 ans
  Mensurations données par le parent : tour de poitrine 68 cm, longueur du bras 50 cm. Merci de vérifier la taille.
- Tenue 2, même design : prénom « ROSE », numéro 7, taille 8 ans (mêmes pièces)

TEXTES EXACTS (respecter l'orthographe)
- Nom : « NOIR » · Haut du dos, Manche gauche
    police Barlow Condensed 800 italique (fonts.google.com/specimen/Barlow) · couleur Rouge #e3001b · contour Blanc #ffffff x2 · taille 120 % · effet ombre portée
- Drapeau au col, au dos : France (FR)
- Rien d’autre ne doit être imprimé : ni numéro, ni texte, ni marque en plus.

LOGOS SPONSORS (fichiers séparés en PJ)
- Logo 1 : Garage Or Noir · Cuisse gauche · fond opaque, à détourer
  Autorisation des sponsors déclarée et signée par Camille Leroy le 22/12.
appelle moi 06 12 34 56 78 ou parent@famille.fr`);
  for (const x of ['Windbreaker: 12 years', 'chest 68 cm, arm length 50 cm', 'Kit 2, same design: first name "ROSE", number 7, size 8 years (same items)', 'Last name: "NOIR" · Upper back, Left sleeve', 'colour Red #e3001b · outline White', 'effect drop shadow', 'Flag on the back of the collar: France', 'Print nothing else', 'Logo 1: Garage Or Noir · Left thigh · opaque background']) assert.ok(en.includes(x), x + '\n' + en);
  assert.ok(!/Camille|06 12|famille/.test(en), en);
});
test('suivi : plusieurs transporteurs, jamais un téléphone ni un numéro de commande', () => {
  for (const [t, n] of [['shipped by ups 1Z999AA10123456784', '1Z999AA10123456784'], ['Tracking\nEE 123 456 789 PK', 'EE123456789PK'], ['FedEx AWB: 7712 3456 7890', '771234567890']]) assert.equal(findTracking(t).number, n);
  for (const t of ['shipped soon, call 0300 1234567', 'shipped MAAX-22222222', 'courier +92 (300) 123-4567', 'account 123456789012']) assert.equal(findTracking(t), null, t);
});
test('numéro presque juste, historique coupé, type réel du fichier', () => {
  const R = ['MAAX-7K3F9QX2', 'MAAX-BBBB2222'];
  for (const t of ['MAAX-7K3F9QX', 'maax 7k3f8qx2', 'MAAX_7K3FF9QX2']) assert.deepEqual(nearRefs(t, R), [R[0]], t);
  assert.deepEqual(nearRefs('MAAX-ZZZZ9999', R), []);
  assert.equal(freshText('ok\n\nOn Mon, Dec 21, 2026 at 5:00 PM MAAX <a@b.c> wrote:\n> old'), 'ok');
  assert.equal(freshText('ok\n\nLe lun. 21 déc. 2026 à 17:00, MAAX <a@b.c> a écrit :\n> old'), 'ok');
  assert.equal(freshText('ok\n\nOn Mon, Dec 21, 2026 at 5:00 PM MAAX Racing\n<a@b.c> wrote:\n> old'), 'ok');
  assert.equal(sniff(new TextEncoder().encode('MZ\x90')).kind, 'autre');
});
