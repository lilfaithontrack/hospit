/**
 * Shift Handover Routes
 */
const express = require('express');
const router = express.Router();
const ShiftHandoverController = require('../controllers/shiftHandover.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);

router.get('/', ShiftHandoverController.getAll);
router.get('/latest', ShiftHandoverController.getLatest);
router.get('/:id', ShiftHandoverController.getById);
router.post('/', authorize(['admin', 'nurse']), ShiftHandoverController.create);
router.put('/:id', authorize(['admin', 'nurse']), ShiftHandoverController.update);
router.post('/:id/acknowledge', authorize(['nurse']), ShiftHandoverController.acknowledge);

module.exports = router;
