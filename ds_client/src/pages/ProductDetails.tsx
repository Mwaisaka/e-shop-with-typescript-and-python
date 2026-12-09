import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  ShoppingCart,
  Minus,
  Plus,
  Star,
  ShieldCheck,
  Truck,
  RotateCcw,
  ArrowLeft,
  Package,
  Heart,
} from "lucide-react";

import { fetchProduct } from "../api/products";
import ReviewList from "../components/reviews/ReviewList";
import { useCart } from "../context/CartContext";
import RelatedProducts from "../components/products/RelatedProducts";

import type { Product } from "../types/product";

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const { addToCart } = useCart();

  useEffect(() => {
    let isMounted = true;

    const loadProduct = async () => {
      if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
        setProduct(null);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const res = await fetchProduct(Number(id));

        if (isMounted) {
          setProduct(res.data);
          setQuantity(1);
        }
      } catch (error: any) {
        console.error(
          "Failed to fetch product:",
          error.response?.status,
          error.response?.data || error.message,
        );

        if (isMounted) setProduct(null);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-gray-600 dark:text-gray-300">
            Loading product details...
          </p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 bg-gray-50 dark:bg-gray-950">
        <Package size={55} className="text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
          Product not found
        </h2>
        <p className="text-gray-500 dark:text-gray-400 mt-2">
          Sorry, we couldn't find the product you're looking for.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl transition"
        >
          <ArrowLeft size={18} />
          Back to Shopping
        </Link>
      </div>
    );
  }

  const originalPrice = Number(product.price);
  const discountedPrice = Number(product.discounted_price);

  const hasDiscount =
    product.is_discount_active === true &&
    Number(product.discount_percentage) > 0 &&
    discountedPrice < originalPrice;

  const currentPrice = hasDiscount ? discountedPrice : originalPrice;

  const stock = Number(product.stock ?? 0);
  const inStock = stock > 0;

  const increaseQuantity = () => {
    setQuantity((prev) => Math.min(prev + 1, stock));
  };

  const decreaseQuantity = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleAddToCart = () => {
    if (!inStock) return;

    addToCart(product, quantity);
    setAdded(true);

    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-8 md:py-12 transition-colors duration-300 rounded-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-8">
          <Link to="/" className="hover:text-indigo-600 transition">
            Home
          </Link>
          <span>/</span>
          <span className="text-gray-800 dark:text-gray-200 font-medium">
            {product.name}
          </span>
        </div>

        {/* Product Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          {/* Product Image */}
          <div className="space-y-4">
            <div className="relative bg-white dark:bg-gray-900 rounded-3xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800 group">
              {hasDiscount && (
                <span className="absolute top-5 left-5 z-10 bg-red-500 text-white text-sm font-bold px-4 py-2 rounded-full shadow">
                  {product.discount_percentage}% OFF
                </span>
              )}

              <img
                src={product.image || "/placeholder.png"}
                alt={product.name}
                className="w-full h-[380px] sm:h-[500px] object-contain p-6 md:p-10 transition-transform duration-500 group-hover:scale-105"
              />

              {!inStock && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <span className="bg-white text-red-600 font-bold px-6 py-3 rounded-full">
                    OUT OF STOCK
                  </span>
                </div>
              )}
            </div>

            {/* Product Benefits */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-3 text-center">
                <Truck className="mx-auto text-indigo-600 mb-2" size={22} />
                <p className="text-xs font-medium text-gray-600 dark:text-gray-300">
                  Delivery
                </p>
              </div>

              <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-3 text-center">
                <ShieldCheck
                  className="mx-auto text-indigo-600 mb-2"
                  size={22}
                />
                <p className="text-xs font-medium text-gray-600 dark:text-gray-300">
                  Secure Payment
                </p>
              </div>

              <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-3 text-center">
                <RotateCcw className="mx-auto text-indigo-600 mb-2" size={22} />
                <p className="text-xs font-medium text-gray-600 dark:text-gray-300">
                  Easy Returns
                </p>
              </div>
            </div>
          </div>

          {/* Product Information */}
          <div className="flex flex-col">
            <span className="text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {product.category || "Nzisa Fashions Collection"}
            </span>

            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mt-3 leading-tight">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mt-4">
              <div className="flex items-center gap-1 text-amber-500">
                <Star size={18} fill="currentColor" />
                <span className="font-semibold text-gray-800 dark:text-gray-200">
                  {Number(product.avg_rating ?? 0).toFixed(1)}
                </span>
              </div>

              <span className="text-gray-400">|</span>

              <span className="text-sm text-gray-500 dark:text-gray-400">
                {product.review_count ?? 0} reviews
              </span>
            </div>

            {/* Pricing */}
            <div className="mt-7 p-5 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
              <div className="flex items-center flex-wrap gap-3">
                <span className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                  KSh {currentPrice.toLocaleString("en-KE")}
                </span>

                {hasDiscount && (
                  <span className="text-lg text-gray-400 line-through">
                    KSh {originalPrice.toLocaleString("en-KE")}
                  </span>
                )}
              </div>

              {hasDiscount && (
                <p className="text-sm text-green-600 dark:text-green-400 font-medium mt-2">
                  You save KSh{" "}
                  {(originalPrice - discountedPrice).toLocaleString("en-KE")}
                </p>
              )}

              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Inclusive of applicable taxes.
              </p>
            </div>

            {/* Description */}
            <div className="mt-7">
              <h3 className="font-semibold text-gray-900 dark:text-white text-lg mb-2">
                Product Description
              </h3>

              <p className="text-gray-600 dark:text-gray-400 leading-7 whitespace-pre-line">
                {product.description || "No product description available."}
              </p>
            </div>

            {/* Stock */}
            <div className="mt-6">
              {inStock ? (
                <p className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  In Stock ({stock} available)
                </p>
              ) : (
                <p className="text-sm text-red-500 font-semibold">
                  Currently out of stock
                </p>
              )}
            </div>

            {/* Quantity and Add to Cart */}
            <div className="mt-6 flex flex-col sm:flex-row gap-4">
              <div className="flex items-center justify-between border border-gray-300 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 px-3 py-2 w-full sm:w-36">
                <button
                  onClick={decreaseQuantity}
                  disabled={quantity <= 1 || !inStock}
                  className="p-2 text-gray-600 dark:text-gray-300 hover:text-indigo-600 disabled:opacity-40"
                  aria-label="Decrease quantity"
                >
                  <Minus size={18} />
                </button>

                <span className="font-semibold text-gray-900 dark:text-white">
                  {quantity}
                </span>

                <button
                  onClick={increaseQuantity}
                  disabled={!inStock || quantity >= stock}
                  className="p-2 text-gray-600 dark:text-gray-300 hover:text-indigo-600 disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  <Plus size={18} />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={!inStock}
                className="flex-1 flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-4 px-6 rounded-xl shadow-lg shadow-indigo-600/20 transition-all duration-300 disabled:cursor-not-allowed"
              >
                <ShoppingCart size={20} />
                {added
                  ? "Added to Cart!"
                  : inStock
                    ? "Add to Cart"
                    : "Out of Stock"}
              </button>
            </div>

            {/* Additional Information */}
            <div className="mt-6 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <Heart size={17} />
              <span>Thank you for shopping with Nzisa Fashions.</span>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <section className="mt-16 bg-white dark:bg-gray-900 rounded-3xl p-5 md:p-8 border border-gray-100 dark:border-gray-800">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Customer Reviews
          </h2>

          <ReviewList productId={product.id} />
        </section>

        {/* Related Products */}
        <section className="mt-16">
          <RelatedProducts productId={product.id} />
        </section>
      </div>
    </div>
  );
}
