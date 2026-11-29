
const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const transporter = require('../config/email');

const router = express.Router();

// Generate login token
function generateToken(user) {
  return jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// POST /api/auth/register - Customer Signup
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        message: 'Name, email, phone and password are required.',
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.toLowerCase().trim();
    const cleanPhone = String(phone).trim();

    if (
      cleanName.length < 2 ||
      cleanName.length > 50 ||
      !/^[\p{L}][\p{L} .'-]*$/u.test(cleanName)
    ) {
      return res.status(400).json({
        message: 'Please enter a valid name.',
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        message: 'Please enter a valid email address.',
      });
    }

    if (!/^[0-9]{10}$/.test(cleanPhone)) {
      return res.status(400).json({
        message: 'Please enter a valid 10-digit phone number.',
      });
    }

    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters long.',
      });
    }

    if (password.length > 128) {
      return res.status(400).json({
        message: 'Password is too long.',
      });
    }

    const existingUser = await User.findOne({
      $or: [
        { email: cleanEmail },
        { phone: cleanPhone, role: 'customer' },
      ],
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'Email or phone number is already registered.',
      });
    }

    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      password,
      role: 'customer',
    });

    const token = generateToken(user);

    res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Email or phone number is already registered.',
      });
    }

    res.status(500).json({
      message: 'Registration failed. Please try again.',
    });
  }
});

// POST /api/auth/login
// Customer can login using email OR phone number
// Admin/staff can login using email
router.post('/login', async (req, res) => {
  try {
    const { email, phone, password } = req.body;

    const cleanEmail =
      typeof email === 'string'
        ? email.trim().toLowerCase()
        : '';

    const cleanPhone =
      typeof phone === 'string'
        ? phone.trim()
        : '';

    if ((!cleanEmail && !cleanPhone) || !password) {
      return res.status(400).json({
        message: 'Please enter your email or phone number and password.',
      });
    }

    let user;

    // Email login
    if (cleanEmail) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({
          message: 'Please enter a valid email address.',
        });
      }

      user = await User.findOne({
        email: cleanEmail,
      });
    } else {
      // Phone number login for customers
      if (!/^[0-9]{10}$/.test(cleanPhone)) {
        return res.status(400).json({
          message: 'Please enter a valid 10-digit phone number.',
        });
      }

      user = await User.findOne({
        phone: cleanPhone,
        role: 'customer',
      });
    }

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        message: 'Invalid email/phone number or password.',
      });
    }

    const token = generateToken(user);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);

    res.status(500).json({
      message: 'Login failed. Please try again.',
    });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: 'Email is required',
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      role: 'admin',
    });

    const message =
      'If an admin account exists with this email, a reset link has been sent.';

    if (!user) {
      return res.json({ message });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');

    user.resetPasswordToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    const resetUrl =
      `${process.env.FRONTEND_URL}/admin/reset-password/${resetToken}`;

    try {
      const info = await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: process.env.ADMIN_RESET_EMAIL,
        subject: 'Sweet Oven - Admin Password Reset',
        html: `
          <h2>Sweet Oven Password Reset</h2>
          <p>We received a request to reset your admin password.</p>
          <p>
            <a href="${resetUrl}">Reset Your Password</a>
          </p>
          <p>This link expires in 15 minutes.</p>
          <p>If you did not request this, you can ignore this email.</p>
        `,
      });

      console.log('Email sent:', info.messageId);
    } catch (emailError) {
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;
      await user.save();

      console.error('Reset email error:', emailError);

      return res.status(500).json({
        message: 'Unable to send reset email. Please try again later.',
      });
    }

    res.json({ message });
  } catch (error) {
    console.error('Forgot password error:', error);

    res.status(500).json({
      message: 'Something went wrong. Please try again.',
    });
  }
});

// POST /api/auth/reset-password/:token
router.post('/reset-password/:token', async (req, res) => {
  try {
    const { password } = req.body;

    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters long.',
      });
    }

    const hashedToken = crypto
      .createHash('sha256')
      .update(req.params.token)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
      role: 'admin',
    });

    if (!user) {
      return res.status(400).json({
        message: 'Reset link is invalid or expired.',
      });
    }

    user.password = password;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    await user.save();

    res.json({
      message: 'Password reset successful. You can now login.',
    });
  } catch (error) {
    console.error('Reset password error:', error);

    res.status(500).json({
      message: 'Unable to reset password. Please try again.',
    });
  }
});

module.exports = router;
