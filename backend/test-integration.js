const mongoose = require('mongoose');
const Product = require('./models/Product');

async function testIntegration() {
  try {
    // Connexion MongoDB
    await mongoose.connect('mongodb://127.0.0.1:27017/sportzone');
    console.log('✅ MongoDB connecté');

    // Compter les produits
    const count = await Product.countDocuments();
    console.log(`📊 Total produits dans la base: ${count}`);

    // Lister les 5 derniers produits
    const recentProducts = await Product.find({})
      .sort('-createdAt')
      .limit(5);
    
    console.log('\n📦 5 derniers produits:');
    recentProducts.forEach((p, i) => {
      console.log(`${i+1}. ${p.name} (${p.category}) - ${p.price}DT - ${p.stock} en stock`);
    });

    // Tester l'API
    console.log('\n🔗 URLs à tester:');
    console.log('1. GET  http://localhost:5000/api/all-products');
    console.log('2. GET  http://localhost:5000/api/products/featured');
    console.log('3. POST http://localhost:5000/api/products (admin)');
    console.log('4. GET  http://localhost:5000/health');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    process.exit(1);
  }
}

testIntegration();