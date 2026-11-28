
const mongoose = require('mongoose');

const slugify = (text = '') =>
  String(text)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '');

const isSlugTaken = async (Model, slug, excludeId) => {
  const conditions = [{ slug }];

  conditions.push({ previousSlugs: slug });

  const query = { $or: conditions };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  return Boolean(await Model.exists(query));
};

const generateUniqueSlug = async (
  Model,
  source,
  excludeId,
  fallback = 'item'
) => {
  const base = slugify(source) || fallback;

  let candidate = base;
  let counter = 2;

  while (await isSlugTaken(Model, candidate, excludeId)) {
    candidate = `${base}-${counter}`;
    counter++;
  }

  return candidate;
};

const applySlug = async (
  Model,
  doc,
  { requestedSlug, source, fallback = 'item' }
) => {
  const wanted = slugify(requestedSlug || '');

  if (wanted) {
    if (wanted === doc.slug) return doc;

    if (await isSlugTaken(Model, wanted, doc._id)) {
      const error = new Error(
        `The slug "${wanted}" is already used. Please choose a different one.`
      );

      error.status = 409;
      throw error;
    }

    if (doc.slug) {
      doc.previousSlugs = [
        ...new Set([...(doc.previousSlugs || []), doc.slug]),
      ];
    }

    doc.previousSlugs = (doc.previousSlugs || []).filter(
      (slug) => slug !== wanted
    );

    doc.slug = wanted;
    return doc;
  }

  if (!doc.slug) {
    doc.slug = await generateUniqueSlug(
      Model,
      source,
      doc._id,
      fallback
    );
  }

  return doc;
};

const findBySlugOrId = (Model, param, extraFilter = {}) => {
  const value = String(param || '').trim().toLowerCase();

  const conditions = [
    { slug: value },
    { previousSlugs: value },
  ];

  if (/^[a-f\d]{24}$/i.test(value)) {
    conditions.push({
      _id: new mongoose.Types.ObjectId(value),
    });
  }

  return Model.findOne({
    $or: conditions,
    ...extraFilter,
  });
};

module.exports = {
  slugify,
  isSlugTaken,
  generateUniqueSlug,
  applySlug,
  findBySlugOrId,
};
