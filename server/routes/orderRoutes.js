import express from "express";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { protectUser } from "../middleware/userAuth.js";

const router = express.Router();

// PUBLIC: Track order by order number (last 6 of _id)
router.get("/track/:orderNumber", async (req, res) => {
  try {
    const num = req.params.orderNumber.trim().toUpperCase();
    if (!num || num.length < 6) {
      return res.status(400).json({ message: "Invalid order number" });
    }

    // Find order whose _id ends with the given order number
    const orders = await Order.find();
    const order = orders.find(
      (o) => o._id.toString().slice(-6).toUpperCase() === num.slice(-6),
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Return only safe fields
    res.json({
      _id: order._id,
      status: order.status,
      items: order.items.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        price: i.price,
      })),
      totalAmount: order.totalAmount,
      shippingAddress: {
        name: order.shippingAddress?.name,
        address: order.shippingAddress?.address,
        city: order.shippingAddress?.city,
        zip: order.shippingAddress?.zip,
      },
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE ORDER
router.post("/", protectUser, async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).json({ message: "Request body missing" });
    }
    const { items, shippingAddress, totalAmount } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "No items in order" });
    }

    // Stock validation
    const productIds = items.map((i) => i.product);
    const products = await Product.find({ _id: { $in: productIds } });

    const productMap = {};
    products.forEach((p) => {
      productMap[p._id.toString()] = p;
    });

    const stockErrors = [];
    for (const item of items) {
      const dbProduct = productMap[item.product];
      if (!dbProduct) {
        stockErrors.push(`Product ${item.name || item.product} not found`);
        continue;
      }
      if (item.quantity > dbProduct.quantity) {
        stockErrors.push(
          `"${dbProduct.name}" — only ${dbProduct.quantity} left in stock (requested ${item.quantity})`,
        );
      }
    }

    if (stockErrors.length > 0) {
      return res.status(400).json({
        message: "Insufficient stock",
        errors: stockErrors,
      });
    }

    // Create order
    const order = await Order.create({
      user: req.user._id,
      items,
      shippingAddress,
      totalAmount,
    });

    // Decrement stock
    for (const item of items) {
      const dbProduct = productMap[item.product];
      dbProduct.quantity -= item.quantity;
      await dbProduct.save(); // triggers pre-save → updates stockStatus
    }

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET SINGLE ORDER (for invoice)
router.get("/:id", protectUser, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      "user",
      "name email",
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // security check (user can only access their own order)
    if (order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET USER ORDERS (requested endpoint)
router.get("/my-orders", protectUser, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("items.product", "name image price imageUrl")
      .sort({
        createdAt: -1,
      });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET USER ORDERS (legacy)
router.get("/my", protectUser, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({
    createdAt: -1,
  });
  res.json(orders);
});

export default router;
