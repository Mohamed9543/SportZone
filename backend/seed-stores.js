// Seed ponctuel de magasins d'exemple pour activer le Click & Collect en développement.
// À exécuter une seule fois, volontairement : node seed-stores.js
// Les magasins créés sont ensuite modifiables/supprimables depuis la console admin (page Stores).
require('dotenv').config();
const connectDB = require('./config/db');
const Store = require('./models/Store');

const stores = [
  {
    name: 'SportZone — Tunis Centre',
    address: { street: 'Avenue Habib Bourguiba', city: 'Tunis', zipCode: '1000' },
    phone: '+216 71 000 000',
    openingHours: 'Lun-Sam 9h-19h',
  },
  {
    name: 'SportZone — Sousse',
    address: { street: 'Avenue Léopold Sédar Senghor', city: 'Sousse', zipCode: '4000' },
    phone: '+216 73 000 000',
    openingHours: 'Lun-Sam 9h-19h',
  },
];

const run = async () => {
  await connectDB();
  await Store.deleteMany({});
  await Store.insertMany(stores);
  console.log(`✅ ${stores.length} magasins créés (modifiables depuis la console admin).`);
  process.exit(0);
};

run().catch((err) => {
  console.error('❌ Erreur seed magasins:', err);
  process.exit(1);
});
