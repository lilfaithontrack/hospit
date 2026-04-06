/**
 * Ambulance Routes
 */

const express = require('express');
const router = express.Router();
const ambulanceController = require('../controllers/ambulance.controller');
// const { protect, authorize } = require('../middleware/auth'); // Uncomment once auth is active

router.route('/')
    .get(ambulanceController.getAmbulances)
    .post(ambulanceController.createAmbulance);

router.route('/requests')
    .get(ambulanceController.getActiveRequests)
    .get(ambulanceController.getActiveRequests)
    .post(ambulanceController.requestAmbulance);

router.post('/public/request', ambulanceController.requestAmbulance);

router.route('/requests/:requestId/assign')
    .put(ambulanceController.assignAmbulance);

router.route('/:id/location')
    .patch(ambulanceController.updateLocation);

router.route('/:id')
    .put(ambulanceController.updateAmbulance)
    .delete(ambulanceController.deleteAmbulance);

router.route('/:id/status')
    .put(ambulanceController.updateStatus);

module.exports = router;
