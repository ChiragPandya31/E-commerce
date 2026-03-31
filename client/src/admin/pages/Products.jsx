import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  MinusCircle,
  Image as ImageIcon,
} from "lucide-react";
import { FiPlusCircle, FiMinusCircle } from "react-icons/fi";
import { adminApi } from "../services/adminApi";
import ConfirmModal from "../components/ConfirmModal";
import useDragColumns from "../../hooks/useDragColumns";

/* constants */
const ITEMS_PER_PAGE = 20;

const PRODUCT_COLUMNS = [
  { key: "product", label: "Product" },
  { key: "id", label: "ID" },
  { key: "price", label: "Price" },
  { key: "sale", label: "Sale Price" },
  { key: "qty", label: "Qty." },
  { key: "stock", label: "Stock" },
  { key: "action", label: "Action" },
];

/* helpers */
const resolveImage = (p) => {
  if (p.imageUrl && p.imageUrl.startsWith("http")) return p.imageUrl;
  if (p.image && p.image.startsWith("http")) return p.image;
  if (p.image) return `${import.meta.env.VITE_API_URL}${p.image}`;
  return null;
};

const EMPTY_FORM = {
  name: "",
  brand: "",
  description: "",
  price: "",
  salePrice: "",
  sale: "0",
  quantity: "",
  category: "",
  rating: "",
  reviewsCount: "",
};

/* labeled input */
function Field({ label, error, children }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
        {label}
      </label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

/* main page */
export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [panelOpen, setPanelOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState(null);

  /* dynamic arrays */
  const [imageUrls, setImageUrls] = useState([""]);
  const [highlights, setHighlights] = useState([""]);
  const [specifications, setSpecifications] = useState([
    { key: "", value: "" },
  ]);

  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [sort, setSort] = useState(() => searchParams.get("sort") || "newest");
  const [filterCat, setFilterCat] = useState(
    () => searchParams.get("cat") || "",
  );
  const [page, setPage] = useState(() => Number(searchParams.get("page")) || 1);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [previewImg, setPreviewImg] = useState(null);

  const { columns, onDragStart, onDrop } = useDragColumns(PRODUCT_COLUMNS);

  /* sync URL */
  useEffect(() => {
    const p = new URLSearchParams();
    if (page > 1) p.set("page", page);
    if (search) p.set("search", search);
    if (sort && sort !== "newest") p.set("sort", sort);
    if (filterCat) p.set("cat", filterCat);
    setSearchParams(p, { replace: true });
  }, [page, search, sort, filterCat]);

  useEffect(() => {
    setPage(1);
  }, [search, sort, filterCat]);

  /* load */
  const load = async () => {
    setProducts(await adminApi.getProducts());
    setCategories(await adminApi.getCategories());
  };
  useEffect(() => {
    load();
  }, []);

  /* form helpers */
  const reset = () => {
    setPanelOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
    setFile(null);
    setImageUrls([""]);
    setHighlights([""]);
    setSpecifications([{ key: "", value: "" }]);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name || "",
      brand: p.brand || "",
      description: p.description || "",
      price: p.price ?? "",
      salePrice: p.salePrice ?? "",
      sale: p.sale ?? "0",
      quantity: p.quantity ?? "",
      category: p.category?._id || "",
      rating: p.rating ?? "",
      reviewsCount: p.reviewsCount ?? "",
    });

    /* Preload images array — support new images[], legacy imageUrl, legacy image */
    const preloaded = [];
    if (p.images?.length) {
      p.images.forEach((img) => {
        const url = img.startsWith("http")
          ? img
          : `${import.meta.env.VITE_API_URL}${img}`;
        preloaded.push(url);
      });
    }
    if (!preloaded.length && p.imageUrl) preloaded.push(p.imageUrl);
    if (!preloaded.length && p.image) {
      preloaded.push(
        p.image.startsWith("http")
          ? p.image
          : `${import.meta.env.VITE_API_URL}${p.image}`,
      );
    }
    setImageUrls([...preloaded, ""]); // always end with empty slot

    setHighlights(p.highlights?.length ? [...p.highlights, ""] : [""]);
    setSpecifications(
      p.specifications?.length
        ? [...p.specifications, { key: "", value: "" }]
        : [{ key: "", value: "" }],
    );
    setPanelOpen(true);
  };

  /* at least 1 filled image URL required */
  const filledImageUrls = imageUrls.map((u) => u.trim()).filter(Boolean);
  const isValid =
    form.name?.trim() &&
    form.category &&
    Number(form.price) > 0 &&
    filledImageUrls.length > 0;

  const submit = async () => {
    if (!isValid) return;

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append("image", file);

    /* images array — send each filled URL */
    filledImageUrls.forEach((url) => fd.append("images", url));
    /* also keep imageUrl for legacy compat */
    if (filledImageUrls[0]) fd.set("imageUrl", filledImageUrls[0]);

    /* highlights array */
    const filledH = highlights.filter((h) => h.trim());
    filledH.forEach((h) => fd.append("highlights", h));

    /* specifications as JSON array */
    const filledS = specifications.filter(
      (s) => s.key.trim() && s.value.trim(),
    );
    fd.append("specifications", JSON.stringify(filledS));

    await fetch(
      `${import.meta.env.VITE_API_URL}/api/products${editing ? `/${editing._id}` : ""}`,
      { method: editing ? "PUT" : "POST", body: fd },
    );
    reset();
    load();
  };

  /* filtering */
  const filtered = products
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    .filter((p) => !filterCat || p.category?._id === filterCat)
    .sort((a, b) => {
      if (sort === "price") return b.price - a.price;
      if (sort === "az") return a.name.localeCompare(b.name);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );

  /* cell renderer */
  const renderCell = (p, col) => {
    switch (col.key) {
      case "product":
        return (
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-lg bg-slate-100 overflow-hidden cursor-pointer"
              onClick={() => resolveImage(p) && setPreviewImg(resolveImage(p))}
            >
              {resolveImage(p) && (
                <img
                  src={resolveImage(p)}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div>
              <p className="font-medium text-sm line-clamp-1">{p.name}</p>
              <p className="text-xs text-slate-400">{p.category?.name}</p>
              {p.brand && (
                <p className="text-xs text-slate-400 italic">{p.brand}</p>
              )}
            </div>
          </div>
        );
      case "id":
        return (
          <span className="font-mono text-xs text-slate-400">
            #{p._id.slice(-6)}
          </span>
        );
      case "price":
        return <span className="text-slate-700 font-semibold">₹{p.price}</span>;
      case "sale":
        return p.salePrice ? (
          <span className="text-green-700 font-semibold">₹{p.salePrice}</span>
        ) : p.sale > 0 ? (
          <span className="text-amber-600">{p.sale}% off</span>
        ) : (
          <span className="text-slate-300">—</span>
        );
      case "qty":
        return <span>{p.quantity ?? 0}</span>;
      case "stock":
        return (
          <span
            className={`text-xs px-2 py-1 rounded-full font-medium ${
              p.stockStatus === "out"
                ? "bg-red-100 text-red-700"
                : p.stockStatus === "low"
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-green-100 text-green-700"
            }`}
          >
            {p.stockStatus === "out"
              ? "Out"
              : p.stockStatus === "low"
                ? "Low"
                : "In Stock"}
          </span>
        );
      case "action":
        return (
          <div className="flex justify-end gap-4">
            <button
              className="p-2 hover:bg-indigo-50 rounded-lg text-indigo-600 border"
              onClick={() => openEdit(p)}
            >
              <Pencil size={15} />
            </button>
            <button
              className="p-2 hover:bg-red-50 rounded-lg text-red-600 border"
              onClick={() => {
                setToDelete(p);
                setConfirmOpen(true);
              }}
            >
              <Trash2 size={15} />
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  /* RENDER─ */
  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h1 className="text-xl font-bold text-slate-800">Products</h1>
        <div className="flex items-center gap-2 flex-wrap">
          <select
            className="text-sm border rounded-lg px-3 py-2"
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            className="text-sm border rounded-lg px-3 py-2"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="newest">Newest</option>
            <option value="price">Price High</option>
            <option value="az">A–Z</option>
          </select>

          <input
            placeholder="Search…"
            className="text-sm border rounded-lg px-3 py-2"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button
            onClick={() => {
              reset();
              setPanelOpen(true);
            }}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-semibold"
          >
            <Plus size={16} /> Add Product
          </button>
        </div>
      </div>

      {/* ADD / EDIT PANEL */}
      {panelOpen && (
        <div className="bg-white border rounded-2xl shadow-sm mb-6 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-slate-800 text-base">
              {editing ? "Edit Product" : "Add Product"}
            </h2>
            <button
              onClick={reset}
              className="text-slate-400 hover:text-slate-600"
            >
              <X size={18} />
            </button>
          </div>

          {/* SECTION: Basic Info */}
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
            Basic Info
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
            <Field label="Product Name *">
              <input
                placeholder="e.g. Wireless Headphones"
                className="border rounded-lg px-3 py-2 text-sm"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </Field>

            <Field label="Brand">
              <input
                placeholder="e.g. Sony"
                className="border rounded-lg px-3 py-2 text-sm"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
              />
            </Field>

            <Field label="Category *">
              <select
                className="border rounded-lg px-3 py-2 text-sm"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Description">
              <textarea
                rows={2}
                placeholder="Short product description…"
                className="border rounded-lg px-3 py-2 text-sm col-span-full resize-none"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </Field>
          </div>

          {/* SECTION: Pricing */}
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
            Pricing & Stock
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-5">
            <Field label="Price (₹) *">
              <input
                type="number"
                min="0"
                placeholder="0"
                className="border rounded-lg px-3 py-2 text-sm"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </Field>

            <Field label="Sale Price (₹)">
              <input
                type="number"
                min="0"
                placeholder="Leave blank for none"
                className="border rounded-lg px-3 py-2 text-sm"
                value={form.salePrice}
                onChange={(e) =>
                  setForm({ ...form, salePrice: e.target.value })
                }
              />
            </Field>

            <Field label="Sale % (legacy)">
              <input
                type="number"
                min="0"
                max="100"
                placeholder="0"
                className="border rounded-lg px-3 py-2 text-sm"
                value={form.sale}
                onChange={(e) => setForm({ ...form, sale: e.target.value })}
              />
            </Field>

            <Field label="Quantity">
              <input
                type="number"
                min="0"
                placeholder="100"
                className="border rounded-lg px-3 py-2 text-sm"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
            </Field>

            {/* Stock preview */}
            <Field label="Stock Status">
              {(() => {
                const qty = Number(form.quantity) || 0;
                const st = qty <= 0 ? "out" : qty <= 5 ? "low" : "in";
                const cls =
                  st === "out"
                    ? "bg-red-100 text-red-700 border-red-200"
                    : st === "low"
                      ? "bg-yellow-100 text-yellow-700 border-yellow-200"
                      : "bg-green-100 text-green-700 border-green-200";
                return (
                  <div
                    className={`border rounded-lg px-3 py-2 text-sm font-semibold text-center ${cls}`}
                  >
                    {st === "out"
                      ? "Out of Stock"
                      : st === "low"
                        ? "Low Stock"
                        : "In Stock"}
                  </div>
                );
              })()}
            </Field>
          </div>

          {/* SECTION: Rating */}
          <div className="grid grid-cols-2 gap-4 mb-5">
            <Field label="Rating (0–5)">
              <input
                type="number"
                min="0"
                max="5"
                step="0.1"
                placeholder="4.2"
                className="border rounded-lg px-3 py-2 text-sm"
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: e.target.value })}
              />
            </Field>

            <Field label="Reviews Count">
              <input
                type="number"
                min="0"
                placeholder="0"
                className="border rounded-lg px-3 py-2 text-sm"
                value={form.reviewsCount}
                onChange={(e) =>
                  setForm({ ...form, reviewsCount: e.target.value })
                }
              />
            </Field>
          </div>

          {/* SECTION: Images */}
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
            Product Images
          </p>
          <p className="text-[11px] text-slate-400 mb-3">
            Add one or more image URLs. The first URL is used as the primary
            image.
          </p>

          <div className="space-y-3 mb-2">
            {imageUrls.map((url, i) => (
              <div key={i} className="flex flex-col gap-1.5">
                <div className="flex gap-2 items-center">
                  <div className="relative flex-1">
                    <ImageIcon
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                    <input
                      type="url"
                      placeholder={
                        i === 0
                          ? "Primary image URL (required)"
                          : `Image URL ${i + 1}`
                      }
                      className="w-full border rounded-lg pl-8 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                      value={url}
                      onChange={(e) => {
                        const next = [...imageUrls];
                        next[i] = e.target.value;
                        // auto-add blank slot when typing in last field
                        if (i === imageUrls.length - 1 && e.target.value.trim())
                          next.push("");
                        setImageUrls(next);
                      }}
                    />
                  </div>
                  {imageUrls.length > 1 && (
                    <button
                      type="button"
                      title="Remove image"
                      onClick={() =>
                        setImageUrls(imageUrls.filter((_, j) => j !== i))
                      }
                      className="shrink-0 text-red-400 hover:text-red-600 transition"
                    >
                      <FiMinusCircle size={17} />
                    </button>
                  )}
                </div>

                {/* Live preview thumbnail */}
                {url.trim() && (
                  <div className="flex items-center gap-2 pl-1">
                    <img
                      src={url.trim()}
                      alt={`preview-${i}`}
                      onError={(e) => {
                        e.currentTarget.src = "";
                        e.currentTarget.style.display = "none";
                      }}
                      className="h-14 w-14 object-cover rounded-lg border border-slate-200 bg-slate-50"
                    />
                    {i === 0 && (
                      <span className="text-[10px] font-bold text-blue-600 bg-blue-50 border border-blue-100 px-1.5 py-0.5 rounded-full">
                        Primary
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 mb-5">
            <button
              type="button"
              onClick={() => setImageUrls([...imageUrls, ""])}
              className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition"
            >
              <FiPlusCircle size={14} /> Add Image URL
            </button>

            <span className="text-slate-200 select-none">|</span>

            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-500">
                Or upload file:
              </label>
              <input
                type="file"
                accept="image/*"
                className="text-xs"
                onChange={(e) => setFile(e.target.files[0])}
              />
            </div>

            {file && (
              <img
                src={URL.createObjectURL(file)}
                className="h-12 w-12 object-cover rounded-lg border"
                alt="file-preview"
              />
            )}
          </div>

          {filledImageUrls.length === 0 && (
            <p className="text-xs text-red-500 mb-4 -mt-2">
              At least one image URL is required.
            </p>
          )}

          {/* SECTION: Highlights */}
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
            Highlights
          </p>
          <div className="space-y-2 mb-5">
            {highlights.map((h, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input
                  placeholder={`Highlight ${i + 1}`}
                  className="flex-1 border rounded-lg px-3 py-2 text-sm"
                  value={h}
                  onChange={(e) => {
                    const next = [...highlights];
                    next[i] = e.target.value;
                    // auto-add row when typing in last
                    if (i === highlights.length - 1 && e.target.value)
                      next.push("");
                    setHighlights(next);
                  }}
                />
                {highlights.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setHighlights(highlights.filter((_, j) => j !== i))
                    }
                    className="text-red-400 hover:text-red-600"
                  >
                    <MinusCircle size={16} />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => setHighlights([...highlights, ""])}
              className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700"
            >
              <PlusCircle size={14} /> Add highlight
            </button>
          </div>

          {/* SECTION: Specifications */}
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
            Specifications
          </p>
          <div className="space-y-2 mb-5">
            {specifications.map((s, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input
                  placeholder="Key (e.g. Connectivity)"
                  className="w-44 border rounded-lg px-3 py-2 text-sm"
                  value={s.key}
                  onChange={(e) => {
                    const next = [...specifications];
                    next[i] = { ...next[i], key: e.target.value };
                    if (i === specifications.length - 1 && e.target.value)
                      next.push({ key: "", value: "" });
                    setSpecifications(next);
                  }}
                />
                <input
                  placeholder="Value (e.g. Bluetooth 5.0)"
                  className="flex-1 border rounded-lg px-3 py-2 text-sm"
                  value={s.value}
                  onChange={(e) => {
                    const next = [...specifications];
                    next[i] = { ...next[i], value: e.target.value };
                    if (i === specifications.length - 1 && e.target.value)
                      next.push({ key: "", value: "" });
                    setSpecifications(next);
                  }}
                />
                {specifications.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setSpecifications(
                        specifications.filter((_, j) => j !== i),
                      )
                    }
                    className="text-red-400 hover:text-red-600"
                  >
                    <MinusCircle size={16} />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setSpecifications([...specifications, { key: "", value: "" }])
              }
              className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700"
            >
              <PlusCircle size={14} /> Add specification
            </button>
          </div>

          {/* ACTIONS */}
          <div className="flex gap-3 pt-2 border-t">
            <button
              onClick={submit}
              disabled={!isValid}
              className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50"
            >
              {editing ? "Update Product" : "Create Product"}
            </button>
            <button
              onClick={reset}
              className="border px-5 py-2 rounded-xl text-sm hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* TABLE */}
      <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
        {/* header row */}
        <div
          className="grid px-5 py-3 text-xs font-semibold text-slate-500 bg-slate-50 border-b"
          style={{
            gridTemplateColumns: `repeat(${columns.length}, minmax(0,1fr))`,
          }}
        >
          {columns.map((col, i) => (
            <div
              key={col.key}
              draggable
              onDragStart={() => onDragStart(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDrop(i)}
              className="cursor-move select-none"
            >
              {col.label}
            </div>
          ))}
        </div>

        {paginated.length === 0 ? (
          <p className="text-center py-14 text-slate-400 text-sm">
            No products found.
          </p>
        ) : (
          paginated.map((p) => (
            <div
              key={p._id}
              className="grid px-5 py-4 border-b hover:bg-slate-50 transition items-center"
              style={{
                gridTemplateColumns: `repeat(${columns.length}, minmax(0,1fr))`,
              }}
            >
              {columns.map((col) => (
                <div key={col.key}>{renderCell(p, col)}</div>
              ))}
            </div>
          ))
        )}
      </div>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-2 py-4 text-sm text-slate-500">
          <p>
            Showing {(page - 1) * ITEMS_PER_PAGE + 1}–
            {Math.min(page * ITEMS_PER_PAGE, filtered.length)} of{" "}
            {filtered.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="w-8 h-8 flex items-center justify-center rounded-lg border hover:bg-slate-100 disabled:opacity-30"
            >
              <ChevronLeft size={15} />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`w-8 h-8 rounded-lg text-xs font-semibold transition ${
                  n === page
                    ? "bg-indigo-600 text-white"
                    : "hover:bg-slate-100 text-slate-600"
                }`}
              >
                {n}
              </button>
            ))}

            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="w-8 h-8 flex items-center justify-center rounded-lg border hover:bg-slate-100 disabled:opacity-30"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      <ConfirmModal
        open={confirmOpen}
        title="Delete Product"
        message={`Delete "${toDelete?.name}" permanently?`}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={async () => {
          await fetch(
            `${import.meta.env.VITE_API_URL}/api/products/${toDelete._id}`,
            {
              method: "DELETE",
            },
          );
          setConfirmOpen(false);
          load();
        }}
      />

      {/* IMAGE PREVIEW */}
      {previewImg && (
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
          onClick={() => setPreviewImg(null)}
        >
          <div
            className="bg-white p-4 rounded-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-3 right-3 text-slate-400 hover:text-slate-700"
              onClick={() => setPreviewImg(null)}
            >
              <X size={16} />
            </button>
            <img
              src={previewImg}
              className="max-h-[80vh] max-w-[80vw] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
