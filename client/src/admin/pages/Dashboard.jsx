import React, { useEffect, useState } from "react";
import { adminApi } from "../services/adminApi";
import {
  TrendingUp,
  ShoppingBag,
  Layers,
  DollarSign,
  ArrowUpRight,
  AlertCircle,
  ChevronRight,
  Sparkles,
  Trash2,
  CheckCircle2,
  Loader2,
} from "lucide-react";

const API = `${import.meta.env.VITE_API_URL}/api/products/api/admin`;

const Dashboard = () => {
  const [stats, setStats] = useState({ pCount: 0, cCount: 0, revenue: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [genResult, setGenResult] = useState(null); // { type: 'success'|'error', message }

  // Synchronize with MongoDB and calculate Revenue
  useEffect(() => {
    const syncFinancialMetrics = async () => {
      try {
        setLoading(true);
        const [products, categories, ordersRes] = await Promise.all([
          adminApi.getProducts(),
          adminApi.getCategories(),
          fetch(
            `${import.meta.env.VITE_API_URL}/api/products/api/admin/orders`,
            {
              headers: {
                Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
              },
            },
          ).then((r) => r.json()),
        ]);

        // Dynamic Revenue Calculation: Sum of all order totals
        const orders = Array.isArray(ordersRes) ? ordersRes : [];
        const totalValue = orders.reduce(
          (acc, curr) => acc + (Number(curr.totalAmount) || 0),
          0,
        );

        setStats({
          pCount: products.length,
          cCount: categories.length,
          revenue: totalValue.toLocaleString(undefined, {
            minimumFractionDigits: 2,
          }),
        });
        setError(null);
      } catch (err) {
        console.error("Financial sync failed:", err);
        setError("Unable to sync financial data from server.");
      } finally {
        setLoading(false);
      }
    };
    syncFinancialMetrics();
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    setGenResult(null);
    try {
      const res = await fetch(`${API}/generate-products`, { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setGenResult({ type: "success", message: data.message });
        // refresh product count
        adminApi
          .getProducts()
          .then((p) => setStats((s) => ({ ...s, pCount: p.length })))
          .catch(() => {});
      } else {
        setGenResult({
          type: "error",
          message: data.message || "Generation failed.",
        });
      }
    } catch {
      setGenResult({ type: "error", message: "Could not reach the server." });
    } finally {
      setGenerating(false);
    }
  };

  const handleClearDemo = async () => {
    if (
      !window.confirm(
        "This will delete all demo/placeholder products. Continue?",
      )
    )
      return;
    setClearing(true);
    setGenResult(null);
    try {
      const res = await fetch(`${API}/clear-demo-products`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok) {
        setGenResult({ type: "success", message: data.message });
        adminApi
          .getProducts()
          .then((p) => setStats((s) => ({ ...s, pCount: p.length })))
          .catch(() => {});
      } else {
        setGenResult({
          type: "error",
          message: data.message || "Clear failed.",
        });
      }
    } catch {
      setGenResult({ type: "error", message: "Could not reach the server." });
    } finally {
      setClearing(false);
    }
  };

  const metricCards = [
    {
      label: "Total Products",
      val: stats.pCount,
      icon: <ShoppingBag size={22} />,
      color: "text-blue-600",
      bg: "bg-blue-50",
      trend: "stock growth",
    },
    {
      label: "Total Categories",
      val: stats.cCount,
      icon: <Layers size={22} />,
      color: "text-grey-600",
      bg: "bg-indigo-50",
      trend: "Database Indexed",
    },
    {
      label: "Total Revenue",
      val: ` ₹${stats.revenue}`,
      icon: <DollarSign size={22} />,
      color: "text-emerald-700",
      bg: "bg-emerald-50",
      trend: "Projected Revenue",
    },
  ];

  if (error)
    return (
      <div className="p-6 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-4 text-red-600 font-bold">
        <AlertCircle size={24} /> {error}
      </div>
    );

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Financial Insights
          </h1>
          <p className="text-slate-500 font-medium mt-1">
            Real-time revenue and inventory metrics from your engine.
          </p>
        </div>
      </div>

      {/* Product Generator Panel */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-2">
          <Sparkles size={20} className="text-indigo-500" />
          <h2 className="text-base font-bold text-slate-900">
            Bulk Product Generator
          </h2>
        </div>
        <p className="text-sm text-slate-500 mb-5">
          Auto-generate 20 realistic products per active category (mobiles,
          laptops, fashion, appliances, etc.). Products include brand, specs,
          highlights, rating, and sale price.
        </p>

        {genResult && (
          <div
            className={`flex items-start gap-2 rounded-xl px-4 py-3 mb-4 text-sm font-semibold ${
              genResult.type === "success"
                ? "bg-green-50 border border-green-100 text-green-700"
                : "bg-red-50 border border-red-100 text-red-700"
            }`}
          >
            {genResult.type === "success" ? (
              <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
            ) : (
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
            )}
            {genResult.message}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleGenerate}
            disabled={generating || clearing}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {generating ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Sparkles size={15} />
            )}
            {generating ? "Generating..." : "Generate Category Products"}
          </button>

          <button
            onClick={handleClearDemo}
            disabled={generating || clearing}
            className="inline-flex items-center gap-2 border border-red-200 text-red-600 hover:bg-red-50 font-semibold px-5 py-2.5 rounded-xl text-sm transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {clearing ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Trash2 size={15} />
            )}
            {clearing ? "Clearing..." : "Clear Demo Products"}
          </button>
        </div>
      </div>

      {/* Financial Metric Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {metricCards.map((card, i) => (
          <div
            key={i}
            className="bg-white p-6 rounded-[24px] border border-slate-500 shadow-sm group hover:shadow-xl hover:border-emerald-200 transition-all duration-300 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110 duration-500"></div>
            <div className="relative z-10">
              <div
                className={`w-14 h-14 ${card.bg} ${card.color} rounded-2xl flex items-center justify-center shadow-inner mb-6`}
              >
                {card.icon}
              </div>
              <p className="text-xs font-bold text-blue-400 uppercase tracking-widest">
                {card.label}
              </p>
              <h2
                className={`text-4xl font-black text-slate-900 mt-2 tracking-tighter tabular-nums ${loading ? "animate-pulse" : ""}`}
              >
                {card.val}
              </h2>
              <div className="flex items-center gap-2 mt-6 text-emerald-600 font-bold text-[10px] uppercase tracking-wide">
                <TrendingUp size={14} /> {card.trend}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Operational Layer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* <div className="lg:col-span-2 bg-white p-8 rounded-[24px] border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
              <Activity size={20} className="text-emerald-600" /> Transaction
              Audit Log
            </h3>
            <button className="text-xs font-bold text-emerald-600 hover:underline">
              Reports
            </button>
          </div>
          <div className="space-y-6">
            {[
              {
                msg: `Stock valuation updated: $${stats.revenue}`,
                time: "Just now",
                user: "System",
              },
              {
                msg: `Inventory re-indexed across ${stats.cCount} nodes`,
                time: "14 mins ago",
                user: "Admin",
              },
              {
                msg: `Manual price adjustment verified`,
                time: "1 hour ago",
                user: "Chirag",
              },
            ].map((log, i) => (
              <div
                key={i}
                className="flex items-center justify-between py-4 border-b border-slate-50 last:border-0 group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors">
                    <CheckCircle2 size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-700">
                      {log.msg}
                    </p>
                    <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                      <span className="font-bold text-emerald-400 uppercase tracking-tighter">
                        {log.user}
                      </span>
                      <span>•</span> {log.time}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  size={18}
                  className="text-slate-200 group-hover:text-emerald-600 transition-all transform group-hover:-translate-y-1 group-hover:translate-x-1"
                />
              </div>
            ))}
          </div>
        </div> */}

        {/* Financial Controls
        <div className="bg-[#0f172a] rounded-[32px] p-8 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 blur-3xl rounded-full -mr-32 -mt-32"></div>
          <h3 className="text-xl font-bold relative z-10 mb-6">
            Financial Tools
          </h3>
          <div className="space-y-3 relative z-10">
            <button className="w-full py-4 px-6 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-left text-xs font-bold transition-all flex items-center justify-between group">
              Export Tax Statement
              <ChevronRight
                size={16}
                className="text-white/40 group-hover:text-white"
              />
            </button>
            <button className="w-full py-4 px-6 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-left text-xs font-bold transition-all flex items-center justify-between group">
              Audit Price History
              <ChevronRight
                size={16}
                className="text-white/40 group-hover:text-white"
              />
            </button>
            <button className="w-full py-4 px-6 bg-emerald-600 hover:bg-emerald-500 rounded-2xl text-sm font-bold transition-all shadow-xl shadow-emerald-900/40 mt-6">
              Download P&L Sheet
            </button>
          </div>
        </div> */}
      </div>
    </div>
  );
};

export default Dashboard;
