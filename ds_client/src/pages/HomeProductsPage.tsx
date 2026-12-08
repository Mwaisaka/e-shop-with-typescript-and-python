// import { useState, useEffect, memo } from "react";
// import { useLocation, Link } from "react-router-dom";
// import ProductCard from "../components/products/ProductCard";
// import { fetchGroupedProducts, searchProducts } from "../api/products";
// import { useSearchQuery } from "../hooks/useSearchQuery";

// function HomeProductsPage() {
//   const { q, category, max_price, rating, page, setQuery } = useSearchQuery();
//   // const [products, setProducts] = useState<any[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [totalPages, setTotalPages] = useState(1);
//   const location = useLocation();

//   const [groupedProducts, setGroupedProducts] = useState<any[]>([]);

//   const fetchData = async () => {
//     setLoading(true);
//     try {
//       const res = await fetchGroupedProducts();
//       setGroupedProducts(res.data);
//     } catch (err) {
//       console.error(err);
//       alert("Failed to load products");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchData();
//   }, []);

//   useEffect(() => {
//     if (!loading && location.hash) {
//       setTimeout(() => {
//         const element = document.querySelector(location.hash);

//         if (element) {
//           element.scrollIntoView({
//             behavior: "smooth",
//             block: "start",
//           });
//         }
//       }, 100);
//     }
//   }, [location, loading]);
//   if (loading) return <p>Loading...</p>;

//   return (
//     <div
//       className="scroll-mt-24 min-h-auto
   
//     text-gray-900 dark:text-white
//     transition-colors duration-200 ease-in-out rounded-lg"
//     >
//     <div id="products-section" className="scroll-mt-24">
//         {groupedProducts.map((category) => (
//           <div
//             key={category.slug}
//             className="
//                         p-4 mt-6 rounded-xl shadow-xl
//                         bg-gray-100 dark:bg-gray-700
//                         transition-colors duration-200 ease-in-out
//                         "
//           >
//             <div
//               className="flex items-center justify-between mb-4 p-2 px-4 bg-blue-100 rounded-xl shadow-xl dark:bg-gray-900
//                              transition-colors duration-200 ease-in-out"
//             >
//               <h2 className="text-xl font-semibold text-gray-900 dark:text-white transition-colors duration-200">
//                 Best Buy | {category.name}
//               </h2>

//               <Link
//                 to={`/products?category=${encodeURIComponent(category.name)}`}
//                 className="px-4 py-2 rounded-full
//                                             bg-white dark:bg-gray-800
//                                             text-gray-900 dark:text-white
//                                             border border-gray-300 dark:border-gray-600
//                                             text-sm font-semibold
//                                             hover:bg-gray-200 dark:hover:bg-gray-600
//                                             transition-colors duration-200"
//               >
//                 View More →
//               </Link>
//             </div>

//             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//               {category.products.map((product: any) => (
//                 <ProductCard key={product.id} product={product} />
//               ))}
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }
// export default memo(HomeProductsPage);


import { useState, useEffect, memo } from "react";
import { useLocation, Link } from "react-router-dom";
import {
  ArrowRight,
  ShoppingBag,
  Sparkles,
  PackageOpen,
} from "lucide-react";

import ProductCard from "../components/products/ProductCard";
import { fetchGroupedProducts } from "../api/products";

interface ProductCategory {
  id?: number;
  name: string;
  slug: string;
  products: any[];
}

function HomeProductsPage() {
  const [loading, setLoading] = useState(true);
  const [groupedProducts, setGroupedProducts] = useState<ProductCategory[]>([]);
  const [error, setError] = useState("");

  const location = useLocation();

  // Fetch products grouped by category
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await fetchGroupedProducts();
        setGroupedProducts(res.data);
      } catch (err) {
        console.error("Failed to load products:", err);
        setError("We couldn't load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Scroll to the selected category or products section
  useEffect(() => {
    if (!loading && location.hash) {
      const timeout = setTimeout(() => {
        const element = document.getElementById(
          decodeURIComponent(location.hash.slice(1))
        );

        element?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 150);

      return () => clearTimeout(timeout);
    }
  }, [location, loading]);

  // Loading skeleton
  if (loading) {
    return (
      <div className="w-full space-y-8 animate-pulse">
        <div className="rounded-2xl bg-gray-200 dark:bg-gray-700 p-6">
          <div className="h-4 w-32 rounded bg-gray-300 dark:bg-gray-600 mb-4" />
          <div className="h-8 w-64 max-w-full rounded bg-gray-300 dark:bg-gray-600 mb-3" />
          <div className="h-4 w-48 max-w-full rounded bg-gray-300 dark:bg-gray-600" />
        </div>

        {[1, 2].map((section) => (
          <div
            key={section}
            className="rounded-2xl border border-gray-200 dark:border-gray-700 p-4"
          >
            <div className="h-7 w-48 rounded bg-gray-200 dark:bg-gray-700 mb-6" />

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="space-y-3"
                >
                  <div className="aspect-[3/4] rounded-xl bg-gray-200 dark:bg-gray-700" />
                  <div className="h-4 w-3/4 rounded bg-gray-200 dark:bg-gray-700" />
                  <div className="h-4 w-1/2 rounded bg-gray-200 dark:bg-gray-700" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-[300px] flex flex-col items-center justify-center text-center px-4">
        <PackageOpen
          size={48}
          className="text-gray-400 dark:text-gray-500 mb-4"
        />

        <h2 className="text-xl font-bold text-gray-800 dark:text-white">
          Unable to load products
        </h2>

        <p className="mt-2 text-gray-500 dark:text-gray-400">
          {error}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="mt-5 px-6 py-2.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <main
      id="products-section"
      className="w-full min-w-0 scroll-mt-28 text-gray-900 dark:text-white"
    >
      {/* Products introduction */}
      <section className="relative mt-8 overflow-hidden rounded-2xl mb-8 sm:mb-10 p-6 sm:p-8 lg:p-10
        bg-gradient-to-br from-blue-50 via-white to-indigo-100
        dark:from-gray-800 dark:via-gray-800 dark:to-gray-900
        border border-blue-100 dark:border-gray-700"
      >
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full px-3 py-1.5
            bg-blue-100 dark:bg-blue-900/40
            text-blue-700 dark:text-blue-300
            text-xs sm:text-sm font-semibold mb-4"
          >
            <Sparkles size={15} />
            Discover something special
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
            Explore Our Collection
          </h1>

          <p className="mt-3 text-sm sm:text-base leading-relaxed
            text-gray-600 dark:text-gray-300"
          >
            Discover quality products, explore our latest collections
            and find something you'll love.
          </p>

          <div className="flex items-center gap-2 mt-5 text-sm font-medium
            text-gray-500 dark:text-gray-400"
          >
            <ShoppingBag size={17} />
            <span>
              {groupedProducts.reduce(
                (total, category) => total + category.products.length,
                0
              )}{" "}
              products available
            </span>
          </div>
        </div>

        <ShoppingBag
          className="absolute -right-4 -bottom-3 text-blue-200/60 dark:text-gray-700/50"
          size={170}
          strokeWidth={1}
        />
      </section>

      {/* Empty state */}
      {groupedProducts.length === 0 && (
        <div className="py-16 text-center rounded-2xl
          bg-gray-50 dark:bg-gray-800
          border border-gray-200 dark:border-gray-700"
        >
          <PackageOpen
            size={45}
            className="mx-auto text-gray-400 mb-4"
          />

          <h2 className="text-xl font-bold">
            No products available
          </h2>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Please check back later for new arrivals.
          </p>
        </div>
      )}

      {/* Products grouped by category */}
      <div className="space-y-8 sm:space-y-10">
        {groupedProducts.map((category) => (
          <section
            key={category.slug}
            id={category.slug}
            className="scroll-mt-28 overflow-hidden rounded-2xl
              bg-white dark:bg-gray-800
              border border-gray-200 dark:border-gray-700
              shadow-sm hover:shadow-md
              transition-shadow duration-300"
          >
            {/* Category heading */}
            <div className="flex flex-col sm:flex-row sm:items-center
              justify-between gap-4 p-4 sm:p-5 lg:p-6
              border-b border-gray-100 dark:border-gray-700"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex-shrink-0 w-11 h-11 rounded-xl
                  flex items-center justify-center
                  bg-blue-100 dark:bg-blue-900/40
                  text-blue-700 dark:text-blue-300"
                >
                  <ShoppingBag size={21} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-widest
                    font-semibold text-blue-600 dark:text-blue-400"
                  >
                    Shop by category
                  </p>

                  <h2 className="text-lg sm:text-xl font-bold truncate">
                    {category.name}
                  </h2>

                  <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                    {category.products.length}{" "}
                    {category.products.length === 1 ? "product" : "products"}
                  </p>
                </div>
              </div>

              <Link
                to={`/products?category=${encodeURIComponent(category.name)}`}
                className="inline-flex items-center justify-center gap-2
                  self-start sm:self-auto flex-shrink-0
                  px-4 py-2.5 rounded-xl
                  bg-gray-100 dark:bg-gray-700
                  text-gray-800 dark:text-gray-100
                  text-sm font-semibold
                  hover:bg-blue-600 hover:text-white
                  dark:hover:bg-blue-600
                  transition-all duration-200"
              >
                View All
                <ArrowRight size={16} />
              </Link>
            </div>

            {/* Product grid */}
            {category.products.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3
                xl:grid-cols-4 2xl:grid-cols-5
                gap-3 sm:gap-4 lg:gap-5
                p-3 sm:p-5 lg:p-6"
              >
                {category.products.map((product) => (
                  <div
                    key={product.id}
                    className="min-w-0"
                  >
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
                No products in this category yet.
              </p>
            )}
          </section>
        ))}
      </div>
    </main>
  );
}

export default memo(HomeProductsPage);
