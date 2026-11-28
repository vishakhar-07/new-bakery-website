
const express = require('express');
const Message = require('../models/Message');
const protect = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');

const router = express.Router();

// Google reCAPTCHA verification
async function verifyRecaptcha(token) {
  if (!token || !process.env.RECAPTCHA_SECRET_KEY) {
    return false;
  }

  try {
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

    const result = await response.json();
    return result.success === true;
  } catch (error) {
    console.error('reCAPTCHA verification error:', error.message);
    throw error;
  }
}

// 1. POST /api/messages (customer contact form)
router.post('/', async (req, res) => {
  try {
    const { status, adminNote, recaptchaToken, ...data } = req.body;

    if (!recaptchaToken) {
      return res.status(400).json({
        message: 'Please complete the CAPTCHA verification.',
      });
    }

    const isValidCaptcha = await verifyRecaptcha(recaptchaToken);

    if (!isValidCaptcha) {
      return res.status(400).json({
        message: 'CAPTCHA verification failed. Please try again.',
      });
    }

    const message = await Message.create(data);

    res.status(201).json(message);
  } catch (error) {
    if (error.message.includes('fetch')) {
      return res.status(503).json({
        message: 'CAPTCHA service is temporarily unavailable. Please try again.',
      });
    }

    res.status(400).json({ message: error.message });
  }
});

// 2. GET /api/messages (admin messages dekhta hai)
router.get('/', protect, async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const messages = await Message.find(filter).sort({ createdAt: -1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 3. PATCH /api/messages/:id/status
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const message = await Message.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    res.json(message);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 4. PUT /api/messages/:id
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const message = await Message.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    res.json(message);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 5. DELETE /api/messages/:id
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const message = await Message.findByIdAndDelete(req.params.id);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    res.json({ message: 'Message deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
