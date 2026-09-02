// src/components/Banner/Banner.jsx
import React from "react";
import { Link } from "react-router-dom";

// Import des images
import footballImage from "../../assets/home/foot.jpg";
import basketballImage from "../../assets/home/basket.jpg";
import swimImage from "../../assets/home/swim.jpg";
import gymImage from "../../assets/home/home.jpg";
import homeImage from "../../assets/home/home2.jpg";

const Banner = ({ data }) => {
  // Fonction pour déterminer l'image selon la catégorie
  const getImageByCategory = () => {
    const category = data?.category?.toLowerCase() || "";

    switch (category) {
      case "gym":
      case "fitness":
      case "musculation":
        return gymImage || homeImage;

      case "swim":
      case "swimming":
      case "natation":
        return swimImage;

      case "football":
      case "soccer":
      case "foot":
        return footballImage;

      case "basketball":
      case "basket":
        return basketballImage;

      default:
        return homeImage;
    }
  };

  const imageSrc = getImageByCategory();

  // Fallback si l'image locale ne charge pas
  const addImageFallback = (e) => {
    e.target.onerror = null;

    const fallbacks = [
      homeImage,
      "https://images.unsplash.com/photo-1556817411-31ae72fa3ea6?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d6b?auto=format&fit=crop&w=800&q=80",
    ];

    let index = fallbacks.findIndex((src) => src === e.target.src);
    if (index < fallbacks.length - 1) {
      e.target.src = fallbacks[index + 1];
    }
  };

  return (
    <div className="py-10 md:py-16">
      <div className="container mx-auto px-4">
        <div
          className="rounded-3xl overflow-hidden shadow-2xl 
                     min-h-[420px] md:min-h-[480px] 
                     bg-gradient-to-r from-blue-500/20 to-purple-500/20 
                     dark:from-blue-500/10 dark:to-purple-500/10 
                     border border-blue-500/30 
                     flex items-center relative"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 w-full items-center">
            {/* Texte */}
            <div className="p-8 md:p-12 lg:p-16 z-10">
              <p className="text-sm md:text-base font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                {data?.discount || "OFFRE SPÉCIALE"}
              </p>

              <h1 className="mt-3 text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black leading-none text-gray-900 dark:text-white">
                {data?.title || "ÉQUIPEMENT SPORTIF"}
              </h1>

              <h2 className="mt-3 text-2xl md:text-4xl font-bold text-gray-800 dark:text-gray-100">
                {data?.title2 || "Matériel Professionnel"}
              </h2>

              <p className="mt-3 text-xl md:text-2xl font-semibold uppercase text-gray-700 dark:text-gray-200">
                {data?.title3 || "Haute Performance"}
              </p>

              <p className="mt-4 text-base md:text-lg text-gray-600 dark:text-gray-300 max-w-md">
                {data?.title4 ||
                  "Découvrez notre collection exclusive d'équipements sportifs de qualité professionnelle."}
              </p>

              <p className="mt-3 text-sm font-medium text-gray-500 dark:text-gray-400">
                {data?.date || "Livraison rapide • Garantie 2 ans"}
              </p>

              {/* Bouton CORRIGÉ : utilise Link */}
              <Link
                to="/shop"
                className="inline-block mt-8 bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 px-10 py-4 rounded-full font-bold text-lg shadow-2xl hover:scale-105 transition-all duration-300"
              >
                {data?.buttonText || "Voir la collection"}
              </Link>
            </div>

            {/* Image */}
            <div className="relative h-full flex items-center justify-center p-8">
              <div className="relative group w-full max-w-lg">
                <div className="relative overflow-hidden rounded-2xl">
                  <img
                    src={imageSrc}
                    alt={data?.title2 || "Équipement sportif"}
                    className="w-full h-auto max-h-[400px] object-cover 
                               transform-gpu hover:scale-110 
                               transition-all duration-700 ease-out
                               border-4 border-white/20"
                    onError={addImageFallback}
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>

                  <div className="absolute top-4 right-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 py-2 rounded-full font-bold text-sm shadow-lg">
                    {data?.category?.toUpperCase() || "SPORT"}
                  </div>

                  {data?.discount && (
                    <div className="absolute bottom-4 left-4 bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-lg animate-pulse">
                      {data.discount}
                    </div>
                  )}
                </div>

                <div className="absolute -inset-4 bg-gradient-to-r from-blue-400/20 to-purple-400/20 blur-2xl rounded-3xl -z-10"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Banner;