import { useContext, useState } from "react";
import { CartContext } from "../context/CartContext";
import { useNavigate, Link } from "react-router-dom";
import ConfirmPopup from "../components/ui/ConfirmPopup";
import getImageUrl from "../utils/getImageUrl";
import {
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ChevronRight,
  Shield,
  Truck,
} from "lucide-react";

export default function Cart() {
  const { cartItems, updateQuantity, removeFromCart, clearCart } =
    useContext(CartContext);

  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(null);

  const subtotal = cartItems.reduce(
    (sum, i) => sum + (i.salePrice ?? i.price) * i.quantity,
    0,
  );
  const shipping = 0;
  const total = subtotal + shipping;

  /* Empty cart */
  if (cartItems.length === 0) {
    return (
      <div className="bg-gradient-to-b from-[#FAF8F4] to-[#F3F6FB] min-h-screen">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-blue-50 flex items-center justify-center mb-6">
            <ShoppingBag size={40} className="text-blue-400" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">
            Your cart is empty
          </h1>
          <p className="text-slate-400 mb-8 max-w-xs">
            Looks like you haven't added any items yet. Start shopping!
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 bg-blue-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-blue-700 transition shadow-sm"
          >
            <ShoppingBag size={16} />
            Shop Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* BREADCRUMB */}
        <nav className="flex items-center gap-1.5 text-xs text-slate-400 mb-6">
          <Link to="/" className="hover:text-blue-600 transition">
            Home
          </Link>
          <ChevronRight size={12} />
          <span className="text-slate-600 font-medium">Shopping Cart</span>
        </nav>

        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            Shopping Cart
            <span className="ml-2 text-base font-normal text-slate-400">
              ({cartItems.length} item{cartItems.length !== 1 ? "s" : ""})
            </span>
          </h1>
          <Link
            to="/products"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 border border-blue-200 bg-white px-4 py-2 rounded-xl hover:bg-blue-50 transition"
          >
            + Add more items
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* CART ITEMS */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => {
              const itemPrice = item.salePrice ?? item.price;
              const hasDiscount = item.salePrice && item.salePrice < item.price;
              const imgSrc = getImageUrl(item.image, item.imageUrl);

              return (
                <div
                  key={item._id}
                  className="bg-white border border-[#EEF1F5] rounded-2xl p-4 flex gap-4 shadow-sm"
                >
                  {/* IMAGE */}
                  <Link
                    to={`/product/${item._id}`}
                    className="w-24 h-24 bg-slate-50 rounded-xl flex items-center justify-center overflow-hidden shrink-0 border border-slate-100 hover:border-blue-200 transition"
                  >
                    <img
                      src={imgSrc}
                      alt={item.name}
                      loading="lazy"
                      className="max-w-full max-h-full object-contain p-1"
                    />
                  </Link>

                  {/* INFO */}
                  <div className="flex-1 min-w-0">
                    <Link to={`/product/${item._id}`}>
                      <h3 className="font-semibold text-slate-800 leading-snug line-clamp-2 text-sm hover:text-blue-600 transition">
                        {item.name}
                      </h3>
                    </Link>

                    {/* PRICE */}
                    <div className="flex items-baseline gap-2 mt-1.5">
                      <span className="font-bold text-slate-900">
                        ₹{itemPrice.toLocaleString("en-IN")}
                      </span>
                      {hasDiscount && (
                        <span className="text-xs text-slate-400 line-through">
                          ₹{item.price}
                        </span>
                      )}
                    </div>

                    {/* QTY CONTROLS */}
                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                        <button
                          disabled={item.quantity === 1}
                          onClick={() =>
                            updateQuantity(item._id, item.quantity - 1)
                          }
                          className="w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-slate-200 disabled:opacity-30 transition"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold text-slate-800">
                          {item.quantity}
                        </span>
                        <button
                          disabled={item.stock && item.quantity >= item.stock}
                          onClick={() =>
                            updateQuantity(item._id, item.quantity + 1)
                          }
                          className="w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-slate-200 disabled:opacity-30 transition"
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      {item.stock && item.quantity >= item.stock && (
                        <span className="text-xs text-amber-600 font-medium">
                          Max stock
                        </span>
                      )}

                      <p className="ml-auto text-sm font-bold text-slate-900">
                        ₹{(itemPrice * item.quantity).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>

                  {/* REMOVE */}
                  <button
                    onClick={() => setConfirm({ type: "remove", item })}
                    className="shrink-0 p-2 rounded-xl text-red-500 hover:text-red-600 hover:bg-red-50 transition self-start"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}

            {/* CLEAR CART */}
            <button
              onClick={() => setConfirm({ type: "clear" })}
              className="text-xs text-slate-400 hover:text-red-500 transition mt-2 flex items-center gap-1"
            >
              <Trash2 size={12} />
              Clear entire cart
            </button>
          </div>

          {/* ORDER SUMMARY */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-[#EEF1F5] rounded-2xl p-6 shadow-sm sticky top-24">
              <h2 className="font-bold text-slate-900 text-lg mb-5">
                Order Summary
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal ({cartItems.length} items)</span>
                  <span className="font-semibold text-slate-800">
                    ₹{subtotal.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span className="font-semibold text-green-600">FREE</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Tax</span>
                  <span className="font-semibold text-slate-800">Included</span>
                </div>
              </div>

              <div className="border-t border-slate-100 mt-4 pt-4 mb-5">
                <div className="flex justify-between font-bold text-slate-900 text-base">
                  <span>Total</span>
                  <span className="text-green-600">
                    ₹{total.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {/* CTA */}
              <button
                onClick={() => navigate("/checkout")}
                className="w-full bg-blue-600 text-white font-bold py-3.5 rounded-xl hover:bg-blue-700 transition-all shadow-sm active:scale-[0.98] flex items-center justify-center gap-2"
              >
                Proceed to Checkout
                <ChevronRight size={16} />
              </button>

              {/* TRUST */}
              <div className="mt-5 space-y-2.5">
                {[
                  { icon: Shield, text: "Secure & encrypted checkout" },
                  { icon: Truck, text: "Free delivery on all orders" },
                ].map(({ icon: Icon, text }) => (
                  <div
                    key={text}
                    className="flex items-center gap-2 text-xs text-slate-400"
                  >
                    <Icon size={13} className="text-green-500 shrink-0" />
                    {text}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmPopup
        open={!!confirm}
        title="Confirm action"
        message={
          confirm?.type === "clear"
            ? "Clear all items from your cart?"
            : `Remove "${confirm?.item?.name}" from cart?`
        }
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm.type === "clear") clearCart();
          if (confirm.type === "remove") removeFromCart(confirm.item._id);
          setConfirm(null);
        }}
      />
    </div>
  );
}
