/* Textes des pages de contenu. Les chiffres viennent de config.js (F.pack, F.weeks…) : ne pas les écrire en dur. */
const FFM = 'https://www.ffmoto.org/sites/default/files/documents/pdf/2026/01/R%C3%A8glement%20Technique%20Motocross%20-%202026.pdf';
export const pages = F => [
{
  slug: 'creer-sa-tenue', nav: 'Comment créer sa tenue', published: '2026-12-22', updated: '2026-12-22',
  title: 'Créer une tenue de motocross personnalisée : le guide | MAAX',
  desc: `Idée, prénom, numéro, sponsors, maquette : comment créer une tenue de motocross personnalisée pour ton enfant, étape par étape.`,
  h1: 'Comment créer une tenue de motocross personnalisée',
  lead: `Il te faut une idée, un prénom et un numéro. Dans le studio MAAX, tu décris la tenue ou tu envoies une image, tu reçois 3 propositions, tu modifies celle qui te plaît. L'atelier t'envoie ensuite une maquette, et rien n'est fabriqué tant que tu ne l'as pas validée.`,
  cta: ['Crée ta tenue gratuitement', '/#studio'],
  body: `
<h2>Les étapes, de l'idée au colis</h2>
<ol>
<li>Donne ton idée : trois mots (« requin, bleu, éclaboussures »), une photo, un dessin de ton enfant.</li>
<li>Choisis entre les 3 tenues dessinées par le studio, puis demande des retouches.</li>
<li>Ajoute le prénom, le numéro et les logos des sponsors. Il y a 20 polices, et chaque texte se déplace.</li>
<li>Regarde la tenue portée par un mannequin. Aucune photo de ton enfant n'est nécessaire.</li>
<li>Choisis les pièces et la taille d'après la <a href="/guide-des-tailles/">hauteur de ton enfant en cm</a>.</li>
<li>Après la commande, tu reçois la maquette de fabrication (le BAT, « bon à tirer ») ${F.bat}. ${F.rev} corrections sont incluses.</li>
</ol>
<p>Tu commences gratuitement et sans compte. Il faut compter ${F.weeks} entre la commande et la réception, maquette comprise. Le détail est sur la page <a href="/prix-et-delais/">prix et délais</a>.</p>
${F.soon}
<h2>Une bonne idée tient en une phrase</h2>
<p>Un sujet, deux couleurs, une ambiance. « Un tigre qui rugit, orange et noir, feuilles de jungle » donne un meilleur résultat que dix idées mélangées. Si ton enfant hésite, demande-lui son animal préféré et la couleur de sa moto.</p>
<p>Les personnages de films, de jeux ou de dessins animés appartiennent à leurs créateurs. On ne les reproduit pas, mais on peut s'inspirer d'une ambiance : l'espace, les samouraïs, le pixel art.</p>
<h2>Le prénom et le numéro</h2>
<p>Un numéro se lit de loin quand il est très clair sur fond sombre, ou l'inverse. Garde les polices fantaisie pour le prénom et prends des chiffres simples.</p>
<p>Si ton enfant court en championnat de France, le <a href="${FFM}" rel="noopener">règlement technique motocross 2026 de la FFM</a> demande dans le dos un numéro identique à celui de la moto, haut de 20 cm au minimum et d'une couleur qui contraste avec le fond. Vérifie ces points sur la maquette, et le règlement de ta ligue ou de ton club pour les autres épreuves.</p>
<h2>Les logos des sponsors</h2>
<p>Le garage, la boulangerie, l'entreprise des grands-parents : tous ont leur place, à condition d'avoir leur accord. Envoie si possible un fichier PNG à fond transparent ou un SVG. Une photo de carte de visite donnera un logo flou.</p>
<h2>Sublimation ou flocage ?</h2>
<div class="g-t"><table><thead><tr><th></th><th>Flocage</th><th>Sublimation</th></tr></thead><tbody>
<tr><td>Principe</td><td>Un marquage collé à chaud sur un maillot déjà fait</td><td>L'encre entre dans la fibre, sur les panneaux de tissu, avant la couture</td></tr>
<tr><td>Ce qui change</td><td>Le nom, le numéro, un logo</td><td>Tout le dessin, manches et jambes comprises</td></tr>
<tr><td>Au toucher</td><td>On sent le marquage</td><td>On ne sent rien, et il n'y a rien à décoller</td></tr>
<tr><td>Bon choix si</td><td>Tu as déjà une tenue qui plaît, ou tu es pressé</td><td>Tu veux un dessin à lui, du col aux chevilles</td></tr>
</tbody></table></div>
<p>Les tenues MAAX sont sublimées. Si tu veux seulement ajouter un prénom sur un maillot que tu as déjà, un floqueur près de chez toi ira plus vite et coûtera moins cher.</p>`
},
{
  slug: 'guide-des-tailles', nav: 'Guide des tailles', published: '2026-12-22', updated: '2026-12-22',
  title: 'Taille tenue motocross enfant : tableau en cm et âge | MAAX',
  desc: `Tableau des tailles de tenue motocross enfant de 4 à 16 ans, en cm, avec la taille des gants et la bonne façon de mesurer ton pilote.`,
  h1: 'Quelle taille de tenue motocross pour ton enfant ?',
  lead: `Fie-toi à sa hauteur en centimètres, pas à son âge. Un enfant de 128 cm prend du ${F.sizeFor(128)}, même s'il en a 7 ou 10. Entre deux tailles, prends la plus grande.`,
  cta: ['Crée sa tenue à sa taille', '/#studio'],
  body: `
<h2>Tableau des tailles, de 4 à 16 ans</h2>
<div class="sizes">${F.sizes}</div>
<p class="note">Tailles des tenues MAAX. D'une marque à l'autre, un « 8 ans » ne mesure pas la même chose : regarde toujours le tableau de la marque que tu achètes.</p>
<p>Les tailles vont jusqu'à ${F.maxCm} cm. Au-delà, il faut une coupe adulte, et on n'en propose pas encore.</p>
<h2>Comment le mesurer</h2>
<ol>
<li>Pieds nus, dos au mur, talons collés au mur.</li>
<li>Pose un livre à plat sur sa tête et fais un trait au crayon.</li>
<li>Mesure du sol au trait.</li>
</ol>
<p>Refais la mesure le jour de la commande. À cet âge, un chiffre noté à la rentrée n'est plus bon au printemps.</p>
<h2>S'il est entre deux tailles</h2>
<p>Prends au-dessus. Un pantalon trop court remonte sur les bottes, alors qu'un peu de marge se fait oublier et laisse de quoi grandir. Pense aussi à la protection dorsale et pectorale : si ton enfant la porte sous son maillot, il lui faut de la place.</p>
<h2>Et pour un gabarit très fin ou costaud ?</h2>
<p>Le studio te laisse indiquer une taille différente pour le haut, le pantalon et les gants. Tu peux aussi noter le tour de poitrine, le tour de taille et l'entrejambe : ces mesures partent à l'atelier avec la commande.</p>
<h2>Une tenue personnalisée peut-elle être échangée ?</h2>
<p>Un maillot imprimé au prénom de ton enfant ne peut pas être revendu à un autre, et la loi ne prévoit pas de droit de rétractation pour les articles personnalisés. C'est pour ça que la taille est rappelée sur la maquette : relis-la avant de valider. Si la tenue arrive avec un défaut, c'est différent : la garantie légale s'applique.</p>`
},
{
  slug: 'prix-et-delais', nav: 'Prix et délais', published: '2026-12-22', updated: '2026-12-22', product: true,
  title: `Prix d'une tenue motocross personnalisée enfant | MAAX`,
  desc: `${F.pack} la tenue motocross enfant personnalisée (maillot, pantalon, gants), livraison en France offerte. Compte ${F.weeks}, maquette comprise.`,
  h1: 'Combien coûte une tenue motocross personnalisée ?',
  lead: `Chez MAAX, la tenue complète est à ${F.pack} : maillot, pantalon et gants assortis, avec le prénom, le numéro et les logos. La livraison en France est offerte. Compte ${F.weeks} entre la commande et la réception.`,
  cta: ['Crée ta tenue gratuitement', '/#studio'],
  body: `
${F.soon}
<h2>Les prix</h2>
<div class="g-t"><table><thead><tr><th>Article</th><th>Prix TTC</th></tr></thead><tbody>
<tr><td><b>Tenue complète</b> (maillot, pantalon, gants)</td><td><b>${F.pack}</b></td></tr>
${F.C.PIECES.map(p => `<tr><td>${p[1]}</td><td>${F.eur(p[2])}</td></tr>`).join('\n')}
<tr><td>Livraison en France</td><td>${F.C.SHIPPING.FR[1] ? F.eur(F.C.SHIPPING.FR[1]) : 'offerte'}</td></tr>
</tbody></table></div>
<p>Achetés séparément, le maillot, le pantalon et les gants font ${F.sum(['maillot', 'pantalon', 'gants'])}. La maquette de fabrication est comprise dans la tenue complète. Pour des pièces seules, elle s'ajoute une fois par commande.</p>
<h2>Ce qui est compris dans les ${F.pack}</h2>
<ul>
<li>Le dessin de la tenue.</li>
<li>Le prénom, le numéro et les logos des sponsors, sans supplément par logo.</li>
<li>La maquette à valider et ${F.rev} corrections.</li>
</ul>
<p>Le casque, les bottes et les protections ne sont pas compris. Si ton enfant débute, regarde d'abord <a href="/debuter-motocross-enfant/">ce qu'il lui faut pour rouler</a>.</p>
<h2>Combien de temps faut-il ?</h2>
<div class="g-t"><table><thead><tr><th>Étape</th><th>Durée</th></tr></thead><tbody>
<tr><td>Tu reçois la maquette</td><td>${F.bat}</td></tr>
<tr><td>Tu valides, ou tu demandes une correction</td><td>ça dépend de toi</td></tr>
<tr><td>Fabrication</td><td>${F.fab}</td></tr>
<tr><td>Livraison</td><td>${F.ship}</td></tr>
<tr><td><b>En tout</b></td><td><b>${F.weeks}</b></td></tr>
</tbody></table></div>
<p>Pour une course à date fixe, commande au moins cinq semaines avant. Réponds vite à la maquette : une correction demandée trois jours plus tard, c'est trois jours de plus.</p>
<h2>Et si la maquette ne me plaît pas ?</h2>
<p>Tu demandes une correction, ${F.rev} sont comprises. Si le résultat ne te va toujours pas, on te rembourse, puisque rien n'a encore été fabriqué.</p>`
},
{
  slug: 'clubs', nav: 'Clubs et teams', published: '2026-12-22', updated: '2026-12-22',
  title: 'Tenue motocross personnalisée pour club et team | MAAX',
  desc: `Un même design pour tout le club, avec le prénom, le numéro et la taille de chaque pilote. Comment préparer la commande de ta team, sans rien oublier.`,
  h1: 'Des tenues de motocross pour ton club ou ta team',
  lead: `Un seul design aux couleurs du club, décliné pour chaque pilote avec son prénom, son numéro et sa taille, de 4 à 16 ans. Tu demandes un devis en ligne, et une personne du club valide la maquette pour tout le monde.`,
  cta: ['Demander un devis club', '/#clubs'],
  body: `
${F.soon}
<h2>Ce qu'il faut réunir avant de demander un devis</h2>
<ul>
<li>Le nombre de pilotes, même approximatif.</li>
<li>Le logo du club en bonne qualité (SVG, PDF ou grand PNG) et l'accord du bureau pour l'utiliser.</li>
<li>Les logos des partenaires, avec leur accord aussi.</li>
<li>Les pièces voulues : maillot seul, ou tenue complète.</li>
<li>La date de la première course de la saison.</li>
</ul>
<h2>La liste des pilotes</h2>
<p>C'est là que les commandes de club dérapent. Fais une seule liste, avec une ligne par enfant : prénom tel qu'il doit être imprimé (accents compris), numéro, hauteur en cm. Demande la hauteur plutôt que la taille de vêtement, puis reporte-toi au <a href="/guide-des-tailles/">tableau des tailles</a>. Fais relire sa ligne à chaque famille avant d'envoyer.</p>
<h2>Prix et délai</h2>
<p>Le prix dépend du nombre de tenues et des pièces choisies, il est donc donné sur devis. Pour une tenue commandée seule, le prix public est de ${F.pack}, et il faut compter ${F.weeks}. Pour un groupe, demande la date dans le devis et prévois de la marge : une seule famille qui tarde à répondre retarde tout le monde.</p>`
},
{
  slug: 'debuter-motocross-enfant', nav: 'Débuter en motocross', published: '2026-12-22', updated: '2026-12-22',
  title: 'Équipement motocross enfant pour débuter : la liste | MAAX',
  desc: `Casque, bottes, dorsale, pectorale, gants, tenue : la liste de l'équipement d'un enfant qui débute le motocross, et ce que demande la FFM.`,
  h1: `Quel équipement pour un enfant qui débute le motocross ?`,
  lead: `Un casque homologué, un masque, des bottes de motocross, des gants, une protection dorsale et pectorale, des genouillères et des coudières. Vient ensuite la tenue : un maillot à manches longues et un pantalon solide. Si ton budget est serré, mets-le dans le casque et les bottes.`,
  cta: ['Voir le guide des tailles', '/guide-des-tailles/'],
  body: `
<h2>Ce que demande la FFM en championnat de France</h2>
<p>Voici ce qu'on a relevé dans le <a href="${FFM}" rel="noopener">règlement technique motocross 2026</a> de la Fédération française de motocyclisme. Il s'applique aux championnats de France. Ton club ou ta ligue peut avoir ses propres règles, et la fédération a annoncé des changements pour 2027, dont les casques : demande confirmation avant d'acheter.</p>
<div class="g-t"><table><thead><tr><th>Équipement</th><th>Règle 2026</th></tr></thead><tbody>
<tr><td>Casque</td><td>Homologué. Choisis la norme ECE 22-06, la plus récente.</td></tr>
<tr><td>Dorsale</td><td>Obligatoire, norme EN 1621-2</td></tr>
<tr><td>Pectorale</td><td>Obligatoire, norme EN 14021 ou EN 1621-3</td></tr>
<tr><td>Coudes, épaules, genoux</td><td>Obligatoires en 50, 65 et 85 cm³, norme EN 1621-1</td></tr>
<tr><td>Bottes</td><td>30 cm de haut au minimum</td></tr>
<tr><td>Gants</td><td>En cuir ou matière équivalente</td></tr>
<tr><td>Tenue</td><td>Pantalon et maillot à manches longues</td></tr>
</tbody></table></div>
<p>Pour un premier entraînement, appelle le club. Certains prêtent ou louent l'équipement, ce qui évite de tout acheter pour un essai.</p>
<h2>Neuf ou d'occasion ?</h2>
<p>N'achète pas de casque d'occasion : un choc ne se voit pas toujours de l'extérieur. Pour le reste, les enfants changent de taille avant d'user leurs affaires, et les parents du club revendent souvent des bottes ou un pantalon en bon état.</p>
<h2>À partir de quel âge ?</h2>
<p>La FFM ouvre sa licence d'entraînement à partir de 6 ans, et ses <a href="https://pratiquer.ffmoto.org/les-ecoles-labellisees" rel="noopener">écoles labellisées</a> accueillent les enfants dès cet âge. Avant 6 ans, l'apprentissage doit être encadré par un professionnel diplômé.</p>
<h2>Et la tenue personnalisée ?</h2>
<p>Elle peut attendre. Quelques séances suffisent pour savoir si ton enfant accroche, et un pantalon simple fait l'affaire d'ici là. Le bon moment, c'est quand il a son numéro ou sa première course en vue.</p>
<p>Une tenue MAAX habille ton pilote, elle ne le protège pas en cas de chute. Elle se porte avec les protections de la liste, jamais à leur place.</p>
<p class="note">MAAX n'est pas affiliée à la Fédération française de motocyclisme.</p>`
}
];
