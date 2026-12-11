
const protect = require('../middleware/auth');
const express = require('express');
const Product = require('../models/Product');
const adminOnly = require('../middleware/adminOnly');
const Category = require('../models/Category');
const SubCategory = require('../models/SubCategory');
const { getCached, setCached, invalidateCache } = require('../utils/responseCache');

const router = express.Router();

// GET /api/products
router.get('/', async (req, res) => {
  try {
    res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    const cacheKey = `products:${req.originalUrl}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const filter = { isAvailable: true };

    if (req.query.category) {
      filter.category = req.query.category.toLowerCase();
    }

    if (req.query.subCategory) {
      filter.subCategory = req.query.subCategory.toLowerCase();
    }

    // Smart Search
    if (req.query.q) {
      const searchText = req.query.q.trim().slice(0, 50);

      if (searchText) {
        const escapedQuery = searchText.replace(
          /[.*+?^${}()|[\]\\]/g,
          '\\$&'
        );

        const keywords = escapedQuery
          .split(/\s+/)
          .filter(Boolean);

        filter.$and = keywords.map((word) => ({
          $or: [
            { name: { $regex: word, $options: 'i' } },
            { description: { $regex: word, $options: 'i' } },
            { category: { $regex: word, $options: 'i' } },
            { subCategory: { $regex: word, $options: 'i' } },
            { flavours: { $regex: word, $options: 'i' } },
            { tags: { $regex: word, $options: 'i' } },
          ],
        }));
      }
    }

    // Sorting
    const sortOptions = {
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      newest: { createdAt: -1 },
    };

    const sort = sortOptions[req.query.sort] || sortOptions.newest;

    const products = await Product.find(filter)
      .select('-previousSlugs -__v')
      .sort(sort)
      .lean();

    setCached(cacheKey, products);
    res.json(products);
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: error.message });
  }
});

// GET all products for admin
router.get('/admin/all', protect, async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 }).lean();
    res.json(products);
  } catch (error) {
    console.error('Admin products error:', error);
    res.status(500).json({ message: error.message });
  }
});

// GET product by MongoDB ID or slug
router.get('/:id', async (req, res) => {
  try {
    res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    const value = req.params.id;
    const cacheKey = `product:${String(value).toLowerCase()}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    let product = null;

    // First search by MongoDB ID if valid
    if (/^[0-9a-fA-F]{24}$/.test(value)) {
      product = await Product.findById(value)
        .select('-previousSlugs -__v')
        .lean();
    }

    // If not found by ID, search by slug
    if (!product) {
      product = await Product.findOne({
        slug: value.toLowerCase(),
      })
        .select('-previousSlugs -__v')
        .lean();
    }

    if (!product) {
      return res.status(404).json({
        message: 'Product not found',
      });
    }

    setCached(cacheKey, product);
    res.json(product);
  } catch (error) {
    console.error('Get product by ID/slug error:', error);
    res.status(500).json({
      message: error.message,
    });
  }
});

// POST product
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { category, subCategory } = req.body;

    const categoryExists = await Category.findOne({
      slug: category,
      isActive: true,
    });

    if (!categoryExists) {
      return res.status(400).json({
        message: 'Please select a valid category',
      });
    }

    if (subCategory) {
      const subCategoryExists = await SubCategory.findOne({
        slug: subCategory,
        category: categoryExists._id,
        isActive: true,
      });

      if (!subCategoryExists) {
        return res.status(400).json({
          message: 'Please select a valid subcategory',
        });
      }
    }

    const product = await Product.create(req.body);
    invalidateCache('products:');
    invalidateCache('product:');

    res.status(201).json(product);
  } catch (error) {
    console.error('Create product error:', error);
    res.status(400).json({
      message: error.message,
    });
  }
});

// UPDATE product
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const existingProduct = await Product.findById(req.params.id);

    if (!existingProduct) {
      return res.status(404).json({
        message: 'Product not found',
      });
    }

    const categoryChanged = req.body.category !== undefined;
    const subCategoryChanged = req.body.subCategory !== undefined;

    if (categoryChanged || subCategoryChanged) {
      const category = (
        req.body.category ?? existingProduct.category
      )
        .toString()
        .trim()
        .toLowerCase();

      const subCategory = (
        req.body.subCategory ?? existingProduct.subCategory ?? ''
      )
        .toString()
        .trim()
        .toLowerCase();

      const categoryExists = await Category.findOne({
        slug: category,
        isActive: true,
      });

      if (!categoryExists) {
        return res.status(400).json({
          message: 'Please select a valid category',
        });
      }

      if (subCategory) {
        const subCategoryExists = await SubCategory.findOne({
          slug: subCategory,
          category: categoryExists._id,
          isActive: true,
        });

        if (!subCategoryExists) {
          return res.status(400).json({
            message: 'Please select a valid subcategory',
          });
        }
      }
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );
    invalidateCache('products:');
    invalidateCache('product:');

    res.json(product);
  } catch (error) {
    console.error('Update product error:', error);
    res.status(400).json({
      message: error.message,
    });
  }
});

// DELETE product
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: 'Product not found',
      });
    }

    invalidateCache('products:');
    invalidateCache('product:');

    res.json({
      message: 'Product deleted',
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
