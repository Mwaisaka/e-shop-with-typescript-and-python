import { useNavigate } from "react-router-dom";
import { ArrowUpRight, Flame } from "lucide-react";

const categories = [
  {
    name: "Mens Shirts",
    image:
      "https://images.unsplash.com/photo-1603252109303-2751441dd157",
    text: "Upgrade Your Style",
  },
  {
    name: "Women Dresses",
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d",
    text: "Elegance Redefined",
  },
  {
    name: "Men Shoes",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff",
    text: "Step Into Comfort",
  },
  {
    name: "Men Shorts",
    image:
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c",
    text: "Stay Cool",
  },
  {
    name: "Women Bags",
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3",
    text: "Carry in Style",
  },
  {
    name: "Sports Wear",
    image:
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438",
    text: "Move Freely",
  },
];

export default function CategorySlider() {
  const navigate = useNavigate();

  // Duplicate categories for continuous scrolling
  const sliderItems = [...categories, ...categories];

  const handleCategoryClick = (category: string) => {
    navigate({
      pathname: "/",
      search: `?category=${encodeURIComponent(category)}`,
      hash: "#products",
    });
  };

  return (
    <section className="w-full overflow-hidden">

      {/* Section Heading */}
      <div className="flex items-center justify-between mb-6">

        <div>
          <div className="flex items-center gap-2 mb-2">
            <Flame size={17} className="text-orange-500" />

            <span className="text-xs font-bold uppercase
              tracking-[0.18em] text-orange-500">
              What's Trending
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold
            tracking-tight text-gray-900 dark:text-white">
            Explore Categories
          </h2>

          <p className="text-sm text-gray-500
            dark:text-gray-400 mt-2">
            Discover styles that match your personality.
          </p>
        </div>

      </div>

      {/* Category Carousel */}
      <div className="relative overflow-hidden
        -mx-1 px-1">

        {/* Left Gradient */}
        <div className="absolute left-0 top-0 bottom-0
          w-8 sm:w-12 z-10 pointer-events-none
          bg-gradient-to-r from-gray-50 dark:from-gray-950
          to-transparent" />

        {/* Scrolling Track */}
        <div className="flex w-max gap-4 sm:gap-5
          animate-scroll hover:[animation-play-state:paused]">

          {sliderItems.map((cat, index) => (
            <button
              key={`${cat.name}-${index}`}
              onClick={() => handleCategoryClick(cat.name)}
              aria-label={`Shop ${cat.name}`}
              className="group relative flex-shrink-0
                w-[175px] sm:w-[210px] lg:w-[230px]
                h-[210px] sm:h-[250px]
                rounded-2xl overflow-hidden
                bg-gray-200 dark:bg-gray-800
                shadow-md hover:shadow-xl
                transition-all duration-300
                hover:-translate-y-1 text-left"
            >

              {/* Category Image */}
              <img
                src={cat.image}
                alt={cat.name}
                loading="lazy"
                className="absolute inset-0 w-full h-full
                  object-cover transition-transform
                  duration-700 group-hover:scale-110"
              />

              {/* Image Overlay */}
              <div className="absolute inset-0
                bg-gradient-to-t from-black/85
                via-black/20 to-transparent
                group-hover:from-black/90
                transition-all duration-300" />

              {/* Category Content */}
              <div className="absolute inset-x-0 bottom-0
                p-4 sm:p-5 text-white">

                <p className="text-xs font-medium
                  text-gray-200 mb-1">
                  {cat.text}
                </p>

                <div className="flex items-center
                  justify-between gap-2">

                  <h3 className="text-lg sm:text-xl
                    font-bold tracking-tight">
                    {cat.name}
                  </h3>

                  <span className="flex-shrink-0
                    p-2 rounded-full bg-white/20
                    backdrop-blur-md
                    group-hover:bg-white
                    group-hover:text-gray-900
                    transition-all duration-300">

                    <ArrowUpRight size={17} />

                  </span>

                </div>

              </div>

            </button>
          ))}

        </div>

        {/* Right Gradient */}
        <div className="absolute right-0 top-0 bottom-0
          w-8 sm:w-12 z-10 pointer-events-none
          bg-gradient-to-l from-gray-50 dark:from-gray-950
          to-transparent" />

      </div>

    </section>
  );
}
