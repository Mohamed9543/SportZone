// Seed de test : vide la collection Product et la remplace par des produits
// complets (5 par catégorie) pour tester l'app de bout en bout.
// À exécuter une seule fois, volontairement : node seed-products.js
require('dotenv').config();
const connectDB = require('./config/db');
const Product = require('./models/Product');

const img = (query, seed) =>
  `https://images.unsplash.com/${query}?w=800&auto=format&fit=crop&q=80&sig=${seed}`;

const CATEGORIES = {
  Musculation: {
    subcategory: 'Haltères & Poids',
    photo: 'photo-1517836357463-d25dfeac3438',
    items: [
      { name: 'Haltères réglables 2-24kg', price: 1190, compareAtPrice: 1390, desc: "Paire d'haltères réglables de 2 à 24kg par unité, système de verrouillage rapide, idéal pour l'entraînement à domicile." },
      { name: 'Banc de musculation pliable', price: 450, compareAtPrice: null, desc: 'Banc multi-positions pliable, dossier réglable sur 7 positions, structure acier renforcé jusqu\'à 150kg.' },
      { name: 'Kit de disques olympiques 50kg', price: 620, compareAtPrice: 750, desc: 'Set de disques en fonte diamètre olympique 50mm, revêtement anti-rouille, total 50kg.' },
      { name: 'Barre de traction murale', price: 89, compareAtPrice: null, desc: 'Barre de traction à fixation murale, acier renforcé, plusieurs prises pour varier les exercices.' },
      { name: 'Ceinture de musculation cuir', price: 120, compareAtPrice: 150, desc: 'Ceinture de force en cuir véritable, soutien lombaire pour squats et soulevés de terre.' },
    ],
  },
  Football: {
    subcategory: 'Ballons & Équipement',
    photo: 'photo-1575361204480-aadea25e6e68',
    items: [
      { name: 'Ballon Ligue 1 2025', price: 450, compareAtPrice: null, desc: 'Ballon officiel de la Ligue 1 saison 2025, taille 5, technologie thermosoudée pour un vol stable.' },
      { name: 'Chaussures crampons FG Pro', price: 380, compareAtPrice: 460, desc: 'Chaussures à crampons fixes pour terrain sec, tige synthétique légère, semelle nylon rigide.' },
      { name: 'Maillot domicile 2025/26', price: 190, compareAtPrice: 220, desc: 'Maillot officiel domicile, tissu respirant technologie Climacool, coupe ajustée.' },
      { name: 'Gants de gardien Pro Grip', price: 140, compareAtPrice: null, desc: 'Gants de gardien latex Pro Grip, protection des doigts renforcée, fermeture poignet ajustable.' },
      { name: 'Kit plots et échelle agilité', price: 95, compareAtPrice: 120, desc: "Set d'entraînement 20 plots + échelle d'agilité 4m, sac de transport inclus." },
    ],
  },
  Basketball: {
    subcategory: 'Ballons & Chaussures',
    photo: 'photo-1546519638-68e109498ffc',
    items: [
      { name: 'Ballon NBA Official Size 7', price: 210, compareAtPrice: 250, desc: 'Ballon taille officielle 7, revêtement cuir composite, adhérence optimale intérieur/extérieur.' },
      { name: 'Chaussures basketball High-Top', price: 420, compareAtPrice: 490, desc: 'Chaussures montantes amorti réactif, maintien de cheville renforcé, semelle grip multidirectionnelle.' },
      { name: 'Panier de basket sur pied réglable', price: 890, compareAtPrice: null, desc: 'Panier réglable de 2,3m à 3,05m, panneau polycarbonate incassable, base lestable à l\'eau.' },
      { name: 'Short de basketball respirant', price: 85, compareAtPrice: 100, desc: 'Short technique léger et respirant, poches latérales, coupe libre pour une grande mobilité.' },
      { name: 'Genouillères de protection', price: 65, compareAtPrice: null, desc: 'Paire de genouillères rembourrées, maintien compressif, idéales pour les appuis répétés.' },
    ],
  },
  Natation: {
    subcategory: 'Équipement aquatique',
    photo: 'photo-1560090995-01632a28895b',
    items: [
      { name: 'Lunette de natation anti-buée', price: 25, compareAtPrice: null, desc: 'Lunettes de natation avec traitement anti-buée, joints silicone confortables, protection UV.' },
      { name: 'Combinaison néoprène triathlon', price: 590, compareAtPrice: 690, desc: 'Combinaison néoprène 3mm pour triathlon et eau libre, flottabilité optimisée, flexibilité aux épaules.' },
      { name: 'Bonnet de bain silicone', price: 18, compareAtPrice: null, desc: 'Bonnet de bain silicone durable, confortable, réduit la traînée dans l\'eau.' },
      { name: 'Palmes courtes entraînement', price: 75, compareAtPrice: 95, desc: 'Palmes courtes pour travail de la technique de battement, chausson silicone confortable.' },
      { name: 'Planche de natation kickboard', price: 35, compareAtPrice: null, desc: 'Planche flottante en mousse EVA, poignées ergonomiques, pour le travail des jambes.' },
    ],
  },
  Running: {
    subcategory: 'Chaussures & Accessoires',
    photo: 'photo-1595950653106-6c9ebd614d3a',
    items: [
      { name: 'Chaussures running amorti Max', price: 340, compareAtPrice: 400, desc: 'Chaussures de course amorti réactif, mesh respirant, drop 8mm pour foulée naturelle.' },
      { name: 'Montre GPS running connectée', price: 750, compareAtPrice: 890, desc: 'Montre GPS avec suivi fréquence cardiaque, autonomie 7 jours, étanche 5ATM.' },
      { name: 'Ceinture porte-gourde trail', price: 95, compareAtPrice: null, desc: 'Ceinture hydratation avec 2 flasques 250ml, poche zippée pour téléphone et clés.' },
      { name: 'Legging running technique', price: 110, compareAtPrice: 130, desc: 'Legging compressif évacuation de l\'humidité, taille haute avec poche téléphone.' },
      { name: 'Coupe-vent running imperméable', price: 165, compareAtPrice: null, desc: 'Veste coupe-vent légère et imperméable, bandes réfléchissantes pour la visibilité nocturne.' },
    ],
  },
  Cyclisme: {
    subcategory: 'Vélos & Équipement',
    photo: 'photo-1485965120184-e220f721d03e',
    items: [
      { name: 'VTT semi-rigide 27,5"', price: 2450, compareAtPrice: 2800, desc: 'VTT semi-rigide cadre aluminium, transmission 21 vitesses, freins à disque hydrauliques.' },
      { name: 'Casque de vélo aéré', price: 180, compareAtPrice: 220, desc: 'Casque léger 18 aérations, molette de réglage précis, coque in-mold résistante.' },
      { name: 'Maillot cycliste manches courtes', price: 130, compareAtPrice: null, desc: 'Maillot technique respirant, poches arrière, fermeture éclair intégrale.' },
      { name: 'Pédales automatiques route', price: 220, compareAtPrice: 260, desc: 'Pédales automatiques compatibles cales 3 trous, corps carbone, système d\'entrée facile.' },
      { name: 'Antivol pliable haute sécurité', price: 145, compareAtPrice: null, desc: 'Antivol pliable en acier trempé, housse de transport incluse, résistant à la coupe.' },
    ],
  },
  Accessoires: {
    subcategory: 'Accessoires sportifs',
    photo: 'photo-1517649763962-0c623066013b',
    items: [
      { name: 'Sac de sport 45L', price: 150, compareAtPrice: 180, desc: 'Sac de sport spacieux 45L, compartiment chaussures séparé, bandoulière rembourrée.' },
      { name: 'Gourde isotherme 750ml', price: 55, compareAtPrice: null, desc: 'Gourde isotherme inox, garde le froid 24h et le chaud 12h, sans BPA.' },
      { name: 'Tapis de yoga antidérapant', price: 90, compareAtPrice: 110, desc: 'Tapis de yoga épaisseur 6mm, surface antidérapante double face, sangle de transport incluse.' },
      { name: 'Bandes élastiques de résistance x5', price: 65, compareAtPrice: null, desc: 'Set de 5 bandes élastiques de résistances progressives, sac de rangement inclus.' },
      { name: 'Montre cardio-fréquencemètre', price: 280, compareAtPrice: 330, desc: 'Montre de sport avec mesure de fréquence cardiaque au poignet, étanche, autonomie 10 jours.' },
    ],
  },
  Vêtements: {
    subcategory: 'Textile sportif',
    photo: 'photo-1503341504253-dff4815485f1',
    items: [
      { name: 'T-shirt technique respirant', price: 70, compareAtPrice: 85, desc: 'T-shirt technique en tissu respirant anti-transpiration, coupe athlétique.' },
      { name: 'Jogging molleton unisexe', price: 160, compareAtPrice: null, desc: 'Jogging en molleton doux, taille élastique cordon de serrage, poches zippées.' },
      { name: 'Veste de survêtement zippée', price: 195, compareAtPrice: 230, desc: 'Veste légère zippée intégrale, col montant, idéale pour l\'échauffement.' },
      { name: 'Brassière de sport maintien fort', price: 85, compareAtPrice: null, desc: 'Brassière de sport à maintien fort, dos nageur, bretelles réglables.' },
      { name: 'Chaussettes de sport x3', price: 35, compareAtPrice: 45, desc: 'Lot de 3 paires de chaussettes techniques, zone de compression à la voûte plantaire.' },
    ],
  },
};

const SIZE_SETS = {
  Vêtements: ['S', 'M', 'L', 'XL', 'XXL'],
  Football: ['39', '40', '41', '42', '43', '44'],
  Basketball: ['40', '41', '42', '43', '44', '45'],
  Running: ['38', '39', '40', '41', '42', '43', '44'],
  Cyclisme: ['S', 'M', 'L'],
};

const COLORS = ['Noir', 'Blanc', 'Bleu', 'Rouge', 'Gris'];

let sig = 0;

const buildProduct = (category, subcategory, photo, item, index) => {
  sig += 1;
  const sizes = SIZE_SETS[category];
  const stock = 20 + index * 15;
  return {
    name: item.name,
    description: `${item.desc} Produit SportZone garanti 3 ans, conçu pour les athlètes exigeants comme pour un usage régulier.`,
    shortDescription: item.desc.split('.')[0] + '.',
    price: item.price,
    compareAtPrice: item.compareAtPrice || undefined,
    category,
    subcategory,
    brand: 'SportZone',
    stock,
    images: [{ url: img(photo, sig), alt: item.name }],
    sizes: sizes || undefined,
    colors: sizes ? COLORS.slice(0, 3) : undefined,
    features: [
      'Qualité premium testée en conditions réelles',
      'Livraison rapide sous 48h',
      'Garantie satisfait ou remboursé 30 jours',
    ],
    specifications: {
      Marque: 'SportZone',
      Catégorie: category,
      Garantie: '3 ans',
    },
    rating: Math.round((3.8 + Math.random() * 1.2) * 10) / 10,
    reviewsCount: Math.floor(Math.random() * 150),
    badges: index === 0 ? ['Populaire'] : item.compareAtPrice ? ['Promo'] : [],
    isFeatured: index === 0,
    isActive: true,
  };
};

const buildAllProducts = () => {
  const products = [];
  Object.entries(CATEGORIES).forEach(([category, { subcategory, photo, items }]) => {
    items.forEach((item, index) => {
      products.push(buildProduct(category, subcategory, photo, item, index));
    });
  });
  return products;
};

const run = async () => {
  await connectDB();
  const products = buildAllProducts();
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log(`✅ ${products.length} produits créés (${Object.keys(CATEGORIES).length} catégories × 5).`);
  process.exit(0);
};

run().catch((err) => {
  console.error('❌ Erreur seed produits:', err);
  process.exit(1);
});
