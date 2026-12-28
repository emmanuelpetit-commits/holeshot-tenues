/* Pages de contenu en anglais (adresses sous /en/). Mêmes règles que pages.mjs : aucun chiffre en dur.
   Livraison : France seule tant que config.js (SHIPPING) n'a pas d'autre pays. Le dire, ne rien promettre d'autre. */
const FFM = 'https://www.ffmoto.org/sites/default/files/documents/pdf/2026/01/R%C3%A8glement%20Technique%20Motocross%20-%202026.pdf';
export const pagesEn = F => [
{
  slug: 'en/custom-motocross-gear', twin: 'creer-sa-tenue', nav: 'Custom motocross gear', published: '2026-12-22', updated: '2026-12-28',
  title: 'Custom Youth Motocross Gear: How It Works, Price | MAAX',
  desc: `How to design a custom motocross gear set for your kid: idea, name, number, sponsors, final proof. ${F.launch ? `${F.pack} with free matching gloves until ${F.launch}, then ${F.later}` : `${F.pack} for jersey, pants and gloves`}. Ages 4 to 16.`,
  h1: 'How to design custom motocross gear for your kid',
  lead: `You need an idea, a name and a number. Describe the gear in the MAAX studio or upload a picture, and you get 3 designs to choose from and change. The full set (jersey, pants and gloves) is ${F.pack}. ${F.launch ? `For our launch, the matching gloves are free until ${F.launch}. After that, the set is ${F.later}. ` : ''}Nothing is made until you approve the final proof.`,
  cta: ['Design your gear for free', '/en/#studio'],
  body: `
${F.soon}
<h2>From idea to finished gear</h2>
<ol>
<li>Give us the idea: three words ("shark, blue, splashes"), a photo, or a drawing your kid made.</li>
<li>Pick one of the 3 designs and ask for changes.</li>
<li>Add the name, the number and your sponsors. There are 20 fonts, and you can move every piece of text.</li>
<li>See it worn on a mannequin. You don't have to upload a photo of your child.</li>
<li>Choose the pieces, and the size from <a href="/en/youth-motocross-gear-size-chart/">your kid's height</a>.</li>
<li>Once you order, we send the final proof: the gear laid flat, exactly as it will print. ${F.rev} rounds of corrections are included.</li>
<li>Approve the colors on a photo of a printed sample. Production starts after that.</li>
</ol>
<h2>What it costs</h2>
<div class="g-t"><table><thead><tr><th>Item</th><th>Price, tax included</th></tr></thead><tbody>
${F.launch ? `<tr><td><b>Full gear set</b> (jersey, pants), free matching gloves until ${F.launch}</td><td><b>${F.pack}</b></td></tr>
<tr><td>Full gear set (jersey, pants, gloves), after that date</td><td>${F.later}</td></tr>` : `<tr><td><b>Full gear set</b> (jersey, pants, gloves)</td><td><b>${F.pack}</b></td></tr>`}
<tr><td>Another full set, same design (sibling, teammate)</td><td>${F.eur(F.C.SECOND_PACK_PRICE)}</td></tr>
<tr><td>Jersey only</td><td>${F.price('maillot')}</td></tr>
<tr><td>Pants only</td><td>${F.price('pantalon')}</td></tr>
<tr><td>Gloves only</td><td>${F.price('gants')}</td></tr>
</tbody></table></div>
<p>The final proof is included with the full set. If you order separate pieces, it adds ${F.eur(F.C.BAT_PRICE)} once per order. Sponsor logos don't cost extra.</p>
<h2>How long it takes</h2>
<p>Delivery time starts on the day you have approved everything, not on the day you order. Here is what happens, in order.</p>
${F.etapes}
<p>Got a race date? Approve everything at least ${F.C.DELAYS.afterMax} days before it, and answer the proof and the color photo quickly.</p>
<h2>Custom gear or a printed jersey?</h2>
<p>If your kid already loves their jersey and only wants a name on the back, a local print shop will be faster and cheaper. Custom gear makes sense when you want the whole design to be theirs, sleeves and legs included. Ours is sublimated: the ink goes into the fabric before the panels are sewn, so there is no print layer to peel.</p>
<h2>Characters and big brands</h2>
<p>Movie, game and cartoon characters belong to the people who made them, so we don't copy them. Describe the mood instead: outer space, samurai, pixel art. Sponsor logos are fine when the sponsor has said yes.</p>
<p>Out of ideas? Here are <a href="/en/motocross-gear-ideas/">${F.themes.length} gear designs to start from</a>.</p>
<p>MAAX gear is clothing. It does not protect your kid in a crash and never replaces a helmet, boots, body armor and knee guards.</p>`
},
{
  slug: 'en/youth-motocross-gear-size-chart', twin: 'guide-des-tailles', nav: 'Youth size chart', published: '2026-12-22', updated: '2026-12-22',
  title: 'Youth Motocross Gear Size Chart, Height in Inches | MAAX',
  desc: `Youth motocross gear sizes for ages 4 to 16, by height in feet, inches and cm, with glove sizes and how to measure your kid.`,
  h1: 'Youth motocross gear size chart',
  lead: `Go by height, not by age. A kid who is ${F.ft(128)} (128 cm) takes ${F.sizeFor(128)}, whether they are 7 or 10. Between two sizes, take the bigger one.`,
  cta: ['Design gear in their size', '/en/#studio'],
  body: `
<h2>Sizes for ages 4 to 16</h2>
<div class="sizes">${F.sizes}</div>
<p class="note">These are MAAX sizes. Inches are rounded, so if your kid is right on a line, go by the centimeters. We size by height, while many brands use a waist number for pants (22, 24, 26) and S to XL for jerseys, so check the chart of the brand you are buying.</p>
<p>Sizes stop at ${F.ft(F.maxCm)} (${F.maxCm} cm). Taller riders need an adult cut, which we don't make yet.</p>
<h2>How to measure</h2>
<ol>
<li>Shoes off, back and heels against a wall.</li>
<li>Rest a book flat on their head and mark the wall with a pencil.</li>
<li>Measure from the floor to the mark.</li>
</ol>
<p>Do it again the day you order. Kids grow between seasons.</p>
<h2>Between sizes, or hard to fit</h2>
<p>Size up. Pants that are too short ride up over the boots, and a little extra room lasts longer. If your kid wears a chest and back protector under the jersey, they need that room anyway.</p>
<p>You can choose a different size for the top, the pants and the gloves, and add chest, waist and inseam measurements to your order.</p>
<h2>Can custom gear be exchanged?</h2>
<p>Gear printed with your kid's name can't be sold to anyone else, so it can't be returned because of the size. That is why the size is shown on the final proof: check it before you approve. Defects are a different matter, and you are covered for those.</p>`
},
{
  slug: 'en/custom-motocross-jersey', twin: 'maillot-motocross-personnalise', nav: 'Custom jersey', published: '2026-12-22', updated: '2026-12-28',
  title: 'Custom Motocross Jersey for Kids, Name and Number | MAAX',
  desc: `A youth motocross jersey with your kid's name, number and sponsors, designed from your idea. ${F.price('maillot')}, ages 4 to 16. Where to put what so it reads from the fence.`,
  h1: 'Custom motocross jersey with name and number',
  lead: `A long-sleeve jersey designed from your kid's idea, with their name, number and logos printed into the fabric. It is ${F.price('maillot')} on its own, or part of the full gear set, ${F.now}. Ages 4 to 16.`,
  cta: ['Design a jersey for free', '/en/#studio'],
  body: `
${F.soon}
<h2>Where everything goes</h2>
<div class="g-t"><table><thead><tr><th>Spot</th><th>What to put there</th></tr></thead><tbody>
<tr><td>Upper back</td><td>First or last name, shoulder to shoulder</td></tr>
<tr><td>Center back</td><td>The number, as big as it gets. It is the one people read from the fence.</td></tr>
<tr><td>Lower back</td><td>A nickname or a sponsor</td></tr>
<tr><td>Chest</td><td>Team name first, then a smaller number</td></tr>
<tr><td>Sleeves</td><td>Sponsor logos, one on each side</td></tr>
</tbody></table></div>
<p>The studio places everything for you. Then you can move, resize and recolor each piece.</p>
<h2>A number you can read from the fence</h2>
<ul>
<li>Light on dark or dark on light. Orange numbers on a red jersey vanish by the first turn.</li>
<li>Add a black or white outline when the artwork behind is busy.</li>
<li>Keep wild fonts for the name. An 8 and a 3 need solid, simple digits.</li>
</ul>
<p>Open the design on your phone and take five steps back. If you have to guess the number, make it bigger.</p>
<h2>Racing? Check your rulebook</h2>
<p>Back number rules depend on the organizer. The <a href="${FFM}" hreflang="fr" rel="noopener">French federation's 2026 motocross rules</a>, for instance, ask for a back number at least 20 cm tall (about 8 in) that matches the bike and contrasts with the background at national championship level. Read your own series' rules before you approve the proof.</p>
<h2>Jersey or full set?</h2>
<p>A jersey is enough if your kid already has plain pants in good shape. Pick a design that shares a color with them. On its own it is ${F.price('maillot')}, plus ${F.eur(F.C.BAT_PRICE)} for the final proof. With matching pants and gloves, the set is ${F.now} and the proof is included. See <a href="/en/custom-motocross-gear/">how the whole process works</a>.</p>`
},
{
  slug: 'en/motocross-gear-ideas', twin: 'idees-tenue-motocross', nav: 'Gear design ideas', published: '2026-12-22', updated: '2026-12-22',
  title: `${F.themes.length} Youth Motocross Gear Design Ideas | MAAX`,
  desc: `Shark, tiger, dragon, galaxy, graffiti, vintage: ${F.themes.length} motocross gear designs for kids, each with the picture and the words to copy to make your own.`,
  h1: `${F.themes.length} motocross gear ideas for kids`,
  lead: `Each picture shows the jersey, pants and gloves, front and back. Below it are the words to copy into the studio. Swap the color or the animal and the gear becomes your kid's own.`,
  cta: ['Design your own for free', '/en/#studio'],
  body: `
<p class="note">These are sample designs drawn by the studio, not photos of finished gear. The name and number come next.</p>
${F.gallery}
<h2>Choosing with your kid</h2>
<ol>
<li>Show them the pictures, say nothing, and see where they stop.</li>
<li>Ask what they would change. "Same one but green" is a great answer.</li>
<li>Look at the bike. Gear that picks up one of its colors looks right in every photo.</li>
</ol>
<h2>What works less well</h2>
<p>Five themes at once, or tiny detail everywhere: from thirty feet it turns to noise. Movie, game and cartoon heroes belong to their creators, so describe what your kid likes about them instead, such as night, lightning, or a red and blue suit.</p>
<p>Got the idea? Here is <a href="/en/custom-motocross-gear/">how to turn it into gear</a>.</p>`
}
];
