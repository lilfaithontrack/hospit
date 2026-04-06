/**
 * Clinical Protocol Routes
 */
const express = require('express');
const router = express.Router();
const ClinicalProtocolController = require('../controllers/clinicalProtocol.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);

router.get('/', ClinicalProtocolController.getAll);
router.get('/due-for-review', authorize(['admin', 'doctor']), ClinicalProtocolController.getDueForReview);
router.get('/specialty/:specialty', ClinicalProtocolController.getBySpecialty);
router.get('/:id', ClinicalProtocolController.getById);
router.post('/', authorize(['admin']), ClinicalProtocolController.create);
router.put('/:id', authorize(['admin', 'doctor']), ClinicalProtocolController.update);

module.exports = router;
