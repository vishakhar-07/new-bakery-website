
const express = require('express');
const mongoose = require('mongoose');
const Blog = require('../models/Blog');
const protect = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const { applySlug } = require('../utils/slug');
const { getCached, setCached, invalidateCache } = require('../utils/responseCache');

const router = express.Router();

const EDITABLE_FIELDS = [
  'title',
  'coverImage',
  'excerpt',
  'content',
  'author',
  'isPublished',
  'metaTitle',
  'metaDescription',
];

const pickEditable = (body = {}) => {
  return EDITABLE_FIELDS.reduce((data, key) => {
    if (body[key] !== undefined) {
      data[key] = body[key];
    }
    return data;
  }, {});
};

// Handle errors
const sendError = (res, error, fallbackStatus = 400) => {
  console.error('BLOG API ERROR:', error);

  if (error.code === 11000) {
    return res.status(409).json({
      message: 'This slug is already used. Please choose another slug.',
    });
  }

  return res.status(fallbackStatus).json({
    message: error.message || 'Something went wrong',
  });
};

// Initialize order for old blogs
const ensureSortOrder = async () => {
  const blogs = await Blog.find({})
    .select('_id sortOrder createdAt')
    .sort({ createdAt: -1 })
    .lean();

  const orderValues = blogs.map((blog) => blog.sortOrder);

  const hasMissingOrder = orderValues.some(
    (order) => !Number.isFinite(order)
  );

  const hasDuplicateOrder =
    new Set(orderValues).size !== orderValues.length;

  if (hasMissingOrder || hasDuplicateOrder) {
    const operations = blogs.map((blog, index) => ({
      updateOne: {
        filter: { _id: blog._id },
        update: { $set: { sortOrder: index + 1 } },
      },
    }));

    if (operations.length > 0) {
      await Blog.bulkWrite(operations);
    }
  }
};

// GET all published blogs
router.get('/', async (req, res) => {
  try {
    res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    const cached = getCached('blogs:published');
    if (cached) {
      return res.status(200).json(cached);
    }

    const blogs = await Blog.find({
      isPublished: true,
    })
      .select('-previousSlugs -content -__v')
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    setCached('blogs:published', blogs);
    return res.status(200).json(blogs);
  } catch (error) {
    return sendError(res, error, 500);
  }
});

// GET all blogs for admin
router.get('/admin/all', protect, adminOnly, async (req, res) => {
  try {
    await ensureSortOrder();

    const blogs = await Blog.find({})
      .sort({ sortOrder: 1, createdAt: -1 });

    return res.status(200).json(blogs);
  } catch (error) {
    return sendError(res, error, 500);
  }
});

// SAVE DRAG AND DROP ORDER
router.put('/admin/reorder', protect, adminOnly, async (req, res) => {
  try {
    const blogIds = req.body.blogIds || req.body.orderedIds;

    if (!Array.isArray(blogIds)) {
      return res.status(400).json({
        message: 'blogIds must be an array',
      });
    }

    const uniqueIds = [...new Set(blogIds)];

    if (uniqueIds.length !== blogIds.length) {
      return res.status(400).json({
        message: 'Duplicate blog IDs are not allowed',
      });
    }

    const invalidIds = blogIds.some(
      (id) => !mongoose.Types.ObjectId.isValid(id)
    );

    if (invalidIds) {
      return res.status(400).json({
        message: 'One or more blog IDs are invalid',
      });
    }

    const totalBlogs = await Blog.countDocuments({});

    if (blogIds.length !== totalBlogs) {
      return res.status(400).json({
        message: 'Please send the complete blog list to reorder',
      });
    }

    const existingCount = await Blog.countDocuments({
      _id: { $in: blogIds },
    });

    if (existingCount !== totalBlogs) {
      return res.status(400).json({
        message: 'One or more blogs were not found',
      });
    }

    const operations = blogIds.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: {
          $set: { sortOrder: index + 1 },
        },
      },
    }));

    if (operations.length > 0) {
      await Blog.bulkWrite(operations);
    }

    const blogs = await Blog.find({})
      .sort({ sortOrder: 1, createdAt: -1 });

    invalidateCache('blogs:');
    invalidateCache('blog:');

    return res.status(200).json({
      message: 'Blog order saved successfully',
      blogs,
    });
  } catch (error) {
    return sendError(res, error, 500);
  }
});

// GET blog by slug or MongoDB ID
router.get('/:slug', async (req, res) => {
  try {
    const slug = String(req.params.slug || '')
      .trim()
      .toLowerCase();

    if (!slug) {
      return res.status(400).json({
        message: 'Blog slug is required',
      });
    }

    res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    const cacheKey = `blog:${slug}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return res.status(200).json(cached);
    }

    const conditions = [
      { slug: slug },
      { previousSlugs: slug },
    ];

    if (/^[a-f\d]{24}$/i.test(slug)) {
      conditions.push({
        _id: new mongoose.Types.ObjectId(slug),
      });
    }

    const blog = await Blog.findOne({
      $or: conditions,
      isPublished: true,
    })
      .select('-previousSlugs -__v')
      .lean();

    if (!blog) {
      return res.status(404).json({
        message: 'Blog not found',
      });
    }

    setCached(cacheKey, blog);
    return res.status(200).json(blog);
  } catch (error) {
    console.error('BLOG DETAILS ROUTE ERROR:', error);

    return res.status(500).json({
      message: error.message || 'Unable to fetch blog details',
    });
  }
});

// CREATE blog
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    // Ensure old blogs have an initialized order
    await ensureSortOrder();

    const lastBlog = await Blog.findOne({})
      .sort({ sortOrder: -1 })
      .select('sortOrder');

    const nextOrder = lastBlog
      ? lastBlog.sortOrder + 1
      : 1;

    const blog = new Blog({
      ...pickEditable(req.body),
      sortOrder: nextOrder,
    });

    await applySlug(Blog, blog, {
      requestedSlug: req.body.slug,
      source: blog.title,
      fallback: 'post',
    });

    await blog.save();
    invalidateCache('blogs:');
    invalidateCache('blog:');

    return res.status(201).json(blog);
  } catch (error) {
    return sendError(res, error, 400);
  }
});

// UPDATE blog
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid blog ID',
      });
    }

    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        message: 'Blog not found',
      });
    }

    blog.set(pickEditable(req.body));

    await applySlug(Blog, blog, {
      requestedSlug: req.body.slug,
      source: blog.title,
      fallback: 'post',
    });

    await blog.save();
    invalidateCache('blogs:');
    invalidateCache('blog:');

    return res.status(200).json(blog);
  } catch (error) {
    return sendError(res, error, 400);
  }
});

// DELETE blog
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid blog ID',
      });
    }

    const blog = await Blog.findByIdAndDelete(req.params.id);

    if (!blog) {
      return res.status(404).json({
        message: 'Blog not found',
      });
    }

    invalidateCache('blogs:');
    invalidateCache('blog:');

    return res.status(200).json({
      message: 'Blog deleted successfully',
    });
  } catch (error) {
    return sendError(res, error, 500);
  }
});

module.exports = router;
