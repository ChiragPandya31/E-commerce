import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { adminApi } from "../services/adminApi";
import ConfirmModal from "../components/ConfirmModal";

const ITEMS_PER_PAGE = 5;

const resolveImage = (c) => {
  if (c.imageUrl && c.imageUrl.startsWith("http")) return c.imageUrl;
  if (c.image) return `${import.meta.env.VITE_API_URL}${c.image}`;
  return null;
};

export default function Categories() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

  const [panelOpen, setPanelOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [file, setFile] = useState(null);

  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [page, setPage] = useState(() => Number(searchParams.get("page")) || 1);

  // Sync state → URL
  useEffect(() => {
    const params = new URLSearchParams();
    if (page > 1) params.set("page", page);
    if (search) params.set("search", search);
    setSearchParams(params, { replace: true });
  }, [page, search]);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  const load = async () => {
    setCategories(await adminApi.getCategories());
    setProducts(await adminApi.getProducts());
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const productCount = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      const id = p.category?._id;
      if (!id) return;
      map[id] = (map[id] || 0) + 1;
    });
    return map;
  }, [products]);

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()),
  );

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );

  const reset = () => {
    setPanelOpen(false);
    setEditing(null);
    setForm({});
    setFile(null);
  };

  const submit = async () => {
    if (!form.name?.trim()) return;

    // auto-generate slug if empty
    const slug =
      form.slug?.trim() ||
      form.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const fd = new FormData();
    Object.entries({ ...form, slug }).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append("image", file);

    await fetch(
      `${import.meta.env.VITE_API_URL}/api/categories${editing ? `/${editing._id}` : ""}`,
      { method: editing ? "PUT" : "POST", body: fd },
    );

    reset();
    load();
  };

  return (
    <div className="p-6 bg-slate-100 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold text-slate-800">Categories</h1>

        <div className="flex items-center gap-2">
          <input
            placeholder="Search categories..."
            className="px-3 py-2 border rounded-lg text-sm"
            onChange={(e) => setSearch(e.target.value)}
          />

          <button
            onClick={() => setPanelOpen(true)}
            className="ml-2 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl shadow-sm"
          >
            <Plus size={18} />
            Add Category
          </button>
        </div>
      </div>

      {/* Add / Edit Panel */}
      {panelOpen && (
        <div className="bg-white border rounded-xl shadow-sm mb-6 px-5 py-5">
          <div className="flex justify-between mb-4">
            <h2 className="font-medium">
              {editing ? "Edit Category" : "Add Category"}
            </h2>
            <button onClick={reset} className="text-slate-500">
              ✕
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <input
              placeholder="Name *"
              className="border px-3 py-2 rounded-lg text-sm"
              value={form.name || ""}
              onChange={(e) => {
                const name = e.target.value;
                const autoSlug = name
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/(^-|-$)/g, "");
                setForm({
                  ...form,
                  name,
                  slug: editing ? form.slug || autoSlug : autoSlug,
                });
              }}
            />

            <input
              placeholder="Slug (auto-generated)"
              className="border px-3 py-2 rounded-lg text-sm font-mono"
              value={form.slug || ""}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
            />

            <select
              className="border px-3 py-2 rounded-lg text-sm"
              value={form.status || "active"}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="active">Active</option>
              <option value="hidden">Hidden</option>
            </select>

            <input
              placeholder="Image URL"
              className="border px-3 py-2 rounded-lg text-sm"
              value={form.imageUrl || ""}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            />

            <textarea
              rows={2}
              placeholder="Short description…"
              className="border px-3 py-2 rounded-lg text-sm col-span-2 resize-none"
              value={form.description || ""}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />

            <input
              type="file"
              className="col-span-2 text-sm"
              onChange={(e) => setFile(e.target.files[0])}
            />

            {(file || form.imageUrl) && (
              <img
                src={file ? URL.createObjectURL(file) : form.imageUrl}
                className="h-20 rounded-lg object-cover col-span-2"
              />
            )}
          </div>

          <div className="mt-4 flex gap-3">
            <button
              onClick={submit}
              className="bg-indigo-600 text-white px-5 py-2 rounded-lg"
            >
              Save
            </button>
            <button
              className="border-2 rounded-lg text-black ml-3 px-4 py-2 hover:bg-slate-200"
              onClick={reset}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Category Table */}
      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        <div className="grid grid-cols-[2.5fr_1.5fr_1fr_1fr_1fr] px-5 py-3 text-xs bg-slate-50 text-slate-500">
          <div className="ml-5">Category</div>
          <div>Slug</div>
          <div>Products</div>
          <div>Status</div>
          <div className="text-right">Actions</div>
        </div>

        {paginated.map((c) => (
          <div
            key={c._id}
            className="grid grid-cols-[2.5fr_1.5fr_1fr_1fr_1fr] px-5 py-4 items-center border-t hover:bg-slate-50"
          >
            {/* Category */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-slate-100 overflow-hidden">
                {resolveImage(c) && (
                  <div className="h-10 w-auto overflow-hidden">
                    <img
                      src={resolveImage(c)}
                      alt={c.name}
                      className="w-full h-full object-cover cursor-pointer hover:opacity-80"
                      onClick={() => {
                        setPreviewImage(resolveImage(c));
                        setPreviewOpen(true);
                      }}
                    />
                  </div>
                )}
              </div>
              <span className="font-medium">{c.name}</span>
            </div>

            {/* Description */}
            <div className="font-mono text-sm text-slate-500 hidden xl:block">
              {c.description ? (
                c.description.slice(0, 40) +
                (c.description.length > 40 ? "…" : "")
              ) : (
                <span className="text-slate-300">—</span>
              )}
            </div>

            {/* Product Count */}
            <div className="font-medium">{productCount[c._id] || 0}</div>

            {/* Status */}
            <span
              className={`text-xs px-2 py-1 rounded-full w-fit ${
                c.status === "hidden"
                  ? "bg-slate-200 text-slate-600"
                  : "bg-green-100 text-green-700"
              }`}
            >
              {c.status === "hidden" ? "Hidden" : "Active"}
            </span>

            {/* Actions */}
            <div className="flex justify-end gap-2">
              <button
                className="p-2 rounded-lg hover:bg-indigo-100 text-indigo-600 border"
                title="Edit"
                onClick={() => {
                  setEditing(c);
                  setForm({
                    name: c.name,
                    slug: c.slug || "",
                    status: c.status,
                    imageUrl: c.imageUrl || "",
                    description: c.description || "",
                  });
                  setPanelOpen(true);
                }}
              >
                <Pencil size={16} />
              </button>

              <button
                className="p-2 rounded-lg hover:bg-red-50 text-red-600 border"
                title="Delete"
                onClick={() => {
                  setToDelete(c);
                  setConfirmOpen(true);
                }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-4 bg-white border-t">
          {/* Left: showing text */}
          <p className="text-sm text-slate-500">
            Showing {(page - 1) * ITEMS_PER_PAGE + 1}-
            {Math.min(page * ITEMS_PER_PAGE, filtered.length)} of{" "}
            {filtered.length}
          </p>

          {/* Right: controls */}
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

      <ConfirmModal
        open={confirmOpen}
        title="Delete Category"
        message={`Delete "${toDelete?.name}" permanently?`}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={async () => {
          await fetch(
            `${import.meta.env.VITE_API_URL}/api/categories/${toDelete._id}`,
            {
              method: "DELETE",
            },
          );
          setConfirmOpen(false);
          load();
        }}
      />
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="relative bg-white rounded-xl shadow-xl max-w-3xl w-full mx-4 p-4">
            {/* Close button */}
            <button
              onClick={() => {
                setPreviewOpen(false);
                setPreviewImage(null);
              }}
              className="absolute top-3 right-3 text-slate-500 hover:text-black"
            >
              ✕
            </button>

            {/* Image */}
            <div className="w-full max-h-[80vh] overflow-hidden flex items-center justify-center">
              <img
                src={previewImage}
                alt="Preview"
                className="max-h-[80vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
