const express = require('express');
const orderController = require('../controllers/orderController');

const router = express.Router();

const extractAuth = (req, res, next) => {
  req.userId = req.headers['x-user-id'];
  req.userRole = req.headers['x-user-role'];
  if (!req.userId) return res.status(401).json({ success: false, message: 'Authentication required' });
  next();
};

const requireAdmin = (req, res, next) => {
  if (req.userRole !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  next();
};

router.post('/orders', extractAuth, orderController.createOrder);
router.get('/orders', extractAuth, orderController.getUserOrders);
router.get('/orders/:id', extractAuth, orderController.getOrderById);
router.put('/orders/:id/cancel', extractAuth, orderController.cancelOrder);

// Admin routes
router.get('/admin/orders', extractAuth, requireAdmin, orderController.getAllOrders);
router.put('/admin/orders/:id/status', extractAuth, requireAdmin, orderController.updateOrderStatus);

module.exports = router;
