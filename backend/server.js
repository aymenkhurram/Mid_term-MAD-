import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import MenuItem from "./models/MenuItem.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const uri = process.env.MONGODB_URI;

// connect to MongoDB
mongoose
  .connect(uri)
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err?.message || "no response");
  });

// health route
app.get("/", (_req, res) => {
  res.json({ message: "Coffee shop server running on port " + PORT });
});

// GET /menu — all items
app.get("/menu", async (_req, res) => {
  try {
    const items = await MenuItem.find().sort({ category: 1, name: 1 });
    res.json({ count: items.length, items });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch menu" });
  }
});

// GET /menu/random — one random in-stock item
app.get("/menu/random", async (_req, res) => {
  try {
    const [item] = await MenuItem.aggregate([
      { $match: { inStock: true } },
      { $sample: { size: 1 } }
    ]);
    if (!item) return res.status(404).json({ error: "No in-stock items" });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch random item" });
  }
});

// global error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Server error" });
});

app.listen(PORT, () => {
  console.log("Coffee shop server running on port " + PORT);
});
