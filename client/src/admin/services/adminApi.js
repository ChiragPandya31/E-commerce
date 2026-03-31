const BASE = `${import.meta.env.VITE_API_URL}/api/products`/api";

export const adminApi = {
  getCategories: () => fetch(`${BASE}/categories`).then((r) => r.json()),
  createCategory: (data) =>
    fetch(`${BASE}/categories`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((r) => r.json()),
  updateCategory: (id, data) =>
    fetch(`${BASE}/categories/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
  deleteCategory: (id) =>
    fetch(`${BASE}/categories/${id}`, { method: "DELETE" }),

  getProducts: () => fetch(`${BASE}/products`).then((r) => r.json()),

  // ADMIN ORDERS
  getOrders: () => fetch(`${BASE}/admin/orders`).then((r) => r.json()),

  updateOrderStatus: (id, status) =>
    fetch(`${BASE}/admin/orders/${id}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).then((r) => r.json()),
};
