import { Link } from "react-router-dom";
import getImageUrl from "../../utils/getImageUrl";

/** Shared discount calculator used for Best Value Deals cards */
export function calcDiscount(product) {
  if (!product) return 0;
  if (product.salePrice && product.salePrice < product.price)
    return Math.round(
      ((product.price - product.salePrice) / product.price) * 100,
    );
  if (product.sale > 0) return Math.round(product.sale);
  return 0;
}

/**
 * DealCard — vertical card for the Best Value Deals 4-column grid.
 * Larger image, name, and bold "Min. X% Off" text.
 */
export default function DealCard({ product }) {
  const img = getImageUrl(product.image, product.imageUrl);
  const discount = calcDiscount(product);
  const price =
    product.salePrice && product.salePrice < product.price
      ? product.salePrice
      : product.sale > 0
        ? Math.round(product.price * (1 - product.sale / 100))
        : product.price;

  return (
    <Link
      to={`/product/${product._id}`}
      className="bg-white rounded-xl p-3 sm:p-4 flex flex-col items-center gap-2 border border-blue-100 group hover:shadow-md transition-shadow duration-200"
    >
      {/* Product image */}
      <div className="w-full aspect-square bg-slate-50 rounded-lg overflow-hidden flex items-center justify-center">
        <img
          src={img}
          alt={product.name}
          className="w-[80%] h-[80%] object-contain transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
      </div>

      {/* Name */}
      <p className="w-full text-center text-[12px] sm:text-[13px] font-medium text-slate-800 line-clamp-2 leading-snug">
        {product.name}
      </p>

      {/* Price */}
      <div className="flex items-center gap-2 flex-wrap justify-center">
        <span className="text-[14px] font-bold text-slate-900">
          ₹{price.toLocaleString("en-IN")}
        </span>
        {discount > 0 && (
          <span className="text-[13px] font-black text-green-600">
            {discount}% Off
          </span>
        )}
      </div>
    </Link>
  );
}
