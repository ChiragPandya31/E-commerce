import { createContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";

export const CartContext = createContext();

export function CartProvider({ children }) {
  const { user, loading } = useAuth();
  const [cartItems, setCartItems] = useState([]);

  // wait until auth is ready
  useEffect(() => {
    if (loading) return;

    const cartKey = user ? `cart_${user._id}` : "cart_guest";
    const saved = localStorage.getItem(cartKey);
    setCartItems(saved ? JSON.parse(saved) : []);
  }, [user, loading]);

  // persist cart
  useEffect(() => {
    if (loading) return;

    const cartKey = user ? `cart_${user._id}` : "cart_guest";
    localStorage.setItem(cartKey, JSON.stringify(cartItems));
  }, [cartItems, user, loading]);

  const addToCart = (product) => {
    setCartItems((prev) => {
      const exists = prev.find((p) => p._id === product._id);
      const maxStock = product.quantity ?? Infinity;

      if (exists) {
        // Don't exceed available stock
        if (exists.quantity >= maxStock) return prev;
        return prev.map((p) =>
          p._id === product._id ? { ...p, quantity: p.quantity + 1 } : p,
        );
      }

      if (maxStock <= 0) return prev; // out of stock
      return [...prev, { ...product, quantity: 1, stock: maxStock }];
    });
  };

  const updateQuantity = (id, qty) => {
    setCartItems((prev) =>
      prev.map((i) => {
        if (i._id !== id) return i;
        const maxStock = i.stock ?? Infinity;
        return { ...i, quantity: Math.max(1, Math.min(qty, maxStock)) };
      }),
    );
  };

  const removeFromCart = (id) => {
    setCartItems((prev) => prev.filter((i) => i._id !== id));
  };

  const clearCart = () => {
    setCartItems([]);
    const cartKey = user ? `cart_${user._id}` : "cart_guest";
    localStorage.removeItem(cartKey);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,

      }}
    >
      {children}
    </CartContext.Provider>
  );
}
