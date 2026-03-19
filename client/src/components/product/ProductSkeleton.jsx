export default function ProductSkeleton({ count = 4, variant = "grid" }) {
  if (variant === "compact") {
    return (
      <>
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="shrink-0 w-[165px] flex flex-col rounded-lg overflow-hidden border border-slate-100"
          >
            <div className="skeleton h-[150px] w-full" />
            <div className="p-2.5 space-y-2">
              <div className="skeleton h-3 w-4/5 rounded" />
              <div className="skeleton h-3 w-3/5 rounded" />
              <div className="skeleton h-3.5 w-2/5 rounded" />
              <div className="skeleton h-2 w-1/3 rounded" />
            </div>
            <div className="skeleton h-7 w-full rounded-none" />
          </div>
        ))}
      </>
    );
  }

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white border border-slate-100 rounded-2xl overflow-hidden"
        >
          {/* IMAGE */}
          <div className="skeleton h-52 w-full" />

          {/* CONTENT */}
          <div className="p-4 space-y-3">
            <div className="skeleton h-3 w-1/3 rounded" />
            <div className="skeleton h-4 w-4/5 rounded" />
            <div className="skeleton h-3.5 w-3/5 rounded" />
            <div className="flex items-end justify-between pt-2">
              <div className="skeleton h-5 w-20 rounded" />
              <div className="skeleton h-8 w-16 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </>
  );
}
