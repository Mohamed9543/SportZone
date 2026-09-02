const app = require('./app');
const connectDB = require('./config/db');

const NODE_ENV = process.env.NODE_ENV || 'development';
const PORT = process.env.PORT || 5000;

console.log(`🌍 Environnement: ${NODE_ENV}`);
console.log(`📡 Port: ${PORT}`);

const start = async () => {
  await connectDB();

  app.listen(PORT, '0.0.0.0', () => {
    console.log('\n' + '='.repeat(80));
    console.log('🚀 BACKEND SPORTZONE - DÉMARRÉ AVEC SUCCÈS !');
    console.log('='.repeat(80));
    console.log(`🌍 URL: http://localhost:${PORT}`);
    console.log(`💾 Persistance: MongoDB`);
    console.log('='.repeat(80) + '\n');
  });
};

start();
