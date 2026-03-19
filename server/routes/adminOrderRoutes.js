import express from "express";
import Order from "../models/Order.js";

const router = express.Router();

/* GET ALL ORDERS — ADMIN */
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (err) {
    res.status(500).json([]);
  }
});

/* UPDATE ORDER STATUS — ADMIN */
router.put("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    const allowed = [
      "Placed",
      "Confirmed",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.status = status;
    await order.save();

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
