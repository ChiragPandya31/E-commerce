import { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Search,
  ChevronRight,
  SlidersHorizontal,
  Package,
  X,
} from "lucide-react";
import { getCategories } from "../services/category.service";
import { getProducts } from "../services/product.service";
import ProductCard from "../components/product/ProductCard";
import ProductSkeleton from "../components/product/ProductSkeleton";
import Pagination from "../components/ui/Pagination";

const ITEMS_PER_PAGE = 12;

export default function CategoryProducts() {
  const { slug } = useParams();

  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  /* Filter state */
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  /* load */
  useEffect(() => {
    setLoading(true);
    setPage(1);
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    setOnSaleOnly(false);

    Promise.all([getCategories(), getProducts()])
      .then(([catRes, prodRes]) => {
        const cats = Array.isArray(catRes.data) ? catRes.data : [];
        const cat = cats.find((c) => c.slug === slug);
        setCategory(cat || null);

        const all = Array.isArray(prodRes.data) ? prodRes.data : [];
        const filtered = cat
          ? all.filter(
              (p) => p.category?.slug === slug || p.category?._id === cat._id,
            )
          : [];
        setProducts(filtered);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  /* price range for the slider max */
  const maxProductPrice = useMemo(
    () => products.reduce((mx, p) => Math.max(mx, p.price), 0),
    [products],
  );

  /* apply all filters */
  const filtered = useMemo(() => {
    let list = [...products];

    if (search.trim()) {
      list = list.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase()),
      );
    }
    if (inStockOnly) {
      list = list.filter((p) => p.stockStatus !== "out");
    }
    if (onSaleOnly) {
      list = list.filter(
        (p) => (p.salePrice && p.salePrice < p.price) || p.sale > 0,
      );
    }
    if (minPrice !== "") {
      list = list.filter((p) => p.price >= Number(minPrice));
    }
    if (maxPrice !== "") {
      list = list.filter((p) => p.price <= Number(maxPrice));
    }

    list.sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "az") return a.name.localeCompare(b.name);
      if (sort === "sale")
        return (
          (b.salePrice ? (b.price - b.salePrice) / b.price : b.sale / 100) -
          (a.salePrice ? (a.price - a.salePrice) / a.price : a.sale / 100)
        );
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
    return list;
  }, [products, search, sort, inStockOnly, onSaleOnly, minPrice, maxPrice]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );

  const resetFilters = () => {
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    setOnSaleOnly(false);
    setSearch("");
    setSort("newest");
    setPage(1);
  };

  const activeFilterCount = [
    inStockOnly,
    onSaleOnly,
    minPrice !== "",
    maxPrice !== "",
  ].filter(Boolean).length;

  /* ── FILTER SIDEBAR ── */
  const FilterPanel = () => (
    <div className="space-y-6">
      {/* Price Range */}
      <div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
          Price Range
        </h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
            className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <span className="text-slate-300 shrink-0">—</span>
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        {maxProductPrice > 0 && (
          <p className="text-[10px] text-slate-400 mt-1">
            Up to ₹{maxProductPrice.toLocaleString("en-IN")}
          </p>
        )}
      </div>

      {/* Availability */}
      <div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
          Availability
        </h3>
        <label className="flex items-center gap-2 cursor-pointer group">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => {
              setInStockOnly(e.target.checked);
              setPage(1);
            }}
            className="w-4 h-4 accent-blue-600"
          />
          <span className="text-sm text-slate-700 group-hover:text-blue-600 transition">
            In Stock only
          </span>
        </label>
      </div>

      {/* Offers */}
      <div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
          Offers
        </h3>
        <label className="flex items-center gap-2 cursor-pointer group">
          <input
            type="checkbox"
            checked={onSaleOnly}
            onChange={(e) => {
              setOnSaleOnly(e.target.checked);
              setPage(1);
            }}
            className="w-4 h-4 accent-blue-600"
          />
          <span className="text-sm text-slate-700 group-hover:text-blue-600 transition">
            On Sale
          </span>
        </label>
      </div>

      {/* Reset */}
      {activeFilterCount > 0 && (
        <button
          onClick={resetFilters}
          className="w-full text-xs font-semibold text-red-500 border border-red-200 rounded-lg py-1.5 hover:bg-red-50 transition"
        >
          Clear all filters
        </button>
      )}
    </div>
  );

  /* ── RENDER ── */
  return (
    <div className="bg-gradient-to-b from-[#FAF8F4] to-[#F3F6FB] min-h-screen">
      {/* HEADER */}
      <div className="bg-white/70 backdrop-blur-md border-b border-[#EEF1F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-xs text-slate-400 mb-3">
            <Link to="/" className="hover:text-blue-600 transition">
              Home
            </Link>
            <ChevronRight size={12} />
            <Link to="/categories" className="hover:text-blue-600 transition">
              Categories
            </Link>
            <ChevronRight size={12} />
            <span className="text-slate-700 font-semibold capitalize">
              {loading ? slug : category?.name || slug}
            </span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-slate-900 capitalize">
                {loading ? slug : category?.name || slug}
              </h1>
              {!loading && category?.description && (
                <p className="text-sm text-slate-400 mt-0.5 max-w-xl">
                  {category.description}
                </p>
              )}
              {!loading && (
                <p className="text-xs text-slate-400 mt-1">
                  {filtered.length}{" "}
                  {filtered.length === 1 ? "product" : "products"}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* mobile filter toggle */}
              <button
                className="lg:hidden flex items-center gap-1.5 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 relative"
                onClick={() => setSidebarOpen(true)}
              >
                <SlidersHorizontal size={15} /> Filters
                {activeFilterCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-blue-600 text-white rounded-full text-[9px] flex items-center justify-center font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Search */}
              <div className="relative">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  placeholder="Search…"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-sm w-44 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Sort */}
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low</option>
                <option value="price-desc">Price: High</option>
                <option value="az">A–Z</option>
                <option value="sale">Best Discount</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* BODY */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex gap-6">
          {/* ── DESKTOP SIDEBAR ── */}
          <aside className="hidden lg:block w-56 shrink-0">
            <div className="bg-white border border-[#EEF1F5] rounded-2xl p-5 shadow-sm sticky top-20">
              <div className="flex items-center justify-between mb-5">
                <span className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <SlidersHorizontal size={14} className="text-blue-600" />{" "}
                  Filters
                </span>
                {activeFilterCount > 0 && (
                  <button
                    onClick={resetFilters}
                    className="text-xs text-blue-600 font-semibold hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>
              <FilterPanel />
            </div>
          </aside>

          {/* ── MOBILE DRAWER ── */}
          {sidebarOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div
                className="absolute inset-0 bg-black/40"
                onClick={() => setSidebarOpen(false)}
              />
              <div className="absolute right-0 top-0 bottom-0 w-72 bg-white shadow-2xl p-6 overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5">
                    <SlidersHorizontal size={15} className="text-blue-600" />{" "}
                    Filters
                  </span>
                  <button onClick={() => setSidebarOpen(false)}>
                    <X
                      size={18}
                      className="text-slate-400 hover:text-slate-700"
                    />
                  </button>
                </div>
                <FilterPanel />
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="mt-6 w-full bg-blue-600 text-white font-semibold py-2.5 rounded-xl text-sm"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          )}

          {/* ── PRODUCTS ── */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                <ProductSkeleton count={12} />
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-slate-400">
                <Package size={52} className="mb-4 text-slate-200" />
                <p className="font-semibold text-base text-slate-500">
                  No products found
                </p>
                <p className="text-sm mt-1">
                  Try adjusting your filters or search.
                </p>
                <button
                  onClick={resetFilters}
                  className="mt-4 text-sm text-blue-600 font-semibold hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                  {paginated.map((p) => (
                    <ProductCard key={p._id} product={p} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="mt-8">
                    <Pagination
                      currentPage={page}
                      totalPages={totalPages}
                      onPageChange={(n) => {
                        setPage(n);
                        window.scrollTo(0, 0);
                      }}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
