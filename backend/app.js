// Construction de l'application Express, séparée du démarrage du serveur (server.js)
// pour pouvoir l'importer directement dans les tests (Supertest) sans ouvrir de vrai port
// ni se connecter à la base réelle.
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const errorHandler = require('./middlewares/errorHandler');
const { apiLimiter } = require('./middlewares/rateLimit');
const { getProducts } = require('./controllers/productController');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const couponRoutes = require('./routes/couponRoutes');
const adminRoutes = require('./routes/adminRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const storeRoutes = require('./routes/storeRoutes');
const bundleRoutes = require('./routes/bundleRoutes');

const app = express();

// Derrière le proxy de Render : la vraie IP du client est nécessaire au rate limiting.
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

const NODE_ENV = process.env.NODE_ENV || 'development';

// ==================== SÉCURITÉ (headers HTTP) ====================
// crossOriginResourcePolicy est désactivé car les images d'/uploads sont chargées
// en cross-origin par le frontend (port Vite différent du backend) via <img>.
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);

// Compression gzip des réponses (JSON de catalogue notamment) — gain net sur la taille
// des payloads sans rien changer côté client.
app.use(compression());

// Limite générale anti-abus sur toute l'API (les limites plus strictes par route
// — login/register/commandes — sont appliquées directement sur leurs routers).
// Désactivée pendant les tests pour ne pas faire échouer des suites qui enchaînent
// beaucoup de requêtes légitimes.
if (NODE_ENV !== 'test') {
  app.use('/api', apiLimiter);
}

// ==================== CORS ====================
// En développement, le frontend et la console admin tournent sur des ports Vite qui peuvent
// varier (5173, 5174, 5175... selon ce qui est déjà occupé) : on autorise tout localhost/127.0.0.1
// plutôt que de maintenir une liste de ports figée. En production, restreindre à FRONTEND_URL.
// Hors production, on autorise aussi les IP du réseau local (192.168.x.x, 10.x.x.x, 172.16-31.x.x) :
// le frontend ouvert depuis un téléphone (Expo Go) est servi via l'IP du PC.
const LAN_ORIGIN = /^https?:\/\/(192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+):\d+$/;
const isLocalhostOrigin = (origin) =>
  /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin) || (NODE_ENV !== 'production' && LAN_ORIGIN.test(origin));

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || isLocalhostOrigin(origin) || origin === process.env.FRONTEND_URL) {
        return callback(null, true);
      }
      return callback(new Error('Origine non autorisée par CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Origin'],
  })
);

// ==================== PARSING ====================
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ==================== LOGGING ====================
if (NODE_ENV !== 'test') {
  app.use((req, res, next) => {
    const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
    console.log(`📨 ${timestamp} ${req.method} ${req.url}`);
    next();
  });
}

// ==================== UPLOADS ====================
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
// Fichiers uploadés nommés avec un timestamp unique : jamais réécrits sous le même nom,
// donc cache long possible sans risque de servir une version périmée.
app.use('/uploads', express.static(uploadsDir, { maxAge: '30d', immutable: true }));

// ==================== SANTÉ ====================
app.get('/health', async (req, res) => {
  const mongoose = require('mongoose');
  res.json({
    success: true,
    message: '🏋️‍♂️ API SportZone - En ligne et prête !',
    timestamp: new Date().toISOString(),
    environment: NODE_ENV,
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

app.get('/api/test', (req, res) => {
  res.json({ success: true, message: 'Backend fonctionne parfaitement!', timestamp: new Date().toISOString() });
});

// ==================== ROUTES ====================
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/bundles', bundleRoutes);

// Alias rétrocompatible : liste complète des produits (utilisé par le storefront et la console admin)
app.get('/api/all-products', getProducts);

if (NODE_ENV === 'development') {
  app.use('/api/debug', require('./routes/debugRoutes'));
}

// ==================== 404 ====================
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route non trouvée: ' + req.originalUrl });
});

// ==================== ERREURS ====================
app.use(errorHandler);

module.exports = app;
