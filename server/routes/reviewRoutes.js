import express from "express";
import { protectUser } from "../middleware/userAuth.js";
import Review from "../models/Review.js";
import Product from "../models/Product.js";

const router = express.Router();

/* POST /api/reviews/:productId — submit a review */
router.post("/:productId", protectUser, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const { productId } = req.params;
    const userId = req.user._id;

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    // Check if user already reviewed
    const existingReview = await Review.findOne({
      user: userId,
      product: productId,
    });
    if (existingReview) {
      return res
        .status(400)
        .json({ message: "You have already reviewed this product" });
    }

    const review = await Review.create({
      user: userId,
      product: productId,
      rating: Number(rating),
      comment,
      status: "pending", // Default
    });

    res.status(201).json({
      message: "Review submitted and awaiting approval",
      review,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* GET /api/reviews/product/:productId — get approved reviews */
router.get("/product/:productId", async (req, res) => {
  try {
    const reviews = await Review.find({
      product: req.params.productId,
      status: "approved",
    })
      .populate("user", "name username")
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/reviews/me/:productId
 * Helps UI determine if user already reviewed this item
 */
router.get("/me/:productId", protectUser, async (req, res) => {
  try {
    const review = await Review.findOne({
      user: req.user._id,
      product: req.params.productId,
    });
    res.json(review);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
