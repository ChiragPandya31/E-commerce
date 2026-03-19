import { useContext, useState } from "react";
import { CartContext } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import BackButton from "../components/ui/BackButton";
import { CreditCard, Wallet, Truck } from "lucide-react";

export default function Payment() {
  const { cartItems, clearCart } = useContext(CartContext);
  const navigate = useNavigate();
  const [method, setMethod] = useState("cod");

  const total = cartItems.reduce(
    (sum, i) => sum + Number(i.price) * Number(i.quantity),
    0,
  );

  const confirmPayment = () => {
    if (cartItems.length === 0) return;

    // Merge payment method into existing lastOrder (which already has _id from Checkout)
    const saved = localStorage.getItem("lastOrder");
    if (saved) {
      const existing = JSON.parse(saved);
      existing.paymentMethod = method;
      localStorage.setItem("lastOrder", JSON.stringify(existing));
    }

    // Clear cart
    clearCart();

    // Redirect — pass orderId via state so OrderSuccess can show Track Order
    const orderId = saved ? JSON.parse(saved)._id : "";
    navigate("/success", { state: { orderId } });
  };

  return (
    <div className="bg-gradient-to-b from-[#FAF8F4] to-[#F3F6FB] min-h-screen">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <BackButton />

        <h1 className="text-3xl font-semibold mt-4 mb-8">Payment</h1>

        <div className="grid md:grid-cols-3 gap-10">
          {/* LEFT — PAYMENT METHODS */}
          <div className="md:col-span-2 space-y-6">
            {/* COD */}
            <div
              onClick={() => setMethod("cod")}
              className={`border rounded-2xl p-5 cursor-pointer transition shadow-sm ${
                method === "cod"
                  ? "border-blue-600 bg-blue-50/50"
                  : "border-[#EEF1F5] bg-white hover:border-blue-200"
              }`}
            >
              <div className="flex items-center gap-4">
                <Truck />
                <div>
                  <p className="font-medium">Cash on Delivery</p>
                  <p className="text-sm text-gray-500">
                    Pay when your order arrives
                  </p>
                </div>
              </div>
            </div>

            {/* CARD (DISABLED) */}
            <div className="border rounded-xl p-5 opacity-60 cursor-not-allowed">
              <div className="flex items-center gap-4">
                <CreditCard />
                <div>
                  <p className="font-medium">Credit / Debit Card</p>
                  <p className="text-sm text-gray-500">
                    Visa, MasterCard, RuPay
                  </p>
                </div>
              </div>

              <p className="text-xs text-gray-400 mt-3">
                Card payments coming soon
              </p>
            </div>

            {/* UPI (DISABLED) */}
            <div className="border rounded-xl p-5 opacity-60 cursor-not-allowed">
              <div className="flex items-center gap-4">
                <Wallet />
                <div>
                  <p className="font-medium">UPI / Wallets</p>
                  <p className="text-sm text-gray-700">
                    Google Pay, PhonePe, Paytm
                  </p>
                </div>
              </div>

              <p className="text-xs text-gray-400 mt-3">
                UPI payments coming soon
              </p>
            </div>
          </div>

          {/* RIGHT — ORDER SUMMARY */}
          <div className="border border-[#EEF1F5] rounded-3xl p-6 bg-white shadow-lg h-fit">
            <h2 className="font-semibold text-lg mb-4">Order Summary</h2>

            <div className="space-y-3 text-sm">
              {cartItems.map((item) => (
                <div key={item._id} className="flex justify-between">
                  <span>
                    • {item.name} × {item.quantity}
                  </span>
                  <span>₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            <hr className="my-4" />

            <div className="flex justify-between font-semibold text-lg">
              <span>Total</span>
              <span className="text-green-700">₹{total}</span>
            </div>

            <button
              onClick={confirmPayment}
              className="w-full mt-6 bg-blue-700 text-white py-3 rounded-lg hover:opacity-90 transition"
            >
              Confirm & Pay
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
