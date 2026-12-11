
const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },

    previousSlugs: {
      type: [String],
      default: [],
      index: true,
    },

    sortOrder: {
  type: Number,
  default: 0,
  index: true,
}, 

    coverImage: {
      type: String,
      default: '',
    },

    excerpt: {
      type: String,
      default: '',
    },

    content: {
      type: String,
      required: true,
    },

    author: {
      type: String,
      default: 'Admin',
    },

    metaTitle: {
      type: String,
      default: '',
      trim: true,
      maxlength: 70,
    },

    metaDescription: {
      type: String,
      default: '',
      trim: true,
      maxlength: 170,
    },

    isPublished: {
      type: Boolean,
      default: true,
    },

    
  },
  { timestamps: true }
);

blogSchema.index({ isPublished: 1, sortOrder: 1, createdAt: -1 });

module.exports = mongoose.model('Blog', blogSchema);
