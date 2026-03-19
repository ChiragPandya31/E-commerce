import { useEffect, useState } from "react";
import { getWishlist, toggleWishlist } from "../services/wishlist.service";
import ProductCard from "../components/product/ProductCard";
import { Heart, ShoppingBag, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useNotification } from "../context/NotificationContext";

export default function Wishlist() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { notify } = useNotification();

  const fetchWishlist = () => {
    getWishlist()
      .then((res) => {
        setProducts(res.data);
      })
      .catch((err) => {
        console.error("Failed to fetch wishlist:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const handleRemove = async (productId) => {
    try {
      await toggleWishlist(productId);
      setProducts((prev) => prev.filter((p) => p._id !== productId));
      notify("success", "Removed from wishlist");
    } catch (err) {
      notify("error", "Failed to remove item");
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-80 bg-slate-100 animate-pulse rounded-2xl"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8F7F5] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500 flex items-center justify-center text-white">
              <Heart size={20} fill="currentColor" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">My Wishlist</h1>
            <span className="bg-white border border-slate-100 text-slate-400 text-xs font-bold px-2 py-1 rounded-lg ml-2">
              {products.length} Items
            </span>
          </div>
          <Link
            to="/products"
            className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 group"
          >
            Continue Shopping
            <ArrowRight
              size={16}
              className="group-hover:translate-x-0.5 transition-transform"
            />
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-3xl p-16 text-center shadow-sm max-w-2xl mx-auto mt-10">
            <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart size={40} className="text-rose-200" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-3">
              Your wishlist is empty.
            </h2>
            <p className="text-slate-500 mb-8 max-w-sm mx-auto">
              Save items that you like in your wishlist. Review them anytime and
              easily move them to the cart.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-200 active:scale-95"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <div key={product._id} className="relative group">
                <ProductCard product={product} />
                <button
                  onClick={() => handleRemove(product._id)}
                  className="absolute top-2 right-2 z-20 w-8 h-8 rounded-full bg-white/90 border border-slate-100 text-rose-500 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all shadow-sm opacity-0 group-hover:opacity-100"
                  title="Remove from wishlist"
                >
                  <Heart size={14} fill="currentColor" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
