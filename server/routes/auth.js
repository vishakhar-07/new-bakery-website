
const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const transporter = require('../config/email');

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required',
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        message: 'Invalid email or password',
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed' });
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

    console.log('Admin account found:', Boolean(user));
    console.log(
      'Reset email configured:',
      Boolean(process.env.ADMIN_RESET_EMAIL)
    );

    if (!user) {
      return res.json({ message });
    }

    // Generate secure reset token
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
      console.log('Accepted:', info.accepted);
      console.log('Rejected:', info.rejected);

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

    if (!password || password.length < 8) {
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
