import express from "express";
import Wishlist from "../models/Wishlist.js";
import { protectUser } from "../middleware/userAuth.js";

const router = express.Router();

// GET USER WISHLIST
router.get("/", protectUser, async (req, res) => {
  try {
    const wishlist = await Wishlist.find({ user: req.user._id }).populate(
      "product",
    );
    res.json(wishlist.map((item) => item.product));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// TOGGLE WISHLIST ITEM
router.post("/:productId", protectUser, async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user._id;

    const existing = await Wishlist.findOne({
      user: userId,
      product: productId,
    });

    if (existing) {
      await Wishlist.deleteOne({ _id: existing._id });
      return res.json({ message: "Removed from wishlist", status: "removed" });
    } else {
      await Wishlist.create({ user: userId, product: productId });
      return res.json({ message: "Added to wishlist", status: "added" });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// REMOVE WISHLIST ITEM (Explicit)
router.delete("/:productId", protectUser, async (req, res) => {
  try {
    const { productId } = req.params;
    await Wishlist.deleteOne({ user: req.user._id, product: productId });
    res.json({ message: "Removed from wishlist" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
