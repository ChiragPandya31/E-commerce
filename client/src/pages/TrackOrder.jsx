import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Package,
  Truck,
  CheckCircle,
  Clock,
  Loader2,
  XCircle,
  Mail,
  HelpCircle,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import BackButton from "../components/ui/BackButton";

const STEPS = ["Placed", "Processing", "Shipped", "Delivered"];

const STEP_ICONS = {
  Placed: Clock,
  Processing: Package,
  Shipped: Truck,
  Delivered: CheckCircle,
};

const STATUS_MESSAGES = {
  Placed: "Your order has been received.",
  Processing: "We are preparing your items.",
  Shipped: "Your order is on the way.",
  Delivered: "Order delivered successfully.",
  Cancelled: "This order has been cancelled.",
};

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(dateStr) {
  return new Date(dateStr).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function estimateDelivery(updatedAt) {
  const base = new Date(updatedAt);
  const from = new Date(base);
  from.setDate(from.getDate() + 3);
  const to = new Date(base);
  to.setDate(to.getDate() + 5);
  return `${formatDate(from)} – ${formatDate(to)}`;
}

export default function TrackOrder() {
  const [searchParams] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState("");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleTrack = useCallback(async (num) => {
    const code = (num || "").trim().toUpperCase();
    if (!code) return;

    setLoading(true);
    setError("");
    setOrder(null);

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/orders/track/${encodeURIComponent(code)}`,
      );
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Order not found");
        return;
      }

      setOrder(data);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Prefill from query param ?order=XXXXXX
  useEffect(() => {
    const prefill = searchParams.get("order");
    if (prefill) {
      const code = prefill.trim().toUpperCase();
      setOrderNumber(code);
      handleTrack(code);
    }
  }, [searchParams, handleTrack]);

  const currentIdx = order ? STEPS.indexOf(order.status) : -1;
  const isCancelled = order?.status === "Cancelled";

  return (
    <div className="bg-gradient-to-b from-[#FAF8F4] to-[#F3F6FB] min-h-screen">
      <div className="max-w-3xl mx-auto px-6 py-12">
        <BackButton />

        <h1 className="text-3xl font-bold mt-6 mb-2">Track Your Order</h1>
        <p className="text-gray-500 mb-8">
          Enter your 6-character order number to see the latest status.
        </p>

        {/* SEARCH  */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              maxLength={6}
              placeholder="e.g. A1B2C3"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && handleTrack(orderNumber)}
              className="w-full border rounded-lg pl-10 pr-4 py-3 text-sm tracking-widest font-mono uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            onClick={() => handleTrack(orderNumber)}
            disabled={!orderNumber.trim() || loading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-500 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : "Track"}
          </button>
        </div>

        {/* if no. is wrong */}
        {error && (
          <div className="mt-8 bg-white border border-red-200 rounded-xl p-8 flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-4">
              <XCircle size={28} className="text-red-400" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">No order found</h3>
            <p className="text-sm text-gray-500 max-w-sm">
              {error === "Order not found"
                ? "No order found with this order number. Please double-check and try again."
                : error}
            </p>
          </div>
        )}

        {/*RESULT */}
        {order && (
          <div className="mt-8 space-y-6">
            {/* STATUS TIMELINE */}
            <div className="bg-white border border-[#EEF1F5] rounded-2xl p-6 shadow-lg">
              <h2 className="font-semibold text-lg mb-6">Order Status</h2>

              {isCancelled ? (
                /* Cancelled state */
                <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <XCircle size={22} className="text-red-500" />
                  <span className="text-sm font-medium text-red-700">
                    {STATUS_MESSAGES.Cancelled}
                  </span>
                </div>
              ) : (
                /* Normal timeline */
                <div className="flex items-center justify-between relative">
                  {/* connecting line (grey full) */}
                  <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200 z-0" />
                  {/* connecting line (blue progress) */}
                  <div
                    className="absolute top-5 left-0 h-0.5 bg-blue-600 z-0 transition-all duration-500"
                    style={{
                      width:
                        currentIdx >= 0
                          ? `${(currentIdx / (STEPS.length - 1)) * 100}%`
                          : "0%",
                    }}
                  />

                  {STEPS.map((step, i) => {
                    const Icon = STEP_ICONS[step];
                    const done = i <= currentIdx;
                    const active = i === currentIdx;
                    const future = i > currentIdx;
                    return (
                      <div
                        key={step}
                        className="flex flex-col items-center z-10 relative"
                      >
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                            active
                              ? "bg-blue-600 border-blue-600 text-white scale-110 shadow-lg shadow-blue-200"
                              : done
                                ? "bg-blue-600 border-blue-600 text-white"
                                : "bg-gray-50 border-gray-200 text-gray-300"
                          }`}
                        >
                          <Icon size={18} />
                        </div>
                        <span
                          className={`text-xs mt-2 font-medium ${
                            active
                              ? "text-blue-700"
                              : done
                                ? "text-blue-600"
                                : future
                                  ? "text-gray-300"
                                  : "text-gray-400"
                          }`}
                        >
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* STATUS MESSAGE */}
              {!isCancelled && STATUS_MESSAGES[order.status] && (
                <p className="mt-5 text-sm text-gray-600 bg-blue-50 px-4 py-3 rounded-lg">
                  {STATUS_MESSAGES[order.status]}
                </p>
              )}

              {/* LAST UPDATED + ESTIMATED DELIVERY */}
              <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-xs text-gray-500">
                {order.updatedAt && (
                  <span>
                    <span className="font-medium text-gray-600">
                      Last updated:
                    </span>{" "}
                    {formatDateTime(order.updatedAt)}
                  </span>
                )}
                {!isCancelled &&
                  order.status !== "Delivered" &&
                  order.updatedAt && (
                    <span>
                      <span className="font-medium text-gray-600">
                        Est. delivery:
                      </span>{" "}
                      {estimateDelivery(order.updatedAt)}
                    </span>
                  )}
              </div>
            </div>

            {/* ORDER DETAILS */}
            <div className="bg-white border border-[#EEF1F5] rounded-2xl p-6 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="font-semibold text-lg">Order Summary</h2>
                  <p className="text-xs text-gray-500 mt-1 font-mono">
                    #{order._id.slice(-6).toUpperCase()}
                  </p>
                </div>
                <div className="text-right text-sm text-gray-500">
                  {formatDate(order.createdAt)}
                </div>
              </div>

              {/* ITEMS */}
              <div className="divide-y">
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between py-3 text-sm">
                    <span>
                      {item.name}{" "}
                      <span className="text-gray-400">× {item.quantity}</span>
                    </span>
                    <span className="font-medium">
                      ₹{item.price * item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 mt-2 flex justify-between font-semibold">
                <span>Total</span>
                <span className="text-green-700">₹{order.totalAmount}</span>
              </div>

              {/* SHIPPING INFO */}
              {order.shippingAddress?.name && (
                <div className="mt-4 pt-4 border-t text-sm text-gray-500">
                  <span className="font-medium text-gray-700">
                    Shipping to:
                  </span>{" "}
                  {[
                    order.shippingAddress.address,
                    order.shippingAddress.city,
                    order.shippingAddress.zip,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </div>
              )}
            </div>

            {/* HELP / SUPPORT */}
            <div className="bg-gray-50 border rounded-xl p-5 flex items-start gap-3">
              <HelpCircle size={20} className="text-gray-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-gray-700">
                  Need help with this order?
                </p>
                <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                  <Mail size={14} />
                  [EMAIL_ADDRESS]
                </p>
              </div>
            </div>
            <button
              className="bg-blue-700 text-white px-4 py-2 rounded"
              onClick={() => navigate("/products")}
            >
              Back to Shopping
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
