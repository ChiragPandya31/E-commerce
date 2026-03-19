import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  User,
  LogOut,
  Menu,
  X,
  ChevronDown,
  LucideShoppingBag,
  Heart,
  Package,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useContext, useEffect, useRef, useState, useMemo } from "react";
import { CartContext } from "../../context/CartContext";
import { getCategories } from "../../services/category.service";
import ConfirmLogoutModal from "../ui/ConfirmLogoutModal";
import getImageUrl from "../../utils/getImageUrl";

export default function Navbar() {
  const navigate = useNavigate();
  const { user, logout, loading } = useAuth();
  const { cartItems } = useContext(CartContext);

  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [catDropOpen, setCatDropOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const menuRef = useRef(null);
  const catRef = useRef(null);

  const isAuthenticated = useMemo(() => {
    if (user) return true;
    return !!localStorage.getItem("auth");
  }, [user]);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  /* fetch categories once */
  useEffect(() => {
    getCategories()
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : [];
        setCategories(list.filter((c) => c.status === "active").slice(0, 18));
      })
      .catch(() => {});
  }, []);

  /* shadow on scroll */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* close user dropdown on outside click */
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target))
        setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* close category dropdown on outside click */
  useEffect(() => {
    const handler = (e) => {
      if (catRef.current && !catRef.current.contains(e.target))
        setCatDropOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors duration-150 ${
      isActive ? "text-blue-600" : "text-slate-600 hover:text-blue-600"
    }`;

  return (
    <>
      <nav
        className={`bg-white sticky top-0 z-50 border-b border-[#EEF1F5] transition-shadow duration-200 ${
          scrolled ? "shadow-md" : "shadow-none"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* LOGO */}
          <NavLink
            to="/"
            className="flex items-center gap-2 font-bold text-xl text-blue-600 shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center text-sm font-black">
              <LucideShoppingBag size={18} />
            </span>
            <span className="hidden sm:block">My Digi-Shop</span>
          </NavLink>

          {/* DESKTOP NAV */}
          <div className="hidden lg:flex items-center gap-6">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/products" className={navLinkClass}>
              Products
            </NavLink>

            {/* CATEGORIES DROPDOWN */}
            <div className="relative" ref={catRef}>
              <button
                onClick={() => setCatDropOpen((p) => !p)}
                className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-blue-600 transition"
              >
                Categories
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${catDropOpen ? "rotate-180" : ""}`}
                />
              </button>

              {catDropOpen && (
                <div
                  className="absolute left-0 top-full mt-2 w-[520px] bg-white border border-slate-100 rounded-2xl shadow-2xl overflow-hidden z-50"
                  style={{ maxHeight: "420px", overflowY: "auto" }}
                >
                  <div className="p-4">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
                      All Categories
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {categories.map((cat) => (
                        <Link
                          key={cat._id}
                          to={`/category/${cat.slug}`}
                          onClick={() => setCatDropOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-blue-50 transition group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden shrink-0">
                            <img
                              src={getImageUrl(cat.image, cat.imageUrl)}
                              alt=""
                              className="w-6 h-6 object-contain"
                              loading="lazy"
                            />
                          </div>
                          <span className="text-xs font-semibold text-slate-700 group-hover:text-blue-600 transition line-clamp-1">
                            {cat.name}
                          </span>
                        </Link>
                      ))}
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-100 hover:bg-blue-50">
                      <Link
                        to="/categories"
                        onClick={() => setCatDropOpen(false)}
                        className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                      >
                        View all categories
                        <ChevronDown size={11} className="-rotate-90" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
            <NavLink to="/track-order" className={navLinkClass}>
              Track Order
            </NavLink>
          </div>

          {/* RIGHT ACTIONS */}
          <div className="flex items-center gap-2 sm:gap-5 ml-auto lg:ml-0">
            {/* WISHLIST */}
            <button
              onClick={() => navigate("/wishlist")}
              className="p-2.5 rounded-xl hover:bg-rose-50 text-rose-700 hover:text-rose-500 transition-colors"
              aria-label="Wishlist"
            >
              <Heart size={20} />
            </button>

            {/* CART */}

            <button
              onClick={() => navigate("/cart")}
              className="relative p-2.5 rounded-xl hover:bg-slate-100 transition-colors"
              aria-label="Cart"
            >
              <ShoppingCart size={20} className="text-slate-700" />
              {cartCount > 0 && (
                <span className="absolute -top-0 -right-0 text-[10px] font-bold bg-green-600 text-white min-w-[18px] min-h-[18px] rounded-full flex items-center justify-center leading-none px-1">
                  {cartCount}
                </span>
              )}
            </button>

            {/* USER MENU */}
            {!loading && (
              <>
                {!isAuthenticated ? (
                  <NavLink
                    to="/login"
                    className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-xl transition"
                  >
                    Login
                  </NavLink>
                ) : (
                  <div className="relative" ref={menuRef}>
                    <button
                      onClick={() => setOpen((p) => !p)}
                      className="w-9 h-9 rounded-full border-2 border-blue-200 flex items-center justify-center bg-blue-50 hover:bg-blue-100 transition"
                    >
                      <User size={18} className="text-blue-600" />
                    </button>

                    {open && (
                      <div className="absolute right-0 mt-2 w-60 bg-white border border-slate-100 rounded-2xl shadow-xl overflow-hidden z-50">
                        <div className="px-4 py-4 bg-slate-50 border-b border-slate-100">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                              <User size={18} className="text-blue-600" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900 truncate">
                                {user?.name}
                              </p>
                              <p className="text-xs text-slate-500 truncate">
                                {user?.email}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="py-2">
                          <Link
                            to="/my-orders"
                            onClick={() => setOpen(false)}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-blue-50 transition"
                          >
                            <Package size={15} className="text-blue-500" />
                            My Orders
                          </Link>
                          <Link
                            to="/wishlist"
                            onClick={() => setOpen(false)}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-rose-50 transition"
                          >
                            <Heart size={15} className="text-rose-500" />
                            My Wishlist
                          </Link>
                        </div>
                        <button
                          onClick={() => setShowLogoutConfirm(true)}
                          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition"
                        >
                          <LogOut size={15} />
                          Sign out
                        </button>
                        <ConfirmLogoutModal
                          open={showLogoutConfirm}
                          onClose={() => setShowLogoutConfirm(false)}
                          onConfirm={() => {
                            logout();
                            setShowLogoutConfirm(false);
                            setOpen(false);
                            navigate("/login");
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {/* MOBILE HAMBURGER */}
            <button
              onClick={() => setMobileOpen((p) => !p)}
              className="lg:hidden p-2 rounded-xl hover:bg-slate-100 transition"
              aria-label="Toggle menu"
            >
              {mobileOpen ? (
                <X size={20} className="text-slate-700" />
              ) : (
                <Menu size={20} className="text-slate-700" />
              )}
            </button>
          </div>
        </div>

        {/* MOBILE MENU */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-100 bg-white px-4 pb-4 pt-3 space-y-1">
            {[
              { to: "/", label: "Home", end: true },
              { to: "/products", label: "Products" },
              { to: "/categories", label: "All Categories" },
              { to: "/about", label: "About" },
              { to: "/contact", label: "Contact" },
              { to: "/track-order", label: "Track Order" },
              { to: "/my-orders", label: "My Orders" },
              { to: "/wishlist", label: "My Wishlist" },
            ].map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-50 text-blue-600"
                      : "text-slate-600 hover:bg-slate-50"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            {/* mobile category list */}
            {categories.length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-1">
                  Categories
                </p>
                {categories.slice(0, 8).map((cat) => (
                  <NavLink
                    key={cat._id}
                    to={`/category/${cat.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition ${
                        isActive
                          ? "bg-blue-50 text-blue-600"
                          : "text-slate-600 hover:bg-slate-50"
                      }`
                    }
                  >
                    <div className="w-5 h-5 rounded bg-slate-100 overflow-hidden flex items-center justify-center shrink-0">
                      <img
                        src={getImageUrl(cat.image, cat.imageUrl)}
                        alt=""
                        className="w-4 h-4 object-contain"
                      />
                    </div>
                    {cat.name}
                  </NavLink>
                ))}
              </div>
            )}
            {!isAuthenticated && (
              <NavLink
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-blue-600 hover:bg-blue-50 transition"
              >
                Login
              </NavLink>
            )}
          </div>
        )}
      </nav>
    </>
  );
}
