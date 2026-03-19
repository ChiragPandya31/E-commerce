import mongoose from "mongoose";

// helper – derive stockStatus from quantity
function deriveStockStatus(qty) {
  if (qty <= 0) return "out";
  if (qty <= 5) return "low";
  return "in";
}

const productSchema = new mongoose.Schema(
  {
    /* ── core ── */
    name: { type: String, required: true },
    brand: { type: String, default: "" },
    description: { type: String, default: "" },

    price: { type: Number, required: true },
    salePrice: { type: Number, default: null }, // explicit sale price (absolute ₹)
    sale: { type: Number, default: 0 }, // legacy % field – kept for backward compat

    /* ── category ── */
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    /* ── images ── */
    image: String, // legacy single image (local upload path)
    imageUrl: String, // legacy single image (external URL)
    images: { type: [String], default: [] }, // NEW: array of image URLs

    /* ── inventory ── */
    quantity: { type: Number, default: 100 },
    stockStatus: {
      type: String,
      enum: ["in", "low", "out"],
      default: "in",
    },

    /* ── rich content ── */
    highlights: { type: [String], default: [] },
    specifications: {
      type: [{ key: String, value: String }],
      default: [],
    },

    /* ── social proof ── */
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

/* Auto-derive stockStatus before save */
productSchema.pre("save", function () {
  if (this.isModified("quantity") || this.isNew) {
    this.stockStatus = deriveStockStatus(this.quantity);
  }
});

/* Auto-derive stockStatus before findOneAndUpdate */
productSchema.pre("findOneAndUpdate", function () {
  const update = this.getUpdate();
  if (update.quantity !== undefined) {
    update.stockStatus = deriveStockStatus(Number(update.quantity));
  }
});

export default mongoose.model("Product", productSchema);
