const express = require('express');
const router = express.Router();
const assetController = require('../controllers/asset.controller');

// GET /api/assets/stats - Get asset statistics
router.get('/stats', assetController.getStats);

// GET /api/assets/due-maintenance - Get assets due for maintenance
router.get('/due-maintenance', assetController.getDueMaintenance);

// GET /api/assets - Get all assets
router.get('/', assetController.getAll);

// GET /api/assets/:id - Get asset by ID
router.get('/:id', assetController.getById);

// POST /api/assets - Create new asset
router.post('/', assetController.create);

// PUT /api/assets/:id - Update asset
router.put('/:id', assetController.update);

// DELETE /api/assets/:id - Delete asset
router.delete('/:id', assetController.delete);

// POST /api/assets/:id/maintenance - Add maintenance log
router.post('/:id/maintenance', assetController.addMaintenance);

// GET /api/assets/:id/maintenance - Get maintenance log
router.get('/:id/maintenance', assetController.getMaintenanceLog);

module.exports = router;
