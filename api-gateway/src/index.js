require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { createProxyMiddleware } = require('http-proxy-middleware');
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: { success: false, message: 'Too many requests, please try again later.' }
});

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'], credentials: true }));
app.use(morgan('dev'));
app.use(limiter);

// JWT extraction middleware - attaches user info to headers for downstream services
const extractUser = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.headers['x-user-id'] = decoded.userId;
      req.headers['x-user-role'] = decoded.role;
    } catch (err) {
      // Token invalid - continue without user context
    }
  }
  next();
};

app.use(extractUser);

// Proxy helper: forward full originalUrl to target
const proxyTo = (target) => (req, res) => {
  const proxy = createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite: () => req.originalUrl,
    on: {
      error: (err, _req, _res) => {
        console.error(`Proxy error: ${err.message}`);
        if (!_res.headersSent) {
          _res.status(502).json({ success: false, message: 'Service temporarily unavailable' });
        }
      }
    }
  });
  proxy(req, res, () => {});
};

// Route proxies
app.use('/api/auth', proxyTo(process.env.AUTH_SERVICE_URL));
app.use('/api/products', proxyTo(process.env.PRODUCT_SERVICE_URL));
app.use('/api/categories', proxyTo(process.env.PRODUCT_SERVICE_URL));
app.use('/api/cart', proxyTo(process.env.CART_SERVICE_URL));
app.use('/api/orders', proxyTo(process.env.ORDER_SERVICE_URL));
app.use('/api/admin', proxyTo(process.env.ORDER_SERVICE_URL));

// Gateway health check
app.get('/health', (req, res) => {
  res.json({
    status: 'API Gateway is running',
    timestamp: new Date(),
    services: {
      auth: process.env.AUTH_SERVICE_URL,
      products: process.env.PRODUCT_SERVICE_URL,
      cart: process.env.CART_SERVICE_URL,
      orders: process.env.ORDER_SERVICE_URL
    }
  });
});

app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
  console.log('Routing to services:');
  console.log(`  Auth:     ${process.env.AUTH_SERVICE_URL}`);
  console.log(`  Products: ${process.env.PRODUCT_SERVICE_URL}`);
  console.log(`  Cart:     ${process.env.CART_SERVICE_URL}`);
  console.log(`  Orders:   ${process.env.ORDER_SERVICE_URL}`);
});
