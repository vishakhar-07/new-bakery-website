
const express = require('express');
const protect = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const WebsiteSettings = require('../models/WebsiteSettings');
const { getCached, setCached, invalidateCache } = require('../utils/responseCache');

const router = express.Router();

// GET public website settings
router.get('/', async (req, res) => {
  try {
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=120');
    const cached = getCached('website-settings');
    if (cached) {
      return res.json(cached);
    }

    let settings = await WebsiteSettings.findOne().select('-__v').lean();

    if (!settings) {
      const created = await WebsiteSettings.create({});
      settings = created.toObject();
    }

    setCached('website-settings', settings);
    res.json(settings);
  } catch (error) {
    console.error('Website settings error:', error);
    res.status(500).json({
      message: error.message,
    });
  }
});

// UPDATE website settings (Admin only)
router.put('/', protect, adminOnly, async (req, res) => {
  try {
    const allowedFields = [
      'siteName',
      'tagline',
      'logo',
      'favicon',
      'email',
      'phone',
      'address',
      'socialLinks',
      'colors',
      'metaTitle',
      'metaDescription',
      'relatedProductsEnabled',
      'relatedProductsLimit',
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (
      updateData.relatedProductsLimit !== undefined &&
      (
        !Number.isInteger(Number(updateData.relatedProductsLimit)) ||
        Number(updateData.relatedProductsLimit) < 1 ||
        Number(updateData.relatedProductsLimit) > 12
      )
    ) {
      return res.status(400).json({
        message: 'Related products limit must be between 1 and 12.',
      });
    }

    let settings = await WebsiteSettings.findOne();

    if (!settings) {
      settings = await WebsiteSettings.create(updateData);
    } else {
      Object.assign(settings, updateData);
      await settings.save();
    }

    invalidateCache('website-settings');

    res.json({
      message: 'Website settings updated successfully',
      settings,
    });
  } catch (error) {
    console.error('Update website settings error:', error);
    res.status(400).json({
      message: error.message,
    });
  }
});

module.exports = router;
