const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

// Queries (must be before /:id routes to avoid conflicts)
router.get('/customer/orders', orderController.getOrdersByCustomer);
router.get('/dashboard/stats', orderController.getDashboardStats);

// CRUD operations
router.post('/', orderController.createOrder);
router.get('/', orderController.getAllOrders);
router.get('/:id', orderController.getOrderById);
router.put('/:id/status', orderController.updateOrderStatus);
router.put('/:id/items', orderController.updateOrderItems);
router.delete('/:id', orderController.deleteOrder);

// Order management
router.put('/:id/payment', orderController.updatePaymentStatus);
router.post('/:id/cancel', orderController.cancelOrder);

module.exports = router;
