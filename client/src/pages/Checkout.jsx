import { useContext, useState } from "react";
import { CartContext } from "../context/CartContext";
import { useNavigate, Link } from "react-router-dom";
import { createOrder } from "../services/order.service";
import { useNotification } from "../context/NotificationContext";
import {
  Minus,
  Plus,
  Trash2,
  ChevronRight,
  Shield,
  Truck,
  MapPin,
  User,
  Mail,
  Hash,
} from "lucide-react";

/* Labeled input wrapper (no logic change, pure visual) */
function FormField({ label, icon: Icon, error, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 flex items-center gap-1.5">
        {Icon && <Icon size={12} className="text-slate-400" />}
        {label}
      </label>
      {children}
      {error && (
        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
          ⚠ {error}
        </p>
      )}
    </div>
  );
}

export default function Checkout() {
  const { cartItems, clearCart, updateQuantity, removeFromCart } =
    useContext(CartContext);
  const { notify } = useNotification();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    address: "",
    city: "",
    zip: "",
  });

  const [errors, setErrors] = useState({});
  const [stockWarnId, setStockWarnId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const subtotal = cartItems.reduce(
    (sum, i) => sum + (i.salePrice ?? i.price) * i.quantity,
    0,
  );
  const shipping = 0;
  const total = subtotal + shipping;

  /* VALIDATION — unchanged logic */
  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.address.trim()) e.address = "Address is required";
    if (!form.city.trim()) e.city = "City is required";
    if (!form.email.trim()) {
      e.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      e.email = "Invalid email address";
    }
    if (!form.zip.trim()) {
      e.zip = "ZIP code is required";
    } else if (!/^\d{4,8}$/.test(form.zip)) {
      e.zip = "Invalid ZIP code";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* SUBMIT — unchanged logic */
  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      notify("error", "Please fill all required fields correctly");
      return;
    }
    setSubmitting(true);
    try {
      const stockRes = await fetch(
        `${import.meta.env.VITE_API_URL}/api/products`/api/products",
      );
      const allProducts = await stockRes.json();
      const productMap = {};
      allProducts.forEach((p) => {
        productMap[p._id] = p;
      });

      const stockIssues = [];
      for (const item of cartItems) {
        const dbProduct = productMap[item._id];
        if (!dbProduct) {
          stockIssues.push(`"${item.name}" is no longer available`);
        } else if (item.quantity > dbProduct.quantity) {
          stockIssues.push(
            `"${dbProduct.name}" — only ${dbProduct.quantity} left (you have ${item.quantity})`,
          );
        }
      }

      if (stockIssues.length > 0) {
        notify("error", `Stock issue: ${stockIssues.join("; ")}`);
        setSubmitting(false);
        return;
      }

      const payload = {
        items: cartItems.map((i) => ({
          product: i._id,
          name: i.name,
          price: i.salePrice ?? i.price,
          quantity: i.quantity,
        })),
        shippingAddress: form,
        totalAmount: total,
      };

      const res = await createOrder(payload);
      const orderId = res.data?._id || "";

      localStorage.setItem(
        "lastOrder",
        JSON.stringify({
          _id: orderId,
          items: payload.items,
          total: payload.totalAmount,
          shippingAddress: form,
          paymentMethod: "COD",
          createdAt: new Date().toISOString(),
        }),
      );

      navigate("/payment");
    } catch (err) {
      notify("error", err?.response?.data?.message || "Order failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-gradient-to-b from-[#FAF8F4] to-[#F3F6FB] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* BREADCRUMB */}
        <nav className="flex items-center gap-1.5 text-xs text-slate-400 mb-6">
          <Link to="/" className="hover:text-blue-600 transition">
            Home
          </Link>
          <ChevronRight size={12} />
          <Link to="/cart" className="hover:text-blue-600 transition">
            Cart
          </Link>
          <ChevronRight size={12} />
          <span className="text-slate-600 font-medium">Checkout</span>
        </nav>

        <h1 className="text-2xl font-bold text-slate-900 mb-8">Checkout</h1>

        <form onSubmit={submit}>
          <div className="grid lg:grid-cols-3 gap-6">
            {/* SHIPPING FORM */}
            <div className="lg:col-span-2">
              <div className="bg-white border border-[#EEF1F5] rounded-2xl p-6 shadow-sm">
                <h2 className="font-bold text-slate-900 text-base mb-5 flex items-center gap-2">
                  <MapPin size={18} className="text-blue-500" />
                  Shipping Address
                </h2>

                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <FormField
                      label="Full Name"
                      icon={User}
                      error={errors.name}
                    >
                      <input
                        placeholder="John Doe"
                        className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 placeholder:text-gray-300
                          ${errors.name ? "border-red-400 bg-red-50" : "border-[#EEF1F5] bg-[#F8F9FA] focus:bg-white"}`}
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                      />
                    </FormField>

                    <FormField
                      label="Email Address"
                      icon={Mail}
                      error={errors.email}
                    >
                      <input
                        type="email"
                        placeholder="you@example.com"
                        className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 placeholder:text-slate-300
                          ${errors.email ? "border-red-400 bg-red-50" : "border-slate-200 bg-slate-50 focus:bg-white"}`}
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                      />
                    </FormField>
                  </div>

                  <FormField
                    label="Street Address"
                    icon={MapPin}
                    error={errors.address}
                  >
                    <input
                      placeholder="123 Main Street, Apartment 4B"
                      className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 placeholder:text-slate-300
                        ${errors.address ? "border-red-400 bg-red-50" : "border-slate-200 bg-slate-50 focus:bg-white"}`}
                      value={form.address}
                      onChange={(e) =>
                        setForm({ ...form, address: e.target.value })
                      }
                    />
                  </FormField>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <FormField label="City" error={errors.city}>
                      <input
                        placeholder="Mumbai"
                        className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 placeholder:text-slate-300
                          ${errors.city ? "border-red-400 bg-red-50" : "border-slate-200 bg-slate-50 focus:bg-white"}`}
                        value={form.city}
                        onChange={(e) =>
                          setForm({ ...form, city: e.target.value })
                        }
                      />
                    </FormField>

                    <FormField
                      label="ZIP / PIN Code"
                      icon={Hash}
                      error={errors.zip}
                    >
                      <input
                        placeholder="400001"
                        className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 placeholder:text-slate-300
                          ${errors.zip ? "border-red-400 bg-red-50" : "border-slate-200 bg-slate-50 focus:bg-white"}`}
                        value={form.zip}
                        onChange={(e) =>
                          setForm({ ...form, zip: e.target.value })
                        }
                      />
                    </FormField>
                  </div>
                </div>
              </div>

              {/* PAYMENT METHOD (display only — COD, no logic change) */}
              <div className="bg-white border border-[#EEF1F5] rounded-2xl p-6 shadow-sm mt-5">
                <h2 className="font-bold text-slate-900 text-base mb-4 flex items-center gap-2">
                  <Shield size={18} className="text-blue-500" />
                  Payment Method
                </h2>
                <div className="flex items-center gap-3 p-4 border-2 border-blue-500 rounded-xl bg-blue-50">
                  <div className="w-4 h-4 rounded-full border-4 border-blue-500 bg-white shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Cash on Delivery (COD)
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Pay when your order arrives
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ORDER SUMMARY */}
            <div className="lg:col-span-1">
              <div className="bg-white border border-[#EEF1F5] rounded-2xl p-6 shadow-sm sticky top-24">
                <h2 className="font-bold text-slate-900 text-base mb-5">
                  Order Summary
                </h2>

                {/* ITEMS */}
                <div className="space-y-3 max-h-64 overflow-y-auto pr-1 mb-4">
                  {cartItems.map((i) => {
                    const itemPrice = i.salePrice ?? i.price;
                    const atMax = i.stock && i.quantity >= i.stock;
                    return (
                      <div
                        key={i._id}
                        className="flex items-start gap-2 text-sm"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-slate-800 truncate leading-tight">
                            {i.name}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            ₹{itemPrice} × {i.quantity}
                          </p>
                          {stockWarnId === i._id && (
                            <p className="text-xs text-amber-600 mt-0.5">
                              Max stock reached
                            </p>
                          )}
                        </div>

                        {/* QTY CONTROLS */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              if (i.quantity <= 1) removeFromCart(i._id);
                              else updateQuantity(i._id, i.quantity - 1);
                              setStockWarnId(null);
                            }}
                            className="w-6 h-6 flex items-center justify-center rounded-lg border text-red-500 hover:bg-red-100 hover:text-red-500 transition text-xs"
                          >
                            {i.quantity <= 1 ? (
                              <Trash2 size={11} />
                            ) : (
                              <Minus size={11} />
                            )}
                          </button>
                          <span className="w-5 text-center text-xs font-bold text-slate-800">
                            {i.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              if (atMax) {
                                setStockWarnId(i._id);
                                setTimeout(() => setStockWarnId(null), 2000);
                                return;
                              }
                              updateQuantity(i._id, i.quantity + 1);
                            }}
                            disabled={atMax}
                            className="w-6 h-6 flex items-center justify-center rounded-lg border text-slate-500 hover:bg-slate-100 disabled:opacity-30 transition"
                          >
                            <Plus size={11} />
                          </button>
                        </div>

                        <span className="text-xs font-bold text-slate-800 shrink-0 w-14 text-right">
                          ₹{(itemPrice * i.quantity).toLocaleString("en-IN")}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal</span>
                    <span className="font-semibold text-slate-800">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span className="flex items-center gap-1">
                      <Truck size={12} className="text-green-500" />
                      Shipping
                    </span>
                    <span className="font-semibold text-green-600">FREE</span>
                  </div>
                </div>

                <div className="border-t border-slate-100 mt-3 pt-3 flex justify-between font-bold text-slate-900">
                  <span>Total</span>
                  <span className="text-blue-600 text-lg">
                    ₹{total.toLocaleString("en-IN")}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-5 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-sm active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {submitting ? "Placing Order…" : "Place Order"}
                  {!submitting && <ChevronRight size={16} />}
                </button>

                <div className="flex items-center justify-center gap-1.5 mt-4 text-xs text-slate-400">
                  <Shield size={12} className="text-green-500" />
                  Protected by 256-bit SSL encryption
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
