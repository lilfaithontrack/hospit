/**
 * Medication Administration Routes
 */
const express = require('express');
const router = express.Router();
const MedicationAdministrationController = require('../controllers/medicationAdministration.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);

router.get('/', MedicationAdministrationController.getAll);
router.get('/pending', MedicationAdministrationController.getPending);
router.get('/stats', authorize(['admin', 'doctor', 'nurse']), MedicationAdministrationController.getStats);
router.get('/patient/:patientId/schedule', MedicationAdministrationController.getPatientSchedule);
router.get('/:id', MedicationAdministrationController.getById);
router.post('/', authorize(['admin', 'doctor', 'nurse']), MedicationAdministrationController.create);
router.put('/:id', authorize(['admin', 'doctor', 'nurse']), MedicationAdministrationController.update);
router.post('/:id/administer', authorize(['nurse']), MedicationAdministrationController.markAsAdministered);

module.exports = router;
