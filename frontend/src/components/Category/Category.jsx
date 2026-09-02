// src/components/Category/Category.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

// Import direct des images depuis src/assets
import haalandImg from "../../assets/category/haaland.png";
import basketImg from "../../assets/category/basket.png";
import swimImg from "../../assets/category/swim.png";
import gymImg from "../../assets/category/gym.png";

// Si les images n'existent pas, utilisez des images de fallback
import footballFallback from "../../assets/home/foot.jpg";
import basketballFallback from "../../assets/home/basket.jpg";
import swimFallback from "../../assets/home/swim.jpg";
import gymFallback from "../../assets/home/home.jpg";

const Category = () => {
  const navigate = useNavigate();

  const handleImageError = (e, fallbackImg) => {
    e.target.onerror = null;
    e.target.src = fallbackImg;
  };

  const categories = [
    {
      title: "Football",
      apiCategory: "Football",
      bigText: "Legends",
      img: haalandImg || footballFallback,
      fallback: footballFallback,
      lightGradient: "from-green-600 to-green-800",
      darkGradient: "from-green-800 to-green-950",
      btnText: "text-green-600",
    },
    {
      title: "Basketball",
      apiCategory: "Basketball",
      bigText: "Kings",
      img: basketImg || basketballFallback,
      fallback: basketballFallback,
      lightGradient: "from-orange-500 to-orange-700",
      darkGradient: "from-orange-700 to-orange-900",
      btnText: "text-orange-600",
    },
    {
      title: "Natation",
      apiCategory: "Natation",
      bigText: "Flow",
      img: swimImg || swimFallback,
      fallback: swimFallback,
      lightGradient: "from-sky-400 to-sky-600",
      darkGradient: "from-sky-600 to-sky-800",
      btnText: "text-sky-600",
    },
    {
      title: "Musculation",
      apiCategory: "Musculation",
      bigText: "Power",
      img: gymImg || gymFallback,
      fallback: gymFallback,
      lightGradient: "from-gray-800 to-black",
      darkGradient: "from-black to-gray-950",
      btnText: "text-gray-300",
    },
  ];

  return (
    <div className="py-16 bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl md:text-5xl font-bold text-center mb-12 text-gray-800 dark:text-white uppercase">
          Shop by Sport
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {categories.map((cat, index) => (
            <div
              key={index}
              className="relative h-80 md:h-96 rounded-3xl overflow-hidden shadow-2xl group cursor-pointer transform hover:scale-105 transition-all duration-500"
              onClick={() => navigate(`/category/${cat.apiCategory}`)}
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${cat.lightGradient} dark:${cat.darkGradient} transition-all duration-500`}
              />

              <div className="absolute inset-0 bg-black/20 dark:bg-black/40 transition-all duration-500" />

              <div className="absolute bottom-0 left-0 p-6 md:p-8 text-white z-10">
                <p className="text-sm md:text-base font-light tracking-wider opacity-90">
                  Enjoy
                </p>
                <p className="text-lg md:text-xl font-medium">With</p>
                <p className="text-5xl md:text-7xl font-black opacity-40 dark:opacity-30 leading-none">
                  {cat.bigText}
                </p>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/category/${cat.apiCategory}`);
                  }}
                  className={`bg-white ${cat.btnText} px-7 py-3 rounded-full font-bold text-sm md:text-base mt-6 shadow-2xl hover:scale-110 transition-all duration-300 tracking-wider`}
                >
                  Browse
                </button>
              </div>

              <div className="absolute -bottom-6 -right-6 md:-bottom-8 md:-right-8 w-full pointer-events-none">
                <img
                  src={cat.img}
                  alt={cat.title}
                  className="w-full max-w-xs md:max-w-sm object-contain drop-shadow-2xl 
                             translate-x-6 md:translate-x-10 
                             group-hover:translate-y-[-16px] transition-all duration-500 
                             filter brightness-100 dark:brightness-110"
                  onError={(e) => handleImageError(e, cat.fallback)}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Category;