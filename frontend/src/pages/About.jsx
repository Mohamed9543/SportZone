// src/pages/About.jsx
import React from 'react';
import { Award, Globe2, Users, Dumbbell, Target, Zap } from 'lucide-react';

const About = () => {
  return (
    <div className="min-h-screen py-12 px-6 bg-black">

      {/* Titre */}
      <div className="text-center mb-14">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          Qui sommes-nous ?
        </h1>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto">
          Une plateforme premium qui fournit du matériel de gym professionnel aux athlètes tunisiens.
        </p>
      </div>

      {/* Section histoire */}
      <div className="max-w-4xl mx-auto space-y-16">

        <div className="text-center">
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-full text-sm font-semibold mb-8 border border-blue-500/30">
            <Globe2 size={22} className="text-blue-400" />
            Une vision nouvelle pour le fitness en Tunisie
          </div>

          <h2 className="text-3xl font-bold text-white mb-6">
            Moderniser l'équipement sportif
          </h2>

          <p className="text-lg text-gray-400 leading-relaxed">
            Notre objectif est simple : aider les athlètes et salles de sport à obtenir du matériel professionnel
            de qualité, avec un service client premium et une livraison rapide. SportZone est né pour créer un pont
            entre les fabricants internationaux et la communauté sportive tunisienne.
          </p>
        </div>

        {/* Engagements */}
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: Users, title: "Communauté active", desc: "Plus de 5000 clients satisfaits." },
            { icon: Dumbbell, title: "Équipement pro", desc: "Matériel de qualité professionnelle garantie." },
            { icon: Award, title: "Qualité premium", desc: "Un contrôle strict avant chaque livraison." },
            { icon: Target, title: "Performance", desc: "Conçu pour les athlètes exigeants." },
            { icon: Zap, title: "Livraison rapide", desc: "Expédition en 48h sur Tunis." },
            { icon: Award, title: "Garantie 5 ans", desc: "Le meilleur service après-vente." }
          ].map((item, i) => (
            <div key={i} className="bg-gray-900/80 backdrop-blur-xl rounded-2xl p-8 text-center border border-blue-500/20 hover:border-blue-500/50 transition">
              <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-600/20 to-purple-600/20 flex items-center justify-center mx-auto mb-5">
                <item.icon size={32} className="text-blue-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">{item.title}</h3>
              <p className="text-gray-400">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Message final */}
        <div className="bg-gradient-to-r from-blue-600/30 to-purple-600/30 rounded-3xl p-10 text-center border border-blue-500/30">
          <h2 className="text-3xl font-bold mb-4 text-white">
            Ensemble, développons la culture fitness en Tunisie
          </h2>
          <p className="text-xl text-gray-300">
            Merci de faire confiance à SportZone
          </p>
          <a 
            href="/shop" 
            className="inline-block mt-8 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-bold hover:scale-105 transition"
          >
            Découvrir la boutique
          </a>
        </div>

      </div>
    </div>
  );
};

export default About;