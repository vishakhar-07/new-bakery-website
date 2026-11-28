const express = require('express');
const Blog = require('../models/Blog');
const Product = require('../models/Product');

const router = express.Router();

const getSiteUrl = (req) =>
  (process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');

const escapeXml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const toDate = (date) => (date ? new Date(date).toISOString().split('T')[0] : null);

const STATIC_PAGES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/cakes', changefreq: 'daily', priority: '0.9' },
  { path: '/pastry', changefreq: 'daily', priority: '0.9' },
  { path: '/chocolates', changefreq: 'daily', priority: '0.9' },
  { path: '/blog', changefreq: 'weekly', priority: '0.8' },
  { path: '/about', changefreq: 'monthly', priority: '0.6' },
  { path: '/contact', changefreq: 'monthly', priority: '0.6' },
  { path: '/faq', changefreq: 'monthly', priority: '0.5' },
];

router.get('/sitemap.xml', async (req, res) => {
  try {
    const siteUrl = getSiteUrl(req);

    const [blogs, products] = await Promise.all([
      Blog.find({ isPublished: true, slug: { $exists: true, $ne: '' } })
        .select('slug updatedAt')
        .lean(),
      Product.find({ isAvailable: true, slug: { $exists: true, $ne: '' } })
        .select('slug updatedAt')
        .lean(),
    ]);

    const urls = [
      ...STATIC_PAGES.map((page) => ({ ...page, loc: `${siteUrl}${page.path}` })),
      ...blogs.map((blog) => ({
        loc: `${siteUrl}/blog/${blog.slug}`,
        lastmod: toDate(blog.updatedAt),
        changefreq: 'monthly',
        priority: '0.7',
      })),
      ...products.map((product) => ({
        loc: `${siteUrl}/product/${product.slug}`,
        lastmod: toDate(product.updatedAt),
        changefreq: 'weekly',
        priority: '0.8',
      })),
    ];

    const body = urls
      .map(
        (url) =>
          `  <url>\n    <loc>${escapeXml(url.loc)}</loc>` +
          (url.lastmod ? `\n    <lastmod>${url.lastmod}</lastmod>` : '') +
          `\n    <changefreq>${url.changefreq}</changefreq>` +
          `\n    <priority>${url.priority}</priority>\n  </url>`
      )
      .join('\n');

    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`
      );
  } catch (error) {
    res.status(500).type('text/plain').send('Unable to generate sitemap');
  }
});

router.get('/robots.txt', (req, res) => {
  const siteUrl = getSiteUrl(req);

  res.type('text/plain').send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /cart',
      'Disallow: /checkout',
      'Disallow: /wishlist',
      'Disallow: /search',
      '',
      `Sitemap: ${siteUrl}/sitemap.xml`,
      '',
    ].join('\n')
  );
});

module.exports = router;