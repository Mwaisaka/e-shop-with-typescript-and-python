import { useState, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { AlertCircle, PackageOpen } from "lucide-react";

import ProductCard from "../components/products/ProductCard";
import { searchProducts } from "../api/products";
import { useSearchQuery } from "../hooks/useSearchQuery";

export default function Products() {
  const {
    q,
    category,
    max_price,
    rating,
    page,
    setQuery,
  } = useSearchQuery();

  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalPages, setTotalPages] = useState(1);

  const location = useLocation();

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      setError("");

      try {
        const filters: {
          page: number;
          q?: string;
          category?: string;
          max_price?: number;
          rating?: number;
        } = { page };

        if (q.trim()) filters.q = q;

        if (
          category &&
          category !== "undefined" &&
          category !== "null"
        ) {
          filters.category = category;
        }

        if (max_price !== 500000) {
          filters.max_price = max_price;
        }

        if (rating > 0) {
          filters.rating = rating;
        }

        console.log("Product filters:", filters);

        const res = await searchProducts(filters);

        console.log("Products API response:", res.data);

        // Supports both paginated and non-paginated responses.
        const results = Array.isArray(res.data)
          ? res.data
          : res.data.results ?? [];

        const count = Array.isArray(res.data)
          ? results.length
          : res.data.count ?? results.length;

        if (isMounted) {
          setProducts(results);
          setTotalPages(Math.max(1, Math.ceil(count / 8)));
        }

      } catch (err: any) {
        console.error(
          "Failed to fetch products:",
          err.response?.status,
          err.response?.data || err.message
        );

        if (isMounted) {
          setProducts([]);
          setTotalPages(1);
          setError(
            err.response?.status === 404
              ? "The products API endpoint was not found. Please check your API URL."
              : "Unable to load products. Please try again."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [q, category, max_price, rating, page]);

  useEffect(() => {
    if (!loading && location.hash) {
      const timeout = setTimeout(() => {
        const element = document.querySelector(location.hash);

        element?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);

      return () => clearTimeout(timeout);
    }
  }, [location, loading]);

  if (loading) {
    return (
      <div className="min-h-[300px] flex items-center justify-center">
        <p className="text-gray-600 dark:text-gray-300 animate-pulse">
          Loading products...
        </p>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 py-8 m-3 bg-gray-300 dark:bg-gray-900 rounded-xl">

      {/* Header */}
      <div
        id="products-section"
        className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8 "
      >
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            {q
              ? `Search results for "${q}"`
              : category
                ?  `${category}`
                : "All Products"}
          </h1>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            {products.length} products on this page
          </p>
        </div>

        <Link
          to="/#products"
          className="px-5 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-indigo-600 hover:text-white transition"
        >
          Back to Home ←
        </Link>
      </div>

      {/* API Error */}
      {error ? (
        <div className="py-12 text-center rounded-2xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900">
          <AlertCircle
            size={45}
            className="mx-auto text-red-500 mb-4"
          />

          <h2 className="text-lg font-bold text-red-600">
            Unable to load products
          </h2>

          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            {error}
          </p>

          <button
            onClick={() => setQuery("page", 1)}
            className="mt-5 px-5 py-2 rounded-lg bg-indigo-600 text-white"
          >
            Try Again
          </button>
        </div>
      ) : products.length === 0 ? (

        /* Empty State */
        <div className="py-16 text-center rounded-2xl bg-gray-50 dark:bg-gray-800">
          <PackageOpen
            size={50}
            className="mx-auto text-gray-400 mb-4"
          />

          <h2 className="text-xl font-bold text-gray-800 dark:text-white">
            No products found
          </h2>

          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Try changing your search or category filters.
          </p>

          <button
            onClick={() => {
              setQuery("category", "");
              setQuery("q", "");
            }}
            className="mt-5 px-5 py-2 rounded-lg bg-indigo-600 text-white"
          >
            Clear Filters
          </button>
        </div>

      ) : (

        <>
          {/* Product Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-center gap-3 mt-10 flex-wrap">

            <button
              disabled={page <= 1}
              onClick={() => setQuery("page", 1)}
              className="px-4 py-2 border rounded-lg disabled:opacity-40 dark:border-gray-700"
            >
              First
            </button>

            <button
              disabled={page <= 1}
              onClick={() => setQuery("page", page - 1)}
              className="px-4 py-2 border rounded-lg disabled:opacity-40 dark:border-gray-700"
            >
              Previous
            </button>

            <span className="px-3 py-2 text-sm text-gray-700 dark:text-gray-300">
              Page {page} of {totalPages}
            </span>

            <button
              disabled={page >= totalPages}
              onClick={() => setQuery("page", page + 1)}
              className="px-4 py-2 border rounded-lg disabled:opacity-40 dark:border-gray-700"
            >
              Next
            </button>

            <button
              disabled={page >= totalPages}
              onClick={() => setQuery("page", totalPages)}
              className="px-4 py-2 border rounded-lg disabled:opacity-40 dark:border-gray-700"
            >
              Last
            </button>

          </div>
        </>
      )}
    </main>
  );
}
