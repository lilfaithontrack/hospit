/**
 * Settings Routes
 */
const express = require('express');
const router = express.Router();
const SettingsController = require('../controllers/settings.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);

router.get('/', SettingsController.getAll);
router.get('/map', SettingsController.getAsMap);
router.get('/category/:category', SettingsController.getByCategory);
router.get('/:key', SettingsController.get);
router.put('/', authorize(['admin']), SettingsController.update);
router.put('/:key', authorize(['admin']), SettingsController.set);
router.delete('/:key', authorize(['admin']), SettingsController.delete);

module.exports = router;
