
const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
    },

    productName: {
      type: String,
      required: true,
      trim: true,
      maxlength: [80, 'Product name can be at most 80 characters'],
    },

    isCustomCake: {
      type: Boolean,
      default: false,
    },

    size: {
      type: String,
      trim: true,
    },

    flavour: {
      type: String,
      trim: true,
      maxlength: [40, 'Flavour can be at most 40 characters'],
    },

    quantity: {
      type: Number,
      default: 1,
      min: 1,
      max: 50,
    },

    messageOnCake: {
      type: String,
      trim: true,
      maxlength: [40, 'Message on cake can be at most 40 characters'],
    },

    customDetails: {
      type: String,
      trim: true,
      maxlength: [200, 'Design idea can be at most 200 characters'],
    },

    referenceImage: {
      type: String,
      trim: true,
      maxlength: [7 * 1024 * 1024, 'Reference image is too large'],
    },

    requestedDeliveryDate: {
      type: Date,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: Number,
      unique: true,
    },

    customerName: {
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

    address: {
      type: String,
      required: true,
      trim: true,
      minlength: [10, 'Address must be at least 10 characters'],
      maxlength: [200, 'Address can be at most 200 characters'],
    },

    items: {
      type: [orderItemSchema],
      validate: {
        validator: (v) => v.length >= 1 && v.length <= 20,
        message: 'An order must have between 1 and 20 items',
      },
    },

    deliveryDate: {
      type: Date,
      required: true,
    },

    deliveryTimeSlot: String,

    status: {
      type: String,
      enum: ['new', 'confirmed', 'preparing', 'delivered', 'cancelled'],
      default: 'new',
    },

    isRead: {
      type: Boolean,
      default: false,
    },

    adminNote: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
