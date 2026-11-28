const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name can be at most 50 characters'],
      match: [
        /^[\p{L}][\p{L} .'-]*$/u,
        'Name can have only letters, spaces, dot, apostrophe and hyphen',
      ],
    },
    phone: {
      type: String,
      required: true,
      match: [
        /^\+[1-9][0-9]{7,14}$/,
        'Phone must have country code, like +919876543210',
      ],
    },
    email: String,
    subject: {
      type: String,
      trim: true,
      maxlength: [60, 'Subject can be at most 60 characters'],
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: [500, 'Message can be at most 500 characters'],
      validate: {
        validator: (v) => v.trim().split(/\s+/).length >= 3,
        message: 'Message must have at least 3 words',
      },
    },
    status: {
      type: String,
      enum: ['new', 'read', 'replied'],
      default: 'new',
    },
    adminNote: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Message', messageSchema);