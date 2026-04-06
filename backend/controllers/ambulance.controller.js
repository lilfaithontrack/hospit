/**
 * Ambulance Controller
 * Handles ambulance operations
 */

const { Ambulance, AmbulanceRequest } = require('../models');

// Get all ambulances
exports.getAmbulances = async (req, res) => {
    try {
        const ambulances = await Ambulance.findAll();
        res.json({ success: true, count: ambulances.length, data: ambulances });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Create an ambulance
exports.createAmbulance = async (req, res) => {
    try {
        const ambulance = await Ambulance.create(req.body);
        res.status(201).json({ success: true, data: ambulance });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Request an ambulance
exports.requestAmbulance = async (req, res) => {
    try {
        const requestData = {
            ...req.body,
            requested_by: req.user ? req.user.id : null, // Handle logged-in vs public
            is_public_request: !req.user
        };

        const request = await AmbulanceRequest.create(requestData);

        // Notify admins via Socket.io
        const io = req.app.get('io');
        if (io) {
            io.to('admin_tracking').emit('new_ambulance_request', request);
        }

        res.status(201).json({ success: true, data: request });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get active requests
exports.getActiveRequests = async (req, res) => {
    try {
        const requests = await AmbulanceRequest.findActive();
        res.json({ success: true, count: requests.length, data: requests });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Assign ambulance
exports.assignAmbulance = async (req, res) => {
    try {
        const { requestId } = req.params;
        const { ambulanceId } = req.body;

        const request = await AmbulanceRequest.assignAmbulance(requestId, ambulanceId);

        const io = req.app.get('io');
        if (io) {
            io.to('admin_tracking').emit('ambulance_assigned', { requestId, ambulanceId });
        }

        res.json({ success: true, data: request });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update ambulance location
exports.updateLocation = async (req, res) => {
    try {
        const { id } = req.params;
        const { lat, lng } = req.body;

        const ambulance = await Ambulance.updateLocation(id, lat, lng);

        res.json({ success: true, data: ambulance });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update ambulance details
exports.updateAmbulance = async (req, res) => {
    try {
        const { id } = req.params;
        const ambulance = await Ambulance.update(id, req.body);
        if (!ambulance) {
            return res.status(404).json({ success: false, message: 'Ambulance not found' });
        }
        res.json({ success: true, data: ambulance });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update ambulance status
exports.updateStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const ambulance = await Ambulance.updateStatus(id, status);
        res.json({ success: true, data: ambulance });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete ambulance
exports.deleteAmbulance = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await Ambulance.delete(id);
        if (!result) {
            return res.status(404).json({ success: false, message: 'Ambulance not found' });
        }
        res.json({ success: true, message: 'Ambulance deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
