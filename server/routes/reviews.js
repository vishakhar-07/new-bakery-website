
const express = require("express");
const mongoose = require("mongoose");

const Review = require("../models/Review");
const Order = require("../models/Order");
const Product = require("../models/Product");

const protect = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

const router = express.Router();

// POST: Submit customer review
router.post("/", async (req, res) => {
  try {
    const { orderNumber, phone, productId, rating, comment } = req.body;

    // Validate required fields
    if (
      orderNumber === undefined ||
      orderNumber === null ||
      !String(orderNumber).trim() ||
      !phone ||
      !productId ||
      rating === undefined ||
      rating === null ||
      !comment
    ) {
      return res.status(400).json({
        message: "Please fill all required fields.",
      });
    }

    // Validate product ID
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        message: "Invalid product ID.",
      });
    }

    // Validate rating
    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        message: "Rating must be between 1 and 5.",
      });
    }

    // Validate comment
    const cleanComment = String(comment).trim();

    if (cleanComment.length < 5 || cleanComment.length > 1000) {
      return res.status(400).json({
        message: "Review must contain 5 to 1000 characters.",
      });
    }

    // Accept both #1001 and 1001
    const cleanOrderNumber = String(orderNumber)
      .trim()
      .replace(/^#/, "");

    if (!/^\d+$/.test(cleanOrderNumber)) {
      return res.status(400).json({
        message: "Please enter a valid order number, e.g. #1001.",
      });
    }

    const numericOrderNumber = Number(cleanOrderNumber);

    if (
      !Number.isSafeInteger(numericOrderNumber) ||
      numericOrderNumber <= 0
    ) {
      return res.status(400).json({
        message: "Please enter a valid order number.",
      });
    }

    console.log("REVIEW INPUT:", {
  orderNumber: numericOrderNumber,
  phone: String(phone).trim(),
});

    // Find order using order number and phone
    const order = await Order.findOne({
      orderNumber: numericOrderNumber,
      phone: String(phone).trim(),
    });

    console.log("ORDER FOUND:", order ? "YES" : "NO");

    if (!order) {
      return res.status(404).json({
        message: "Order not found. Please check order number and phone.",
      });
    }

    // Allow reviews only after delivery
    if (order.status !== "delivered") {
      return res.status(400).json({
        message: "You can review products only after delivery.",
      });
    }


    console.log("CURRENT PRODUCT ID:", productId);

console.log(
  "ORDER PRODUCT IDS:",
  order.items.map((item) => ({
    productId: item.product?.toString(),
    productName: item.productName,
  }))
);

console.log("ORDER STATUS:", order.status);


    // Check whether product belongs to this order
    const purchasedProduct = order.items.some(
      (item) =>
        item.product &&
        item.product.toString() === productId
    );

    if (!purchasedProduct) {
      return res.status(400).json({
        message: "This product was not found in your order.",
      });
    }

    // Check product existence
    const productExists = await Product.findById(productId);

    if (!productExists) {
      return res.status(404).json({
        message: "Product not found.",
      });
    }

    // Create review
    const review = await Review.create({
      product: productId,
      order: order._id,
      customerName: order.customerName,
      phone: order.phone,
      rating: numericRating,
      comment: cleanComment,
      isApproved: false,
    });

    return res.status(201).json({
      message: "Review submitted successfully. Waiting for admin approval.",
      review,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already reviewed this product for this order.",
      });
    }

    console.error("Submit Review Error:", error);

    return res.status(500).json({
      message: "Unable to submit review.",
    });
  }
});

// GET: Approved reviews for a product
router.get("/product/:productId", async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        message: "Invalid product ID.",
      });
    }

    const reviews = await Review.find({
      product: productId,
      isApproved: true,
    })
      .sort({ createdAt: -1 })
      .select("-phone -order");

    const totalReviews = reviews.length;

    const averageRating =
      totalReviews > 0
        ? Number(
            (
              reviews.reduce((sum, review) => sum + review.rating, 0) /
              totalReviews
            ).toFixed(1)
          )
        : 0;

    return res.status(200).json({
      totalReviews,
      averageRating,
      reviews,
    });
  } catch (error) {
    console.error("Fetch Product Reviews Error:", error);

    return res.status(500).json({
      message: "Unable to fetch product reviews.",
    });
  }
});

// GET: Latest approved reviews
router.get("/", async (req, res) => {
  try {
    const reviews = await Review.find({ isApproved: true })
      .populate("product", "name images")
      .select("-phone -order")
      .sort({ createdAt: -1 })
      .limit(8);

    return res.status(200).json(reviews);
  } catch (error) {
    console.error("Fetch Reviews Error:", error);

    return res.status(500).json({
      message: "Unable to fetch reviews.",
    });
  }
});

// GET: All reviews for admin
router.get("/admin", protect, adminOnly, async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate("product", "name images")
      .populate("order", "orderNumber")
      .sort({ createdAt: -1 });

    return res.status(200).json(reviews);
  } catch (error) {
    console.error("Admin Reviews Error:", error);

    return res.status(500).json({
      message: "Unable to load admin reviews.",
    });
  }
});

// PATCH: Approve or reject review
router.patch("/:id/approval", protect, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { isApproved } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid review ID.",
      });
    }

    if (typeof isApproved !== "boolean") {
      return res.status(400).json({
        message: "isApproved must be true or false.",
      });
    }

    const review = await Review.findByIdAndUpdate(
      id,
      { isApproved },
      { new: true, runValidators: true }
    )
      .populate("product", "name images")
      .populate("order", "orderNumber");

    if (!review) {
      return res.status(404).json({
        message: "Review not found.",
      });
    }

    return res.status(200).json({
      message: isApproved
        ? "Review approved successfully."
        : "Review rejected successfully.",
      review,
    });
  } catch (error) {
    console.error("Update Review Error:", error);

    return res.status(500).json({
      message: "Unable to update review.",
    });
  }
});

module.exports = router;
