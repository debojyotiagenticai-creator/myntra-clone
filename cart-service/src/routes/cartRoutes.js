const express = require('express');
const cartController = require('../controllers/cartController');

const router = express.Router();

const extractAuth = (req, res, next) => {
  req.userId = req.headers['x-user-id'];
  if (!req.userId) return res.status(401).json({ success: false, message: 'Authentication required' });
  next();
};

router.get('/cart', extractAuth, cartController.getCart);
router.post('/cart', extractAuth, cartController.addToCart);
router.put('/cart/:itemId', extractAuth, cartController.updateCartItem);
router.delete('/cart/:itemId', extractAuth, cartController.removeFromCart);
router.delete('/cart', extractAuth, cartController.clearCart);

module.exports = router;
