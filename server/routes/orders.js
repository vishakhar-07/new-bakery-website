
const express = require('express');
const jwt = require('jsonwebtoken');

const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

const protect = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');

const router = express.Router();

// Optional authentication for guest/customer checkout
async function getOptionalUser(req) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  return User.findById(decoded.id).select('-password');
}

// Google reCAPTCHA verification
async function verifyRecaptcha(token) {
  if (!token) return false;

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
      user,
      subtotal,
      deliveryCharge,
      totalAmount,
      recaptchaToken,
      ...orderData
    } = req.body;

    // Optional logged-in customer
    let loggedInUser = null;

    try {
      loggedInUser = await getOptionalUser(req);
    } catch {
      return res.status(401).json({
        message: 'Your login session is invalid. Please login again.',
      });
    }

    if (
      !recaptchaToken ||
      !(await verifyRecaptcha(recaptchaToken))
    ) {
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

    const items = [];
    let calculatedSubtotal = 0;

    for (const item of orderData.items) {
      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 50
      ) {
        return res.status(400).json({
          message: 'Invalid product quantity.',
        });
      }

      let product = null;
      let unitPrice = 0;
      let productName = item.productName;

      if (item.product) {
        if (!/^[a-f\d]{24}$/i.test(String(item.product))) {
          return res.status(400).json({
            message: 'Invalid product.',
          });
        }

        product = await Product.findById(item.product);

        if (!product || !product.isAvailable) {
          return res.status(400).json({
            message: `Product "${item.productName}" is unavailable.`,
          });
        }

        productName = product.name;

        const regularPrice = Number(product.price) || 0;
        const discountedPrice = Number(product.discountPrice);

        unitPrice =
          product.discountPrice !== null &&
          product.discountPrice !== undefined &&
          Number.isFinite(discountedPrice) &&
          discountedPrice >= 0 &&
          discountedPrice < regularPrice
            ? discountedPrice
            : regularPrice;
      } else if (!item.isCustomCake) {
        return res.status(400).json({
          message: 'Invalid product in your order.',
        });
      }

      const itemTotal = unitPrice * quantity;

      calculatedSubtotal += itemTotal;

      items.push({
        product: product?._id,
        productName,
        unitPrice,
        quantity,
        itemTotal,

        isCustomCake: Boolean(item.isCustomCake),
        size: item.size || '',
        flavour: item.flavour || '',
        messageOnCake: item.messageOnCake || '',
        customDetails: item.customDetails || '',

        referenceImage: item.isCustomCake
          ? item.referenceImage || ''
          : '',

        requestedDeliveryDate: item.isCustomCake
          ? item.requestedDeliveryDate || undefined
          : undefined,
      });
    }

    // Delivery charge is currently zero.
    // It can be configured later if required.
    const calculatedDeliveryCharge = 0;
    const calculatedTotal =
      calculatedSubtotal + calculatedDeliveryCharge;

    const last = await Order.findOne().sort({ orderNumber: -1 });
    const nextOrderNumber = last ? last.orderNumber + 1 : 1001;

    const order = await Order.create({
      customerName: orderData.customerName,
      phone: orderData.phone,
      email: orderData.email || '',
      address: orderData.address,
      deliveryDate: orderData.deliveryDate,
      deliveryTimeSlot: orderData.deliveryTimeSlot || '',

      // Link only genuine logged-in customer accounts
      user:
        loggedInUser?.role === 'customer'
          ? loggedInUser._id
          : null,

      items,
      subtotal: calculatedSubtotal,
      deliveryCharge: calculatedDeliveryCharge,
      totalAmount: calculatedTotal,
      orderNumber: nextOrderNumber,
    });

    res.status(201).json(order);
  } catch (error) {
    console.error('Create order error:', error);

    res.status(400).json({
      message: error.message || 'Unable to place order.',
    });
  }
});

// GET /api/orders - Admin/staff: all orders
// Customer: only their own orders
router.get('/', protect, async (req, res) => {
  try {
    const filter = {};

    if (req.user.role === 'customer') {
      filter.user = req.user._id;
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const orders = await Order.find(filter).sort({
      createdAt: -1,
    });

    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// GET /api/orders/:id - Get one order
router.get('/:id', protect, async (req, res) => {
  try {
    const filter = { _id: req.params.id };

    if (req.user.role === 'customer') {
      filter.user = req.user._id;
    }

    const order = await Order.findOne(filter);

    if (!order) {
      return res.status(404).json({
        message: 'Order not found.',
      });
    }

    // Only admin/staff reads affect the admin unread status
    if (req.user.role !== 'customer' && !order.isRead) {
      order.isRead = true;
      await order.save();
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
    if (req.user.role === 'customer') {
      return res.status(403).json({
        message: 'You are not allowed to change order status.',
      });
    }

    const allowedStatuses = [
      'new',
      'confirmed',
      'preparing',
      'delivered',
      'cancelled',
    ];

    if (!allowedStatuses.includes(req.body.status)) {
      return res.status(400).json({
        message: 'Invalid order status.',
      });
    }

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

// PUT /api/orders/:id - Admin only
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

// DELETE /api/orders/:id - Admin only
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
