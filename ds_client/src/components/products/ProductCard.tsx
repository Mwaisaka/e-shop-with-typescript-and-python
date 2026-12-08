// import { Heart, ShoppingCart, Star } from "lucide-react";
// import { useState, memo } from "react";
// import { Link } from "react-router-dom";
// import { Product } from "../../types/product";
// import { useCart } from "../../context/CartContext";

// interface ProductCardProps {
//   product: Product;
//   onAddToCart?: (product: Product) => void;
//   onToggleWishlist?: (product: Product) => void;
// }

// function ProductCard({
//   product,
//   onAddToCart,
//   onToggleWishlist,
// }: ProductCardProps) {
//   const [wishListed, setWishListed] = useState(product.isWishListed ?? false);
//   const isOutOfStock = product.stock <= 0;
//   const rating = product.avg_rating ?? 0;
//   const rounded = Math.round(rating);

//   const { addToCart } = useCart();

//   const handleWishList = () => {
//     setWishListed(!wishListed);
//     onToggleWishlist?.(product);
//   };

//   return (
//     <div
//       className="relative rounded-xl p-4
//     bg-white dark:bg-gray-800
//     text-gray-900 dark:text-white
//     shadow-md dark:shadow-gray-950/20
//     transform transition-colors duration-200
//     hover:scale-[1.02]"
//     >
//       {/* Image of the product */}
//       <Link to={`/products/${product.id}/`}>
//         <img
//           src={product.image || "/placeholder.png"}
//           alt={product.name}
//           className="h-40 w-full object-cover rounded-md"
//           loading="lazy"
//         />
//         {/* Name of the product */}
//         <h3 className="font-semibold mt-2 text-gray-900 dark:text-white">{product.name}</h3>
//       </Link>

//       {/* Rating of the product */}
//       <div className="flex items-center gap-1 mt-1">
//         <div className="flex items-center gap-1 mt-1">
//           {[1, 2, 3, 4, 5].map((star) => (
//             <Star
//               key={star}
//               className={`w-4 h-4 ${
//                 star <= rounded
//                   ? "fill-yellow-400 text-yellow-400"
//                   : "text-gray-300"
//               }`}
//             />
//           ))}

//           <span className="text-xs  text-gray-500 dark:text-gray-400 ml-1">
//             ({rating.toFixed(1)} • {product.review_count ?? 0})
//           </span>
//         </div>

//         {/*Wish list icon*/}
//         <button
//           onClick={handleWishList}
//           aria-label="Add to wishlist"
//           className="relative top-1- right-1 left-4 group"
//         >
//           <Heart
//             className={`w-5 h-5 transition-transform duration-200 ease-out
//                         ${
//                           wishListed
//                             ? "fill-red-500 text-red-500 scale-125 animate-pulse"
//                             : "text-gray-400 group-hover:scale-110"
//                         }`}
//           />
//         </button>
//       </div>

//       {/* Price of the product */}
//       <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
//         Kes.{product.formatted_price || product.price}
//       </p>

//       {/* Status of the stock */}
//       {isOutOfStock ? (
//         <p className="text-sm text-red-500 mt-1">Out of Stock</p>
//       ) : (
//         <p className="text-sm text-green-600 mt-1">In Stock</p>
//       )}

//       {/* 🛒 Add to Cart */}
//       <button
//         disabled={isOutOfStock}
//         onClick={() => addToCart(product, 1)}
//         className={`
//                     mt-3 w-full flex items-center justify-center gap-2 py-2 rounded-lg transition
//                      ${
//                        isOutOfStock
//                          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
//                          : "bg-black text-white hover:bg-gray-800"
//                      }
//                     `}
//       >
//         <ShoppingCart className="w-4 h-4" />
//         {isOutOfStock ? "Unavailable" : "Add to Cart"}
//       </button>
//     </div>
//   );
// }export default memo(ProductCard);

import { Heart, ShoppingCart, Star, Check, PackageX, Tag } from "lucide-react";

import { useState, useEffect, memo } from "react";
import { Link } from "react-router-dom";

import { Product } from "../../types/product";
import { useCart } from "../../context/CartContext";

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  onToggleWishlist?: (product: Product) => void;
}

function ProductCard({
  product,
  onAddToCart,
  onToggleWishlist,
}: ProductCardProps) {
  const [wishListed, setWishListed] = useState(product.isWishListed ?? false);

  const [imageError, setImageError] = useState(false);

  const { addToCart } = useCart();

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const rating = product.avg_rating ?? 0;
  const roundedRating = Math.round(rating);
  const reviewCount = product.review_count ?? 0;

  // Discount calculations
  // Original product price
  const originalPrice = Number(product.price);

  // Actual selling price
  const sellingPrice = Number(product.discounted_price);

  // Check whether discount is active
  const hasDiscount =
    product.is_discount_active === true &&
    Number(product.discount_percentage) > 0 &&
    sellingPrice < originalPrice;

  // Discount percentage
  const discountPercentage = hasDiscount
    ? Number(product.discount_percentage)
    : 0;

  // Amount saved
  const savings = hasDiscount ? originalPrice - sellingPrice : 0;

  // Price formatter
  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      maximumFractionDigits: 2,
    }).format(price);

  // Synchronize wishlist state
  useEffect(() => {
    setWishListed(product.isWishListed ?? false);
  }, [product.id, product.isWishListed]);

  // Toggle wishlist
  const handleWishList = () => {
    const newWishlistState = !wishListed;

    setWishListed(newWishlistState);
    onToggleWishlist?.(product);
  };

  // Add to cart
  const handleAddToCart = () => {
    if (isOutOfStock) return;

    if (onAddToCart) {
      onAddToCart(product);
    } else {
      addToCart(product, 1);
    }
  };

  return (
    <article
      className="group relative flex h-full min-w-0 flex-col overflow-hidden
        rounded-2xl
        bg-white dark:bg-gray-800
        border border-gray-200 dark:border-gray-700
        shadow-sm hover:shadow-xl
        transition-all duration-300 ease-in-out"
    >
      {/* Product image */}
      <div className="relative overflow-hidden bg-gray-100 dark:bg-gray-700">
        <Link
          to={`/products/${product.id}/`}
          className="block aspect-[4/5] overflow-hidden"
          aria-label={`View ${product.name}`}
        >
          <img
            src={
              imageError || !product.image ? "/placeholder.png" : product.image
            }
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-contain
              transition-transform duration-500
              group-hover:scale-110"
          />
        </Link>

        {/* Discount badge */}
        {hasDiscount && (
          <div className="absolute top-3 left-3 z-10">
            <span
              className="inline-flex items-center gap-1
              rounded-lg px-2.5 py-1.5
              bg-red-600 text-white
              text-xs font-extrabold shadow-md"
            >
              <Tag size={12} />
              {discountPercentage}% OFF
            </span>
          </div>
        )}

        {/* Stock badge */}
        <div
          className={`absolute ${hasDiscount ? "top-12" : "top-3"} left-3 z-10`}
        >
          {isOutOfStock ? (
            <span
              className="inline-flex items-center gap-1
              rounded-full px-2.5 py-1
              bg-red-100 text-red-700
              dark:bg-red-950/80 dark:text-red-300
              text-[10px] sm:text-xs font-bold shadow-sm"
            >
              <PackageX size={12} />
              Out of Stock
            </span>
          ) : isLowStock ? (
            <span
              className="rounded-full px-2.5 py-1
              bg-orange-100 text-orange-700
              dark:bg-orange-950/80 dark:text-orange-300
              text-[10px] sm:text-xs font-bold shadow-sm"
            >
              Low Stock
            </span>
          ) : (
            <span
              className="inline-flex items-center gap-1
              rounded-full px-2.5 py-1
              bg-green-100 text-green-700
              dark:bg-green-950/80 dark:text-green-300
              text-[10px] sm:text-xs font-bold shadow-sm"
            >
              <Check size={12} />
              In Stock
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={handleWishList}
          aria-label={wishListed ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wishListed}
          className="absolute top-3 right-3 z-20
            flex items-center justify-center
            w-9 h-9 rounded-full
            bg-white/95 dark:bg-gray-900/90
            shadow-md backdrop-blur-sm
            hover:scale-110 active:scale-95
            transition-all duration-200"
        >
          <Heart
            size={19}
            className={`transition-colors duration-200 ${
              wishListed
                ? "fill-red-500 text-red-500"
                : "text-gray-500 dark:text-gray-300"
            }`}
          />
        </button>
      </div>

      {/* Product information */}
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        {/* Product name */}
        <Link
          to={`/products/${product.id}/`}
          className="font-semibold text-sm sm:text-base
            text-gray-800 dark:text-gray-100
            line-clamp-2 min-h-10
            hover:text-blue-600 dark:hover:text-blue-400
            transition-colors duration-200"
        >
          {product.name}
        </Link>

        {/* Product rating */}
        <div className="flex items-center flex-wrap gap-1 mt-2 min-h-5">
          {reviewCount > 0 ? (
            <>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={13}
                    className={
                      star <= roundedRating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300 dark:text-gray-600"
                    }
                  />
                ))}
              </div>

              <span
                className="text-[11px] sm:text-xs
                text-gray-500 dark:text-gray-400 ml-1"
              >
                {rating.toFixed(1)} ({reviewCount})
              </span>
            </>
          ) : (
            <span className="text-xs text-gray-400 dark:text-gray-500">
              No reviews yet
            </span>
          )}
        </div>

        {/* Product pricing */}
        <div className="mt-3 mb-3">
          <div className="flex items-center flex-wrap gap-x-2 gap-y-1">
            {/* Current selling price */}
            <p
              className="text-base sm:text-lg font-extrabold
              text-gray-900 dark:text-white"
            >
              {hasDiscount
                ? formatPrice(sellingPrice)
                : formatPrice(originalPrice)}
            </p>

            {/* Original price with strikethrough */}
            {hasDiscount && (
              <p className="text-xs sm:text-sm text-gray-400 dark:text-gray-500 line-through">
                {formatPrice(originalPrice)}
              </p>
            )}
          </div>

          {/* Discount percentage */}
          {hasDiscount && (
            <p className="mt-1 text-[11px] sm:text-xs font-bold text-red-600 dark:text-red-400">
              {discountPercentage}% OFF
            </p>
          )}

          {/* Amount saved */}
          {hasDiscount && (
            <p className="mt-1 text-[11px] sm:text-xs font-semibold text-green-600 dark:text-green-400">
              You save {formatPrice(savings)}
            </p>
          )}
        </div>

        {/* Add to cart */}
        <button
          type="button"
          disabled={isOutOfStock}
          onClick={handleAddToCart}
          className={`mt-auto w-full min-h-10
            flex items-center justify-center gap-2
            rounded-xl px-3 py-2.5
            text-xs sm:text-sm font-bold
            transition-all duration-200
            ${
              isOutOfStock
                ? "bg-gray-200 text-gray-400 dark:bg-gray-700 dark:text-gray-500 cursor-not-allowed"
                : "bg-gray-900 text-white hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500 active:scale-[0.97]"
            }`}
        >
          <ShoppingCart size={16} />
          {isOutOfStock ? "Unavailable" : "Add to Cart"}
        </button>
      </div>
    </article>
  );
}

export default memo(ProductCard);
