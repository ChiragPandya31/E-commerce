import express from "express";
import multer from "multer";
import Product from "../models/Product.js";

const router = express.Router();

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (_, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});

const upload = multer({ storage });

/* ── helper: parse multi-value FormData fields ── */
function parseArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val.filter(Boolean);
  // single string – might be JSON array or single value
  try {
    const p = JSON.parse(val);
    return Array.isArray(p) ? p.filter(Boolean) : [val];
  } catch {
    return [val];
  }
}

function parseSpecifications(val) {
  if (!val) return [];
  if (Array.isArray(val))
    return val.map((s) => (typeof s === "string" ? JSON.parse(s) : s));
  try {
    return JSON.parse(val);
  } catch {
    return [];
  }
}

/* GET all */
router.get("/", async (_, res) => {
  const data = await Product.find().populate("category");
  res.json(data);
});

/* ── HOMEPAGE OPTIMIZED ENDPOINTS  */
const CARD_FIELDS =
  "name brand price salePrice sale rating reviewsCount stockStatus image imageUrl category createdAt";

/* GET /most-sold — sorted by reviewsCount desc */
router.get("/most-sold", async (_, res) => {
  try {
    const data = await Product.find({ stockStatus: { $ne: "out" } })
      .sort({ reviewsCount: -1 })
      .limit(6)
      .select(CARD_FIELDS)
      .populate("category", "name slug");
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* GET /top-rated — sorted by rating desc */
router.get("/top-rated", async (_, res) => {
  try {
    const data = await Product.find({ rating: { $gt: 0 } })
      .sort({ rating: -1 })
      .limit(6)
      .select(CARD_FIELDS)
      .populate("category", "name slug");
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* GET /top-deals — products with discounts, sorted by highest discount %
   Compatible with MongoDB 3.6+ — no $expr inside $or              */
router.get("/top-deals", async (_, res) => {
  try {
    /* Fetch products that have EITHER a sale% OR a salePrice set */
    const [bySalePrice, bySalePct] = await Promise.all([
      /* Products with explicit salePrice field (any numeric value) */
      Product.find({ salePrice: { $exists: true, $type: "number" } })
        .select(
          "name brand price salePrice sale rating reviewsCount stockStatus image imageUrl category createdAt",
        )
        .populate("category", "name slug")
        .lean(),
      /* Products with a sale percentage */
      Product.find({ sale: { $gt: 0 } })
        .select(
          "name brand price salePrice sale rating reviewsCount stockStatus image imageUrl category createdAt",
        )
        .populate("category", "name slug")
        .lean(),
    ]);

    /* Merge and deduplicate by _id */
    const map = new Map();
    [...bySalePrice, ...bySalePct].forEach((p) => map.set(String(p._id), p));
    const merged = Array.from(map.values());

    /* Calculate real discount % for each product */
    const withDiscount = merged
      .map((p) => {
        let effectivePrice = p.price;
        if (p.salePrice && p.salePrice < p.price) {
          effectivePrice = p.salePrice;
        } else if (p.sale > 0) {
          effectivePrice = Math.round(p.price * (1 - p.sale / 100));
        }
        const discountPct =
          effectivePrice < p.price
            ? Math.round(((p.price - effectivePrice) / p.price) * 100)
            : 0;
        return { ...p, discountPct };
      })
      .filter((p) => p.discountPct > 0)
      .sort((a, b) => b.discountPct - a.discountPct)
      .slice(0, 6);

    res.json(withDiscount);
  } catch (err) {
    console.error("/top-deals error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

/* GET /new-arrivals — sorted by createdAt desc */
router.get("/new-arrivals", async (_, res) => {
  try {
    const data = await Product.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .select(CARD_FIELDS)
      .populate("category", "name slug");
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* GET /trending — sorted by rating * reviewsCount score */
router.get("/trending", async (_, res) => {
  try {
    const data = await Product.aggregate([
      { $match: { stockStatus: { $ne: "out" }, rating: { $gt: 0 } } },
      {
        $addFields: {
          trendScore: {
            $multiply: ["$rating", { $ifNull: ["$reviewsCount", 0] }],
          },
        },
      },
      { $sort: { trendScore: -1 } },
      { $limit: 6 },
      {
        $lookup: {
          from: "categories",
          localField: "category",
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          name: 1,
          brand: 1,
          price: 1,
          salePrice: 1,
          sale: 1,
          rating: 1,
          reviewsCount: 1,
          stockStatus: 1,
          image: 1,
          imageUrl: 1,
          createdAt: 1,
          "category.name": 1,
          "category.slug": 1,
        },
      },
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* POST create */
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const {
      name,
      brand,
      description,
      price,
      salePrice,
      sale,
      category,
      imageUrl,
      quantity,
      rating,
      reviewsCount,
    } = req.body;

    const product = new Product({
      name,
      brand: brand || "",
      description: description || "",
      price: Number(price),
      salePrice: salePrice ? Number(salePrice) : null,
      sale: sale !== undefined ? Number(sale) : 0,
      category,
      quantity: quantity !== undefined ? Number(quantity) : 100,
      imageUrl: imageUrl || undefined,
      image: req.file ? `/uploads/${req.file.filename}` : undefined,
      images: parseArray(req.body.images),
      highlights: parseArray(req.body.highlights),
      specifications: parseSpecifications(req.body.specifications),
      rating: rating ? Number(rating) : 0,
      reviewsCount: reviewsCount ? Number(reviewsCount) : 0,
    });

    await product.save();
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

/* GET single */
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate("category");
    if (!product) return res.status(505).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Invalid product ID" });
  }
});

/* PUT update */
router.put("/:id", upload.single("image"), async (req, res) => {
  try {
    const updateData = {
      name: req.body.name,
      brand: req.body.brand || "",
      description: req.body.description || "",
      price: Number(req.body.price),
      category: req.body.category,
      quantity: Number(req.body.quantity),
      sale: Number(req.body.sale) || 0,
      highlights: parseArray(req.body.highlights),
      specifications: parseSpecifications(req.body.specifications),
      rating: req.body.rating ? Number(req.body.rating) : 0,
      reviewsCount: req.body.reviewsCount ? Number(req.body.reviewsCount) : 0,
    };

    // salePrice: allow clearing by sending empty string
    if (req.body.salePrice !== undefined && req.body.salePrice !== "") {
      updateData.salePrice = Number(req.body.salePrice);
    } else {
      updateData.salePrice = null;
    }

    if (req.body.imageUrl) updateData.imageUrl = req.body.imageUrl;
    if (req.file) updateData.image = `/uploads/${req.file.filename}`;

    // images array update
    const incomingImages = parseArray(req.body.images);
    if (incomingImages.length > 0) updateData.images = incomingImages;

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true },
    ).populate("category");

    res.json(updatedProduct);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

/* DELETE */
router.delete("/:id", async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});
5
export default router;
