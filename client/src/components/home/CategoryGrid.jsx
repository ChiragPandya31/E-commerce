import { FaTag } from "react-icons/fa";
import { FiGrid } from "react-icons/fi";
import getImageUrl from "../../utils/getImageUrl";
import { Link } from "react-router-dom";

/**
 * CategoryGrid — full grid of all categories, no horizontal scroll.
 * Matches Flipkart's category section visually.
 */
export default function CategoryGrid({
  categories = [],
  loading = false,
  className = "",
}) {
  if (loading) {
    return (
      <div
        className={`bg-white shadow-sm rounded-2xl border border-[#EEF1F5] px-4 py-6 ${className}`}
      >
        <div className="max-w-[1280px] mx-auto grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-x-4 gap-y-5">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 animate-pulse" />
              <div className="h-2.5 w-12 bg-slate-100 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* Show a placeholder row if no categories loaded yet */
  if (!categories.length) return null;

  return (
    <div
      className={`bg-white shadow-sm rounded-2xl border border-[#EEF1F5] px-4 py-6 ${className}`}
    >
      <div className="max-w-[1280px] mx-auto grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-x-4 gap-y-5">
        {categories.map((cat) => {
          const img = getImageUrl(cat.image, cat.imageUrl);
          return (
            <Link
              key={cat._id}
              to={`/category/${cat.slug}`}
              className="flex flex-col items-center gap-2 group"
            >
              {/* Rounded-square icon box */}
              <div className="w-16 h-16 rounded-2xl bg-[#F6F9FF] border border-blue-50 flex items-center justify-center overflow-hidden transition-all duration-300 group-hover:scale-110 group-hover:bg-blue-50 group-hover:border-blue-300 group-hover:shadow-md">
                {img && img !== "/placeholder.png" ? (
                  <img
                    src={img}
                    alt={cat.name}
                    className="w-10 h-10 object-contain"
                  />
                ) : (
                  <FaTag size={18} className="text-blue-400" />
                )}
              </div>
              <span className="text-[11px] sm:text-[12px] font-bold text-slate-700 text-center line-clamp-2 leading-tight">
                {cat.name}
              </span>
            </Link>
          );
        })}

        {/* View All Option */}
        <Link
          to="/categories"
          className="flex flex-col items-center gap-2 group"
        >
          <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden transition-all duration-300 group-hover:scale-110 group-hover:bg-blue-600 group-hover:border-blue-600 group-hover:shadow-lg group-hover:shadow-blue-200">
            <FiGrid
              size={22}
              className="text-slate-400 group-hover:text-white transition-colors duration-300"
            />
          </div>
          <span className="text-[11px] sm:text-[12px] font-bold text-slate-700 text-center leading-tight">
            View All
          </span>
        </Link>
      </div>
    </div>
  );
}
