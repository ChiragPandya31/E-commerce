import express from "express";
import { protectAdmin } from "../middleware/adminAuth.js";
import Review from "../models/Review.js";
import Product from "../models/Product.js";

const router = express.Router();

/**
 * Recalculate and update Product rating & reviewsCount
 */
async function updateProductStats(productId) {
  const stats = await Review.aggregate([
    { $match: { product: productId, status: "approved" } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      rating: parseFloat(stats[0].avgRating.toFixed(1)),
      reviewsCount: stats[0].count,
    });
  } else {
    // If no approved reviews left
    await Product.findByIdAndUpdate(productId, {
      rating: 0,
      reviewsCount: 0,
    });
  }
}

/* GET /api/admin/reviews — list all reviews with moderation info */
router.get("/", protectAdmin, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};

    const reviews = await Review.find(filter)
      .populate("user", "name email")
      .populate("product", "name")
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* PATCH /api/admin/reviews/:id/approve */
router.patch("/:id/approve", protectAdmin, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: "Review not found" });

    review.status = "approved";
    await review.save();

    // Trigger update
    await updateProductStats(review.product);

    res.json({ message: "Review approved", review });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* PATCH /api/admin/reviews/:id/reject */
router.patch("/:id/reject", protectAdmin, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: "Review not found" });

    const oldStatus = review.status;
    review.status = "rejected";
    await review.save();

    // If it was already approved, we need to recalculate
    if (oldStatus === "approved") {
      await updateProductStats(review.product);
    }

    res.json({ message: "Review rejected", review });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
