import { useEffect, useState } from "react";
import { getMyOrders } from "../services/order.service";
import getImageUrl from "../utils/getImageUrl";
import { Package, ChevronRight, Calendar, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyOrders()
      .then((res) => {
        setOrders(res.data);
      })
      .catch((err) => {
        console.error("Failed to fetch orders:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-bold text-slate-900 mb-8">My Orders</h1>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-40 bg-slate-100 animate-pulse rounded-2xl"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8F7F5] min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white">
            <ShoppingBag size={20} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center shadow-sm">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package size={32} className="text-slate-300" />
            </div>
            <h2 className="text-xl font-semibold text-slate-800 mb-2">
              You have not placed any orders yet.
            </h2>
            <p className="text-slate-500 mb-6">
              Looks like you haven't made your choice yet. Explore our products
              and find something you love!
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white border border-[#EEF1F5] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="p-4 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-50">
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex flex-col">
                        <span className="text-slate-400 font-medium uppercase text-[10px] tracking-wider">
                          Order Placed
                        </span>
                        <span className="text-slate-700 font-bold flex items-center gap-1.5 mt-0.5">
                          <Calendar size={14} className="text-blue-500" />
                          {new Date(order.createdAt).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </span>
                      </div>
                      <div className="w-px h-8 bg-slate-100 hidden sm:block" />
                      <div className="flex flex-col">
                        <span className="text-slate-400 font-medium uppercase text-[10px] tracking-wider">
                          Total Amount
                        </span>
                        <span className="text-slate-900 font-black mt-0.5">
                          ₹{order.totalAmount.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div className="w-px h-8 bg-slate-100 hidden sm:block" />
                      <div className="flex flex-col">
                        <span className="text-slate-400 font-medium uppercase text-[10px] tracking-wider">
                          Status
                        </span>
                        <span
                          className={`mt-0.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide inline-block ${
                            order.status === "Delivered"
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                              : order.status === "Cancelled"
                                ? "bg-rose-50 text-rose-600 border border-rose-100"
                                : "bg-blue-50 text-blue-600 border border-blue-100"
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400 text-[10px] font-medium uppercase block">
                        Order ID
                      </span>
                      <span className="text-slate-500 font-bold text-xs">
                        #{order._id.slice(-6).toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex gap-4">
                        <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-xl overflow-hidden flex items-center justify-center shrink-0">
                          <img
                            src={getImageUrl(
                              item.product?.image,
                              item.product?.imageUrl,
                            )}
                            alt={item.name}
                            className="w-16 h-16 object-contain"
                          />
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                          <h3 className="text-sm font-bold text-slate-800 truncate mb-1">
                            {item.name}
                          </h3>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-black text-slate-900">
                              ₹{item.price.toLocaleString("en-IN")}
                            </span>
                            <span className="text-xs text-slate-400 font-medium">
                              Qty: {item.quantity}
                            </span>
                          </div>
                        </div>
                        <div className="hidden sm:flex items-center">
                          <Link
                            to={`/product/${item.product?._id}`}
                            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 group"
                          >
                            View Item
                            <ChevronRight
                              size={14}
                              className="group-hover:translate-x-0.5 transition-transform"
                            />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 pt-6 border-t border-slate-50 flex justify-end">
                    <Link
                      to={`/track-order?on=${order._id.slice(-6).toUpperCase()}`}
                      className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-slate-800 transition"
                    >
                      View Order Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
