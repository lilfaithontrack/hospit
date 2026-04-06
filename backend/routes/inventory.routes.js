const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventory.controller');

// GET /api/inventory/stats - Get inventory statistics
router.get('/stats', inventoryController.getStats);

// GET /api/inventory/low-stock - Get low stock items
router.get('/low-stock', inventoryController.getLowStock);

// GET /api/inventory - Get all items
router.get('/', inventoryController.getAll);

// GET /api/inventory/:id - Get item by ID
router.get('/:id', inventoryController.getById);

// POST /api/inventory - Create new item
router.post('/', inventoryController.create);

// PUT /api/inventory/:id - Update item
router.put('/:id', inventoryController.update);

// DELETE /api/inventory/:id - Delete item
router.delete('/:id', inventoryController.delete);

// POST /api/inventory/:id/transaction - Add stock transaction
router.post('/:id/transaction', inventoryController.addTransaction);

// GET /api/inventory/:id/transactions - Get item transactions
router.get('/:id/transactions', inventoryController.getTransactions);

module.exports = router;
