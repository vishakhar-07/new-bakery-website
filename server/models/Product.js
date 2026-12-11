const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

   category: {
  type: String,
  required: true,
  lowercase: true,
  trim: true,
    },

subCategory: {
  type: String,
  lowercase: true,
  trim: true,
  default: "",
    },

    description: {
      type: String,
      required: true,
    },

    slug: { type: String, lowercase: true, trim: true },
    previousSlugs: { type: [String], default: [], index: true },
    metaTitle: { type: String, default: "", trim: true, maxlength: 70 },
    metaDescription: { type: String, default: "", trim: true, maxlength: 170 },

    images: [String],

    sizes: [String],

    flavours: [String],

    // Additional search keywords
    tags: {
      type: [String],
      default: [],
    },

    price: Number,

    isAvailable: {
      type: Boolean,
      default: true,
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },

    discountPrice: {
      type: Number,
      min: 0,
      default: null,
    },
  },
  { timestamps: true },
);

productSchema.index(
  { slug: 1 },
  { unique: true, partialFilterExpression: { slug: { $type: 'string' } } }
);
productSchema.index({ isAvailable: 1, category: 1, subCategory: 1, createdAt: -1 });
productSchema.index({ isAvailable: 1, category: 1, price: 1 });
productSchema.index({ isAvailable: 1, createdAt: -1 });

module.exports = mongoose.model("Product", productSchema);
