import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";

const slides = [
  {
    title: "Summer Fashion Sale",
    subtitle: "Discover your style with up to 50% off selected items.",
    image:
      "https://images.unsplash.com/photo-1521334884684-d80222895322",
    button: "Shop the Sale",
    label: "LIMITED TIME OFFER",
  },
  {
    title: "New Arrivals",
    subtitle: "Discover the latest trends and refresh your wardrobe.",
    image:
      "https://images.unsplash.com/photo-1445205170230-053b83016050",
    button: "Explore Collection",
    label: "JUST ARRIVED",
  },
  {
    title: "Style Without Limits",
    subtitle: "Move with confidence. Dress with personality.",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b",
    button: "Shop Now",
    label: "TRENDING COLLECTION",
  },
  {
    title: "Women's Collection",
    subtitle: "Elegant styles designed to make every moment special.",
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d",
    button: "Explore Dresses",
    label: "ELEGANCE REDEFINED",
  },
  {
    title: "Premium Menswear",
    subtitle: "Upgrade your wardrobe with timeless modern fashion.",
    image:
      "https://images.unsplash.com/photo-1516257984-b1b4d707412e",
    button: "Shop Menswear",
    label: "DRESS WITH CONFIDENCE",
  },
];

export default function HeroBanner() {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);

  const nextSlide = () => {
    setIndex((prev) => (prev + 1) % slides.length);
  };

  const previousSlide = () => {
    setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
    const interval = setInterval(nextSlide, 5000);

    return () => clearInterval(interval);
  }, []);

  const slide = slides[index];

  const handleGoToShopping = () => {
    navigate("/#products");
  };

  return (
    <section className="relative w-full px-3 sm:px-5 lg:px-8 pt-3">

      <div className="relative h-[420px] sm:h-[480px]
        lg:h-[550px] overflow-hidden rounded-2xl sm:rounded-3xl
        bg-gray-900 shadow-xl group">

        {/* Background Image */}
        <img
          key={slide.image}
          src={slide.image}
          alt={slide.title}
          loading="eager"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full
            object-cover object-center
            transition-transform duration-1000
            group-hover:scale-105"
        />

        {/* Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r
          from-black/80 via-black/50 to-black/10" />

        <div className="absolute inset-0 bg-gradient-to-t
          from-black/30 via-transparent to-black/10" />

        {/* Content */}
        <div className="relative z-10 flex flex-col
          justify-center h-full max-w-3xl
          px-6 sm:px-12 lg:px-20 text-white">

          <div className="flex items-center gap-2 mb-5">
            <Sparkles size={17} className="text-yellow-400" />

            <span className="text-xs sm:text-sm font-semibold
              tracking-[0.2em] text-yellow-300">
              {slide.label}
            </span>
          </div>

          <h1 key={slide.title}
            className="text-4xl sm:text-5xl lg:text-7xl
            font-extrabold leading-tight tracking-tight
            max-w-2xl">
            {slide.title}
          </h1>

          <p className="mt-5 text-sm sm:text-lg
            text-gray-200 max-w-xl leading-relaxed">
            {slide.subtitle}
          </p>

          <button
            onClick={handleGoToShopping}
            className="group/btn mt-8 inline-flex items-center
              gap-3 w-fit px-7 py-3.5 rounded-xl
              bg-white text-gray-950 font-bold
              text-sm sm:text-base
              hover:bg-indigo-600 hover:text-white
              transition-all duration-300 shadow-lg"
          >
            {slide.button}

            <ArrowRight size={19}
              className="transition-transform
              group-hover/btn:translate-x-1" />
          </button>

        </div>

        {/* Previous / Next Controls */}
        <button
          onClick={previousSlide}
          aria-label="Previous slide"
          className="absolute left-3 sm:left-6 top-1/2
            -translate-y-1/2 z-20 p-2.5 sm:p-3
            rounded-full bg-white/20 backdrop-blur-md
            text-white border border-white/20
            hover:bg-white hover:text-gray-900
            transition-all"
        >
          <ChevronLeft size={23} />
        </button>

        <button
          onClick={nextSlide}
          aria-label="Next slide"
          className="absolute right-3 sm:right-6 top-1/2
            -translate-y-1/2 z-20 p-2.5 sm:p-3
            rounded-full bg-white/20 backdrop-blur-md
            text-white border border-white/20
            hover:bg-white hover:text-gray-900
            transition-all"
        >
          <ChevronRight size={23} />
        </button>

        {/* Slide Indicators */}
        <div className="absolute bottom-6 left-1/2
          -translate-x-1/2 z-20 flex items-center gap-2">

          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-2 rounded-full transition-all duration-300
                ${index === i
                  ? "w-9 bg-white"
                  : "w-2 bg-white/50 hover:bg-white/80"
                }`}
            />
          ))}

        </div>

      </div>
    </section>
  );
}
