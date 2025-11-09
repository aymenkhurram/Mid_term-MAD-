import mongoose from "mongoose";
import dotenv from "dotenv";
import MenuItem from "./models/MenuItem.js";

dotenv.config();

const data = [
  { name: "Espresso", category: "Hot Drinks", price: 800.5, inStock: true },
  { name: "Cappuccino", category: "Hot Drinks", price: 550.5, inStock: true },
  { name: "Latte", category: "Hot Drinks", price: 900.0, inStock: true },
  { name: "Iced Coffee", category: "Cold Drinks", price: 800.0, inStock: true },
  { name: "Croissant", category: "Pastries", price: 700.5, inStock: true },
  { name: "Muffin", category: "Pastries", price: 400.0, inStock: false }
];

async function run() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB for seeding");

    await MenuItem.deleteMany({});
    await MenuItem.insertMany(data);

    const count = await MenuItem.countDocuments();
    console.log("Seeded items:", count);
  } catch (e) {
    console.error("Seeding failed:", e.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}
run();
