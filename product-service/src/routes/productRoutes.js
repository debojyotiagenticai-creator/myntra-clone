const express = require('express');
const { body } = require('express-validator');
const productController = require('../controllers/productController');
const categoryController = require('../controllers/categoryController');

const router = express.Router();

// Auth middleware for gateway-forwarded headers
const extractAuth = (req, res, next) => {
  req.userId = req.headers['x-user-id'];
  req.userRole = req.headers['x-user-role'];
  next();
};

const requireAdmin = (req, res, next) => {
  if (req.userRole !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  next();
};

// Public product routes
router.get('/products', productController.getAllProducts);
router.get('/products/brands', productController.getBrands);
router.get('/products/:id', productController.getProductById);
router.get('/products/slug/:slug', productController.getProductBySlug);

// Admin product routes
router.post('/products', extractAuth, requireAdmin, [
  body('name').trim().notEmpty(),
  body('description').trim().notEmpty(),
  body('brand').trim().notEmpty(),
  body('price').isNumeric(),
  body('category').notEmpty(),
  body('gender').isIn(['men', 'women', 'unisex', 'kids']),
], productController.createProduct);

router.put('/products/:id', extractAuth, requireAdmin, productController.updateProduct);
router.delete('/products/:id', extractAuth, requireAdmin, productController.deleteProduct);

// Category routes
router.get('/categories', categoryController.getAllCategories);
router.get('/categories/:slug', categoryController.getCategoryBySlug);
router.post('/categories', extractAuth, requireAdmin, categoryController.createCategory);
router.put('/categories/:id', extractAuth, requireAdmin, categoryController.updateCategory);
router.delete('/categories/:id', extractAuth, requireAdmin, categoryController.deleteCategory);

module.exports = router;
