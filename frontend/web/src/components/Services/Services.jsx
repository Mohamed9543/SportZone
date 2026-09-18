// src/components/Services/Services.jsx
import React from "react";
import {
  FaTruck,
  FaCheckCircle,
  FaShieldAlt,
  FaHeadphonesAlt,
} from "react-icons/fa";

const ServiceData = [
  {
    id: 1,
    icon: <FaTruck className="text-4xl md:text-5xl" />,
    title: "Free Shipping",
    description: "Free Shipping on All Orders",
  },
  {
    id: 2,
    icon: <FaCheckCircle className="text-4xl md:text-5xl" />,
    title: "Money Back Guarantee",
    description: "30 Days Money Back",
  },
  {
    id: 3,
    icon: <FaShieldAlt className="text-4xl md:text-5xl" />,
    title: "Secure Payment",
    description: "All Payments Are 100% Secure",
  },
  {
    id: 4,
    icon: <FaHeadphonesAlt className="text-4xl md:text-5xl" />,
    title: "24/7 Support",
    description: "Dedicated Support Team",
  },
];

const Services = () => {
  return (
    <div className="py-14 md:py-20 bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="container mx-auto px-4">

        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-gray-800 dark:text-white uppercase" >
          Why Choose Us
        </h2>

        {/* Services Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {ServiceData.map((service) => (
            <div
              key={service.id}
              className="flex flex-col items-center text-center p-6 md:p-8 
                       bg-white dark:bg-gray-800 
                       rounded-2xl shadow-lg hover:shadow-2xl 
                       transform hover:scale-105 transition-all duration-300"
            >

              <div className="text-primary mb-4">{service.icon}</div>


              <h3 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-white mb-2">
                {service.title}
              </h3>


              <p className="text-sm md:text-base text-gray-600 dark:text-gray-300">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Services;