import { useEffect, useState, useContext, useRef, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";
import {
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  RotateCcw,
  Truck,
  Plus,
  Minus,
  Package,
  Check,
  X,
  Heart,
  Tag,
  ZoomIn,
  Info,
  ChevronRightCircle,
} from "lucide-react";
import { CartContext } from "../context/CartContext";
import { useNotification } from "../context/NotificationContext";
import ProductCard from "../components/product/ProductCard";
import ProductReviews from "../components/product/ProductReviews";
import { useAuth } from "../context/AuthContext";
import LoginPromptModal from "../components/ui/LoginPromptModal";
import { getWishlist, toggleWishlist } from "../services/wishlist.service";

const API = `${import.meta.env.VITE_API_URL}/api/products`/api";

/*
   STAR RATING — react-icons */
function Stars({ value = 0, size = 14 }) {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    if (value >= i)
      stars.push(<FaStar key={i} size={size} className="text-amber-400" />);
    else if (value >= i - 0.5)
      stars.push(
        <FaStarHalfAlt key={i} size={size} className="text-amber-400" />,
      );
    else
      stars.push(<FaRegStar key={i} size={size} className="text-slate-300" />);
  }
  return <span className="flex items-center gap-0.5">{stars}</span>;
}

/*
   BUILD FULL IMAGE LIST FROM PRODUCT */
function buildImages(p) {
  const list = [];
  if (p.images?.length) {
    p.images.forEach((img) => {
      const resolved = img.startsWith("http")
        ? img
        : `${API.replace("/api", "")}${img}`;
      if (!list.includes(resolved)) list.push(resolved);
    });
  }
  if (p.imageUrl?.startsWith("http") && !list.includes(p.imageUrl))
    list.push(p.imageUrl);
  if (p.image) {
    const r = p.image.startsWith("http")
      ? p.image
      : `${API.replace("/api", "")}${p.image}`;
    if (!list.includes(r)) list.push(r);
  }
  return list;
}

/*
   RATING BAR DISTRIBUTION (visual estimate) */
function ratingDistribution(avg) {
  const r = Math.min(5, Math.max(0, avg || 0));
  const base = (r - 1) / 4;
  const invert = (x) => 100 - x;
  const around = (peak, spread = 30) => {
    const d = Math.abs(peak - r);
    return Math.max(2, Math.round(Math.max(0, 100 - d * spread)));
  };
  return {
    5: around(5, 28),
    4: around(4, 25),
    3: around(3, 22),
    2: around(2, 28),
    1: around(1, 32),
  };
}

function deliveryDate(extra = 5) {
  const d = new Date();
  d.setDate(d.getDate() + extra);
  return d.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "short",
  });
}

/*
   PAGE SKELETON */
function Skeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-pulse">
      <div className="grid lg:grid-cols-[460px_1fr] gap-10">
        <div>
          <div className="bg-slate-100 h-[420px] rounded-2xl mb-3" />
          <div className="flex gap-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="w-16 h-16 bg-slate-100 rounded-lg" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className={`bg-slate-100 rounded h-${i % 3 === 0 ? "8" : "4"} w-${i % 2 === 0 ? "3/4" : "1/2"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/*
   FULLSCREEN MODAL */
function FullscreenModal({ images, start, onClose }) {
  const [idx, setIdx] = useState(start);
  const timerRef = useRef(null);

  const next = useCallback(
    () => setIdx((i) => (i + 1) % images.length),
    [images.length],
  );
  const prev = useCallback(
    () => setIdx((i) => (i - 1 + images.length) % images.length),
    [images.length],
  );

  /* keyboard */
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [next, prev, onClose]);

  /* auto slide */
  useEffect(() => {
    if (images.length < 2) return;
    timerRef.current = setInterval(next, 3500);
    return () => clearInterval(timerRef.current);
  }, [images.length, next]);

  const pause = () => clearInterval(timerRef.current);

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black/95 flex flex-col items-center justify-center"
      onClick={onClose}
    >
      {/* close */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition z-10"
      >
        <X size={20} />
      </button>

      {/* counter */}
      <p className="absolute top-4 left-4 text-white/60 text-sm font-semibold">
        {idx + 1} / {images.length}
      </p>

      {/* main image */}
      <div
        className="flex items-center justify-center w-full max-w-3xl px-16 flex-1"
        onClick={(e) => e.stopPropagation()}
        onMouseEnter={pause}
      >
        <img
          src={images[idx]}
          alt=""
          className="max-h-[70vh] max-w-full object-contain transition-opacity duration-300"
          loading="lazy"
        />
      </div>

      {/* arrows */}
      {images.length > 1 && (
        <>
          <button
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition"
            onClick={(e) => {
              e.stopPropagation();
              pause();
              prev();
            }}
          >
            <ChevronLeft size={22} />
          </button>
          <button
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition"
            onClick={(e) => {
              e.stopPropagation();
              pause();
              next();
            }}
          >
            <ChevronRight size={22} />
          </button>
        </>
      )}

      {/* thumbnail strip */}
      {images.length > 1 && (
        <div
          className="flex gap-2 pb-6 overflow-x-auto max-w-lg px-4 mt-4"
          onClick={(e) => e.stopPropagation()}
          onMouseEnter={pause}
        >
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => {
                pause();
                setIdx(i);
              }}
              className={`shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition-all ${
                i === idx
                  ? "border-white"
                  : "border-white/20 hover:border-white/50"
              }`}
            >
              <img
                src={img}
                alt=""
                className="w-full h-full object-contain bg-white/5"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/*
   SECTION DIVIDER */
const Divider = () => <hr className="border-slate-100 my-0" />;

/*
   COLLAPSIBLE SECTION */
function Collapsible({ title, icon: Icon, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <button
        className="w-full flex items-center justify-between py-4 px-0 text-left group"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="flex items-center gap-2 text-sm font-bold text-slate-900">
          {Icon && <Icon size={15} className="text-blue-600" />}
          {title}
        </span>
        {open ? (
          <ChevronUp size={16} className="text-slate-400" />
        ) : (
          <ChevronDown size={16} className="text-slate-400" />
        )}
      </button>
      {open && <div className="pb-5">{children}</div>}
    </div>
  );
}

/*
   MAIN PAGE */
export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  const { notify } = useNotification();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [images, setImages] = useState([]);
  const [mainIdx, setMainIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [modal, setModal] = useState(false);
  const [wishlist, setWishlist] = useState(false);
  const [offersOpen, setOffersOpen] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  const timerRef = useRef(null);
  const pausedRef = useRef(false);
  const thumbColRef = useRef(null);

  /*  FETCH PRODUCT  */
  useEffect(() => {
    setLoading(true);
    window.scrollTo(0, 0);
    pausedRef.current = false;

    fetch(`${API}/products/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setProduct(data);
        const imgs = buildImages(data);
        setImages(imgs);
        setMainIdx(0);
        setQty(1);

        if (data.category?._id) {
          fetch(`${API}/products`)
            .then((r) => r.json())
            .then((all) => {
              setSimilar(
                all
                  .filter(
                    (p) =>
                      p.category?._id === data.category._id &&
                      p._id !== data._id,
                  )
                  .slice(0, 10),
              );
            });
        }
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));

    // Check wishlist status
    if (isAuthenticated) {
      getWishlist()
        .then((res) => {
          const isWishlisted = res.data.some((p) => p._id === id);
          setWishlist(isWishlisted);
        })
        .catch(() => {});
    }
  }, [id, isAuthenticated]);

  /*  AUTO SLIDE  */
  const stopTimer = () => clearInterval(timerRef.current);
  const startTimer = useCallback(() => {
    stopTimer();
    if (images.length < 2) return;
    timerRef.current = setInterval(() => {
      if (!pausedRef.current) {
        setMainIdx((i) => (i + 1) % images.length);
      }
    }, 3000);
  }, [images.length]);

  useEffect(() => {
    startTimer();
    return () => stopTimer();
  }, [startTimer]);

  const handleThumbClick = (i) => {
    pausedRef.current = true;
    setMainIdx(i);
    stopTimer();
    // resume after 6s
    setTimeout(() => {
      pausedRef.current = false;
      startTimer();
    }, 6000);
    // scroll thumb into view
    thumbColRef.current?.children[i]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  };

  /*  PRICE  */
  if (loading)
    return (
      <div className="bg-white min-h-screen">
        <Skeleton />
      </div>
    );
  if (!product)
    return (
      <div className="flex flex-col items-center justify-center py-32 text-slate-400">
        <Package size={52} className="mb-4" />
        <p className="text-lg font-semibold">Product not found</p>
        <Link
          to="/products"
          className="mt-3 text-blue-600 text-sm font-semibold hover:underline"
        >
          Browse products
        </Link>
      </div>
    );

  const effectivePrice =
    product.salePrice && product.salePrice < product.price
      ? product.salePrice
      : product.sale > 0
        ? Math.round(product.price * (1 - product.sale / 100))
        : product.price;
  const hasDiscount = effectivePrice < product.price;
  const discPct = hasDiscount
    ? Math.round((1 - effectivePrice / product.price) * 100)
    : 0;
  const savings = product.price - effectivePrice;
  const outOfStock = product.stockStatus === "out" || product.quantity === 0;
  const lowStock =
    !outOfStock && (product.stockStatus === "low" || product.quantity <= 5);
  const maxQty = Math.max(1, product.quantity || 1);
  const emiMonthly = Math.round(effectivePrice / 12);
  const ratingDist = ratingDistribution(product.rating);

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      setShowLoginPrompt(true);
      return;
    }
    addToCart({ ...product, quantity: 1 }, qty);
    notify("success", `${product.name} added to cart`);
  };
  const handleBuyNow = () => {
    if (!isAuthenticated) {
      setShowLoginPrompt(true);
      return;
    }
    addToCart({ ...product, quantity: 1 }, qty);
    navigate("/checkout");
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      setShowLoginPrompt(true);
      return;
    }
    try {
      const res = await toggleWishlist(product._id);
      setWishlist(res.data.status === "added");
      notify("success", res.data.message);
    } catch (err) {
      notify("error", "Failed to update wishlist");
    }
  };

  /* RENDER */
  return (
    <div className="bg-[#F8F7F5] min-h-screen">
      {/* FULLSCREEN MODAL */}
      {modal && images.length > 0 && (
        <FullscreenModal
          images={images}
          start={mainIdx}
          onClose={() => setModal(false)}
        />
      )}

      <LoginPromptModal
        open={showLoginPrompt}
        onClose={() => setShowLoginPrompt(false)}
      />

      {/* BREADCRUMB */}
      <div className="bg-white border-b border-slate-100">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-1.5 text-xs text-slate-400 flex-wrap">
          <Link to="/" className="hover:text-blue-600">
            Home
          </Link>
          <ChevronRight size={11} />
          <Link to="/products" className="hover:text-blue-600">
            Products
          </Link>
          {product.category && (
            <>
              <ChevronRight size={11} />
              <Link
                to={`/category/${product.category.slug}`}
                className="hover:text-blue-600 capitalize"
              >
                {product.category.name}
              </Link>
            </>
          )}
          <ChevronRight size={11} />
          <span className="text-slate-600 font-medium line-clamp-1">
            {product.name}
          </span>
        </nav>
      </div>

      {/*  TWO COLUMN LAYOUT  */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid lg:grid-cols-[460px_1fr] gap-8">
          {/* LEFT — GALLERY */}
          <div className="lg:sticky lg:top-20 self-start">
            <div className="bg-white border border-[#EEF1F5] rounded-2xl shadow-sm overflow-hidden">
              <div className="flex gap-0">
                {/* Vertical thumbnail column */}
                {images.length > 1 && (
                  <div
                    ref={thumbColRef}
                    className="flex flex-col gap-2 p-3 overflow-y-auto max-h-[460px] scrollbar-hide"
                  >
                    {images.map((img, i) => (
                      <button
                        key={i}
                        onClick={() => handleThumbClick(i)}
                        className={`shrink-0 w-14 h-14 rounded-lg border-2 overflow-hidden transition-all ${
                          mainIdx === i
                            ? "border-blue-500 shadow-sm"
                            : "border-slate-100 hover:border-blue-300"
                        }`}
                      >
                        <img
                          src={img}
                          alt=""
                          className="w-full h-full object-contain p-1"
                          loading="lazy"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {/* Main image */}
                <div className="flex-1 relative">
                  <div
                    className="w-full h-[420px] flex items-center justify-center cursor-zoom-in overflow-hidden group bg-white"
                    onClick={() => {
                      pausedRef.current = true;
                      stopTimer();
                      setModal(true);
                    }}
                    onMouseEnter={() => {
                      pausedRef.current = true;
                    }}
                    onMouseLeave={() => {
                      pausedRef.current = false;
                    }}
                  >
                    {images.length > 0 ? (
                      <img
                        key={mainIdx}
                        src={images[mainIdx]}
                        alt={product.name}
                        className="max-w-full max-h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    ) : (
                      <Package size={80} className="text-slate-200" />
                    )}

                    {/* Zoom hint */}
                    <div className="absolute bottom-3 right-3 bg-black/30 text-white text-[10px] px-2 py-1 rounded-full flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                      <ZoomIn size={11} /> Click to zoom
                    </div>

                    {/* Out of stock overlay */}
                    {outOfStock && (
                      <div className="absolute inset-0 bg-white/70 flex items-center justify-center pointer-events-none">
                        <span className="bg-red-600 text-white font-bold px-6 py-2 rounded-full text-sm uppercase tracking-wide">
                          Out of Stock
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Dot indicators */}
                  {images.length > 1 && (
                    <div className="flex justify-center gap-1.5 py-2">
                      {images.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => handleThumbClick(i)}
                          className={`rounded-full transition-all ${
                            i === mainIdx
                              ? "w-5 h-1.5 bg-blue-500"
                              : "w-1.5 h-1.5 bg-slate-200 hover:bg-slate-400"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Arrow nav for mobile */}
              {images.length > 1 && (
                <div className="flex justify-between px-3 pb-3 lg:hidden">
                  <button
                    onClick={() =>
                      handleThumbClick(
                        (mainIdx - 1 + images.length) % images.length,
                      )
                    }
                    className="flex items-center gap-1 text-xs text-blue-600 font-semibold"
                  >
                    <ChevronLeft size={14} /> Prev
                  </button>
                  <button
                    onClick={() =>
                      handleThumbClick((mainIdx + 1) % images.length)
                    }
                    className="flex items-center gap-1 text-xs text-blue-600 font-semibold"
                  >
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3 mt-4">
              {[
                { icon: ShieldCheck, text: "Genuine Product" },
                { icon: RotateCcw, text: "7-Day Returns" },
                { icon: Truck, text: "Free Delivery" },
              ].map(({ icon: Icon, text }) => (
                <div
                  key={text}
                  className="bg-white border border-[#EEF1F5] rounded-2xl p-3 shadow-sm flex flex-col items-center gap-1.5 text-center"
                >
                  <Icon size={18} className="text-blue-500" />
                  <span className="text-[10px] font-semibold text-slate-500">
                    {text}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT — PRODUCT INFO */}
          <div className="space-y-0">
            <div className="bg-white border border-[#EEF1F5] rounded-2xl shadow-sm divide-y divide-[#EEF1F5] overflow-hidden">
              {/*  HEADER: brand, title, rating  */}
              <div className="p-5">
                {product.brand && (
                  <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-1.5">
                    {product.brand}
                  </p>
                )}
                <h1 className="text-xl font-bold text-slate-900 leading-snug mb-2">
                  {product.name}
                </h1>

                {product.category?.name && (
                  <Link
                    to={`/category/${product.category.slug}`}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-blue-600 mb-3 transition"
                  >
                    <Tag size={10} /> {product.category.name}
                  </Link>
                )}

                {/* Rating row */}
                {product.rating > 0 && (
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <div className="inline-flex items-center gap-1.5 bg-green-600 text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                      {product.rating.toFixed(1)}
                      <FaStar size={10} className="text-white" />
                    </div>
                    <Stars value={product.rating} size={13} />
                    {product.reviewsCount > 0 && (
                      <span className="text-sm text-slate-400">
                        {product.reviewsCount.toLocaleString("en-IN")} ratings
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/*  PRICE BLOCK  */}
              <div className="p-5">
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-3xl font-black text-slate-900">
                    ₹{effectivePrice.toLocaleString("en-IN")}
                  </span>
                  {hasDiscount && (
                    <>
                      <span className="text-lg text-slate-400 line-through">
                        ₹{product.price.toLocaleString("en-IN")}
                      </span>
                      <span className="text-base font-bold text-green-600">
                        {discPct}% off
                      </span>
                    </>
                  )}
                </div>
                {hasDiscount && (
                  <p className="text-sm text-green-600 font-semibold mt-0.5">
                    You save ₹{savings.toLocaleString("en-IN")}
                  </p>
                )}
                <p className="text-xs text-slate-400 mt-1">
                  Inclusive of all taxes
                </p>
                {effectivePrice > 3000 && (
                  <p className="text-xs text-blue-600 font-semibold mt-1">
                    EMI from ₹{emiMonthly.toLocaleString("en-IN")}/month
                  </p>
                )}
              </div>

              {/*  OFFERS  */}
              {product.highlights?.length > 0 && (
                <div className="p-5">
                  <button
                    className="flex items-center justify-between w-full"
                    onClick={() => setOffersOpen((o) => !o)}
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Info size={14} className="text-green-600" />
                      Available Offers
                      <span className="bg-green-100 text-green-700 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                        {Math.min(3, product.highlights.length)}
                      </span>
                    </div>
                    {offersOpen ? (
                      <ChevronUp size={15} className="text-slate-400" />
                    ) : (
                      <ChevronDown size={15} className="text-slate-400" />
                    )}
                  </button>

                  <ul className="mt-3 space-y-2">
                    {product.highlights
                      .slice(0, offersOpen ? product.highlights.length : 2)
                      .map((h, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-sm text-slate-700"
                        >
                          <Check
                            size={14}
                            className="text-green-500 shrink-0 mt-0.5"
                          />
                          {h}
                        </li>
                      ))}
                  </ul>
                  {product.highlights.length > 2 && (
                    <button
                      onClick={() => setOffersOpen((o) => !o)}
                      className="text-xs font-bold text-blue-600 mt-2 hover:underline"
                    >
                      {offersOpen
                        ? "Show less"
                        : `+${product.highlights.length - 2} more offers`}
                    </button>
                  )}
                </div>
              )}

              {/*  DELIVERY  */}
              <div className="p-5 space-y-3">
                <div className="flex items-start gap-2 text-sm">
                  <Truck size={15} className="text-blue-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-800">
                      Free Delivery
                    </span>
                    <span className="text-slate-500">
                      {" "}
                      by {deliveryDate(5)}
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <RotateCcw
                    size={15}
                    className="text-blue-500 shrink-0 mt-0.5"
                  />
                  <span className="text-slate-600">
                    7 days replacement & 30-day free return
                  </span>
                </div>
              </div>

              {/*  STOCK & QTY  */}
              <div className="p-5">
                {outOfStock ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-red-600 bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg">
                    Out of Stock
                  </span>
                ) : lowStock ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg">
                    Only {product.quantity} left
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-green-700 bg-green-50 border border-green-200 px-3 py-1.5 rounded-lg">
                    <Check size={13} /> In Stock
                  </span>
                )}

                {!outOfStock && (
                  <div className="flex items-center gap-3 mt-4">
                    <span className="text-sm font-semibold text-slate-500">
                      Qty:
                    </span>
                    <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden">
                      <button
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        disabled={qty <= 1}
                        className="w-9 h-9 flex items-center justify-center hover:bg-slate-100 disabled:opacity-30 transition"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-10 text-center text-sm font-bold text-slate-800">
                        {qty}
                      </span>
                      <button
                        onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                        disabled={qty >= maxQty}
                        className="w-9 h-9 flex items-center justify-center hover:bg-slate-100 disabled:opacity-30 transition"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <span className="text-xs text-slate-500">Max {maxQty}</span>
                  </div>
                )}
              </div>

              {/*  CTAs  */}
              <div className="p-5 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleBuyNow}
                  disabled={outOfStock}
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold py-3.5 rounded-xl transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed text-sm"
                >
                  Buy Now
                </button>
                <button
                  onClick={handleAddToCart}
                  disabled={outOfStock}
                  className="flex-1 border-2 border-blue-600 text-blue-600 hover:bg-blue-50 font-bold py-3.5 rounded-xl transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed text-sm"
                >
                  Add to Cart
                </button>
                <button
                  onClick={handleToggleWishlist}
                  className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center transition-all shrink-0 ${
                    wishlist
                      ? "border-rose-500 bg-rose-50 text-rose-500"
                      : "border-slate-200 text-slate-400 hover:border-rose-300 hover:text-rose-400"
                  }`}
                  title={wishlist ? "Remove from wishlist" : "Add to wishlist"}
                >
                  <Heart size={18} fill={wishlist ? "currentColor" : "none"} />
                </button>
              </div>

              {/*  SELLER  */}
              <div className="p-5">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Seller
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                    <ShieldCheck size={16} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      My Digi-Shop Official Store
                    </p>
                    <p className="text-xs text-slate-400">4.7 Seller Rating</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/*  DETAIL SECTIONS  */}
        <div className="mt-6 grid lg:grid-cols-[1fr_340px] gap-6">
          {/* LEFT — STACKED INFO SECTIONS */}
          <div className="space-y-4">
            {/* HIGHLIGHTS */}
            {product.highlights?.length > 0 && (
              <div className="bg-white border border-slate-100 rounded-2xl p-5">
                <h2 className="text-sm font-bold text-slate-900 mb-4">
                  Highlights
                </h2>
                <ul className="space-y-2.5">
                  {product.highlights.map((h, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                      <Check
                        size={15}
                        className="text-green-500 shrink-0 mt-0.5"
                      />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* DESCRIPTION */}
            {product.description && (
              <div className="bg-white border border-slate-100 rounded-2xl p-5">
                <h2 className="text-sm font-bold text-slate-900 mb-3">
                  Product Description
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            )}

            {/* SPECIFICATIONS */}
            {product.specifications?.length > 0 && (
              <div className="bg-white border border-slate-100 rounded-2xl p-5">
                <h2 className="text-sm font-bold text-slate-900 mb-4">
                  Specifications
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <tbody>
                      {product.specifications.map((s, i) => (
                        <tr
                          key={i}
                          className={i % 2 === 0 ? "bg-slate-50" : "bg-white"}
                        >
                          <td className="py-2.5 px-3 font-semibold text-slate-500 w-36 border border-slate-100 align-top">
                            {s.key}
                          </td>
                          <td className="py-2.5 px-3 text-slate-800 border border-slate-100">
                            {s.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* REVIEWS SECTION */}
            <div
              id="reviews"
              className="bg-white border border-slate-100 rounded-2xl p-5 scroll-mt-20"
            >
              <ProductReviews productId={product._id} />
            </div>

            {/* FAQ */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5">
              <h2 className="text-sm font-bold text-slate-900 mb-3">
                Frequently Asked Questions
              </h2>
              {[
                {
                  q: "Is this product covered under warranty?",
                  a: "Yes, this product comes with a standard manufacturer warranty. Please refer to the warranty card included in the box.",
                },
                {
                  q: "Can I return this product?",
                  a: "Yes, we offer 7-day replacement and 30-day returns for this product, subject to our return policy.",
                },
                {
                  q: "Is the product original and genuine?",
                  a: "All products sold on My Digi-Shop are 100% genuine and sourced directly from authorized distributors.",
                },
              ].map((faq, i) => (
                <Collapsible key={i} title={faq.q}>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {faq.a}
                  </p>
                </Collapsible>
              ))}
            </div>
          </div>

          {/* RIGHT — WARRANTY & SHIPPING SIDEBAR */}
          <div className="space-y-4">
            {/* WARRANTY */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <ShieldCheck size={15} className="text-green-600" /> Warranty
                Info
              </h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <Check size={12} className="text-green-500 shrink-0 mt-0.5" />{" "}
                  Standard manufacturer warranty included
                </li>
                <li className="flex items-start gap-2">
                  <Check size={12} className="text-green-500 shrink-0 mt-0.5" />{" "}
                  Covers manufacturing defects
                </li>
                <li className="flex items-start gap-2">
                  <Check size={12} className="text-green-500 shrink-0 mt-0.5" />{" "}
                  Warranty card provided in box
                </li>
                <li className="flex items-start gap-2">
                  <X size={12} className="text-red-400 shrink-0 mt-0.5" />{" "}
                  Physical damage not covered
                </li>
              </ul>
            </div>

            {/* RETURNS */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <RotateCcw size={15} className="text-blue-600" /> Returns &amp;
                Replacement
              </h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <Check size={12} className="text-green-500 shrink-0 mt-0.5" />{" "}
                  7-Day Replacement Policy
                </li>
                <li className="flex items-start gap-2">
                  <Check size={12} className="text-green-500 shrink-0 mt-0.5" />{" "}
                  30-Day Easy Returns
                </li>
                <li className="flex items-start gap-2">
                  <Check size={12} className="text-green-500 shrink-0 mt-0.5" />{" "}
                  Original packaging required
                </li>
                <li className="flex items-start gap-2">
                  <Check size={12} className="text-green-500 shrink-0 mt-0.5" />{" "}
                  No questions asked for defective products
                </li>
              </ul>
            </div>

            {/* SHIPPING */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Truck size={15} className="text-blue-600" /> Shipping Info
              </h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex gap-2">
                  <Check size={12} className="text-green-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Free Delivery</strong> — Arrives by{" "}
                    {deliveryDate(5)}
                  </span>
                </li>
                <li className="flex gap-2">
                  <Check size={12} className="text-green-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Express</strong> — Arrives by {deliveryDate(2)}{" "}
                    (+₹99)
                  </span>
                </li>
                <li className="flex gap-2">
                  <Check size={12} className="text-green-500 shrink-0 mt-0.5" />{" "}
                  Pan-India delivery available
                </li>
                <li className="flex gap-2">
                  <Check size={12} className="text-green-500 shrink-0 mt-0.5" />{" "}
                  Fully tracked shipment
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* SIMILAR PRODUCTS — HORIZONTAL SCROLL */}
        {similar.length > 0 && (
          <div className="mt-6 bg-[#def2ea] border border-slate-100 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900">
                Similar Products
              </h2>
              {product.category?.slug && (
                <Link
                  to={`/category/${product.category.slug}`}
                  className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  View all <ChevronRight size={13} />
                </Link>
              )}
            </div>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
              {similar.map((p) => (
                <div key={p._id} className="w-64 shrink-0">
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
