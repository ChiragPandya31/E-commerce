import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Eye, X } from "lucide-react";

const BASE = `${import.meta.env.VITE_API_URL}/api/products`/api";

const ITEMS_PER_PAGE = 10;
const STATUS_OPTIONS = [
  "Placed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const STATUS_COLORS = {
  Placed: "bg-slate-100 text-slate-700 border-slate-300",
  Processing: "bg-yellow-100 text-yellow-800 border-yellow-300",
  Shipped: "bg-indigo-100 text-indigo-700 border-indigo-300",
  Delivered: "bg-green-100 text-green-700 border-green-300",
  Cancelled: "bg-red-100 text-red-700 border-red-300",
};

const ORDER_COLUMNS = [
  { key: "id", label: "Order ID" },
  { key: "customer", label: "Customer" },
  { key: "items", label: "Items" },
  { key: "total", label: "Total" },
  { key: "payment", label: "Payment" },
  { key: "status", label: "Status" },
  { key: "action", label: "Action" },
];

export default function Orders() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(() => Number(searchParams.get("page")) || 1);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Sync page → URL
  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    if (page > 1) params.set("page", page);
    else params.delete("page");
    setSearchParams(params, { replace: true });
  }, [page]);

  const loadOrders = async () => {
    const res = await fetch(`${BASE}/admin/orders`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
      },
    });
    const data = await res.json();
    setOrders(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const totalPages = Math.ceil(orders.length / ITEMS_PER_PAGE);

  const paginated = orders.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );

  const updateStatus = async (id, status) => {
    await fetch(`${BASE}/admin/orders/${id}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
      },
      body: JSON.stringify({ status }),
    });
    loadOrders();
  };

  return (
    <div className="p-6 bg-slate-100 min-h-screen">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-xl font-semibold text-slate-800">Orders</h1>
      </div>

      {/* Table */}
      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        {/* Head */}
        <div className="grid grid-cols-[1.2fr_2fr_1fr_1.2fr_1fr_1.5fr_0.5fr] px-4 py-3 text-xs font-medium text-slate-500 bg-slate-50 text-center">
          <div>Order ID</div>
          <div>Customer</div>
          <div>Items</div>
          <div>Total</div>
          <div>Payment</div>
          <div>Status</div>
          <div className="text-right">More Info.</div>
        </div>

        {/* Rows */}
        {paginated.map((o) => (
          <div
            key={o._id}
            className="grid grid-cols-[1.2fr_2fr_1fr_1.2fr_1fr_1.5fr_0.5fr]
                       px-5 py-4 items-center border-t hover:bg-slate-50 transition text-center"
          >
            {/* Order ID */}
            <div className="font-mono text-sm text-slate-600">
              #{o._id.slice(-6)}
            </div>

            {/* Customer */}
            <div>
              <p className="font-medium text-slate-800">
                {o.user?.name || "User"}
              </p>
              <p className="text-xs text-slate-400">{o.user?.email}</p>
            </div>

            {/* Items */}
            <div>{o.items.length}</div>

            {/* Total */}
            <div className="font-mono text-green-700">₹{o.totalAmount}</div>

            {/* Payment */}
            <div className="uppercase text-sm">{o.paymentMethod}</div>

            <select
              value={o.status}
              onChange={(e) => updateStatus(o._id, e.target.value)}
              className={`
    text-sm
    w-40
    ml-6
    px-3 py-2
    rounded-full
    border
    font-medium
    cursor-pointer
    focus:outline-none
    ${STATUS_COLORS[o.status]}
  `}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            {/* Action */}
            <div className="flex justify-end">
              <Eye
                size={18}
                className="cursor-pointer text-slate-600 hover:text-indigo-600"
                onClick={() => setSelectedOrder(o)}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center px-2 py-4 text-sm">
          <p className="text-sm text-slate-500">
            Showing {(page - 1) * ITEMS_PER_PAGE + 1}–
            {Math.min(page * ITEMS_PER_PAGE, orders.length)} of {orders.length}
          </p>
          <div className="flex items-center gap-2">
            {/* Prev */}
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className={`w-9 h-9 flex items-center justify-center rounded-full border
          ${
            page === 1
              ? "text-slate-300 border-slate-200 cursor-not-allowed"
              : "hover:bg-slate-100 text-slate-600"
          }`}
            >
              ‹
            </button>

            {/* Page numbers */}
            {Array.from({ length: totalPages }).map((_, i) => {
              const pageNum = i + 1;
              const isActive = page === pageNum;

              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={`w-9 h-9 rounded-full text-sm font-medium transition
              ${
                isActive
                  ? "bg-blue-700 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
                >
                  {pageNum}
                </button>
              );
            })}

            {/* Next */}
            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className={`w-9 h-9 flex items-center justify-center rounded-full border
          ${
            page === totalPages
              ? "text-slate-300 border-slate-200 cursor-not-allowed"
              : "hover:bg-slate-100 text-slate-600"
          }`}
            >
              ›
            </button>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl relative overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <div>
                <h2 className="text-lg font-semibold text-slate-800">
                  Order #{selectedOrder._id.slice(-6)}
                </h2>
                <p className="text-sm text-slate-500">
                  Placed on{" "}
                  {new Date(selectedOrder.createdAt).toLocaleDateString()}
                </p>
              </div>
              <X
                size={20}
                className="cursor-pointer text-slate-500 hover:text-black"
                onClick={() => setSelectedOrder(null)}
              />
            </div>
            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Summary */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-slate-500">Customer</p>
                  <p className="font-medium text-slate-800">
                    {selectedOrder.user?.name}
                  </p>
                  <p className="text-slate-500 text-xs">
                    {selectedOrder.user?.email}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Payment</p>
                  <p className="font-medium uppercase">
                    {selectedOrder.paymentMethod}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Status</p>
                  <span
                    className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[selectedOrder.status]}`}
                  >
                    {selectedOrder.status}
                  </span>
                </div>
                <div>
                  <p className="text-slate-500">Total Amount</p>
                  <p className="font-semibold text-green-700 text-lg">
                    ₹{selectedOrder.totalAmount}
                  </p>
                </div>
              </div>
              {/* Items */}
              <div>
                <h3 className="font-medium text-slate-800 mb-3">
                  Ordered Items
                </h3>

                <div className="border rounded-lg divide-y">
                  {selectedOrder.items.map((it, i) => (
                    <div
                      key={i}
                      className="flex justify-between items-center px-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-medium text-slate-800">{it.name}</p>
                        <p className="text-xs text-slate-500">
                          Qty: {it.quantity}
                        </p>
                      </div>

                      <div className="font-medium">
                        ₹{it.price * it.quantity}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shipping */}
              <div>
                <h3 className="font-medium text-slate-800 mb-2">
                  Shipping Address
                </h3>

                <div className="text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-lg p-4">
                  <p className="font-medium text-slate-800">
                    {selectedOrder.shippingAddress?.name}
                  </p>
                  <p>{selectedOrder.shippingAddress?.address}</p>
                  <p>
                    {selectedOrder.shippingAddress?.city},{" "}
                    {selectedOrder.shippingAddress?.zip}
                  </p>
                  <p className="mt-1 text-slate-500">
                    {selectedOrder.shippingAddress?.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t flex justify-end">
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-300 text-sm cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
