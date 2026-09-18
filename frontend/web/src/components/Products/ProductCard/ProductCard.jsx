// src/components/Products/ProductCard/ProductCard.jsx
import React from "react";

const ProductCard = ({ data }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mt-12">
      {data.map((item) => (
        <div
          key={item.id}
          data-aos="fade-up"
          data-aos-delay={item.aosDelay}
          className="group relative 
                     bg-white dark:bg-gray-800 
                     rounded-2xl shadow-xl overflow-hidden 
                     border border-gray-200 dark:border-gray-700
                     transition-all duration-500 hover:shadow-2xl"
        >
          {/* Image Container - Perfect background for both themes */}
          <div
            className="relative h-80 
                          bg-gradient-to-b from-gray-50 to-gray-100 
                          dark:from-gray-900 dark:to-black 
                          overflow-hidden"
          >
            <img
              src={item.img}
              alt={item.title}
              className="w-full h-full object-contain p-10 
                         transition-transform duration-700 group-hover:scale-110"
            />

            {/* HOVER OVERLAY + BUTTON */}
            <div
              className="absolute inset-0 
                            bg-black/60 dark:bg-black/70 
                            flex items-center justify-center 
                            opacity-0 group-hover:opacity-100 
                            transition-opacity duration-500"
            >
              <button
                className="bg-primary text-white px-10 py-4 rounded-full text-lg font-bold 
                                shadow-2xl hover:scale-110 transition-transform duration-300"
              >
                Add to Cart
              </button>
            </div>
          </div>

          {/* Text Section */}
          <div className="p-6 text-center">
            <h3
              className="text-xl font-bold 
                           text-gray-800 dark:text-white"
            >
              {item.title}
            </h3>
            <p className="text-2xl font-bold text-primary mt-2">
              ${item.price}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductCard;