/**
 * Diagnosis Routes
 */
const express = require('express');
const router = express.Router();
const DiagnosisController = require('../controllers/diagnosis.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);

router.get('/', DiagnosisController.getAll);
router.get('/common', DiagnosisController.getCommon);
router.get('/category/:category', DiagnosisController.getByCategory);
router.get('/icd/:code', DiagnosisController.getByIcdCode);
router.get('/:id', DiagnosisController.getById);
router.post('/', authorize(['admin', 'doctor']), DiagnosisController.create);
router.put('/:id', authorize(['admin', 'doctor']), DiagnosisController.update);
router.delete('/:id', authorize(['admin']), DiagnosisController.delete);

module.exports = router;
