import { Link } from "react-router-dom";
import { useContext, useState } from "react";
import { FaStar } from "react-icons/fa";
import { FiShoppingCart } from "react-icons/fi";
import { CartContext } from "../../context/CartContext";
import { useNotification } from "../../context/NotificationContext";
import { useAuth } from "../../context/AuthContext";
import LoginPromptModal from "../ui/LoginPromptModal";
import getImageUrl from "../../utils/getImageUrl";

/**
 * CompactProductCard
 * Fixed-width, dense marketplace-style card for horizontal scroll rows.
 * Left-aligned content, no excess whitespace.
 */
export default function CompactProductCard({ product }) {
  const { addToCart } = useContext(CartContext);
  const { notify } = useNotification();
  const { isAuthenticated } = useAuth();
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  const isOut = product.stockStatus === "out";

  /* Price logic */
  const effectivePrice =
    product.salePrice && product.salePrice < product.price
      ? product.salePrice
      : product.sale > 0
        ? Math.round(product.price * (1 - product.sale / 100))
        : product.price;
  const hasDiscount = effectivePrice < product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - effectivePrice) / product.price) * 100)
    : 0;

  const imageSrc = getImageUrl(product.image, product.imageUrl);

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (isOut) return;
    if (!isAuthenticated) {
      setShowLoginPrompt(true);
      return;
    }
    addToCart(product);
    notify("success", `"${product.name}" added to cart`);
  };

  return (
    <>
      <Link
        to={`/product/${product._id}`}
        className={`shrink-0 w-[165px] flex flex-col bg-white border border-[#EEF1F5] rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] overflow-hidden
          hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 relative group
          ${isOut ? "opacity-70" : ""}`}
      >
        {/* Discount badge */}
        {hasDiscount && !isOut && (
          <span className="absolute top-1.5 left-1.5 z-10 bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded leading-none">
            {discountPct}% off
          </span>
        )}
        {isOut && (
          <span className="absolute top-1.5 left-1.5 z-10 bg-slate-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded leading-none">
            Out of Stock
          </span>
        )}

        {/* Image */}
        <div className="w-full h-[150px] bg-white flex items-center justify-center overflow-hidden">
          <img
            src={imageSrc}
            alt={product.name}
            loading="lazy"
            className="max-w-[80%] max-h-[80%] object-contain group-hover:scale-105 transition-transform duration-300"
          />
        </div>

        {/* Content */}
        <div className="p-2.5 flex flex-col gap-1">
          {/* Rating — above name like Flipkart */}
          {product.rating > 0 && (
            <div className="flex items-center gap-1">
              <span className="inline-flex items-center gap-0.5 bg-green-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded leading-none">
                {product.rating.toFixed(1)} <FaStar size={8} />
              </span>
              {product.reviewsCount > 0 && (
                <span className="text-[10px] text-slate-400">
                  ({product.reviewsCount.toLocaleString("en-IN")})
                </span>
              )}
            </div>
          )}

          {/* Name */}
          <p className="text-[12px] font-medium text-slate-800 line-clamp-2 leading-tight min-h-[32px]">
            {product.name}
          </p>

          {/* Price row */}
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-[13px] font-bold text-slate-900">
              ₹{effectivePrice.toLocaleString("en-IN")}
            </span>
            {hasDiscount && (
              <>
                <span className="text-[11px] text-slate-400 line-through">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
                <span className="text-[10px] font-semibold text-emerald-600">
                  {discountPct}% off
                </span>
              </>
            )}
          </div>

          {/* Free delivery */}
          {!isOut && (
            <p className="text-[10px] text-blue-600 font-medium leading-none">
              Free Delivery
            </p>
          )}
        </div>

        {/* Add to Cart button — bottom bar */}
        <button
          onClick={handleAddToCart}
          disabled={isOut}
          className={`flex items-center justify-center gap-1.5 w-full py-1.5 text-[11px] font-semibold transition-all duration-200
            ${
              isOut
                ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                : "bg-blue-50 text-blue-700 hover:bg-blue-500 hover:text-white"
            }`}
        >
          <FiShoppingCart size={11} />
          {isOut ? "Unavailable" : "Add to Cart"}
        </button>
      </Link>

      <LoginPromptModal
        open={showLoginPrompt}
        onClose={() => setShowLoginPrompt(false)}
      />
    </>
  );
}
