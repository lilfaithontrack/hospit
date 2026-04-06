/**
 * Patient Diagnosis Routes
 */
const express = require('express');
const router = express.Router();
const PatientDiagnosisController = require('../controllers/patientDiagnosis.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);

router.get('/', PatientDiagnosisController.getAll);
router.get('/patient/:patientId/active', PatientDiagnosisController.getActiveByPatient);
router.get('/patient/:patientId/history', PatientDiagnosisController.getHistoryByPatient);
router.get('/doctor/:doctorId/stats', PatientDiagnosisController.getDoctorStats);
router.get('/:id', PatientDiagnosisController.getById);
router.post('/', authorize(['admin', 'doctor', 'nurse']), PatientDiagnosisController.create);
router.put('/:id', authorize(['admin', 'doctor', 'nurse']), PatientDiagnosisController.update);

module.exports = router;
