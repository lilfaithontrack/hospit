
/**
 * Diet Routes
 */

const express = require('express');
const router = express.Router();
const DietController = require('../controllers/diet.controller');
const { authenticate } = require('../middleware/auth.middleware');

// Apply auth middleware
router.use(authenticate);

router.get('/', DietController.getAll);
router.get('/stats', DietController.getStats);
router.get('/:id', DietController.getById);
router.post('/', DietController.create);
router.put('/:id/status', DietController.updateStatus);
router.delete('/:id', DietController.delete);
router.get('/patient/:patientId', DietController.getByPatient);

module.exports = router;
