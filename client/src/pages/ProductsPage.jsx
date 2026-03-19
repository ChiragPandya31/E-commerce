import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getProducts } from "../services/product.service";
import ProductCard from "../components/product/ProductCard";
import Pagination from "../components/ui/Pagination";
import { Search, SlidersHorizontal, Package, ChevronDown } from "lucide-react";

const ITEMS_PER_PAGE = 8;

function ProductSkeleton() {
  return (
    <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden">
      <div className="skeleton h-52 w-full" />
      <div className="p-4 space-y-2">
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
        <div className="skeleton h-5 w-1/3 rounded mt-3" />
      </div>
    </div>
  );
}

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
            
  const [searchParams, setSearchParams] = useSearchParams();
  const navbarSearch = searchParams.get("search") || "";

  const [query, setQuery] = useState(() => navbarSearch);
  const [sort, setSort] = useState(() => searchParams.get("sort") || "newest");
  const [page, setPage] = useState(() => Number(searchParams.get("page")) || 1);

  // Sync state → URL
  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    if (page > 1) params.set("page", page);
    else params.delete("page");
    if (sort && sort !== "newest") params.set("sort", sort);
    else params.delete("sort");
    setSearchParams(params, { replace: true });
  }, [page, sort]);

  useEffect(() => {
    getProducts()
      .then((res) => setProducts(res.data))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setQuery(navbarSearch);
    setPage(1);
  }, [navbarSearch]);

  const filtered = useMemo(() => {
    let list = [...products];

    if (query.trim()) {
      list = list.filter((p) =>
        p.name.toLowerCase().includes(query.toLowerCase()),
      );
    }

    if (sort === "low")
      list.sort((a, b) => (a.salePrice ?? a.price) - (b.salePrice ?? b.price));
    else if (sort === "high")
      list.sort((a, b) => (b.salePrice ?? b.price) - (a.salePrice ?? a.price));
    else if (sort === "deals")
      list = list.filter((p) => p.salePrice && p.salePrice < p.price);
    else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return list;
  }, [products, query, sort]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );

  useEffect(() => {
    setPage(1);
  }, [query, sort]);

  return (
    <div className="bg-gradient-to-b from-[#FAF8F4] to-[#F3F6FB] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* PAGE HEADER */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            {query.trim() ? `Results for "${query}"` : "All Products"}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {loading
              ? "Loading…"
              : `${filtered.length} product${filtered.length !== 1 ? "s" : ""} found`}
          </p>
        </div>

        {/* SEARCH + SORT BAR */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products…"
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 bg-white rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            />
          </div>

          {/* Sort */}
          <div className="relative">
            <SlidersHorizontal
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="pl-9 pr-8 py-2.5 border border-slate-200 bg-white rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition appearance-none cursor-pointer font-medium text-slate-700"
            >
              <option value="newest">Newest First</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
              <option value="deals">On Sale</option>
            </select>
            <ChevronDown
              size={14}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
          </div>
        </div>

        {/* PRODUCT GRID */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        ) : paginated.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Package size={52} className="text-slate-200 mb-5" />
            <p className="text-lg font-semibold text-slate-500">
              No products found
            </p>
            <p className="text-sm text-slate-400 mt-1">
              {query
                ? `No results for "${query}". Try a different keyword.`
                : "No products available in this filter."}
            </p>
            {query && (
              <button
                onClick={() => setQuery("")}
                className="mt-5 text-sm text-blue-600 hover:text-blue-700 font-semibold"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
            {paginated.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}

        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
