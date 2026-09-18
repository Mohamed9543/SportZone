// src/components/Hero.jsx
import React from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

// Import des images locales
import gymImg from "../assets/home/home.jpg";
import swimImg from "../assets/home/swim.jpg";
import footballImg from "../assets/home/foot.jpg";
import basketballImg from "../assets/home/basket.jpg";

const HERO_SLIDES = [
  {
    id: 1,
    img: gymImg,
    category: "gym",
    gradient: "from-gray-900/90 via-black/70 to-transparent",
    accentColor: "from-red-600 to-orange-500",
  },
  {
    id: 2,
    img: swimImg,
    category: "swim",
    gradient: "from-blue-900/90 via-blue-800/70 to-transparent",
    accentColor: "from-cyan-500 to-blue-600",
  },
  {
    id: 3,
    img: footballImg,
    category: "football",
    gradient: "from-green-900/90 via-green-800/70 to-transparent",
    accentColor: "from-green-500 to-emerald-600",
  },
  {
    id: 4,
    img: basketballImg,
    category: "basketball",
    gradient: "from-orange-900/90 via-orange-800/70 to-transparent",
    accentColor: "from-orange-500 to-red-600",
  },
];

const Hero = () => {
  const { t } = useTranslation();
  const HeroData = HERO_SLIDES.map((slide) => ({
    ...slide,
    subtitle: t(`home.hero.${slide.category}.subtitle`),
    title: t(`home.hero.${slide.category}.title`),
    title2: t(`home.hero.${slide.category}.title2`),
    description: t(`home.hero.${slide.category}.description`),
  }));

  const [currentSlide, setCurrentSlide] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HeroData.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const currentData = HeroData[currentSlide];

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="relative overflow-hidden rounded-3xl shadow-2xl">
        <div className="relative h-[480px] sm:h-[520px] md:h-[580px] lg:h-[620px]">
          {/* Background Image */}
          <div className="absolute inset-0">
            <img
              src={currentData.img}
              alt={currentData.title}
              className="w-full h-full object-cover object-center"
              onError={(e) => {
                e.target.onerror = null;
                switch(currentData.category) {
                  case 'gym':
                    e.target.src = "https://images.unsplash.com/photo-1534367507877-0edd93bd013b?w=1600&auto=format&fit=crop&q=80";
                    break;
                  case 'swim':
                    e.target.src = "https://images.unsplash.com/photo-1560090995-01632a28895b?w=1600&auto=format&fit=crop&q=80";
                    break;
                  case 'football':
                    e.target.src = "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=1600&auto=format&fit=crop&q=80";
                    break;
                  case 'basketball':
                    e.target.src = "https://images.unsplash.com/photo-1544919982-b61976a0d7ed?w=1600&auto=format&fit=crop&q=80";
                    break;
                  default:
                    e.target.src = "https://images.unsplash.com/photo-1556817411-31ae72fa3ea6?w=1600&auto=format&fit=crop&q=80";
                }
              }}
            />
          </div>

          {/* Gradient Overlay */}
          <div className={`absolute inset-0 bg-gradient-to-r ${currentData.gradient}`} />

          {/* Content */}
          <div className="relative z-10 h-full flex items-center">
            <div className="container mx-auto grid grid-cols-1 lg:grid-cols-2 items-center">
              <div className="text-white px-6 sm:px-12 lg:px-16">
                {/* SportZone Badge */}
                <div className="flex items-center gap-3 mb-3 sm:mb-6">
                  <div className={`w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r ${currentData.accentColor} rounded-full flex items-center justify-center`}>
                    <span className="text-white font-bold text-sm">S</span>
                  </div>
                  <span className="text-xs sm:text-sm font-bold tracking-widest opacity-90 uppercase">
                    {t('home.premiumBadge')}
                  </span>
                </div>

                {/* Subtitle */}
                <h1 className="text-lg sm:text-3xl lg:text-4xl font-light tracking-wider opacity-90 mb-1 sm:mb-2">
                  {currentData.subtitle}
                </h1>

                {/* Main Title */}
                <div className="mb-2 sm:mb-4">
                  <h1 className="text-4xl sm:text-7xl lg:text-8xl font-black leading-tight">
                    {currentData.title}
                  </h1>
                  <h1 className="text-4xl sm:text-7xl lg:text-8xl font-black leading-tight bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                    {currentData.title2}
                  </h1>
                </div>

                {/* Description */}
                <p className="text-sm sm:text-xl lg:text-2xl font-medium mb-4 sm:mb-8 tracking-wide opacity-95 max-w-lg">
                  {currentData.description}
                </p>

                {/* CTA Button - CORRIGÉ : redirige vers /shop */}
                <div className="mt-4 sm:mt-8">
                  <Link
                    to="/shop"  // CORRECTION ICI
                    className="group inline-flex items-center gap-3 bg-gradient-to-r from-white to-gray-100 text-black px-6 sm:px-10 py-3 sm:py-4 rounded-full font-bold text-sm sm:text-lg hover:scale-105 transition-all duration-300 shadow-2xl uppercase tracking-wider"
                  >
                    {t('home.shopNow')}
                    <ChevronRight className="w-5 h-5 group-hover:translate-x-2 transition-transform rtl:rotate-180" />
                  </Link>
                </div>

                {/* Quick Stats */}
                <div className="mt-4 sm:mt-10 flex flex-wrap gap-4 sm:gap-6">
                  <div className="text-center">
                    <div className="text-lg sm:text-2xl font-bold">5000+</div>
                    <div className="text-xs sm:text-sm opacity-80">{t('home.statsAthletes')}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg sm:text-2xl font-bold">Premium</div>
                    <div className="text-xs sm:text-sm opacity-80">{t('home.statsQuality')}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg sm:text-2xl font-bold">5-Year</div>
                    <div className="text-xs sm:text-sm opacity-80">{t('home.statsWarranty')}</div>
                  </div>
                </div>
              </div>

              <div className="hidden lg:block"></div>
            </div>
          </div>

          {/* Dots indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-3 z-20">
            {HeroData.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index === currentSlide
                    ? `bg-gradient-to-r ${currentData.accentColor} w-8`
                    : "bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>

          {/* Navigation arrows — masquées sur mobile : le bloc de texte y occupe le centre
              vertical du panneau, les flèches s'y superposaient. Les points restent
              utilisables pour naviguer sur petit écran. */}
          <button
            onClick={() => setCurrentSlide((prev) => (prev - 1 + HeroData.length) % HeroData.length)}
            aria-label={t('home.prevSlide')}
            className="hidden sm:block absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-3 rounded-full z-20 transition-all"
          >
            ←
          </button>
          <button
            onClick={() => setCurrentSlide((prev) => (prev + 1) % HeroData.length)}
            aria-label={t('home.nextSlide')}
            className="hidden sm:block absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-3 rounded-full z-20 transition-all"
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
};

export default Hero;