import { useEffect, useState, useMemo } from "react";
import { getCategories } from "../services/category.service";
import { getProducts } from "../services/product.service";
import { Link } from "react-router-dom";
import { Search, ChevronRight, Grid3X3, Package } from "lucide-react";
import getImageUrl from "../utils/getImageUrl";

/* ── Category card skeleton ─── */
function CategorySkeleton() {
  return (
    <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden animate-pulse">
      <div className="bg-slate-100 h-44 w-full" />
      <div className="p-4 space-y-2">
        <div className="h-4 bg-slate-100 rounded w-3/4" />
        <div className="h-3 bg-slate-100 rounded w-full" />
        <div className="h-3 bg-slate-100 rounded w-2/3" />
      </div>
    </div>
  );
}

export default function ShopCategories() {
  const [categories, setCategories] = useState([]);
  const [productCounts, setProductCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    Promise.all([getCategories(), getProducts()])
      .then(([catRes, prodRes]) => {
        const active = (Array.isArray(catRes.data) ? catRes.data : []).filter(
          (c) => c.status === "active",
        );
        setCategories(active);

        const counts = {};
        const products = Array.isArray(prodRes.data) ? prodRes.data : [];
        products.forEach((p) => {
          const id = p.category?._id;
          if (id) counts[id] = (counts[id] || 0) + 1;
        });
        setProductCounts(counts);
      })
      .finally(() => setLoading(false));
  }, []);

  const visibleCategories = useMemo(() => {
    if (!search.trim()) return categories;
    return categories.filter((c) =>
      c.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [categories, search]);

  return (
    <div className="bg-gradient-to-b from-[#FAF8F4] to-[#F3F6FB] min-h-screen">
      {/* ── PAGE HEADER ── */}
      <div className="bg-white/70 backdrop-blur-md border-b border-[#EEF1F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-xs text-slate-400 mb-4">
            <Link to="/" className="hover:text-blue-600 transition">
              Home
            </Link>
            <ChevronRight size={12} />
            <span className="text-slate-700 font-semibold">All Categories</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
                <Grid3X3 size={22} className="text-blue-600" />
                Shop by Category
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                {loading
                  ? "Loading…"
                  : `${categories.length} categories available`}
              </p>
            </div>

            {/* Search bar */}
            <div className="relative sm:w-72">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search categories…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border border-[#EEF1F5] rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition bg-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── GRID ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => (
              <CategorySkeleton key={i} />
            ))}
          </div>
        ) : visibleCategories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-400">
            <Package size={52} className="mb-4 text-slate-200" />
            <p className="font-semibold text-base text-slate-500">
              No categories found
            </p>
            <p className="text-sm mt-1">Try a different search term.</p>
            <button
              onClick={() => setSearch("")}
              className="mt-4 text-sm text-blue-600 font-semibold hover:underline"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
            {visibleCategories.map((cat) => {
              const count = productCounts[cat._id] || 0;
              return (
                <Link
                  key={cat._id}
                  to={`/category/${cat.slug}`}
                  className="group bg-white border border-[#EEF1F5] rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(0,0,0,0.04)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  {/* Image */}
                  <div className="w-full h-44 bg-white relative overflow-hidden flex items-center justify-center">
                    <img
                      src={getImageUrl(cat.image, cat.imageUrl)}
                      alt={cat.name}
                      loading="lazy"
                      className="max-w-[80%] max-h-[80%] object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                    {/* product count badge */}
                    {count > 0 && (
                      <span className="absolute top-2.5 right-2.5 bg-blue-50/90 backdrop-blur text-blue-600 text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm border border-blue-100">
                        {count} {count === 1 ? "product" : "products"}
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition line-clamp-1">
                      {cat.name}
                    </h3>
                    {cat.description ? (
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {cat.description}
                      </p>
                    ) : (
                      <p className="text-xs text-blue-400 mt-1 font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                        Explore <ChevronRight size={10} />
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
