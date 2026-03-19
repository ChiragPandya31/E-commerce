import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiArrowRightCircle,
  FiChevronRight,
} from "react-icons/fi";
import {
  FaFire,
  FaStar,
  FaBoxOpen,
  FaTag,
  FaShoppingBag,
} from "react-icons/fa";

import { getCategories } from "../services/category.service";
import {
  getMostSold,
  getTopRated,
  getTopDeals,
  getNewArrivals,
} from "../services/product.service";

import CompactProductCard from "../components/product/CompactProductCard";
import ProductSkeleton from "../components/product/ProductSkeleton";
import HeroCarousel from "../components/home/HeroCarousel";
import CategoryGrid from "../components/home/CategoryGrid";
import DealCard, { calcDiscount } from "../components/home/DealCard";
import getImageUrl from "../utils/getImageUrl";

/* 
   HorizontalSection
   Flipkart-style: title + VIEW ALL button, horizontal scroll.
 */
function HorizontalSection({
  title,
  icon: Icon,
  accent = "text-blue-600",
  to = "/products",
  loading,
  products = [],
  skeletonCount = 6,
}) {
  const ref = useRef(null);

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
          <div className="h-5 w-40 bg-slate-100 rounded animate-pulse" />
          <div className="h-7 w-20 bg-slate-100 rounded animate-pulse" />
        </div>
        <div className="flex gap-3 px-4 py-4 overflow-hidden">
          <ProductSkeleton count={skeletonCount} variant="compact" />
        </div>
      </div>
    );
  }

  if (!products.length) return null;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          {Icon && <Icon size={15} className={accent} />}
          <h2 className="text-[16px] font-bold text-slate-900">{title}</h2>
        </div>
        <Link
          to={to}
          className="text-[12px] font-bold text-white bg-blue-600 hover:bg-indigo-700 transition px-4 py-1.5 rounded"
        >
          VIEW ALL
        </Link>
      </div>

      {/* Scroll strip */}
      <div
        ref={ref}
        className="flex gap-3 px-5 py-4 overflow-x-auto scrollbar-hide"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        {products.map((p) => (
          <div key={p._id} className="shrink-0 w-[195px] h-[300px]">
            <CompactProductCard product={p} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* 
   CategoryStrip (horizontal, sticky below navbar)
   Shows above all product sections as a quick-jump bar.
 */
function CategoryStrip({ categories = [], loading = false }) {
  if (loading) {
    return (
      <div className="bg-white border-b border-slate-100 sticky top-16 z-40 shadow-sm">
        <div className="flex gap-6 px-4 py-2 overflow-x-auto scrollbar-hide max-w-[1280px] mx-auto">
          {[...Array(10)].map((_, i) => (
            <div
              key={i}
              className="shrink-0 flex flex-col items-center gap-1 w-14"
            >
              <div className="w-12 h-12 rounded-xl bg-slate-100 animate-pulse" />
              <div className="h-2 w-10 bg-slate-100 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (!categories.length) return null;
  return (
    <div className="bg-white border-b border-slate-100 sticky top-16 z-40 shadow-sm">
      <div className="flex gap-5 px-4 py-2.5 overflow-x-auto scrollbar-hide max-w-[1280px] mx-auto">
        {categories.map((cat) => {
          const img = getImageUrl(cat.image, cat.imageUrl);
          return (
            <Link
              key={cat._id}
              to={`/category/${cat.slug}`}
              className="shrink-0 flex flex-col items-center gap-1 w-14 group"
            >
              <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center overflow-hidden group-hover:border-blue-300 transition">
                {img && img !== "/placeholder.png" ? (
                  <img
                    src={img}
                    alt={cat.name}
                    className="w-9 h-9 object-contain"
                  />
                ) : (
                  <FaTag size={14} className="text-blue-400" />
                )}
              </div>
              <span className="text-[10px] font-bold text-slate-600 group-hover:text-blue-600 transition text-center line-clamp-1">
                {cat.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

/*Home — main page*/
export default function Home() {
  const [categories, setCategories] = useState([]);
  const [mostSold, setMostSold] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [topDeals, setTopDeals] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        /* ─ Fetch all in parallel; allSettled means one failure won’t kill the rest ─ */
        const [catR, soldR, ratedR, dealsR, arrR] = await Promise.allSettled([
          getCategories(),
          getMostSold(),
          getTopRated(),
          getTopDeals(),
          getNewArrivals(),
        ]);

        /* Helper — returns the data array if the call succeeded, else [] */
        const ok = (settled) =>
          settled.status === "fulfilled" ? settled.value?.data || [] : [];

        /*  Categories: NO status filter — show everything in DB  */
        setCategories(ok(catR));

        /*  Products  */
        const sold = ok(soldR);
        setMostSold(sold);

        const rated = ok(ratedR);
        setTopRated(rated);

        /* Deals: already sorted by discount % on the server */
        const deals = ok(dealsR);
        /* If top-deals returned nothing (no discounted products), show most-sold */
        setTopDeals(deals.length ? deals.slice(0, 8) : sold.slice(0, 4));

        setNewArrivals(ok(arrR));
      } catch (err) {
        console.error("[Home] unexpected error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  /*  render  */
  return (
    <div className="bg-gradient-to-b from-[#FAF8F4] to-[#F3F6FB] min-h-screen pb-10">
      {/* HERO SECTION */}
      <div className="bg-slate-50 py-3 rounded-xl">
        <div className="max-w-[1280px] mx-auto px-3 mt-4 mb-2 py-2">
          <HeroCarousel />
        </div>
      </div>

      {/* 2. CATEGORY GRID  */}
      <div className="max-w-[1280px] mx-auto px-3 mt-3 mb-10 bg-[#E7E2FF] rounded-2xl shadow-sm border border-slate-100 p-4">
        <CategoryGrid
          className="bg-white shadow-sm rounded-xl border border-slate-200 p-4 shadow-sm"
          categories={categories}
          loading={loading}
        />
      </div>

      {/* CONTENT SECTIONS  */}
      <div className="max-w-[1280px] mx-auto px-3 mt-3 flex flex-col gap-3">
        {/*  Suggested For You  */}
        <div className="bg-[#E7E2FF] rounded-2xl border border-slate-100 p-5 mt-5">
          <HorizontalSection
            title="Suggested For You"
            icon={FaFire}
            accent="text-rose-500"
            to="/products"
            loading={loading}
            products={mostSold}
          />
        </div>
        {/*  Best Value Deals ─ */}
        <div className="bg-[#def2ea] rounded-2xl border border-slate-100 p-5 mt-5">
          <div className="flex items-center justify-between mb-4">
            <h2
              className="
text-[19px] font-black tracking-tight
bg-gradient-to-r from-blue-800 via-blue-600 to-sky-500
bg-clip-text text-transparent
drop-shadow-[0_1px_1px_rgba(0,0,0,0.08)]
"
            >
              Best Value Deals
            </h2>
            <Link
              to="/products"
              className="w-8 h-8 flex items-center justify-center rounded-full bg-blue-600 hover:bg-indigo-600 transition"
            >
              <FiChevronRight size={18} className="text-white" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
            {loading
              ? [...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="h-52 sm:h-64 bg-white/60 rounded-xl animate-pulse"
                  />
                ))
              : topDeals
                  .slice(0, 4)
                  .map((p) => <DealCard key={p._id} product={p} />)}
          </div>
        </div>
        {/*  Top Rated  */}
        <div className="bg-[#E7E2FF] rounded-2xl border border-slate-100 p-5 mt-5">
          <HorizontalSection
            title="Top Rated"
            icon={FaStar}
            accent="text-amber-500"
            to="/products"
            loading={loading}
            products={topRated}
          />
        </div>

        {/*  New Arrivals - Wrap in slate-100 for layering */}
        <div className="bg-[#E7E2FF] rounded-2xl border border-slate-100 p-5 mt-5">
          <HorizontalSection
            title="New Arrivals"
            icon={FaBoxOpen}
            accent="text-indigo-500"
            to="/products"
            loading={loading}
            products={newArrivals}
          />
        </div>
      </div>
    </div>
  );
}
