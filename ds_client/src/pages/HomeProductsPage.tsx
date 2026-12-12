import { useCallback, useEffect, useMemo, useState } from "react";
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

import { fetchGroupedProducts } from "../api/products";
import ProductCard from "../components/products/ProductCard";
import { Product } from "../types/product";

interface ProductCategory {
  id?: number;
  name: string;
  slug: string;
  products: Product[];
}

interface ProductSectionProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  products: Product[];
  link?: string;
  accent?: string;
}

const MAX_PRODUCTS = 8;

// Reusable product section
function ProductSection({
  title,
  subtitle,
  icon,
  products,
  link = "/products/",
  accent = "indigo",
}: ProductSectionProps) {
  if (!products.length) return null;

  const accentStyles: Record<string, string> = {
    indigo: "text-indigo-600 dark:text-indigo-400",
    orange: "text-orange-500 dark:text-orange-400",
    emerald: "text-emerald-600 dark:text-emerald-400",
    rose: "text-rose-600 dark:text-rose-400",
  };

  return (
    <section className="mb-14 sm:mb-1">
      {/* Section Header */}
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <div
            className={`flex items-center gap-2 mb-2
            ${accentStyles[accent] || accentStyles.indigo}`}
          >
            {icon}

            <span
              className="text-xs font-bold uppercase
              tracking-[0.16em]"
            >
              {title}
            </span>
          </div>

          <h2
            className="text-2xl sm:text-3xl font-extrabold
            text-gray-900 dark:text-white tracking-tight"
          >
            {subtitle}
          </h2>

          <p
            className="text-sm text-gray-500
            dark:text-gray-400 mt-2"
          >
            Explore our carefully selected collection.
          </p>
        </div>

        <Link
          to={link}
          className="flex items-center gap-2 text-sm
            font-semibold text-indigo-600 dark:text-white
            dark:text-indigo-400 hover:gap-3
            transition-all duration-300 whitespace-nowrap bg-gray-100 dark:bg-gray-800 p-2 rounded-lg"
        >
          View All
          <ArrowRight size={17} />
        </Link>
      </div>

      {/* Product Grid */}
      <div
        className="grid grid-cols-2 sm:grid-cols-2
        md:grid-cols-3 lg:grid-cols-4 gap-3
        sm:gap-5 lg:gap-6"
      >
        {products.slice(0, MAX_PRODUCTS).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export default function HomeProductsPage() {
  const [groupedProducts, setGroupedProducts] = useState<ProductCategory[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch products
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetchGroupedProducts();

      setGroupedProducts(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Failed to fetch grouped products:", err);

      setError("We couldn't load our products. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Flatten products from all categories and remove duplicates
  const allProducts = useMemo(() => {
    const products = groupedProducts.flatMap(
      (category) => category.products || [],
    );

    return Array.from(
      new Map(products.map((product) => [product.id, product])).values(),
    );
  }, [groupedProducts]);

  // Featured products: highest rated
  const featuredProducts = useMemo(() => {
    return [...allProducts]
      .sort((a, b) => {
        const ratingDifference =
          Number(b.avg_rating || 0) - Number(a.avg_rating || 0);

        if (ratingDifference !== 0) {
          return ratingDifference;
        }

        return Number(b.review_count || 0) - Number(a.review_count || 0);
      })
      .slice(0, MAX_PRODUCTS);
  }, [allProducts]);

  // Trending products: most reviewed
  const trendingProducts = useMemo(() => {
    return [...allProducts]
      .sort((a, b) => {
        const reviewDifference =
          Number(b.review_count || 0) - Number(a.review_count || 0);

        if (reviewDifference !== 0) {
          return reviewDifference;
        }

        return Number(b.avg_rating || 0) - Number(a.avg_rating || 0);
      })
      .slice(0, MAX_PRODUCTS);
  }, [allProducts]);

  // New arrivals: preserve the API's returned ordering
  const newArrivals = useMemo(() => {
    return allProducts.slice(0, MAX_PRODUCTS);
  }, [allProducts]);

  // Products with active discounts
  const specialOffers = useMemo(() => {
    return allProducts
      .filter((product) => {
        const originalPrice = Number(product.price);
        const discountedPrice = Number(product.discounted_price);

        return (
          product.is_discount_active === true &&
          product.discounted_price != null &&
          discountedPrice > 0 &&
          discountedPrice < originalPrice
        );
      })
      .sort((a, b) => {
        return (
          Number(b.discount_percentage || 0) -
          Number(a.discount_percentage || 0)
        );
      })
      .slice(0, MAX_PRODUCTS);
  }, [allProducts]);

  // Loading State
  if (loading) {
    return (
      <div className="space-y-12 py-6">
        {[1, 2, 3].map((section) => (
          <div key={section}>
            <div
              className="h-8 w-52 rounded-lg
              bg-gray-200 dark:bg-gray-800
              animate-pulse mb-6"
            />

            <div
              className="grid grid-cols-2
              sm:grid-cols-3 lg:grid-cols-4 gap-4"
            >
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl overflow-hidden
                    bg-white dark:bg-gray-900
                    border border-gray-100
                    dark:border-gray-800"
                >
                  <div
                    className="h-40 sm:h-56
                    bg-gray-200 dark:bg-gray-800
                    animate-pulse"
                  />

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
              ))}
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
          Unable to load products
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
  if (!allProducts.length) {
    return (
      <div className="py-16 text-center">
        <PackageOpen size={45} className="mx-auto mb-4 text-gray-400" />

        <h3
          className="text-lg font-bold
          text-gray-900 dark:text-white"
        >
          No Products Available
        </h3>

        <p
          className="text-sm text-gray-500
          dark:text-gray-400 mt-2"
        >
          Check back soon for exciting new collections.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-8 sm:space-y-10">
      {/* Featured Products */}
      <div
        className="relative overflow-hidden rounded-2xl
      bg-gradient-to-br from-indigo-50 via-white to-blue-50
      dark:from-indigo-950/40 dark:via-gray-900
      dark:to-blue-950/30
      border border-indigo-100 dark:border-indigo-900/40
      p-4 sm:p-6 lg:p-7"
      >
        <ProductSection
          title="Handpicked For You"
          subtitle="Featured Products"
          icon={<Sparkles size={18} />}
          products={featuredProducts}
          accent="indigo"
        />
      </div>

      {/* Trending Products */}
      <div
        className="relative overflow-hidden rounded-2xl
      bg-gradient-to-br from-orange-50 via-white to-amber-50
      dark:from-orange-950/30 dark:via-gray-900
      dark:to-amber-950/30
      border border-orange-100 dark:border-orange-900/40
      p-4 sm:p-6 lg:p-7"
      >
        <ProductSection
          title="Popular Right Now"
          subtitle="Trending Products"
          icon={<TrendingUp size={18} />}
          products={trendingProducts}
          accent="orange"
        />
      </div>

      {/* New Arrivals */}
      <div
        className="relative overflow-hidden rounded-2xl
      bg-gradient-to-br from-emerald-50 via-white to-teal-50
      dark:from-emerald-950/30 dark:via-gray-900
      dark:to-teal-950/30
      border border-emerald-100 dark:border-emerald-900/40
      p-4 sm:p-6 lg:p-7"
      >
        <ProductSection
          title="Fresh From Our Collection"
          subtitle="New Arrivals"
          icon={<Flame size={18} />}
          products={newArrivals}
          accent="emerald"
        />
      </div>

      {/* Special Offers */}
      {specialOffers.length > 0 && (
        <div
          className="relative overflow-hidden rounded-2xl
        bg-gradient-to-br from-rose-50 via-white to-orange-50
        dark:from-rose-950/30 dark:via-gray-900
        dark:to-orange-950/20
        border border-rose-100 dark:border-rose-900/40
        p-4 sm:p-6 lg:p-7"
        >
          <div className="flex items-center gap-3 mb-7">
            <div
              className="p-2.5 rounded-xl
            bg-rose-100 dark:bg-rose-950
            text-rose-600 dark:text-rose-400"
            >
              <Tag size={21} />
            </div>

            <div>
              <p
                className="text-xs font-bold uppercase
              tracking-widest text-rose-600
              dark:text-rose-400"
              >
                Don't Miss Out
              </p>

              <h2
                className="text-2xl sm:text-3xl
              font-extrabold text-gray-900 dark:text-white"
              >
                Special Offers
              </h2>
            </div>
          </div>

          <div
            className="grid grid-cols-2 sm:grid-cols-2
          md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5"
          >
            {specialOffers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      )}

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

        <div
          className="grid grid-cols-2 sm:grid-cols-3
        lg:grid-cols-4 gap-4"
        >
          {groupedProducts.map((category) => (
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
      </section>
    </div>
  );
}
