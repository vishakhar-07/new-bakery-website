const Blog = require('../models/Blog');
const Product = require('../models/Product');
const { generateUniqueSlug } = require('./slug');

const backfill = async (Model, sourceField, fallback) => {
  const docs = await Model.find({
    $or: [{ slug: { $exists: false } }, { slug: null }, { slug: '' }],
  });

  for (const doc of docs) {
    doc.slug = await generateUniqueSlug(Model, doc[sourceField], doc._id, fallback);
    await doc.save({ validateBeforeSave: false });
  }

  return docs.length;
};

const backfillSlugs = async () => {
  try {
    const blogs = await backfill(Blog, 'title', 'post');
    const products = await backfill(Product, 'name', 'product');

    if (blogs || products) {
      console.log(`Slugs generated -> blogs: ${blogs}, products: ${products}`);
    }
  } catch (error) {
    console.error('Slug backfill failed:', error.message);
  }
};

module.exports = backfillSlugs;