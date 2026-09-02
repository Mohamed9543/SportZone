const mongoose = require('mongoose');

const storeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Le nom du magasin est requis'],
    trim: true,
  },
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    zipCode: String,
    country: { type: String, default: 'Tunisie' },
  },
  phone: String,
  openingHours: {
    type: String,
    default: 'Lun-Sam 9h-19h',
  },
  // Coordonnées optionnelles, utiles pour un futur affichage sur carte — non exploitées
  // pour l'instant faute de composant carte dans le projet.
  coordinates: {
    lat: Number,
    lng: Number,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Store', storeSchema);
