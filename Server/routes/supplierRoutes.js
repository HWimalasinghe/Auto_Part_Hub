const express = require('express');
const router = express.Router();
const supplierController = require('../controllers/supplierController');
const authMiddleware = require('../middleware/auth');

// Authentication
router.post('/register', supplierController.registerSupplier);
router.post('/login', supplierController.loginSupplier);

// Supplier management
router.get('/', supplierController.getAllSuppliers);
router.get('/:id', supplierController.getSupplierById);
router.put('/:id', supplierController.updateSupplier);
router.delete('/:id', supplierController.deleteSupplier);

// Protected routes
router.get('/dashboard', authMiddleware, supplierController.getSupplierDashboard);

module.exports = router;
