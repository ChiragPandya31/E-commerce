import { useRef } from "react";
import { Link } from "react-router-dom";
import { FiChevronRight } from "react-icons/fi";

/**
 * HorizontalScrollRow
 * Flipkart-style section: title left, single blue arrow button right.
 * Horizontal scroll container with touch support.
 */
export default function HorizontalScrollRow({
  title,
  accent = "text-blue-600",
  icon: Icon,
  viewAllTo,
  loading = false,
  skeletonCount = 6,
  SkeletonComp,
  children,
}) {
  const rowRef = useRef(null);

  const scroll = () => {
    if (!rowRef.current) return;
    rowRef.current.scrollBy({ left: 720, behavior: "smooth" });
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
        <div className="flex items-center gap-1.5">
          {Icon && <Icon size={14} className={accent} />}
          <h2 className="text-[14px] font-bold text-slate-900 tracking-tight">
            {title}
          </h2>
        </div>

        {/* Flipkart-style: single solid arrow button */}
        {viewAllTo && (
          <Link
            to={viewAllTo}
            onClick={scroll}
            className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center hover:bg-blue-700 transition shrink-0"
            aria-label={`View all ${title}`}
          >
            <FiChevronRight size={14} className="text-white" />
          </Link>
        )}
      </div>

      {/* Divider */}
      <div className="h-px bg-slate-100 mx-4" />

      {/* Scroll Row */}
      <div
        ref={rowRef}
        className="flex gap-2.5 px-4 py-3 overflow-x-auto scrollbar-hide"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        {loading ? (
          SkeletonComp ? (
            <SkeletonComp count={skeletonCount} />
          ) : null
        ) : (
          children
        )}
      </div>
    </div>
  );
}
