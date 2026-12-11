
const express = require("express");
const router = express.Router();

const SubCategory = require("../models/SubCategory");
const Category = require("../models/Category");

const protect = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");
const { getCached, setCached, invalidateCache } = require("../utils/responseCache");

// GET active subcategories
router.get("/", async (req, res) => {
  try {
    res.set("Cache-Control", "public, max-age=30, stale-while-revalidate=60");
    const cacheKey = `subcategories:${req.query.category || "all"}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const filter = { isActive: true };

    if (req.query.category) {
      filter.category = req.query.category;
    }

    const subCategories = await SubCategory.find(filter)
      .populate("category", "name slug")
      .select("-__v")
      .sort({ sortOrder: 1, name: 1 })
      .lean();

    setCached(cacheKey, subCategories);
    res.json(subCategories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET all subcategories for admin
router.get("/admin/all", protect, adminOnly, async (req, res) => {
  try {
    const subCategories = await SubCategory.find()
      .populate("category", "name slug")
      .sort({ sortOrder: 1, createdAt: -1 });

    res.json(subCategories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ADD subcategory
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { name, slug, category } = req.body;

    if (!name || !slug || !category) {
      return res.status(400).json({
        message: "Name, slug and category are required",
      });
    }

    const parentCategory = await Category.findById(category);

    if (!parentCategory) {
      return res.status(400).json({
        message: "Invalid category",
      });
    }

    const subCategory = await SubCategory.create({
      ...req.body,
      category: parentCategory._id,
    });
    invalidateCache("subcategories:");
    invalidateCache("products:");

    res.status(201).json(subCategory);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// UPDATE subcategory
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (req.body.category) {
      const parentCategory = await Category.findById(req.body.category);

      if (!parentCategory) {
        return res.status(400).json({
          message: "Invalid category",
        });
      }
    }

    const subCategory = await SubCategory.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!subCategory) {
      return res.status(404).json({
        message: "Subcategory not found",
      });
    }

    invalidateCache("subcategories:");
    invalidateCache("products:");

    res.json(subCategory);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE subcategory
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const subCategory = await SubCategory.findById(req.params.id);

    if (!subCategory) {
      return res.status(404).json({
        message: "Subcategory not found",
      });
    }

    await subCategory.deleteOne();
    invalidateCache("subcategories:");
    invalidateCache("products:");

    res.json({ message: "Subcategory deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
