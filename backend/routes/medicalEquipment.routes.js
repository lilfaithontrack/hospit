
/**
 * Medical Equipment Routes
 */

const express = require('express');
const router = express.Router();
const MedicalEquipmentController = require('../controllers/medicalEquipment.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);

router.get('/', MedicalEquipmentController.getAll);
router.get('/:id', MedicalEquipmentController.getById);
router.post('/', authorize('Admin', 'Doctor', 'RMO'), MedicalEquipmentController.create);
router.put('/:id', authorize('Admin', 'Doctor', 'RMO'), MedicalEquipmentController.update);
router.delete('/:id', authorize('Admin'), MedicalEquipmentController.delete);

module.exports = router;
