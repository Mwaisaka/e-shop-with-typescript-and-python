import { useState, useEffect } from "react";
import { Product } from "../../types/product";
import { fetchRelatedProducts } from "../../api/products";
import ProductCard from "./ProductCard";

interface RelatedProductsProps {
  productId: number;
}

export default function RelatedProducts({
  productId,
}: RelatedProductsProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetchRelatedProducts(productId);

        if (isMounted) {
          const results = Array.isArray(res.data)
            ? res.data
            : res.data.results ?? [];

          setProducts(results);
        }
      } catch (err) {
        console.error("Failed to load related products:", err);

        if (isMounted) {
          setError("Unable to load related products.");
          setProducts([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, [productId]);

  if (loading) {
    return (
      <section className="mt-12">
        <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
          Related Products
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse h-72"
            />
          ))}
        </div>
      </section>
    );
  }

  if (products.length === 0 && !error) {
    return null;
  }

  return (
    <section className="mt-12 border-t border-gray-200 dark:border-gray-700 pt-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Related Products
          </h2>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            You may also like these products
          </p>
        </div>
      </div>

      {error ? (
        <p className="text-center text-red-500 py-6">{error}</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>
      )}
    </section>
  );
}
