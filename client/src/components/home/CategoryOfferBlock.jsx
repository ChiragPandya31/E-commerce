import { Link } from "react-router-dom";
import { FiChevronRight } from "react-icons/fi";
import getImageUrl from "../../utils/getImageUrl";
import { FiChevronRight } from "react-icons/fi";

/**
 * CategoryOfferBlock
 * Flipkart "Best Value Deals" style block.
 * Light-blue bg container, headline left, 4 product tiles with image + name + discount.
 * Accepts either category-filtered OR top-discount products (fallback pool).
 */
export default function CategoryOfferBlock({
  category,
  products = [],
  fallbackProducts = [],
}) {
  /* Price helpers */
  const effectivePrice = (p) => {
    if (p.salePrice && p.salePrice < p.price) return p.salePrice;
    if (p.sale > 0) return Math.round(p.price * (1 - p.sale / 100));
    return p.price;
  };
  const discountPct = (p) => {
    const ep = effectivePrice(p);
    if (ep >= p.price) return 0;
    return Math.round(((p.price - ep) / p.price) * 100);
  };

  /* Try to get 4 products for this category; fall back to any discounted products */
  let tiles = category
    ? products.filter(
        (p) =>
          (p.category?._id && p.category._id === category._id) ||
          (p.category?.slug && p.category.slug === category.slug) ||
          (typeof p.category === "string" && p.category === category._id),
      )
    : [];

  /* If fewer than 4 from category, pad with discounted fallbacks */
  if (tiles.length < 4) {
    const existing = new Set(tiles.map((p) => p._id));
    const extras = fallbackProducts
      .filter((p) => !existing.has(p._id) && discountPct(p) > 0)
      .slice(0, 4 - tiles.length);
    tiles = [...tiles, ...extras];
  }

  tiles = tiles.slice(0, 4);
  if (tiles.length < 2) return null;

  const catName = category?.name || "Top Picks";
  const catSlug = category?.slug || "";

  return (
    <div className="bg-blue-50 border border-blue-100 rounded-xl overflow-hidden">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-blue-50">
        <h2 className="text-[15px] font-bold text-slate-900">
          Best Value Deals on <span className="text-blue-700">{catName}</span>
        </h2>
        <Link
          to={catSlug ? `/category/${catSlug}` : "/products"}
          className="w-7 h-7 rounded-full bg-slate-900 flex items-center justify-center hover:bg-blue-700 transition shrink-0"
          aria-label="View all"
        >
          <FiChevronRight size={14} className="text-white" />
        </Link>
      </div>

      {/* 4-column product tile grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 bg-white border-t border-blue-100">
        {tiles.map((p, i) => {
          const pct = discountPct(p);
          const img = getImageUrl(p.image, p.imageUrl);
          return (
            <Link
              key={p._id}
              to={`/product/${p._id}`}
              className={`flex flex-col items-center gap-2 px-3 py-4 hover:bg-blue-50 transition group
                ${i < tiles.length - 1 ? "border-r border-slate-100" : ""}
                ${i === 1 && tiles.length > 2 ? "border-r border-slate-100 sm:border-r-0" : ""}
                ${i >= 2 && tiles.length === 4 ? "border-t border-slate-100 sm:border-t-0 sm:border-r border-slate-100" : ""}
              `}
            >
              {/* Tall product image */}
              <div className="w-full h-[130px] flex items-center justify-center overflow-hidden rounded bg-slate-50">
                <img
                  src={img}
                  alt={p.name}
                  loading="lazy"
                  className="max-h-[120px] max-w-full object-contain group-hover:scale-105 transition-transform duration-200"
                />
              </div>
              {/* Name */}
              <p className="text-[12px] text-slate-700 text-center line-clamp-2 leading-snug w-full">
                {p.name}
              </p>
              {/* Discount */}
              <p className="text-[12px] font-bold text-emerald-600 text-center">
                {pct > 0 ? `Min. ${pct}% Off` : "Best Price"}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
