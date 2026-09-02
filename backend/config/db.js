const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sportzone';
    const options = {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    };

    console.log('🔄 Connexion à MongoDB...');

    const conn = await mongoose.connect(uri, options);
    console.log(`✅ MongoDB connecté: ${conn.connection.host}`);

    // Vérifier les collections
    const db = conn.connection.db;
    const collections = await db.listCollections().toArray();
    
    if (collections.length === 0) {
      console.log('📁 Aucune collection trouvée - Base de données vide');
    } else {
      console.log(`📁 Collections (${collections.length}):`);
      collections.forEach(col => {
        console.log(`   - ${col.name}`);
      });
    }

    // Événements de connexion
    mongoose.connection.on('connected', () => {
      console.log('🔗 MongoDB - Connecté');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB - Erreur:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('🔌 MongoDB - Déconnecté');
    });

    return conn;

  } catch (error) {
    console.error('\n❌ ERREUR FATALE MONGODB:');
    console.error(`   Message: ${error.message}`);
    
    console.error('\n🔧 SOLUTIONS:');
    console.error('   1. Démarrez MongoDB localement:');
    console.error('      - Windows: Ouvrez "Services" et démarrez "MongoDB"');
    console.error('      - macOS: brew services start mongodb-community');
    console.error('      - Linux: sudo systemctl start mongod');
    
    console.error('\n   2. Installez MongoDB si absent:');
    console.error('      - Téléchargez depuis https://www.mongodb.com/try/download/community');
    
    console.error('\n   3. Utilisez MongoDB en mémoire pour le développement:');
    console.error('      npm install mongodb-memory-server');
    
    console.error('\n   4. Vérifiez le port MongoDB:');
    console.error('      - Par défaut: 27017');
    console.error('      - Test: netstat -an | find "27017" (Windows)');
    console.error('      - Test: lsof -i :27017 (macOS/Linux)');
    
    console.error('\n📋 Vérification rapide:');
    console.error('   Ouvrez un terminal et tapez:');
    console.error('   mongod --version (pour vérifier l\'installation)');
    console.error('   mongosh (pour tester la connexion)');
    
    process.exit(1);
  }
};

module.exports = connectDB;