import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Flame,
  Sparkles,
  Tag,
  TrendingUp,
  RefreshCw,
  PackageOpen,
} from "lucide-react";

import { fetchHomepageSections, fetchGroupedProducts } from "../api/products";
import ProductCard from "../components/products/ProductCard";
import { Product } from "../types/product";
import { HomepageSection } from "../types/homepage";

interface ProductCategory {
  id?: number;
  name: string;
  slug: string;
  products: Product[];
}

interface ProductSectionProps {
  section: HomepageSection;
}

const sectionIcons = {
  featured: Sparkles,
  trending: TrendingUp,
  new_arrivals: Flame,
  special_offers: Tag,
};

const sectionColors: Record<string, string> = {
  featured: "text-indigo-600 dark:text-indigo-400",
  trending: "text-orange-500 dark:text-orange-400",
  new_arrivals: "text-emerald-600 dark:text-emerald-400",
  special_offers: "text-rose-600 dark:text-rose-400",
};

const sectionBackgrounds: Record<string, string> = {
  featured: `
    bg-gradient-to-br
    from-indigo-50 via-white to-violet-50
    dark:from-indigo-950/40 dark:via-gray-900 dark:to-violet-950/30
    border-indigo-100 dark:border-indigo-900/50
  `,

  trending: `
    bg-gradient-to-br
    from-orange-50 via-white to-amber-50
    dark:from-orange-950/30 dark:via-gray-900 dark:to-amber-950/20
    border-orange-100 dark:border-orange-900/50
  `,

  new_arrivals: `
    bg-gradient-to-br
    from-emerald-50 via-white to-teal-50
    dark:from-emerald-950/30 dark:via-gray-900 dark:to-teal-950/20
    border-emerald-100 dark:border-emerald-900/50
  `,

  special_offers: `
    bg-gradient-to-br
    from-rose-50 via-white to-pink-50
    dark:from-rose-950/30 dark:via-gray-900 dark:to-pink-950/20
    border-rose-100 dark:border-rose-900/50
  `,
};

const MAX_PRODUCTS = 8;

// Reusable product section
// function ProductSection({ section }: ProductSectionProps) {
//   const Icon = sectionIcons[section.section_type] || Sparkles;

//   const color = sectionColors[section.section_type] || sectionColors.featured;

//   const products = section.products.slice(0, section.max_products);

//   if (!section.is_active || products.length === 0) {
//     return null;
//   }

//   return (
//     <section className="mb-14 sm:mb-16">
//       {/* Section Header */}
//       <div className="flex items-end justify-between gap-3 mb-6">
//         <div>
//           <div
//             className={`flex items-center gap-2 mb-2
//             ${color}`}
//           >
//             <Icon size={19} />

//             <span
//               className="text-xs font-bold uppercase
//               tracking-[0.16em]"
//             >
//               {section.subtitle}
//             </span>
//           </div>

//           <h2
//             className="text-2xl sm:text-3xl font-extrabold
//             text-gray-900 dark:text-white tracking-tight"
//           >
//             {section.title}
//           </h2>

//           <p
//             className="text-sm text-gray-500
//             dark:text-gray-400 mt-2"
//           >
//             Discover our carefully selected collection.
//           </p>
//         </div>

//         <Link
//           to={`/products?section=${section.section_type}`}
//           className="flex items-center gap-2 text-sm
//             font-semibold text-indigo-600 dark:text-white
//             dark:text-indigo-400 hover:gap-3
//             transition-all duration-300 whitespace-nowrap bg-gray-100 dark:bg-gray-800 p-2 rounded-lg"
//         >
//           View All
//           <ArrowRight size={17} />
//         </Link>
//       </div>

//       {/* Product Grid */}
//       <div
//         className="grid grid-cols-2 sm:grid-cols-2
//         md:grid-cols-3 lg:grid-cols-4 gap-3
//         sm:gap-5 lg:gap-6"
//       >
//         {products.map((product: Product) => (
//           <ProductCard key={product.id} product={product} />
//         ))}
//       </div>
//     </section>
//   );
// }

function ProductSection({ section }: ProductSectionProps) {
  const Icon = sectionIcons[section.section_type] || Sparkles;

  const color = sectionColors[section.section_type] || sectionColors.featured;

  const background =
    sectionBackgrounds[section.section_type] || sectionBackgrounds.featured;

  const products = section.products.slice(0, section.max_products);

  if (!section.is_active || products.length === 0) {
    return null;
  }

  return (
    <section
      className={`relative overflow-hidden rounded-3xl
        border p-8 sm:p-6 lg:p-8 mb-10 sm:mb-8
        shadow-sm transition-all duration-300
        ${background}`}
    >
      {/* Decorative Background Elements */}
      <div
        className="absolute -top-20 -right-20
          w-64 h-64 rounded-full
          bg-white/40 dark:bg-white/[0.03]
          blur-3xl pointer-events-none"
      />

      <div
        className="absolute -bottom-24 -left-16
          w-64 h-64 rounded-full
          bg-white/50 dark:bg-white/[0.03]
          blur-3xl pointer-events-none"
      />

      {/* Section Content */}
      <div className="relative z-10">
        {/* Section Header */}
        <div className="flex items-end justify-between gap-3 mb-7">
          <div>
            <div className={`flex items-center gap-2 mb-2 ${color}`}>
              <Icon size={20} />

              <span
                className="text-xs font-bold uppercase
                  tracking-[0.16em]"
              >
                {section.subtitle}
              </span>
            </div>

            <h2
              className="text-2xl sm:text-3xl
                font-extrabold text-gray-900
                dark:text-white tracking-tight"
            >
              {section.title}
            </h2>

            <p
              className="text-sm text-gray-600
                dark:text-gray-400 mt-2"
            >
              Explore our carefully selected collection.
            </p>
          </div>

          <Link
            to={`/products?section=${section.section_type}`}
            className="flex items-center gap-2
              text-sm font-semibold
              text-gray-700 dark:text-white
              hover:text-indigo-600 dark:hover:text-indigo-400
              transition-all duration-300
              whitespace-nowrap
              bg-gray-100/70 dark:bg-gray-800/70
              border border-white/80 dark:border-gray-700
              px-3 py-2 rounded-xl
              hover:shadow-md hover:gap-3  p-2 rounded-lg"
          >
            View All
            <ArrowRight size={17} />
          </Link>
        </div>

        {/* Product Grid */}
        <div
          className="grid grid-cols-2
            md:grid-cols-3 lg:grid-cols-4
            gap-3 sm:gap-5 lg:gap-6"
        >
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomeProductsPage() {
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch products
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [sectionsResponse, categoriesResponse] = await Promise.all([
        fetchHomepageSections(),
        fetchGroupedProducts(),
      ]);

      setSections(sectionsResponse.data.results || []);

      setCategories(
        Array.isArray(categoriesResponse.data) ? categoriesResponse.data : [],
      );
    } catch (err) {
      console.error("Failed to load homepage data:", err);

      setError("Unable to load homepage collections. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Loading State
  if (loading) {
    return (
      <div
        className="grid grid-cols-2
        sm:grid-cols-3 lg:grid-cols-4 gap-4 py-8"
      >
        {[1, 2, 3, 4].map((item) => (
          <div key={item}>
            <div
              className="rounded-2xl overflow-hidden
              bg-white dark:bg-gray-900
              border border-gray-100
              dark:border-gray-800"
            />

            <div
              className="h-44 sm:h-56
              bg-gray-200 dark:bg-gray-800
              animate-pulse"
            >
              <div className="p-4 space-y-3">
                <div
                  className="h-4 w-3/4 rounded
                bg-gray-200 dark:bg-gray-800
                animate-pulse"
                />

                <div
                  className="h-4 w-1/2 rounded
                bg-gray-200 dark:bg-gray-800
                animate-pulse"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="py-16 text-center">
        <PackageOpen size={45} className="mx-auto mb-4 text-gray-400" />

        <h3
          className="text-lg font-bold
          text-gray-900 dark:text-white"
        >
          Something went wrong
        </h3>

        <p
          className="text-sm text-gray-500
          dark:text-gray-400 mt-2 mb-6"
        >
          {error}
        </p>

        <button
          onClick={fetchData}
          className="inline-flex items-center gap-2
            px-5 py-3 rounded-xl bg-indigo-600
            text-white font-semibold text-sm
            hover:bg-indigo-700 transition"
        >
          <RefreshCw size={17} />
          Try Again
        </button>
      </div>
    );
  }

  // Empty State
  const visibleSections = sections
    .filter((section) => section.is_active)
    .sort((a, b) => a.display_order - b.display_order);

  if (!visibleSections.length) {
    return (
      <div className="py-16 text-center">
        <PackageOpen size={45} className="mx-auto mb-4 text-gray-400" />

        <h3
          className="text-lg font-bold
          text-gray-900 dark:text-white"
        >
          No Collections Available
        </h3>

        <p
          className="text-sm text-gray-500
          dark:text-gray-400 mt-2"
        >
          Our collections will be available soon.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {visibleSections.map((section) => (
        <ProductSection key={section.id} section={section} />
      ))}

      {/* Category Collections */}
      <section
        className="relative overflow-hidden rounded-2xl
    bg-gradient-to-br from-slate-50 via-indigo-50/50 to-white
    dark:from-gray-900 dark:via-indigo-950/20
    dark:to-gray-900
    border border-gray-200 dark:border-gray-800
    p-4 sm:p-6 lg:p-7"
      >
        <div className="mb-7">
          <p
            className="text-xs font-bold uppercase
        tracking-[0.16em] text-indigo-600
        dark:text-indigo-400 mb-2"
          >
            Find Your Perfect Style
          </p>

          <h2
            className="text-2xl sm:text-3xl
        font-extrabold text-gray-900 dark:text-white"
          >
            Shop Our Collections
          </h2>

          <p
            className="text-sm text-gray-500
        dark:text-gray-400 mt-2"
          >
            Explore all our available product categories.
          </p>
        </div>

        {categories.length > 0 ? (
          <div
            className="grid grid-cols-2 sm:grid-cols-3
        lg:grid-cols-4 gap-4"
          >
            {categories.map((category) => (
              <Link
                key={category.id ?? category.slug}
                to={`/products?category=${category.name ?? category.slug}`}
                className="group flex items-center justify-between
            gap-3 p-4 rounded-xl
            border border-gray-200 dark:border-gray-700
            bg-white/80 dark:bg-gray-800/70
            hover:border-indigo-500
            dark:hover:border-indigo-500
            hover:shadow-lg hover:-translate-y-1
            transition-all duration-300"
              >
                <div className="min-w-0">
                  <h3
                    className="font-bold text-sm sm:text-base
                text-gray-800 dark:text-white truncate
                group-hover:text-indigo-600
                dark:group-hover:text-indigo-400
                transition-colors"
                  >
                    {category.name}
                  </h3>

                  <p
                    className="text-xs text-gray-500
                dark:text-gray-400 mt-1"
                  >
                    {category.products?.length || 0} Products
                  </p>
                </div>

                <ArrowRight
                  size={18}
                  className="flex-shrink-0 text-gray-400
              group-hover:text-indigo-600
              group-hover:translate-x-1
              transition-all"
                />
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No product categories available.
          </p>
        )}
      </section>
    </div>
  );
}
