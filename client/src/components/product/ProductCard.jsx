import { Link } from "react-router-dom";
import { ShoppingCart, Tag, Star } from "lucide-react";
import getImageUrl from "../../utils/getImageUrl";
import { useContext, useState } from "react";
import { CartContext } from "../../context/CartContext";
import { useNotification } from "../../context/NotificationContext";
import { useAuth } from "../../context/AuthContext";
import LoginPromptModal from "../ui/LoginPromptModal";

export default function ProductCard({ product }) {
  const { addToCart } = useContext(CartContext);
  const { notify } = useNotification();
  const { isAuthenticated } = useAuth();
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  const isOut = product.stockStatus === "out";
  const isLow = product.stockStatus === "low";

  /* Price logic — prefer salePrice, fallback to sale % */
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

  const handleAddToCart = () => {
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
      <div
        className={`bg-white border border-[#EEF1F5] rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col
          hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 relative group
          ${isOut ? "opacity-80" : ""}`}
      >
        {/* BADGES */}
        <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1.5">
          {isOut && <span className="badge-out-stock">Out of Stock</span>}
          {isLow && !isOut && (
            <span className="badge-low-stock">Low Stock</span>
          )}
          {hasDiscount && !isOut && (
            <span className="badge-sale">{discountPct}% OFF</span>
          )}
        </div>

        {/* IMAGE */}
        <Link to={`/product/${product._id}`} className="block">
          <div className="w-full h-52 bg-white overflow-hidden flex items-center justify-center img-hover-zoom">
            <img
              src={imageSrc}
              alt={product.name}
              loading="lazy"
              className="max-w-[85%] max-h-[85%] object-contain"
            />
          </div>
        </Link>

        {/* CONTENT */}
        <div className="flex flex-col flex-1 p-4">
          {/* CATEGORY */}
          {product.category?.name && (
            <p className="text-[11px] font-semibold text-blue-500 uppercase tracking-wide mb-1 flex items-center gap-1">
              <Tag size={10} />
              {product.category.name}
            </p>
          )}

          {/* BRAND */}
          {product.brand && (
            <p className="text-[11px] text-slate-400 italic mb-0.5">
              {product.brand}
            </p>
          )}

          {/* NAME */}
          <Link to={`/product/${product._id}`}>
            <h3 className="font-semibold text-sm text-slate-800 line-clamp-2 min-h-[40px] leading-snug hover:text-blue-600 transition">
              {product.name}
            </h3>
          </Link>

          {/* RATING */}
          {product.rating > 0 && (
            <div className="flex items-center gap-1 mt-1.5">
              <span className="inline-flex items-center gap-0.5 bg-green-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                {product.rating.toFixed(1)}{" "}
                <Star size={9} className="fill-white" />
              </span>
              {product.reviewsCount > 0 && (
                <span className="text-[10px] text-slate-400">
                  ({product.reviewsCount.toLocaleString("en-IN")})
                </span>
              )}
            </div>
          )}

          {/* PRICE + CART */}
          <div className="mt-auto pt-4 flex items-end justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-base font-bold text-slate-900">
                  ₹{effectivePrice}
                </span>
                {hasDiscount && (
                  <span className="text-xs text-slate-400 line-through">
                    ₹{product.price}
                  </span>
                )}
              </div>
              {hasDiscount && (
                <p className="text-[11px] text-emerald-600 font-medium">
                  Save ₹{product.price - effectivePrice}
                </p>
              )}
            </div>

            <button
              onClick={handleAddToCart}
              disabled={isOut}
              className={`shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200
                ${
                  isOut
                    ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                    : "bg-blue-500 text-white hover:bg-blue-500 shadow-sm active:scale-95"
                }`}
              title={isOut ? "Out of Stock" : "Add to cart"}
            >
              <ShoppingCart size={14} />
              {isOut ? "N/A" : "Add"}
            </button>
          </div>
        </div>
      </div>

      <LoginPromptModal
        open={showLoginPrompt}
        onClose={() => setShowLoginPrompt(false)}
      />
    </>
  );
}
