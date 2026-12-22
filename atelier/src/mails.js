/* Les mails envoyés à l'atelier : anglais simple, toujours le même plan. */
import { sheetEN, sizeEN } from './texte.js';

const RULE = '------------------------------';
const how = ref => ['HOW TO ANSWER', '- Press "Reply" on this email. Do not change the subject.', `- One email = one order. Order number: ${ref}`,
  '- To send the BAT (print proof): attach the PDF and write BAT on the first line.', '- To ask something: write QUESTION on the first line.', '- When the parcel leaves: write SHIPPED, the courier and the tracking number.', '- Attachments: 15 MB maximum per email.'].join('\n');
const sign = 'Thank you,\nMAAX Racing';

export const kitsEN = kits => kits.map(k => [`KIT ${k.kit}${k.qty > 1 ? ` (quantity: ${k.qty})` : ''}`, ...k.items.map(([w, s]) => `- ${w}: size ${sizeEN(s)}`), `- First name to print: ${k.name ? `"${k.name}"` : 'none'}`, `- Number to print: ${k.num ? `"${k.num}"` : 'none'}`].join('\n')).join('\n\n');
/* la partie « pièces et tailles » de la fiche redit les tenues, sauf la taille et les mensurations du pilote */
export const sheetText = sheet => { const [head, ...rest] = sheetEN(sheet).split(/\n(?=EXACT TEXTS)/); return [head.split('\n').filter(l => /rider height|measurements/.test(l)).map(l => l.trim()).join('\n'), rest.join('\n')].filter(Boolean).join('\n\n'); };

export const orderMail = (o, files, link) => ({
  subject: `[${o.ref}] New order - please send the BAT`,
  text: ['Hello,', '', `This is a new order from MAAX Racing. Please prepare the BAT (print proof) and send it to us in PDF.`, '', '*** DO NOT START PRODUCTION before you receive our email "APPROVED". ***', '',
    RULE, `ORDER ${o.ref}`, RULE, '', kitsEN(o.kits), '', sheetText(o.sheet), '', RULE, `FILES (${files.length})`, ...files.map(f => `- ${f.name}`), `All files are also here: ${link}`, RULE, '', how(o.ref), '', sign].join('\n').replace(/\n{3,}/g, '\n\n')
});
export const fixMail = (o, text) => ({
  subject: `Re: [${o.ref}] BAT V${o.v}: please change`,
  text: ['Hello,', '', `Thank you for BAT V${o.v} of order ${o.ref}. Please change this:`, '', text, '', `Then send us BAT V${o.v + 1} in PDF. Do not start production yet.`, '', how(o.ref), '', sign].join('\n')
});
export const goMail = (o, files, shipTo) => ({
  subject: `Re: [${o.ref}] APPROVED - start production`,
  text: ['Hello,', '', `BAT V${o.v} of order ${o.ref} is APPROVED. You can start production.`, `Approved file: ${files.map(f => f.name).join(', ')}`, '', kitsEN(o.kits), '', 'SHIP TO (always this address):', shipTo, '', `Please write ${o.ref} on the bag of this kit.`, 'When the parcel leaves, reply with SHIPPED, the courier and the tracking number.', '', sign].join('\n')
});
export const freeMail = (o, text) => ({ subject: `Re: [${o.ref}] Message from MAAX`, text: ['Hello,', '', text, '', `Order number: ${o.ref}. Please press "Reply" to answer.`, '', sign].join('\n') });
export const remindMail = (o, days) => ({
  subject: `Re: [${o.ref}] Reminder`,
  text: ['Hello,', '', o.status === 'fabrication' ? `Order ${o.ref} was approved ${days} days ago. Is it shipped? If yes, please send us the courier and the tracking number. If not, please tell us the shipping date.`
    : `We wrote to you ${days} days ago about order ${o.ref} and we are waiting for ${o.status === 'correction_envoyee' ? 'the corrected BAT' : 'the BAT'} in PDF. When can you send it?`, '', how(o.ref), '', sign].join('\n')
});
export const cancelMail = o => ({ subject: `Re: [${o.ref}] ORDER CANCELLED - please stop`, text: ['Hello,', '', `Order ${o.ref} is cancelled. Please stop all work on it and confirm by replying to this email.`, '', sign].join('\n') });
