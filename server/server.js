
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const zlib = require('zlib');
const connectDB = require('./config/db');
const backfillSlugs = require('./utils/backfillSlugs');

const app = express();

app.use(cors());
app.use(express.json({ limit: '8mb' }));
app.use(express.urlencoded({ extended: true }));

// Compress JSON responses > 1 KB for faster page loads
app.use((req, res, next) => {
  const acceptEncoding = req.headers['accept-encoding'] || '';
  if (!acceptEncoding.includes('gzip')) {
    return next();
  }

  const originalJson = res.json.bind(res);
  res.json = (body) => {
    const jsonString = JSON.stringify(body);
    if (!jsonString || jsonString.length < 1024) {
      return originalJson(body);
    }

    zlib.gzip(Buffer.from(jsonString), (err, compressed) => {
      if (err || res.headersSent) {
        return originalJson(body);
      }

      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.removeHeader('Content-Length');
      res.send(compressed);
    });

    return res;
  };

  next();
});

// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Home route
app.get('/', (req, res) => {
  res.send('Bakery API is running');
});

app.use('/', require('./routes/seo'));

// API routes
app.use('/api/products', require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/subcategories', require('./routes/subCategories'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/blogs', require('./routes/blogs'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/website-settings', require('./routes/websiteSettings'));


// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;

connectDB()
  .then(async() => {
    await backfillSlugs();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  });
