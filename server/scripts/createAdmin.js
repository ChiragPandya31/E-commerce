import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";

dotenv.config();

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/mern_ecommerce";

async function createAdmin() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB.");

    const adminEmail = "admin@ecom.com";
    const existing = await User.findOne({ email: adminEmail });

    if (existing) {
      console.log(
        "Admin user already exists. Updating role to 'admin' and resetting password to '123'...",
      );
      existing.role = "admin";
      existing.password = "123"; // Will be hashed by pre-save hook
      await existing.save();
      console.log("Admin user updated.");
    } else {
      console.log("Creating new admin user...");
      await User.create({
        name: "Admin User",
        username: "admin",
        email: adminEmail,
        password: "123",
        role: "admin",
      });
      console.log("Admin user created.");
    }

    process.exit(0);
  } catch (err) {
    console.error("Error creating admin:", err);
    process.exit(1);
  }
}

createAdmin();
