// src/pages/Contact.jsx
import React from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

const Contact = () => {
  const handleSubmit = (e) => {
    e.preventDefault();
    alert('Message envoyé ! Nous vous répondrons rapidement.');
  };

  return (
    <div className="min-h-screen py-12 px-6 bg-black">
      <div className="max-w-4xl mx-auto">

        {/* Titre */}
        <div className="text-center mb-14">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            Contactez-nous
          </h1>
          <p className="text-lg text-gray-400">
            Notre équipe vous répond rapidement sous 24h
          </p>
        </div>

        {/* Contenu */}
        <div className="bg-gray-900/80 backdrop-blur-xl rounded-3xl p-10 border border-blue-500/30">
          <div className="grid md:grid-cols-2 gap-12">

            {/* Info */}
            <div className="space-y-8">
              <h2 className="text-2xl font-bold text-white mb-6">Informations</h2>

              <div className="flex items-start gap-5">
                <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-r from-blue-600/20 to-purple-600/20">
                  <Mail size={24} className="text-blue-400" />
                </div>
                <div>
                  <p className="font-semibold text-white">Email</p>
                  <p className="text-lg text-gray-400">contact@sportzone.com</p>
                </div>
              </div>

              <div className="flex items-start gap-5">
                <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-r from-blue-600/20 to-purple-600/20">
                  <Phone size={24} className="text-blue-400" />
                </div>
                <div>
                  <p className="font-semibold text-white">Téléphone</p>
                  <p className="text-lg text-gray-400">+33 1 76 50 20 25</p>
                </div>
              </div>

              <div className="flex items-start gap-5">
                <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-r from-blue-600/20 to-purple-600/20">
                  <MapPin size={24} className="text-blue-400" />
                </div>
                <div>
                  <p className="font-semibold text-white">Adresse</p>
                  <p className="text-gray-400">Paris, France</p>
                  <p className="text-sm text-gray-500 mt-1">Livraison partout en Tunisie</p>
                </div>
              </div>

              <div className="pt-8 border-t border-gray-800">
                <p className="text-gray-400">
                  <span className="text-white font-semibold">Horaires d'ouverture:</span><br/>
                  Lundi - Vendredi: 9h00 - 18h00<br/>
                  Samedi: 10h00 - 16h00
                </p>
              </div>
            </div>

            {/* Formulaire */}
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Envoyer un message</h2>

              <form className="space-y-5" onSubmit={handleSubmit}>

                <input
                  type="text"
                  placeholder="Votre nom"
                  className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-xl focus:outline-none focus:border-blue-500 text-white placeholder-gray-500"
                  required
                />

                <input
                  type="email"
                  placeholder="Votre email"
                  className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-xl focus:outline-none focus:border-blue-500 text-white placeholder-gray-500"
                  required
                />

                <textarea
                  rows="5"
                  placeholder="Votre message..."
                  className="w-full px-5 py-4 bg-gray-800 border border-gray-700 rounded-xl resize-none focus:outline-none focus:border-blue-500 text-white placeholder-gray-500"
                  required
                ></textarea>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 hover:scale-105 active:scale-95 transition"
                >
                  <Send size={22} />
                  Envoyer
                </button>

              </form>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default Contact;