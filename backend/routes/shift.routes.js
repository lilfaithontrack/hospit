/**
 * Shift Routes
 */
const express = require('express');
const router = express.Router();
const ShiftController = require('../controllers/shift.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);

router.get('/', ShiftController.getAll);
router.get('/current', ShiftController.getCurrent);
router.get('/:id', ShiftController.getById);
router.post('/', authorize(['admin', 'doctor', 'nurse', 'rmo']), ShiftController.create);
router.put('/:id', authorize(['admin', 'doctor', 'nurse', 'rmo']), ShiftController.update);
router.delete('/:id', authorize(['admin']), ShiftController.delete);

module.exports = router;
