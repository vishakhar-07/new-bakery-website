
const express = require('express');

const Order = require('../models/Order');
const protect = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');

const router = express.Router();

// Google reCAPTCHA verification
async function verifyRecaptcha(token) {
  if (!token) {
    return false;
  }

  if (!process.env.RECAPTCHA_SECRET_KEY) {
    throw new Error('reCAPTCHA Secret Key is not configured.');
  }

  const response = await fetch(
    'https://www.google.com/recaptcha/api/siteverify',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        secret: process.env.RECAPTCHA_SECRET_KEY,
        response: token,
      }),
    }
  );

  if (!response.ok) {
    throw new Error('Google reCAPTCHA service request failed.');
  }

  const result = await response.json();

  return result.success === true;
}

// POST /api/orders - Create new order
router.post('/', async (req, res) => {
  try {
    const {
      status,
      isRead,
      adminNote,
      orderNumber,
      recaptchaToken,
      ...orderData
    } = req.body;

    // CAPTCHA token required
    if (!recaptchaToken) {
      return res.status(400).json({
        message: 'Please complete the CAPTCHA verification.',
      });
    }

    // Verify CAPTCHA with Google
    let isValidCaptcha;

    try {
      isValidCaptcha = await verifyRecaptcha(recaptchaToken);
    } catch (captchaError) {
      console.error(
        'Order CAPTCHA verification error:',
        captchaError.message
      );

      return res.status(503).json({
        message: 'CAPTCHA service is temporarily unavailable. Please try again.',
      });
    }

    if (!isValidCaptcha) {
      return res.status(400).json({
        message: 'CAPTCHA verification failed. Please try again.',
      });
    }

    if (
      !Array.isArray(orderData.items) ||
      orderData.items.length < 1 ||
      orderData.items.length > 20
    ) {
      return res.status(400).json({
        message: 'An order must contain between 1 and 20 items.',
      });
    }

    const items = orderData.items.map((item) => ({
      product: item.product || undefined,
      productName: item.productName,
      isCustomCake: Boolean(item.isCustomCake),
      size: item.size || '',
      flavour: item.flavour || '',
      quantity: item.quantity,
      messageOnCake: item.messageOnCake || '',
      customDetails: item.customDetails || '',
      referenceImage: item.isCustomCake
        ? item.referenceImage || ''
        : '',
      requestedDeliveryDate: item.isCustomCake
        ? item.requestedDeliveryDate || undefined
        : undefined,
    }));

    const last = await Order.findOne().sort({ orderNumber: -1 });
    const nextOrderNumber = last ? last.orderNumber + 1 : 1001;

    const order = await Order.create({
      ...orderData,
      items,
      orderNumber: nextOrderNumber,
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// GET /api/orders
router.get('/', protect, async (req, res) => {
  try {
    const filter = {};

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// GET /api/orders/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({
        message: 'Order not found',
      });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// PATCH /api/orders/:id/status
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        message: 'Order not found',
      });
    }

    res.json(order);
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// PUT /api/orders/:id
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!order) {
      return res.status(404).json({
        message: 'Order not found',
      });
    }

    res.json(order);
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// DELETE /api/orders/:id
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: 'Order not found',
      });
    }

    res.json({
      message: 'Order deleted',
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
