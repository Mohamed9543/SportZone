const mongoose = require('mongoose');
require('dotenv').config();

async function testConnection() {
  try {
    console.log('🧪 Test de connexion MongoDB Atlas...');
    
    const uri = process.env.MONGODB_URI;
    console.log('URI:', uri.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@'));
    
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    
    console.log('✅ Connexion réussie!');
    console.log('Host:', mongoose.connection.host);
    console.log('Database:', mongoose.connection.name);
    
    // Lister les bases de données
    const adminDb = mongoose.connection.db.admin();
    const dbs = await adminDb.listDatabases();
    console.log('\n📊 Bases de données disponibles:');
    dbs.databases.forEach(db => {
      console.log(`   - ${db.name} (${db.sizeOnDisk} bytes)`);
    });
    
    await mongoose.disconnect();
    console.log('\n✅ Test terminé avec succès!');
    
  } catch (error) {
    console.error('\n❌ Erreur de connexion:');
    console.error('Message:', error.message);
    console.error('\n💡 Solution:');
    console.error('1. Vérifiez votre URI dans .env');
    console.error('2. Autorisez votre IP sur MongoDB Atlas');
    console.error('3. Vérifiez votre connexion internet');
  }
}

testConnection();