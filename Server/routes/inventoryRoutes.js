const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');

// CRUD operations
router.post('/', inventoryController.createInventory);
router.get('/', inventoryController.getAllInventory);
router.get('/:id', inventoryController.getInventoryById);
router.put('/:id', inventoryController.updateInventory);
router.delete('/:id', inventoryController.deleteInventory);

// Stock management
router.post('/:id/reduce', inventoryController.reduceStock);
router.post('/:id/add-stock', inventoryController.addStock);
router.post('/:id/receive', inventoryController.receiveStock);

// Alerts
router.get('/alerts/low-stock', inventoryController.getLowStockAlerts);

module.exports = router;
