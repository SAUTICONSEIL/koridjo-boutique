const CONTACT = {
  telephones: [['+225 01 03 63 33 06', '+2250103633306'], ['+225 07 07 88 35 85', '+2250707883585']],
  whatsapp: '2250103633306'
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
  { id: 'songon', nom: 'Songon', groupe: 'Abidjan et environs', prix: 1500 },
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

const PRODUITS_DEPART = [
  {
    id: 'machine', nom: 'Mini machine à laver pliable 8 L', court: 'Mini machine à laver', categorie: 'electro', prix: 15000, promo: null, poids: 1.2,
    accroche: 'Elle lave, elle essore, puis elle se replie.',
    description: 'Compacte et pliable, cette mini laveuse prend en charge vos petites lessives. Le cycle d’essorage retire l’excès d’eau : plus besoin de tordre le linge à la main, et il sèche plus vite à l’air libre.',
    points: ['Cuve de 8 L pour le petit linge du quotidien', 'Trois programmes : rapide, standard, intensif', 'Lavage en douceur, inspiré du lavage à la main', 'Vidange simple par le tuyau intégré', 'Se replie pour les appartements, les dortoirs et les voyages'],
    specs: [['Capacité', '8 L'], ['Dimensions', '29,4 × 29,5 cm'], ['Poids', '1,2 kg'], ['Chargement', 'Par le haut'], ['Commandes', 'Boutons poussoirs'], ['Matériaux souples', 'TPE et silicone'], ['Accessoire', 'Panier de vidange amovible']],
    notes: ['Elle ne remplace pas une grande machine et ne convient pas aux articles volumineux.', 'L’essorage ne sèche pas complètement les vêtements.'],
    options: [{ nom: 'Couleur', valeurs: [{ v: 'Violet', teinte: '#A79BDB', image: 'img/machine-violet.jpg' }, { v: 'Vert', teinte: '#A9C08C', image: 'img/machine-vert.jpg' }] }],
    images: ['img/machine-violet.jpg', 'img/machine-vert.jpg', 'img/machine-piece.jpg', 'img/machine-linge.jpg', 'img/machine-pliee.jpg', 'img/machine-main.jpg'],
    nouveau: true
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
    id: 'presse', nom: 'Presse agrumes manuel à levier en inox', court: 'Presse agrumes', categorie: 'electro', prix: 3500, promo: null, poids: 0.2,
    accroche: 'Du jus frais en quelques secondes, sans électricité.',
    description: 'Coupez le fruit en deux, posez la moitié dans la coupe, puis appuyez sur le levier. Compact et robuste, il trouve sa place dans la cuisine, au bureau ou en camping.',
    points: ['Un levier qui réduit l’effort', 'Acier inoxydable de qualité alimentaire', 'Se rince sous l’eau courante', 'Facile à ranger et à emporter'],
    specs: [['Matière', 'Acier inoxydable'], ['Fonctionnement', 'Manuel, à levier'], ['Dimensions', '18,5 × 11 × 9 cm'], ['Poids net', '200 g']],
    notes: ['Pour oranges, citrons, citrons verts, pamplemousses et grenades.', 'Lavez à la main et séchez bien.'],
    options: [], images: ['img/presse.jpg', 'img/presse2.jpg'], rendu: true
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
    id: 'ceinture', nom: 'Ceinture chauffante menstruelle sans fil', court: 'Ceinture chauffante', categorie: 'bienetre', prix: 7000, promo: 5000, poids: null,
    accroche: 'Un peu de chaleur, où que vous soyez.',
    description: 'Fine et rechargeable, elle apporte une chaleur douce au bas du ventre ou au bas du dos, avec un massage vibrant en option, pour aider à soulager l’inconfort des règles. Discrète sous les vêtements, elle suit à la maison, au travail ou en voyage.',
    points: ['Chauffe rapide et trois niveaux de température', 'Massage vibrant à quatre intensités', 'Batterie rechargeable, sans câble pendant l’utilisation', 'Ceinture réglable à clip', 'Arrêt automatique par minuterie'],
    specs: [['Température maximale', '60 °C'], ['Niveaux de chaleur', '3'], ['Vibration', '4 intensités'], ['Batterie', '2500 mAh'], ['Autonomie', 'Jusqu’à 3 heures']],
    titreNotes: 'Précautions d’emploi',
    notes: ['À porter sur un vêtement fin, jamais à même la peau, et jamais longtemps au niveau maximal : il y a un risque de brûlure.', 'À ne pas utiliser en dormant.', 'Demandez un avis médical avant usage en cas de grossesse, diabète, perte de sensibilité, problème de circulation, pacemaker ou lésion de la peau.', 'Consultez si les douleurs sont intenses, inhabituelles ou persistantes.'],
    options: [], images: ['img/ceinture-chambre.jpg', 'img/ceinture-face.jpg', 'img/ceinture-format.jpg', 'img/ceinture-tissu.jpg', 'img/ceinture-contenu.jpg']
  },
  {
    id: 'sechoir', nom: 'Mini séchoir à linge portable et pliable', court: 'Mini séchoir à linge', categorie: 'electro', prix: 10000, promo: null, poids: 0.23,
    accroche: 'Un coup de pouce pour sécher le petit linge.',
    description: 'Compact et pliable, ce séchoir d’appoint convient aux appartements et aux voyages. La télécommande le met en marche, l’arrête et ajuste les réglages. Essorez bien le linge, puis placez quatre à six articles légers.',
    points: ['Pliable, portable et facile à ranger', 'Télécommande', 'Lumière UV intégrée', 'Pour tee shirts, chaussettes, vêtements de bébé et vêtements de sport fins'],
    specs: [['Couleur', 'Blanc'], ['Matériau', 'Plastique'], ['Chargement', 'Par le haut'], ['Dimensions', '23 × 17 × 12 cm'], ['Poids', '230 g'], ['Durée de séchage', '45 à 120 minutes']],
    notes: ['Le linge doit être essoré avant le séchage.', 'Redistribuez les vêtements à la moitié du temps.', 'Les jeans, chandails et serviettes demandent plus de temps.', 'Cet appareil ne remplace pas une sécheuse.'],
    options: [], images: ['img/sechoir.jpg', 'img/sechoir2.jpg'], rendu: true, nouveau: true
  }
];
