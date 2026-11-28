
const express = require("express");
const router = express.Router();

const Category = require("../models/Category");
const SubCategory = require("../models/SubCategory");
const Product = require("../models/Product");

const protect = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

// GET all active categories (Public)
router.get("/", async (req, res) => {
  try {
    const categories = await Category.find({
      isActive: true,
    }).sort({ sortOrder: 1, name: 1 });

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

    res.json({ message: "Category deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
