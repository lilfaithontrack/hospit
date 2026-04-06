/**
 * Doctor Specialization Routes
 */
const express = require('express');
const router = express.Router();
const DoctorSpecializationController = require('../controllers/doctorSpecialization.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);

router.get('/expiring-soon', authorize(['admin']), DoctorSpecializationController.getExpiringSoon);
router.get('/doctor/:doctorId', DoctorSpecializationController.getByDoctorId);
router.get('/:id', DoctorSpecializationController.getById);
router.post('/', authorize(['admin']), DoctorSpecializationController.create);
router.put('/:id', authorize(['admin', 'doctor']), DoctorSpecializationController.update);
router.delete('/:id', authorize(['admin']), DoctorSpecializationController.delete);

module.exports = router;
