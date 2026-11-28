
const mongoose = require('mongoose');

const websiteSettingsSchema = new mongoose.Schema(
  {
    siteName: {
      type: String,
      default: 'Sweet Oven',
    },
    tagline: {
      type: String,
      default: 'Freshly Baked Happiness',
    },
    logo: {
      type: String,
      default: '',
    },
    favicon: {
      type: String,
      default: '',
    },

    // Contact details
    email: {
      type: String,
      default: '',
    },
    phone: {
      type: String,
      default: '',
    },
    address: {
      type: String,
      default: '',
    },

    // Social links
    socialLinks: {
      instagram: { type: String, default: '' },
      facebook: { type: String, default: '' },
      youtube: { type: String, default: '' },
      whatsapp: { type: String, default: '' },
    },

    // Website colours
    colors: {
      primary: { type: String, default: '#C87941' },
      secondary: { type: String, default: '#593B2D' },
      background: { type: String, default: '#FFFCF9' },
    },

    // SEO
    metaTitle: {
      type: String,
      default: '',
    },
    metaDescription: {
      type: String,
      default: '',
    },

    // Related products
    relatedProductsEnabled: {
      type: Boolean,
      default: true,
    },
    relatedProductsLimit: {
      type: Number,
      default: 4,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  'WebsiteSettings',
  websiteSettingsSchema
);
