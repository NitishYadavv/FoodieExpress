
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5050;
const MONGODB_URI = process.env.MONGODB_URI;

app.use(cors());
app.use(express.json());

// ==================== FOOD SCHEMA ====================

const foodSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  emoji: { type: String, default: "🍽️" },
  description: { type: String, default: "" },
  rating: { type: Number, default: 4.5 },
});

const Food = mongoose.model("Food", foodSchema);

// ==================== ORDER SCHEMA ====================

const orderSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    customerPhone: {
      type: String,
      required: true,
      trim: true,
    },
    customerAddress: {
      type: String,
      required: true,
      trim: true,
    },
    items: [
      {
        foodId: {
          type: Number,
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        price: {
          type: Number,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["Pending", "Preparing", "Delivered", "Cancelled"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);

// ==================== INITIAL MENU ====================

const initialFoods = [
  {
    id: 1,
    name: "Classic Burger",
    category: "Burgers",
    price: 149,
    emoji: "🍔",
    description: "Juicy patty with fresh lettuce and cheese",
    rating: 4.8,
  },
  {
    id: 2,
    name: "Margherita Pizza",
    category: "Pizza",
    price: 249,
    emoji: "🍕",
    description: "Cheese, tomato and Italian herbs",
    rating: 4.9,
  },
  {
    id: 3,
    name: "Crispy French Fries",
    category: "Sides",
    price: 99,
    emoji: "🍟",
    description: "Golden, crispy and perfectly salted",
    rating: 4.6,
  },
  {
    id: 4,
    name: "Veggie Burger",
    category: "Burgers",
    price: 129,
    emoji: "🍔",
    description: "A delicious veggie patty with special sauce",
    rating: 4.7,
  },
  {
    id: 5,
    name: "Farmhouse Pizza",
    category: "Pizza",
    price: 299,
    emoji: "🍕",
    description: "Loaded with fresh vegetables and cheese",
    rating: 4.8,
  },
  {
    id: 6,
    name: "Chocolate Shake",
    category: "Drinks",
    price: 119,
    emoji: "🥤",
    description: "Rich, creamy and chocolatey",
    rating: 4.5,
  },
  {
    id: 7,
    name: "Cold Coffee",
    category: "Drinks",
    price: 109,
    emoji: "🧋",
    description: "Chilled coffee with a creamy finish",
    rating: 4.6,
  },
  {
    id: 8,
    name: "Cheese Garlic Bread",
    category: "Sides",
    price: 139,
    emoji: "🥖",
    description: "Toasted bread with garlic butter and cheese",
    rating: 4.7,
  },
];

// ==================== HEALTH CHECK ====================

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "FoodieExpress backend is running!",
    database:
      mongoose.connection.readyState === 1
        ? "connected"
        : "disconnected",
  });
});

// ==================== GET MENU ====================

app.get("/api/menu", async (req, res) => {
  try {
    const foods = await Food.find().sort({ id: 1 }).lean();

    res.json({
      success: true,
      count: foods.length,
      foods,
    });
  } catch (error) {
    console.error("Failed to fetch menu:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch menu",
    });
  }
});

// ==================== PLACE ORDER ====================

app.post("/api/orders", async (req, res) => {
  try {
    const {
      customerName,
      customerPhone,
      customerAddress,
      items,
    } = req.body;

    if (
      !customerName?.trim() ||
      !customerPhone?.trim() ||
      !customerAddress?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, phone, and address are required.",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    // Verify item IDs and calculate prices on the server.
    const requestedIds = items.map((item) => Number(item.foodId));

    if (
      requestedIds.some(
        (id) => !Number.isInteger(id) || id < 1
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid food item.",
      });
    }

    const uniqueIds = [...new Set(requestedIds)];
    const menuFoods = await Food.find({
      id: { $in: uniqueIds },
    }).lean();

    const menuById = new Map(
      menuFoods.map((food) => [food.id, food])
    );

    if (menuById.size !== uniqueIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more food items do not exist.",
      });
    }

    const orderItems = [];

    for (const item of items) {
      const foodId = Number(item.foodId);
      const quantity = Number(item.quantity);
      const food = menuById.get(foodId);

      if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Each quantity must be between 1 and 100.",
        });
      }

      orderItems.push({
        foodId: food.id,
        name: food.name,
        price: food.price,
        quantity,
      });
    }

    const totalAmount = orderItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    const order = await Order.create({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      items: orderItems,
      totalAmount,
    });

    res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      order,
    });
  } catch (error) {
    console.error("Failed to place order:", error);

    res.status(500).json({
      success: false,
      message: "Unable to place order.",
    });
  }
});

// ==================== GET ALL ORDERS ====================

app.get("/api/orders", async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Failed to fetch orders:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch orders.",
    });
  }
});

// ==================== START SERVER ====================

app.patch("/api/orders/:id/status", async (req, res) => {
  try {
    const allowedStatuses = [
      "Pending",
      "Preparing",
      "Delivered",
      "Cancelled",
    ];

    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.json({
      success: true,
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    console.error("Failed to update order:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update order status",
    });
  }
});


async function startServer() {
  try {
    if (!MONGODB_URI) {
      throw new Error(
        "MONGODB_URI is missing from the backend .env file"
      );
    }

    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB connected successfully");

    const foodCount = await Food.countDocuments();

    if (foodCount === 0) {
      await Food.insertMany(initialFoods);
      console.log("Initial menu added to MongoDB");
    } else {
      console.log(`Menu already contains ${foodCount} items`);
    }

    app.listen(PORT, () => {
      console.log(
        `FoodieExpress backend running at http://localhost:${PORT}`
      );
    });
  } catch (error) {
    console.error("Failed to start backend:", error.message);
    process.exitCode = 1;
  }
}

startServer();
