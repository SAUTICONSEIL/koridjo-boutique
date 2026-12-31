const CONTACT = {
  telephones: [['+225 01 03 63 33 06', '+2250103633306'], ['+225 07 07 88 35 85', '+2250707883585']],
  whatsapp: '2250103633306'
};

const ENTREPRISE = {
  nom: 'Koridjo Boutique',
  responsable: '',
  forme: '',
  adresse: '',
  courriel: '',
  rccm: '',
  contribuable: '',
  artci: '',
  realisation: ['SC Project', 'https://scproject.tech/'],
  maj: '31 décembre 2026'
};

const HEBERGEURS = {
  github: 'GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États Unis',
  vercel: 'Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États Unis',
  cloudflare: 'Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, États Unis'
};

const CATEGORIES_DEPART = [
  { id: 'electro', nom: 'Électroménager et cuisine' },
  { id: 'entretien', nom: 'Entretien et nettoyage' },
  { id: 'maison', nom: 'Maison, déco et rangement' },
  { id: 'enfants', nom: 'Enfants et jeux' },
  { id: 'bienetre', nom: 'Bien être et idées cadeaux' }
];

const ANCIENS_RAYONS = { buanderie: 'electro', cuisine: 'electro', menage: 'entretien', rangement: 'maison' };

const PAIEMENTS = ['Wave', 'Orange Money', 'MTN Mobile Money', 'Moov Money', 'Carte bancaire'];

const PAIEMENT_ESSAI = true;

const MOYENS_PAYS = {
  SN: ['Wave', 'Orange Money'],
  ML: ['Orange Money', 'Moov Money', 'Wave'],
  BF: ['Orange Money', 'Moov Money', 'Wave'],
  NE: ['Wave', 'Moov Money'],
  TG: ['Moov Money'],
  BJ: ['MTN Mobile Money', 'Moov Money'],
  GN: ['Orange Money', 'MTN Mobile Money'],
  CM: ['MTN Mobile Money', 'Orange Money'],
  GA: ['Moov Money']
};

const STATUTS = ['Nouvelle', 'À confirmer', 'Confirmée', 'En préparation', 'Prête à expédier', 'En livraison', 'Livrée', 'Annulée'];

const DRAPEAUX = {
  NE: ['Niger', '<path fill="#E05206" d="M0 0.00h30v6.67H0z"/><path fill="#fff" d="M0 6.67h30v6.67H0z"/><path fill="#0DB02B" d="M0 13.33h30v6.67H0z"/><circle cx="15" cy="10" r="2.7" fill="#E05206"/>'],
  GA: ['Gabon', '<path fill="#009E60" d="M0 0.00h30v6.67H0z"/><path fill="#FCD116" d="M0 6.67h30v6.67H0z"/><path fill="#3A75C4" d="M0 13.33h30v6.67H0z"/>'],
  BF: ['Burkina Faso', '<path fill="#EF2B2D" d="M0 0.00h30v10.00H0z"/><path fill="#009E49" d="M0 10.00h30v10.00H0z"/><path fill="#FCD116" d="M15.00 5.80 L17.47 13.40 L11.01 8.70 L18.99 8.70 L12.53 13.40 z"/>'],
  ML: ['Mali', '<path fill="#14B53A" d="M0 0h10v20h-10z"/><path fill="#FCD116" d="M10 0h10v20h-10z"/><path fill="#CE1126" d="M20 0h10v20h-10z"/>'],
  SN: ['Sénégal', '<path fill="#00853F" d="M0 0h10v20h-10z"/><path fill="#FDEF42" d="M10 0h10v20h-10z"/><path fill="#E31B23" d="M20 0h10v20h-10z"/><path fill="#00853F" d="M15.00 6.40 L17.12 12.91 L11.58 8.89 L18.42 8.89 L12.88 12.91 z"/>'],
  TG: ['Togo', '<path fill="#006A4E" d="M0 0.00h30v4.00H0z"/><path fill="#FFCE00" d="M0 4.00h30v4.00H0z"/><path fill="#006A4E" d="M0 8.00h30v4.00H0z"/><path fill="#FFCE00" d="M0 12.00h30v4.00H0z"/><path fill="#006A4E" d="M0 16.00h30v4.00H0z"/><path fill="#D21034" d="M0 0h12v12H0z"/><path fill="#fff" d="M6.00 2.40 L8.23 9.27 L2.39 5.03 L9.61 5.03 L3.77 9.27 z"/>'],
  GN: ['Guinée', '<path fill="#CE1126" d="M0 0h10v20h-10z"/><path fill="#FCD116" d="M10 0h10v20h-10z"/><path fill="#009460" d="M20 0h10v20h-10z"/>'],
  BJ: ['Bénin', '<path fill="#008751" d="M0 0h12v20H0z"/><path fill="#FCD116" d="M12 0h18v10H12z"/><path fill="#E8112D" d="M12 10h18v10H12z"/>'],
  CM: ['Cameroun', '<path fill="#007A5E" d="M0 0h10v20h-10z"/><path fill="#CE1126" d="M10 0h10v20h-10z"/><path fill="#FCD116" d="M20 0h10v20h-10z"/><path fill="#FCD116" d="M15.00 6.60 L17.00 12.75 L11.77 8.95 L18.23 8.95 L13.00 12.75 z"/>'],
  CG: ['Congo', '<path fill="#FBDE4A" d="M0 0h30v20H0z"/><path fill="#009543" d="M0 0h20L0 20z"/><path fill="#DC241F" d="M30 0v20H10z"/>']
};

const ZONES_DEPART = [
  { id: 'abidjan', nom: 'Grand Abidjan', groupe: 'Abidjan et environs', prix: 1500 },
  { id: 'abidjanloin', nom: 'Grand Abidjan, zone éloignée', groupe: 'Abidjan et environs', prix: 2000 },
  { id: 'songon', nom: 'Songon', groupe: 'Abidjan et environs', prix: 2000 },
  { id: 'anyama', nom: 'Anyama', groupe: 'Abidjan et environs', prix: 2000 },
  { id: 'gonzagueville', nom: 'Gonzagueville', groupe: 'Abidjan et environs', prix: 2000 },
  { id: 'bassam', nom: 'Grand Bassam', groupe: 'Abidjan et environs', prix: 3000 },
  { id: 'interieur', nom: 'Autres villes de Côte d’Ivoire', groupe: 'Côte d’Ivoire', prix: 3000 },
  { id: 'niger', nom: 'Niamey, Niger', ville: 'Niamey', pays: 'Niger', drapeau: 'NE', groupe: 'Autres pays', prix: 7000 },
  { id: 'gabon', nom: 'Libreville, Gabon', ville: 'Libreville', pays: 'Gabon', drapeau: 'GA', groupe: 'Autres pays', prix: 3500, parKg: true },
  { id: 'burkina', nom: 'Ouagadougou, Burkina Faso', ville: 'Ouagadougou', pays: 'Burkina Faso', drapeau: 'BF', groupe: 'Autres pays', prix: null },
  { id: 'bobo', nom: 'Bobo Dioulasso, Burkina Faso', ville: 'Bobo Dioulasso', pays: 'Burkina Faso', drapeau: 'BF', groupe: 'Autres pays', prix: null },
  { id: 'mali', nom: 'Bamako, Mali', ville: 'Bamako', pays: 'Mali', drapeau: 'ML', groupe: 'Autres pays', prix: 7000 },
  { id: 'senegal', nom: 'Dakar, Sénégal', ville: 'Dakar', pays: 'Sénégal', drapeau: 'SN', groupe: 'Autres pays', prix: 7000 },
  { id: 'togo', nom: 'Lomé, Togo', ville: 'Lomé', pays: 'Togo', drapeau: 'TG', groupe: 'Autres pays', prix: 7000 },
  { id: 'guinee', nom: 'Conakry, Guinée', ville: 'Conakry', pays: 'Guinée', drapeau: 'GN', groupe: 'Autres pays', prix: 10000 },
  { id: 'benin', nom: 'Cotonou, Bénin', ville: 'Cotonou', pays: 'Bénin', drapeau: 'BJ', groupe: 'Autres pays', prix: 7000 },
  { id: 'cameroun', nom: 'Douala, Cameroun', ville: 'Douala', pays: 'Cameroun', drapeau: 'CM', groupe: 'Autres pays', prix: 3500, parKg: true }
];

const VERSION_CATALOGUE = 2;
const AJOUTS = ['applique', 'matelas', 'rasoir', 'ourson', 'barbecue', 'ardoise', 'reglettemeuble', 'oeildechat', 'reglette', 'brosse', 'recharges'];

const PRODUITS_DEPART = [
  {
    id: 'machine', videos: [{ src: 'video/machine.mp4', image: 'video/machine.jpg' }], nom: 'Mini machine à laver pliable 8 L', court: 'Mini machine à laver', categorie: 'electro', prix: 15000, promo: null, poids: 1.2,
    accroche: 'Elle lave, elle essore, puis elle se replie.',
    description: 'Compacte et pliable, cette mini laveuse prend en charge vos petites lessives. Le cycle d’essorage retire l’excès d’eau : plus besoin de tordre le linge à la main, et il sèche plus vite à l’air libre.',
    points: ['Cuve de 8 L pour le petit linge du quotidien', 'Trois programmes : rapide, standard, intensif', 'Lavage en douceur, inspiré du lavage à la main', 'Vidange simple par le tuyau intégré', 'Se replie pour les appartements, les dortoirs et les voyages'],
    specs: [['Capacité', '8 L'], ['Dimensions', '29,4 × 29,5 cm'], ['Poids', '1,2 kg'], ['Chargement', 'Par le haut'], ['Commandes', 'Boutons poussoirs'], ['Matériaux souples', 'TPE et silicone'], ['Accessoire', 'Panier de vidange amovible']],
    notes: ['Elle ne remplace pas une grande machine et ne convient pas aux articles volumineux.', 'L’essorage ne sèche pas complètement les vêtements.'],
    options: [{ nom: 'Couleur', valeurs: [{ v: 'Violet', teinte: '#A79BDB', image: 'img/machine-violet.jpg' }, { v: 'Vert', teinte: '#A9C08C', image: 'img/machine-vert.jpg' }] }],
    images: ['img/machine-violet.jpg', 'img/machine-vert.jpg', 'img/machine-piece.jpg', 'img/machine-linge.jpg', 'img/machine-pliee.jpg', 'img/machine-main.jpg']
  },
  {
    id: 'applique', videos: [{ src: 'video/applique.mp4', image: 'video/applique.jpg' }], nom: 'Applique murale LED sans fil effet bois de noyer', court: 'Applique en bois', categorie: 'maison', prix: 3500, promo: null, poids: 0.089, stock: 100,
    accroche: 'Votre maison s’éclaire à votre passage.',
    description: 'Vous vous levez la nuit et cherchez l’interrupteur à tâtons ? Au moindre passage, sa lumière douce guide vos pas sans éblouir. Le jour, elle décore le mur. En cas de coupure de courant, chargée à l’avance, elle peut vous dépanner en mode toujours allumé.',
    points: ['S’allume à votre approche, s’éteint après 15 secondes sans mouvement', 'Sans fil et rechargeable, aucun câblage', 'Pose par adhésif, sans trou dans le mur', 'Support magnétique : elle se détache et s’emporte comme veilleuse', 'Trois modes : automatique, toujours allumé, éteint'],
    specs: [['Couleur', 'Bois de noyer et blanc pêche'], ['Dimensions', '18,2 × 6,2 × 2,5 cm'], ['Plaque arrière', '6 × 6 × 1 cm'], ['Matière', 'MDF, finition noyer'], ['Lumière', 'Blanc chaud, 2700 K'], ['Détection', '120°, de 1,8 à 2,7 m'], ['Batterie', '300 mAh, rechargeable']],
    notes: ['Le prix est celui d’une seule applique. Prenez en deux pour encadrer votre lit.', 'L’adhésif tient mieux sur une surface lisse, propre et sèche.', 'Pour l’intérieur uniquement : elle craint l’eau.'],
    options: [], images: ['img/applique-dressing.jpg', 'img/applique-escalier.jpg', 'img/applique-bureau.jpg', 'img/applique-salon.jpg', 'img/applique-fond.jpg', 'img/applique-dimensions.jpg'], nouveau: true
  },
  {
    id: 'organisateur', nom: 'Organisateur de placard suspendu', court: 'Organisateur de placard', categorie: 'maison', prix: 2000, promo: null, poids: 0.32,
    accroche: 'Le placard en ordre, la semaine prête.',
    description: 'Il s’accroche à votre tringle grâce à son attache autoagrippante. Tee shirts, pantalons pliés, casquettes et sacs trouvent chacun leur étage. Replié, il se range facilement.',
    points: ['Trois, quatre ou cinq étages', 'Attache autoagrippante sur la tringle', 'Se replie quand il ne sert pas'],
    specs: [['Petit, 3 étages', '27 × 27 × 60 cm, 0,32 kg'], ['Moyen, 4 étages', '27 × 27 × 76 cm, 0,40 kg'], ['Grand, 5 étages', '27 × 27 × 92 cm, 0,43 kg'], ['Matière', 'Tissu non tissé et carton']],
    notes: ['Livré sans tiroir. Les tiroirs ne sont pas vendus. Les vêtements présentés ne sont pas inclus.', 'Évitez de le laver ou de le mouiller, et placez les objets lourds en bas.'],
    options: [
      { nom: 'Taille', valeurs: [{ v: '3 étages', prix: 2000, poids: 0.32 }, { v: '4 étages', prix: 2500, poids: 0.4 }, { v: '5 étages', prix: 3000, poids: 0.43 }] },
      { nom: 'Couleur', valeurs: [{ v: 'Beige', teinte: '#DCC9AA' }, { v: 'Gris', teinte: '#A9ADB2' }] }
    ],
    images: ['img/orga5beige.jpg', 'img/orga4beige.jpg', 'img/orga3beige.jpg', 'img/orga5gris.jpg', 'img/orga4gris.jpg', 'img/orga3gris.jpg'], rendu: true,
    combinaisons: { '3 étages|Beige': 'img/orga3beige.jpg', '4 étages|Beige': 'img/orga4beige.jpg', '5 étages|Beige': 'img/orga5beige.jpg', '3 étages|Gris': 'img/orga3gris.jpg', '4 étages|Gris': 'img/orga4gris.jpg', '5 étages|Gris': 'img/orga5gris.jpg' }
  },
  {
    id: 'balai', nom: 'Balai serpillère 2 en 1 à essorage automatique', court: 'Balai serpillère', categorie: 'entretien', prix: 3500, promo: 2500, poids: null,
    accroche: 'Des sols propres, les mains au sec.',
    description: 'Il ramasse la poussière à sec et nettoie à l’eau. Son système d’essorage retire l’eau de la tête sans que vous touchiez la serpillère. La tête tourne à 360° pour aller dans les coins et sous les meubles.',
    points: ['Nettoyage à sec et lavage humide', 'Essorage sans contact avec la serpillère', 'Rotation à 360° autour des meubles', 'Microfibre qui retient poussière et cheveux', 'Se range suspendu ou posé au sol'],
    specs: [['Couleur', 'Vert'], ['Hauteur', '134 cm'], ['Largeur de la tête', '55 cm'], ['Manche', 'Polypropylène'], ['Serpillère', 'Microfibre']],
    notes: ['Convient au carrelage, au marbre et aux planchers en bois avec une serpillère bien essorée.'],
    options: [], images: ['img/balai.jpg', 'img/balai2.jpg'], rendu: true
  },
  {
    id: 'matelas', videos: [{ src: 'video/matelas.mp4', image: 'video/matelas.jpg' }], nom: 'Lève matelas ergonomique', court: 'Lève matelas', categorie: 'maison', prix: 2000, promo: null, poids: null, stock: 50,
    accroche: 'Changez les draps sans tenir le matelas à bout de bras.',
    description: 'Sa forme en biseau se glisse sous le matelas et le garde surélevé pendant que vous bordez le drap. Vous gardez les deux mains libres, puis vous passez au coin suivant.',
    points: ['Maintient le matelas surélevé d’environ 10 à 13 cm', 'Les deux mains libres pour border et lisser', 'Moins d’efforts pour le dos', 'Poignée incurvée, confortable en main', 'Une seule personne suffit pour faire le lit'],
    specs: [['Matière', 'Plastique PP'], ['Longueur', '25 cm'], ['Hauteur de la poignée', '10 cm'], ['Hauteur de la pointe', '4,5 cm']],
    notes: ['Glissez la pointe entre le matelas et le sommier, poussez par la poignée, bordez, puis retirez l’outil.', 'La couleur dépend du stock : dites nous votre préférence sur WhatsApp.'],
    options: [], images: ['img/matelas-bleu.jpg', 'img/matelas-action.jpg', 'img/matelas-gros.jpg', 'img/matelas-hotel.jpg', 'img/matelas-turquoise.jpg', 'img/matelas-vert.jpg', 'img/matelas-rose.jpg', 'img/matelas-violet.jpg'], nouveau: true
  },
  {
    id: 'ceinture', videos: [{ src: 'video/ceinture.mp4', image: 'video/ceinture.jpg' }], nom: 'Ceinture chauffante menstruelle sans fil', court: 'Ceinture chauffante', categorie: 'bienetre', prix: 7000, promo: 5000, poids: null,
    accroche: 'Un peu de chaleur, où que vous soyez.',
    description: 'Fine et rechargeable, elle apporte une chaleur douce au bas du ventre ou au bas du dos, avec un massage vibrant en option, pour aider à soulager l’inconfort des règles. Discrète sous les vêtements, elle suit à la maison, au travail ou en voyage.',
    points: ['Chauffe rapide et trois niveaux de température', 'Massage vibrant à quatre intensités', 'Batterie rechargeable, sans câble pendant l’utilisation', 'Ceinture réglable à clip', 'Arrêt automatique par minuterie'],
    specs: [['Température maximale', '60 °C'], ['Niveaux de chaleur', '3'], ['Vibration', '4 intensités'], ['Batterie', '2500 mAh'], ['Autonomie', 'Jusqu’à 3 heures']],
    titreNotes: 'Précautions d’emploi',
    notes: ['À porter sur un vêtement fin, jamais à même la peau, et jamais longtemps au niveau maximal : il y a un risque de brûlure.', 'À ne pas utiliser en dormant.', 'Demandez un avis médical avant usage en cas de grossesse, diabète, perte de sensibilité, problème de circulation, pacemaker ou lésion de la peau.', 'Consultez si les douleurs sont intenses, inhabituelles ou persistantes.'],
    options: [], images: ['img/ceinture-chambre.jpg', 'img/ceinture-face.jpg', 'img/ceinture-format.jpg', 'img/ceinture-tissu.jpg', 'img/ceinture-contenu.jpg']
  },
  {
    id: 'rasoir', nom: 'Rasoir anti bouloches rechargeable à 6 lames', court: 'Rasoir anti bouloches', categorie: 'entretien', prix: null, promo: null, poids: null,
    accroche: 'Redonnez une seconde jeunesse à vos vêtements.',
    description: 'Votre pull préféré est couvert de petites boules ? Quelques passages suffisent pour retirer les bouloches et retrouver un tissu net. Il convient aussi aux couvertures, aux rideaux et aux tissus d’ameublement.',
    points: ['Six lames en acier inoxydable', 'Rechargeable, câble USB C inclus', 'Bac magnétique qui recueille les peluches', 'Brosse d’entretien fournie', 'Verrou contre les mises en marche accidentelles'],
    specs: [['Dimensions', '7,9 × 6,5 × 17,6 cm'], ['Tête de coupe', '65 mm'], ['Matière', 'ABS et acier'], ['Recharge', 'USB C, 5 V, 1 A'], ['Autonomie', 'Jusqu’à 220 minutes, selon le fabricant'], ['Bruit', '20 dB, selon le fabricant']],
    notes: ['Posez le tissu bien à plat, sans appuyer fort.', 'Faites un essai sur une zone discrète.'],
    options: [{ nom: 'Couleur', valeurs: [{ v: 'Crème', teinte: '#EFE3CB' }, { v: 'Violet', teinte: '#A79BDB' }, { v: 'Orange', teinte: '#F0893A' }] }], images: [], nouveau: true
  },
  {
    id: 'ourson', videos: [{ src: 'video/ourson.mp4', image: 'video/ourson.jpg' }], nom: 'Coffret ourson à la rose éternelle avec collier', court: 'Coffret ourson et rose', categorie: 'bienetre', prix: 25000, promo: null, poids: 0.47, stock: 50, etat: 'arrivage', arrivage: 'Janvier ou février',
    accroche: 'Une rose qui ne fane pas, un collier qui se cache.',
    description: 'L’ourson présente une rose stabilisée sous son globe transparent. Tournez le bouton doré en forme de cœur : la rose pivote et le collier apparaît. Un cadeau pour la Saint Valentin, un anniversaire, la fête des Mères ou simplement pour faire plaisir.',
    points: ['Coffret en forme d’ourson, écrin et objet de décoration', 'Rose naturelle stabilisée, sans eau ni entretien compliqué', 'Espace caché derrière la rose', 'Collier inclus'],
    specs: [['Couleur', 'Rouge'], ['Dimensions', '16,7 × 13 × 12 cm'], ['Poids de l’ourson', '354 g'], ['Coffret', 'Plastique'], ['Collier', 'Plaqué argent ou or']],
    notes: ['Évitez le soleil direct, l’humidité et la forte chaleur.', 'Essuyez avec un chiffon doux et sec.', 'Le pendentif livré peut différer de celui des photos.'],
    options: [], images: ['img/ours-coffret.jpg', 'img/ours-surprise.jpg', 'img/ours-secret.jpg']
  },
  {
    id: 'barbecue', videos: [{ src: 'video/barbecue.mp4', image: 'video/barbecue.jpg' }], nom: 'Mini barbecue à charbon pliant et portable', court: 'Mini barbecue pliant', categorie: 'electro', prix: 7500, promo: null, poids: null, stock: 300, etat: 'arrivage', arrivage: 'Janvier ou février',
    accroche: 'Les grillades partout où vous allez.',
    description: 'Dans la cour, à la plage ou en pique nique : dépliez les pieds, placez la plaque et la grille, ajoutez le charbon, et c’est parti. Aucune vis ni aucun outil. Une fois refroidi et nettoyé, il se replie et se glisse dans le coffre.',
    points: ['Se monte sans vis ni outil', 'Surface de cuisson de 58 × 19,5 cm', 'Bac coulissant pour ajouter du charbon sans retirer les grillades', 'Aérations de chaque côté du bac', 'Se replie pour le transport'],
    specs: [['Dimensions', '60 × 23 × 32 cm'], ['Surface de cuisson', '58 × 19,5 cm'], ['Couleur', 'Noir'], ['Grille', 'Acier inoxydable, seule partie en inox'], ['Combustible', 'Charbon de bois'], ['Convives', '3 à 7 personnes, selon le fournisseur']],
    titreNotes: 'Précautions d’emploi',
    notes: ['À utiliser uniquement dehors, jamais dans une pièce, une tente ou un garage : la fumée du charbon peut intoxiquer.', 'Laissez le barbecue refroidir complètement avant de le nettoyer et de le replier. Gardez les enfants à distance.', 'Les tablettes latérales visibles sur certaines photos ne sont pas incluses, ni le charbon, les ustensiles et les aliments.'],
    options: [], images: ['img/barbecue-dimensions.jpg', 'img/barbecue-repas.jpg', 'img/barbecue-plie.jpg', 'img/barbecue-boite.jpg']
  },
  {
    id: 'ardoise', nom: 'Ardoise lumineuse LED de dessin 30 × 20 cm', court: 'Ardoise lumineuse', categorie: 'enfants', prix: 10000, promo: 7000, poids: null, stock: 120, etat: 'arrivage', arrivage: 'Janvier ou février',
    accroche: 'Dessinez, écrivez, et regardez vos créations s’illuminer.',
    description: 'L’enfant glisse un modèle sous la plaque, suit les traits avec ses feutres, allume la lumière et voit son dessin briller. Elle plaît aussi aux grands : menu du jour, message d’anniversaire, promotions de votre commerce.',
    points: ['Grande surface de 30 × 20 cm', 'Sept feutres de couleur fournis', 'Trente modèles de dessins à imprimer', 'S’efface et se réutilise', 'Support réglable, alimentation USB'],
    specs: [['Dimensions', '30 × 20 cm'], ['Plaque', 'Acrylique'], ['Éclairage', 'LED colorées'], ['Alimentation', 'USB, sans pile']],
    notes: ['Tenez la hors de portée des moins de 3 ans et prévoyez la surveillance d’un adulte.', 'Utilisez les feutres fournis : un marqueur permanent risque de ne plus s’effacer.'],
    options: [], images: []
  },
  {
    id: 'reglettemeuble', videos: [{ src: 'video/reglettemeuble.mp4', image: 'video/reglettemeuble.jpg' }], nom: 'Réglette LED pour meuble à détecteur de mouvement', court: 'Réglette pour meuble', categorie: 'maison', prix: 2500, promo: null, poids: 0.13, stock: 175, etat: 'arrivage', arrivage: 'Janvier ou février',
    accroche: 'Un air de showroom dans la cuisine, sans électricien.',
    description: 'Très fine, elle se glisse sous un meuble haut ou une étagère et se fait oublier. Elle éclaire le plan de travail quand vous cuisinez et dessine une vague de lumière sur le mur. Les mains occupées ? Elle s’allume toute seule.',
    points: ['S’allume à votre approche', 'Trois teintes : chaude, naturelle ou blanche', 'Intensité réglable par un appui long', 'Lumière fixe ou détection', 'Rechargeable, à coller ou à clipser'],
    specs: [['40 cm', '3 LED, 0,75 W, 350 mAh, 130 g'], ['50 cm', '4 LED, 1 W, 400 mAh, 165 g'], ['60 cm', '5 LED, 1,25 W, 500 mAh, 195 g'], ['Largeur et épaisseur', '40 × 10 mm'], ['Dans la boîte', 'Réglette, câble USB, clips de fixation']],
    notes: ['Bouton marche : un appui pour la lumière fixe, deux pour la détection la nuit, trois pour la détection jour et nuit, quatre pour éteindre.', 'La taille 60 cm existe en blanc uniquement.'],
    options: [
      { nom: 'Longueur', valeurs: [{ v: '40 cm', prix: 2500, poids: 0.13 }, { v: '50 cm', prix: 3000, poids: 0.165 }, { v: '60 cm', prix: 3500, poids: 0.195 }] },
      { nom: 'Couleur', valeurs: [{ v: 'Noir', teinte: '#24211F', image: 'img/meuble-noir.jpg' }, { v: 'Blanc', teinte: '#F7F6F3', image: 'img/meuble-blanc.jpg' }] }
    ],
    exclus: ['60 cm|Noir'],
    images: ['img/meuble-noir.jpg', 'img/meuble-blanc.jpg', 'img/meuble-etagere.jpg', 'img/meuble-main.jpg', 'img/meuble-vitrine.jpg', 'img/meuble-tailles.jpg']
  },
  {
    id: 'presse', nom: 'Presse agrumes manuel à levier en inox', court: 'Presse agrumes', categorie: 'electro', prix: 3500, promo: null, poids: 0.2, etat: 'arrivage', arrivage: 'Janvier ou février',
    accroche: 'Du jus frais en quelques secondes, sans électricité.',
    description: 'Coupez le fruit en deux, posez la moitié dans la coupe, puis appuyez sur le levier. Compact et robuste, il trouve sa place dans la cuisine, au bureau ou en camping.',
    points: ['Un levier qui réduit l’effort', 'Acier inoxydable de qualité alimentaire', 'Se rince sous l’eau courante', 'Facile à ranger et à emporter'],
    specs: [['Matière', 'Acier inoxydable'], ['Fonctionnement', 'Manuel, à levier'], ['Dimensions', '18,5 × 11 × 9 cm'], ['Poids net', '200 g']],
    notes: ['Pour oranges, citrons, citrons verts, pamplemousses et grenades.', 'Lavez à la main et séchez bien.'],
    options: [], images: ['img/presse.jpg', 'img/presse2.jpg'], rendu: true
  },
  {
    id: 'oeildechat', videos: [{ src: 'video/oeildechat.mp4', image: 'video/oeildechat.jpg' }], nom: 'Applique LED œil de chat à double faisceau', court: 'Applique œil de chat', categorie: 'maison', prix: 2500, promo: null, poids: null, stock: 100, etat: 'arrivage', arrivage: 'Janvier ou février',
    accroche: 'Un passage, et le mur s’illumine de deux faisceaux.',
    description: 'Ses deux lentilles projettent la lumière vers le haut et vers le bas et habillent un mur simple en quelques secondes. La nuit, elle éclaire votre passage sans que vous ayez à chercher l’interrupteur.',
    points: ['S’allume à votre approche, s’éteint après votre départ', 'Double faisceau décoratif', 'Douze couleurs disponibles', 'Fixation magnétique avec support adhésif', 'Rechargeable en USB C'],
    specs: [['Dimensions', '3 × 3 × 10 cm'], ['Matière', 'Plastique ABS'], ['Puissance', '1 W'], ['Boîtier', 'Blanc'], ['Dans la boîte', 'Applique, câble USB C, aimant, plaquette adhésive']],
    notes: ['Collez la plaquette sur un mur propre et sec.', 'Réglez le mode avec les deux petits interrupteurs.', 'À garder au sec.'],
    options: [], images: ['img/oeil-couleurs.jpg', 'img/oeil-mur.jpg', 'img/oeil-boitier.jpg', 'img/oeil-contenu.jpg', 'img/oeil-jeux.jpg']
  },
  {
    id: 'brosse', nom: 'Brosse WC à têtes jetables avec support et 42 recharges', court: 'Brosse WC et 42 recharges', categorie: 'entretien', prix: 10000, promo: null, poids: null, etat: 'arrivage', arrivage: 'Janvier ou février',
    accroche: 'Des toilettes propres, sans garder une brosse sale.',
    description: 'Fixez une recharge neuve, frottez, puis libérez la dans la poubelle sans la toucher. La tête en éponge souple épouse la cuvette et passe sous le rebord.',
    points: ['42 recharges jetables incluses', 'Changement sans contact', 'Passe sous le rebord et dans les recoins', 'Support à poser au sol ou à fixer au mur'],
    specs: [['Contenu', '1 poignée, 1 support, 42 recharges'], ['Couleur', 'Blanc'], ['Dimensions', '6 × 6 × 41 cm'], ['Tête', 'Éponge souple jetable'], ['Parfums', 'Lavande, océan et citron']],
    notes: ['Ne jetez pas les recharges dans les toilettes : mettez les à la poubelle.'],
    options: [], images: ['img/brosse-support.jpg', 'img/brosse-mur.jpg', 'img/brosse-jeter.jpg', 'img/brosse-fond.jpg']
  },
  {
    id: 'sechoir', nom: 'Mini séchoir à linge portable et pliable', court: 'Mini séchoir à linge', categorie: 'electro', prix: 10000, promo: null, poids: 0.23, etat: 'arrivage', arrivage: 'Janvier ou février',
    accroche: 'Un coup de pouce pour sécher le petit linge.',
    description: 'Compact et pliable, ce séchoir d’appoint convient aux appartements et aux voyages. La télécommande le met en marche, l’arrête et ajuste les réglages. Essorez bien le linge, puis placez quatre à six articles légers.',
    points: ['Pliable, portable et facile à ranger', 'Télécommande', 'Lumière UV intégrée', 'Pour tee shirts, chaussettes, vêtements de bébé et vêtements de sport fins'],
    specs: [['Couleur', 'Blanc'], ['Matériau', 'Plastique'], ['Chargement', 'Par le haut'], ['Dimensions', '23 × 17 × 12 cm'], ['Poids', '230 g'], ['Durée de séchage', '45 à 120 minutes']],
    notes: ['Le linge doit être essoré avant le séchage.', 'Redistribuez les vêtements à la moitié du temps.', 'Les jeans, chandails et serviettes demandent plus de temps.', 'Cet appareil ne remplace pas une sécheuse.'],
    options: [], images: ['img/sechoir.jpg', 'img/sechoir2.jpg'], rendu: true, nouveau: true
  },
  {
    id: 'reglette', nom: 'Réglette LED rechargeable 20 cm à détecteur de mouvement', court: 'Réglette LED 20 cm', categorie: 'maison', prix: 2000, promo: null, poids: 0.04, stock: 100, etat: 'arrivage', arrivage: 'Janvier ou février',
    accroche: 'Vous approchez, elle s’allume.',
    description: 'Fine et discrète, elle éclaire l’armoire, l’escalier, la cuisine ou le pied du lit. La nuit, elle vous guide sans réveiller toute la maison. Pendant une coupure, elle se détache et s’emporte en main.',
    points: ['Détection jusqu’à 2 à 4 m, sur 120°', 'Fixation magnétique avec adhésif, sans perçage', 'Rechargeable par USB', 'Trois modes : fixe, détection dans le noir, détection permanente', 'Intensité réglable par un appui long'],
    specs: [['Dimensions', '200 × 20 × 22 mm'], ['Puissance', '0,7 W, 13 LED'], ['Batterie', '200 mAh'], ['Charge', 'Environ 2 à 3 heures'], ['Éclairage continu', '3 heures ou plus'], ['Poids', '40 g'], ['Dans la boîte', 'Réglette, câble USB de 20 cm, fixations magnétiques']],
    notes: ['Un appui pour la lumière fixe, deux pour la détection dans le noir, trois pour la détection permanente.'],
    options: [], images: ['img/reglette-pose.jpg', 'img/reglette-lumiere.jpg', 'img/reglette-armoire.jpg', 'img/reglette-tiroir.jpg', 'img/reglette-contenu.jpg']
  },
  {
    id: 'recharges', nom: 'Lot de 6 recharges de brosse WC jetables', court: 'Recharges de brosse WC', categorie: 'entretien', prix: 1000, promo: null, poids: null, stock: 700, etat: 'arrivage', arrivage: 'Janvier ou février',
    accroche: 'Une tête neuve à chaque nettoyage.',
    description: 'Le produit nettoyant est déjà dans l’éponge : il s’active au contact de l’eau et mousse. Après usage, détachez la recharge et jetez la à la poubelle. Cinq lots reviennent à 4 000 F au lieu de 5 000 F.',
    points: ['Produit nettoyant intégré', 'Forme souple qui passe sous le rebord', 'Trois parfums au choix', 'Cinq lots, soit 30 recharges, pour 4 000 F'],
    specs: [['Contenu d’un lot', '6 recharges'], ['Forme', 'Fleur'], ['Matière', 'Éponge souple'], ['Dimensions', '5 × 5 × 1,4 cm']],
    notes: ['Le manche n’est pas inclus. Vérifiez qu’il est compatible.', 'Ne jetez pas les recharges dans les toilettes.'],
    options: [
      { nom: 'Quantité', valeurs: [{ v: '1 lot', prix: 1000 }, { v: '5 lots', prix: 4000, unites: 5 }] },
      { nom: 'Parfum', valeurs: [{ v: 'Océan', image: 'img/recharges-ocean.jpg' }, { v: 'Lavande', image: 'img/recharges-lavande.jpg' }, { v: 'Citron', image: 'img/recharges-citron.jpg' }] }
    ],
    images: ['img/recharges-ocean.jpg', 'img/recharges-lavande.jpg', 'img/recharges-citron.jpg']
  }
];
