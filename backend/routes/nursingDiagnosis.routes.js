/**
 * Nursing Diagnosis Routes
 */
const express = require('express');
const router = express.Router();
const NursingDiagnosisController = require('../controllers/nursingDiagnosis.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);

router.get('/', NursingDiagnosisController.getAll);
router.get('/patient/:patientId/active', NursingDiagnosisController.getActiveByPatient);
router.get('/:id', NursingDiagnosisController.getById);
router.post('/', authorize(['admin', 'nurse']), NursingDiagnosisController.create);
router.put('/:id', authorize(['admin', 'nurse']), NursingDiagnosisController.update);

module.exports = router;
