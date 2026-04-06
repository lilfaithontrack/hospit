/**
 * Patient Monitoring Routes
 */
const express = require('express');
const router = express.Router();
const PatientMonitoringController = require('../controllers/patientMonitoring.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);

router.get('/', PatientMonitoringController.getAll);
router.get('/patient/:patientId/history', PatientMonitoringController.getPatientHistory);
router.get('/patient/:patientId/vitals/latest', PatientMonitoringController.getLatestVitals);
router.get('/patient/:patientId/io-summary', PatientMonitoringController.getIOSummary);
router.get('/:id', PatientMonitoringController.getById);
router.post('/', authorize(['admin', 'doctor', 'nurse']), PatientMonitoringController.create);
router.put('/:id', authorize(['admin', 'doctor', 'nurse']), PatientMonitoringController.update);

module.exports = router;
