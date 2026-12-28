/* Textes des pages de contenu. Les chiffres viennent de config.js (F.pack, F.after…) : ne pas les écrire en dur. */
const FFM = 'https://www.ffmoto.org/sites/default/files/documents/pdf/2026/01/R%C3%A8glement%20Technique%20Motocross%20-%202026.pdf';
export const pages = F => [
{
  slug: 'tenue-motocross-personnalisee', nav: 'Tenue personnalisée', published: '2026-12-28', updated: '2026-12-28', product: true,
  title: 'Tenue motocross personnalisée enfant, nom et numéro | MAAX',
  desc: `Maillot, pantalon et gants pour enfant de 4 à 16 ans, dessinés d'après ton idée avec son prénom, son numéro et ses sponsors. ${F.now}.`,
  h1: 'Tenue de motocross personnalisée pour enfant',
  lead: `Maillot, pantalon et gants assortis, dessinés d'après l'idée de ton enfant, avec son prénom, son numéro et ses sponsors. La tenue complète coûte ${F.now}, livraison en France comprise. Une seule tenue suffit pour commander, de 4 à 16 ans.`,
  cta: ['Crée ta tenue gratuitement', '/#studio'],
  body: `
<p class="g-cta"><a class="btn" href="/#studio">Crée ta tenue gratuitement</a></p>
${F.soon}
<h2>Quelques tenues dessinées dans le studio</h2>
<p class="note">Des exemples dessinés par le studio, pas des photos de tenues déjà fabriquées. Le prénom et le numéro viennent après.</p>
${F.few}
<p>Il y en a d'autres sur la page <a href="/idees-tenue-motocross/">${F.themes.length} idées de tenues</a>, chacune avec la phrase à recopier. Ton enfant peut aussi partir de son propre dessin ou d'une photo.</p>
<h2>Ce que tu peux personnaliser</h2>
<ul>
<li>Le dessin entier : les couleurs, l'animal, l'ambiance. Tu ne pars pas d'un modèle du commerce où on ajoute un nom.</li>
<li>Le prénom, le nom ou un surnom, dans 20 polices.</li>
<li>Le numéro, devant et dans le dos.</li>
<li>Les logos des sponsors, de la team ou du club, sans supplément par logo.</li>
</ul>
<p>Les pièces se commandent aussi une par une, par exemple un <a href="/maillot-motocross-personnalise/">maillot de motocross personnalisé</a> à ${F.price('maillot')} si le pantalon est encore bon.</p>
<h2>Combien ça coûte, et en combien de temps ?</h2>
<p>La tenue complète est à ${F.now}, maquette et livraison en France comprises. Une tenue en plus avec le même design, pour un frère ou un coéquipier, est à ${F.eur(F.C.SECOND_PACK_PRICE)}.</p>
<p>Après la commande, tu reçois une maquette et tu peux demander ${F.rev} corrections. Rien n'est fabriqué avant ton accord. La tenue arrive ${F.after} après ta validation. Le détail est sur la page <a href="/prix-et-delais/">prix et délais</a>.</p>
<h2>Quelle taille choisir ?</h2>
<p>Mesure ton enfant en centimètres : les tailles vont jusqu'à ${F.maxCm} cm et sont dans le <a href="/guide-des-tailles/">guide des tailles</a>. Une tenue imprimée à son prénom ne s'échange pas pour une erreur de taille, alors prends deux minutes pour vérifier.</p>
<h2>Et pour un adulte ?</h2>
<p>Oui, du XS au 3XL, à ${F.adulte}, gants et livraison en France compris. Tout est sur la page <a href="/adulte/">tenue de motocross personnalisée pour adulte</a>.</p>
<h2>Une tenue moto cross protège-t-elle ?</h2>
<p>Non, une tenue de cross est un vêtement. Le casque, les bottes, la dorsale et les genouillères s'achètent à part : voici <a href="/debuter-motocross-enfant/">la liste pour débuter</a>.</p>
<h2>Vous êtes plusieurs ?</h2>
<p>Pour un club ou une team, le même dessin se décline avec le prénom et le numéro de chacun. Regarde la page <a href="/clubs/">clubs et teams</a>.</p>`
},
{
  slug: 'creer-sa-tenue', twin: 'en/custom-motocross-gear', nav: 'Comment créer sa tenue', published: '2026-12-22', updated: '2026-12-28',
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
<li>Après la commande, tu reçois la maquette finale, l'image de la tenue telle qu'elle sera imprimée. ${F.rev} corrections sont incluses.</li>
<li>Tu valides la maquette. La fabrication démarre ensuite.</li>
</ol>
<p>Tu veux d'abord voir ce qu'on vend ? Tout est sur la page <a href="/tenue-motocross-personnalisee/">tenue de motocross personnalisée</a>.</p>
<p>Tu commences gratuitement et sans compte. Une fois la maquette validée, la tenue arrive ${F.after} plus tard. Le détail de chaque étape est sur la page <a href="/prix-et-delais/">prix et délais</a>.</p>
${F.soon}
<h2>Une bonne idée tient en une phrase</h2>
<p>Un sujet, deux couleurs, une ambiance. « Un tigre qui rugit, orange et noir, feuilles de jungle » donne un meilleur résultat que dix idées mélangées. Si ton enfant hésite, demande-lui son animal préféré et la couleur de sa moto.</p>
<p>Les personnages de films, de jeux ou de dessins animés appartiennent à leurs créateurs. On ne les reproduit pas, mais on peut s'inspirer d'une ambiance : l'espace, les samouraïs, le pixel art.</p>
<h2>Le prénom et le numéro</h2>
<p>Un numéro se lit de loin quand il est très clair sur fond sombre, ou l'inverse. Garde les polices fantaisie pour le prénom et prends des chiffres simples.</p>
<p>Si ton enfant court en championnat de France, le <a href="${FFM}" rel="noopener">règlement technique motocross 2026 de la FFM</a> demande dans le dos un numéro identique à celui de la moto, haut de 20 cm au minimum et d'une couleur qui contraste avec le fond. Vérifie ces points sur la maquette, et le règlement de ta ligue ou de ton club pour les autres épreuves.</p>
<h2>Les logos des sponsors</h2>
<p>Le garage, la boulangerie, l'entreprise des grands-parents : tous ont leur place, à condition d'avoir leur accord. Envoie si possible un fichier PNG à fond transparent ou un SVG. Une photo de carte de visite donnera un logo flou.</p>
<h2>Tu as déjà un maillot ?</h2>
<p>Pour ajouter seulement un prénom sur un maillot qui plaît, un floqueur près de chez toi ira plus vite et coûtera moins cher. On compare les trois façons de personnaliser sur la page <a href="/flocage-ou-sublimation/">flocage ou sublimation</a>.</p>
<p>Pas encore d'idée ? Regarde les <a href="/idees-tenue-motocross/">${F.themes.length} idées de tenues</a>, chacune avec la phrase à recopier.</p>`
},
{
  slug: 'guide-des-tailles', twin: 'en/youth-motocross-gear-size-chart', nav: 'Guide des tailles', published: '2026-12-22', updated: '2026-12-22',
  title: 'Taille tenue motocross enfant : tableau en cm et âge | MAAX',
  desc: `Tableau des tailles de tenue motocross enfant de 4 à 16 ans, en cm, avec la taille des gants et la bonne façon de mesurer ton pilote.`,
  h1: 'Quelle taille de tenue motocross pour ton enfant ?',
  lead: `Fie-toi à sa hauteur en centimètres, pas à son âge. Un enfant de 128 cm prend du ${F.sizeFor(128)}, même s'il en a 7 ou 10. Entre deux tailles, prends la plus grande.`,
  cta: ['Crée sa tenue à sa taille', '/#studio'],
  body: `
<h2>Tableau des tailles, de 4 à 16 ans</h2>
<div class="sizes">${F.sizes}</div>
<p class="note">Tailles des tenues MAAX. D'une marque à l'autre, un « 8 ans » ne mesure pas la même chose : regarde toujours le tableau de la marque que tu achètes.</p>
<p>Les tailles vont jusqu'à ${F.maxCm} cm. Au-delà, il faut une <a href="/adulte/#tailles">taille adulte</a>, du XS au 3XL.</p>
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
  slug: 'prix-et-delais', nav: 'Prix et délais', published: '2026-12-22', updated: '2026-12-28',
  title: `Prix d'une tenue motocross personnalisée enfant | MAAX`,
  desc: `Tenue motocross enfant personnalisée : ${F.launch ? `${F.pack}, gants offerts jusqu'au ${F.launch}, puis ${F.later}` : `${F.pack} avec les gants`}. Livraison en France offerte. Reçue ${F.after} après ta validation.`,
  h1: 'Combien coûte une tenue motocross personnalisée ?',
  lead: `Chez MAAX, la tenue complète est à ${F.pack} : maillot, pantalon et gants assortis, avec le prénom, le numéro et les logos. ${F.launch ? `Pour le lancement, les gants assortis sont offerts jusqu'au ${F.launch}. Ensuite, la tenue passe à ${F.later}. ` : ''}La livraison en France est offerte. Tu la reçois ${F.after} après avoir validé ta maquette et tes couleurs.`,
  cta: ['Crée ta tenue gratuitement', '/#studio'],
  body: `
${F.soon}
<h2>Les prix</h2>
<div class="g-t"><table><thead><tr><th>Article</th><th>Prix TTC</th></tr></thead><tbody>
${F.launch ? `<tr><td><b>Tenue complète</b> (maillot, pantalon), gants assortis offerts jusqu'au ${F.launch}</td><td><b>${F.pack}</b></td></tr>
<tr><td>Tenue complète (maillot, pantalon, gants), après cette date</td><td>${F.later}</td></tr>` : `<tr><td><b>Tenue complète</b> (maillot, pantalon, gants)</td><td><b>${F.pack}</b></td></tr>`}
<tr><td>Tenue complète en plus, même design (frère, sœur, coéquipier)</td><td>${F.eur(F.C.SECOND_PACK_PRICE)}</td></tr>
${F.C.PIECES.map(p => `<tr><td>${p[1]}</td><td>${F.eur(p[2])}</td></tr>`).join('\n')}
<tr><td>Livraison en France</td><td>${F.C.SHIPPING.FR[1] ? F.eur(F.C.SHIPPING.FR[1]) : 'offerte'}</td></tr>
</tbody></table></div>
<p>La maquette de fabrication est comprise dans la tenue complète. Pour des pièces seules, elle s'ajoute une fois par commande.</p>
<h2>Ce qui est compris dans la tenue complète</h2>
<ul>
<li>Le dessin de la tenue.</li>
<li>Le prénom, le numéro et les logos des sponsors, sans supplément par logo.</li>
<li>La maquette à valider et ${F.rev} corrections.</li>
</ul>
<p>Le casque, les bottes et les protections ne sont pas compris. Si ton enfant débute, regarde d'abord <a href="/debuter-motocross-enfant/">ce qu'il lui faut pour rouler</a>.</p>
<h2>Combien de temps faut-il ?</h2>
<p>Le délai de livraison part du jour où tu valides ta maquette, pas du jour de la commande. Voici ce qui se passe, dans l'ordre.</p>
${F.etapes}
<p>Tu as une course à date fixe ? Il faut valider ta maquette au moins ${F.C.DELAYS.afterMax} jours avant. Réponds vite : chaque jour gagné là, c'est un jour gagné à l'arrivée.</p>
<h2>Et si la maquette ne me plaît pas ?</h2>
<p>Tu demandes une correction, ${F.rev} sont comprises. Si le résultat ne te va toujours pas, on te rembourse, puisque rien n'a encore été fabriqué.</p>`
},
{
  slug: 'clubs', nav: 'Clubs et teams', published: '2026-12-22', updated: '2026-12-28',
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
<p>Le prix dépend du nombre de tenues et des pièces choisies, il est donc donné sur devis. Pour une <a href="/tenue-motocross-personnalisee/">tenue personnalisée</a> commandée seule, le prix public est de ${F.now}, et la tenue arrive ${F.after} après la validation de la maquette. Pour un groupe, demande la date dans le devis et prévois de la marge : une seule famille qui tarde à répondre retarde tout le monde.</p>`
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
},
{
  slug: 'maillot-motocross-personnalise', twin: 'en/custom-motocross-jersey', nav: 'Maillot personnalisé', published: '2026-12-22', updated: '2026-12-28',
  title: 'Maillot motocross personnalisé enfant, nom et numéro | MAAX',
  desc: `Maillot de motocross enfant avec son prénom, son numéro et ses sponsors, dessiné d'après ton idée. ${F.price('maillot')}, de 4 à 16 ans. Où placer quoi pour que ça se lise.`,
  h1: 'Maillot de motocross personnalisé avec prénom et numéro',
  lead: `Un maillot à manches longues dessiné d'après l'idée de ton enfant, avec son prénom, son numéro et ses logos imprimés dans le tissu. Il coûte ${F.price('maillot')} seul, ou il est compris dans la tenue complète, à ${F.now}. Tailles de 4 à 16 ans.`,
  cta: ['Crée son maillot gratuitement', '/#studio'],
  body: `
${F.soon}
<h2>Où mettre le prénom, le numéro et les logos</h2>
<div class="g-t"><table><thead><tr><th>Place</th><th>Ce qu'on y met</th></tr></thead><tbody>
<tr><td>Haut du dos</td><td>Le prénom ou le nom de famille, d'une épaule à l'autre</td></tr>
<tr><td>Centre du dos</td><td>Le numéro, en très grand. C'est lui qu'on lit depuis le bord de la piste.</td></tr>
<tr><td>Bas du dos</td><td>Un surnom, ou un sponsor</td></tr>
<tr><td>Poitrine</td><td>Le nom de la team ou du club, puis le numéro en plus petit</td></tr>
<tr><td>Manches</td><td>Les logos des sponsors, un de chaque côté</td></tr>
</tbody></table></div>
<p>Le studio place tout ça pour toi au départ. Tu déplaces ensuite chaque texte et chaque logo, tu changes la taille, la couleur et la police.</p>
<h2>Un numéro qui se lit de loin</h2>
<ul>
<li>Clair sur foncé ou foncé sur clair. Un numéro orange sur un maillot rouge disparaît dès le premier virage.</li>
<li>Un contour noir ou blanc quand le dessin est chargé derrière.</li>
<li>Des chiffres pleins et droits. Les polices « graffiti » vont bien au prénom, beaucoup moins à un 8 ou à un 3.</li>
</ul>
<p>Fais le test : affiche la tenue sur ton téléphone et recule de cinq pas. Si tu hésites sur le numéro, agrandis-le.</p>
<h2>Prénom, nom ou surnom ?</h2>
<p>Un prénom court passe en grand. « Maximilien » devra être plus petit que « Léo » pour tenir sur la même largeur, et un diminutif peut régler le problème. Écris-le avec ses accents : « Zoé » et « Zoe », ce n'est pas pareil pour l'intéressée.</p>
<h2>Maillot seul ou tenue complète ?</h2>
<p>Le maillot seul suffit si ton enfant a déjà un pantalon uni en bon état : choisis un dessin qui reprend la couleur du pantalon. Compte ${F.price('maillot')}, plus ${F.eur(F.C.BAT_PRICE)} pour la maquette finale, facturée une seule fois par commande. Avec le pantalon et les gants assortis, la <a href="/tenue-motocross-personnalisee/">tenue de motocross personnalisée</a> complète est à ${F.now}, maquette comprise. Tout est détaillé dans <a href="/prix-et-delais/">les prix et délais</a>.</p>
<h2>La bonne taille</h2>
<p>Mesure ton enfant en centimètres et regarde le <a href="/guide-des-tailles/">tableau des tailles</a>. S'il porte sa protection dorsale et pectorale sous le maillot, garde de la marge.</p>`
},
{
  slug: 'idees-tenue-motocross', twin: 'en/motocross-gear-ideas', nav: 'Idées de tenues', published: '2026-12-22', updated: '2026-12-22',
  title: `${F.themes.length} idées de tenue motocross pour enfant, en images | MAAX`,
  desc: `Requin, tigre, dragon, galaxie, graffiti, vintage : ${F.themes.length} idées de tenues de motocross pour enfant, avec l'image et la phrase à recopier pour créer la tienne.`,
  h1: `${F.themes.length} idées de tenues de motocross pour enfant`,
  lead: `Chaque image montre le maillot, le pantalon et les gants, de face et de dos. Dessous, la phrase à recopier dans le studio. Change la couleur ou l'animal, et la tenue devient celle de ton enfant.`,
  cta: ['Crée la sienne gratuitement', '/#studio'],
  body: `
<p class="note">Ces tenues sont des exemples dessinés par le studio, pas des photos de tenues déjà fabriquées. Le prénom et le numéro viennent après.</p>
${F.gallery}
<h2>Comment choisir avec ton enfant</h2>
<ol>
<li>Montre-lui les images sans rien dire et regarde sur laquelle il s'arrête.</li>
<li>Demande-lui ce qu'il changerait. « Le même, mais en vert » est une très bonne réponse.</li>
<li>Regarde la moto. Une tenue qui reprend une de ses couleurs va bien avec toutes les photos de la saison.</li>
</ol>
<h2>Des idées qu'on ne voit pas ci-dessus</h2>
<p>Le drapeau d'une région ou d'un pays d'origine. Le dessin que ton enfant a fait à l'école, pris en photo. Les couleurs du casque qu'il a déjà. Le métier de ses grands-parents, s'il y a une histoire à raconter.</p>
<h2>Ce qui marche moins bien</h2>
<p>Cinq thèmes à la fois, ou un dessin très fin partout : à dix mètres, tout se mélange. Quant aux héros de films, de jeux ou de dessins animés, ils appartiennent à leurs créateurs et on ne les reproduit pas. Décris plutôt l'ambiance qu'il aime chez eux : la nuit, les éclairs, un costume bleu et rouge.</p>
<p>Ton idée est trouvée ? Voici <a href="/creer-sa-tenue/">comment créer la tenue</a>, étape par étape.</p>`
},
{
  slug: 'flocage-ou-sublimation', nav: 'Flocage ou sublimation', published: '2026-12-22', updated: '2026-12-23',
  title: 'Flocage ou sublimation pour une tenue motocross ? | MAAX',
  desc: `Floquer un maillot, recolorer un modèle ou faire dessiner une tenue : les trois façons de personnaliser une tenue de motocross, et laquelle choisir.`,
  h1: 'Flocage ou sublimation : comment personnaliser une tenue de motocross',
  lead: `Le flocage colle un nom et un numéro sur un maillot déjà fait. La sublimation imprime tout le dessin dans le tissu avant la couture. Prends le flocage si le maillot te plaît déjà, la sublimation si tu veux une tenue qui n'existe pas encore.`,
  cta: ['Crée ta tenue gratuitement', '/#studio'],
  body: `
<h2>Les deux techniques côte à côte</h2>
<div class="g-t"><table><thead><tr><th></th><th>Flocage</th><th>Sublimation</th></tr></thead><tbody>
<tr><td>Principe</td><td>Un marquage collé à chaud sur un maillot déjà fait</td><td>L'encre entre dans la fibre, sur les panneaux de tissu, avant la couture</td></tr>
<tr><td>Ce qui change</td><td>Le nom, le numéro, un logo</td><td>Tout le dessin, manches et jambes comprises</td></tr>
<tr><td>Au toucher</td><td>On sent le marquage</td><td>On ne sent rien, et il n'y a rien à décoller</td></tr>
<tr><td>Le tissu</td><td>Presque tous</td><td>Du polyester, sur fond blanc</td></tr>
<tr><td>Le délai</td><td>Court : le maillot existe déjà</td><td>Plus long : il faut imprimer, couper et coudre</td></tr>
</tbody></table></div>
<h2>Les trois façons d'avoir une tenue à son nom</h2>
<h3>1. Faire floquer un maillot du commerce</h3>
<p>Tu achètes un maillot et tu fais poser le prénom et le numéro, en boutique moto ou chez un floqueur. C'est le bon choix pour une course dans dix jours, ou quand le budget est compté. Le dessin du maillot reste celui de la marque : d'autres enfants auront le même.</p>
<h3>2. Changer les couleurs d'un modèle</h3>
<p>Certains sites proposent des modèles à recolorer dans un configurateur, puis impriment la tenue avec le nom et le numéro. Le résultat est propre et tu vois vite ce que ça donne. Les lignes du dessin, elles, sont communes à tous ceux qui ont pris ce modèle.</p>
<h3>3. Faire dessiner la tenue</h3>
<p>Tu pars d'une idée, d'une photo ou d'un dessin, et la tenue est créée pour ton enfant. C'est ce que fait MAAX, avec une impression par sublimation. Il faut accepter d'attendre : compte ${F.after} après ta validation, plus ${F.C.DELAYS.bat} jours au maximum pour préparer la maquette.</p>
<h2>Que choisir ?</h2>
<div class="g-t"><table><thead><tr><th>Ta situation</th><th>Notre conseil</th></tr></thead><tbody>
<tr><td>Il a déjà une tenue et veut son prénom dessus</td><td>Flocage</td></tr>
<tr><td>La course est dans moins de deux mois</td><td>Flocage</td></tr>
<tr><td>Il débute et grandit vite</td><td>Une tenue simple, sans personnalisation pour l'instant</td></tr>
<tr><td>Il a une idée précise en tête</td><td>Tenue dessinée pour lui, en sublimation</td></tr>
<tr><td>Il y a six logos de sponsors à placer</td><td>Sublimation, pour éviter d'empiler les marquages</td></tr>
</tbody></table></div>
<h2>L'entretien</h2>
<p>Dans les deux cas, enlève la boue sèche à la brosse, lave à l'envers et à basse température, et laisse le sèche-linge de côté. Un flocage n'aime ni la chaleur ni le fer à repasser. L'étiquette de la tenue a toujours le dernier mot.</p>
<p>Pour aller plus loin : <a href="/maillot-motocross-personnalise/">où placer le prénom et le numéro sur un maillot</a>.</p>`
},
{
  slug: 'sponsors-tenue-motocross', nav: 'Sponsors sur la tenue', published: '2026-12-22', updated: '2026-12-22',
  title: 'Sponsors sur une tenue de motocross : où et comment | MAAX',
  desc: `Quels logos mettre sur la tenue de motocross de ton enfant, à quelle place, dans quel fichier, et comment demander l'accord d'un sponsor local.`,
  h1: 'Mettre des sponsors sur la tenue de motocross de ton enfant',
  lead: `Il te faut deux choses : l'accord écrit du sponsor et un fichier net de son logo. Garde la poitrine pour la team ou le sponsor principal, puis les manches, le haut du dos et les cuisses pour les autres.`,
  cta: ['Crée la tenue et pose tes logos', '/#studio'],
  body: `
<h2>Les places, de la plus visible à la moins visible</h2>
<ol>
<li>La poitrine, sur toutes les photos prises de face. Si ton enfant a une team, son nom passe là.</li>
<li>Les manches, bien visibles quand il est debout sur la moto.</li>
<li>Le haut du dos, au-dessus du numéro, si le prénom n'y est pas déjà.</li>
<li>Les cuisses, sur le pantalon.</li>
<li>Le bas du dos et le bas des jambes, pour les coups de main.</li>
</ol>
<p>Laisse le numéro respirer : aucun logo ne doit le toucher, ni devant ni dans le dos.</p>
<h2>Le bon fichier</h2>
<div class="g-t"><table><thead><tr><th>Fichier</th><th>Ce que ça donne</th></tr></thead><tbody>
<tr><td>SVG</td><td>Le mieux : net à toutes les tailles</td></tr>
<tr><td>PNG à fond transparent, 1 000 pixels de large ou plus</td><td>Très bien</td></tr>
<tr><td>JPG sur fond blanc</td><td>Possible, si on enlève le fond</td></tr>
<tr><td>Capture d'écran, photo de carte de visite</td><td>Flou une fois imprimé</td></tr>
</tbody></table></div>
<p>Demande le logo à la personne qui a fait le site ou l'enseigne du sponsor : elle a le fichier d'origine. Dans le studio MAAX, tu l'envoies tel quel. Il est posé sans être redessiné, et il n'y a pas de supplément par logo.</p>
<h2>Demander l'accord</h2>
<p>Un message suffit, à condition de garder la réponse. Par exemple :</p>
<blockquote><p>« Bonjour, Léo court cette saison avec le numéro 27. On prépare sa tenue et on aimerait y mettre votre logo, sur la manche gauche. Êtes-vous d'accord, et pouvez-vous nous envoyer le fichier ? »</p></blockquote>
<p>Pour une grande marque (constructeur, boisson, huile), il faut un vrai partenariat. Rouler sur sa moto ou acheter ses produits ne donne pas le droit d'imprimer son logo. MAAX te demande de signer une déclaration avant de fabriquer une tenue avec des logos.</p>
<h2>Trouver un premier sponsor</h2>
<p>Commence par ceux qui te connaissent : le garage qui entretient la moto, le commerce du village, l'entreprise où travaille un oncle. Arrive avec une image de la tenue où leur logo est déjà posé. C'est plus facile de dire oui à quelque chose qu'on voit.</p>
<p>Un sponsor veut parfois payer la tenue directement, avec une facture au nom de son entreprise. C'est prévu au moment de la commande.</p>
${F.soon}
<p>Pour toute une équipe, regarde la page <a href="/clubs/">clubs et teams</a>.</p>`
}
];
