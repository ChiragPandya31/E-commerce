import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, LogOut, ChevronDown } from "lucide-react";
import Modal from "./Modal";

const BASE = `${import.meta.env.VITE_API_URL}/api/products`/api";

const Topbar = () => {
  const navigate = useNavigate();
  const wrapperRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [openResults, setOpenResults] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setOpenResults(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const [products, categories, orders] = await Promise.all([
          fetch(`${BASE}/products`).then((r) => r.json()),
          fetch(`${BASE}/categories`).then((r) => r.json()),
          fetch(`${BASE}/admin/orders`, {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
            },
          }).then((r) => r.json()),
        ]);

        const q = query.toLowerCase();

        const mapped = [
          ...products
            .filter((p) => p.name.toLowerCase().includes(q))
            .slice(0, 3)
            .map((p) => ({
              label: p.name,
              type: "Product",
              path: "/admin/products",
            })),

          ...categories
            .filter((c) => c.name.toLowerCase().includes(q))
            .slice(0, 3)
            .map((c) => ({
              label: c.name,
              type: "Category",
              path: "/admin/categories",
            })),

          ...orders
            .filter((o) => o._id.toLowerCase().includes(q))
            .slice(0, 3)
            .map((o) => ({
              label: `Order #${o._id.slice(-6)}`,
              type: "Order",
              path: "/admin/orders",
            })),
        ];

        setResults(mapped);
        setOpenResults(true);
      } catch {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handleClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpenResults(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <header className="h-16 flex items-center justify-between px-8 bg-white border-b border-slate-200 sticky top-0 z-50">
      <div ref={wrapperRef} className="relative w-80">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          size={16}
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Global search..."
          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-10 pr-4 text-xs text-slate-600 focus:bg-white focus:ring-2 focus:ring-blue-500/10 outline-none"
        />

        {openResults && results.length > 0 && (
          <div className="absolute mt-2 w-full bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95">
            {results.map((r, i) => (
              <button
                key={i}
                onClick={() => {
                  navigate(r.path);
                  setOpenResults(false);
                  setQuery("");
                }}
                className="w-full px-4 py-2 text-left text-xs hover:bg-slate-50 flex justify-between"
              >
                <span className="font-medium">{r.label}</span>
                <span className="text-slate-400">{r.type}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-3 p-1 rounded-full border border-slate-100 hover:bg-slate-50"
        >
          <div className="w-20 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs uppercase">
            Admin
          </div>
          <ChevronDown
            size={14}
            className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-xl py-2">
            <button
              onClick={() => setShowLogoutModal(true)}
              className="w-full flex items-center gap-2 px-4 py-2 text-xs text-red-600 hover:bg-red-50 font-bold"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        )}
      </div>

      <Modal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={() => {
          localStorage.removeItem("adminToken");
          navigate("/admin/login");
        }}
        title="Confirm Logout"
        message="Are you sure you want to end your session?"
        confirmText="Logout"
      />
    </header>
  );
};

export default Topbar;
