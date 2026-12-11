
const express = require("express");
const router = express.Router();

const Category = require("../models/Category");
const SubCategory = require("../models/SubCategory");
const Product = require("../models/Product");

const protect = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");
const { getCached, setCached, invalidateCache } = require("../utils/responseCache");

// GET all active categories (Public)
router.get("/", async (req, res) => {
  try {
    res.set("Cache-Control", "public, max-age=30, stale-while-revalidate=60");
    const cached = getCached("categories:active");
    if (cached) {
      return res.json(cached);
    }

    const categories = await Category.find({
      isActive: true,
    })
      .select("-__v")
      .sort({ sortOrder: 1, name: 1 })
      .lean();

    setCached("categories:active", categories);
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET all categories (Admin)
router.get("/admin/all", protect, adminOnly, async (req, res) => {
  try {
    const categories = await Category.find().sort({
      sortOrder: 1,
      createdAt: -1,
    });

    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ADD category
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { name, slug } = req.body;

    if (!name || !slug) {
      return res.status(400).json({
        message: "Category name and slug are required",
      });
    }

    const category = await Category.create(req.body);
    invalidateCache("categories:");
    invalidateCache("subcategories:");
    invalidateCache("products:");

    res.status(201).json(category);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// UPDATE category
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    invalidateCache("categories:");
    invalidateCache("subcategories:");
    invalidateCache("products:");

    res.json(category);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE category
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    const [subCategoryExists, productExists] = await Promise.all([
      SubCategory.exists({ category: category._id }),
      Product.exists({ category: category.slug }),
    ]);

    if (subCategoryExists || productExists) {
      return res.status(400).json({
        message:
          "This category contains subcategories or products. Remove or reassign them before deleting.",
      });
    }

    await category.deleteOne();
    invalidateCache("categories:");
    invalidateCache("subcategories:");
    invalidateCache("products:");

    res.json({ message: "Category deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
