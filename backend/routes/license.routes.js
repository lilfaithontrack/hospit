const express = require('express');
const router = express.Router();
const LicenseManager = require('../utils/license');

/**
 * Get Machine ID for activation
 */
router.get('/machine-id', async (req, res) => {
    try {
        const id = await LicenseManager.getMachineId();
        res.json({ success: true, machineId: id });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

/**
 * Activate the product with a Starter Key
 */
router.post('/activate', async (req, res) => {
    try {
        const { key } = req.body;
        if (!key) {
            return res.status(400).json({ success: false, message: 'Key is required' });
        }

        const isValid = await LicenseManager.verifyKey(key.trim());
        if (!isValid) {
            return res.status(400).json({ success: false, message: 'Invalid Starter Key' });
        }

        LicenseManager.saveLicense(key.trim());
        res.json({ success: true, message: 'Product Activated Successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

/**
 * Check activation status
 */
router.get('/status', async (req, res) => {
    try {
        const isActivated = await LicenseManager.isActivated();
        res.json({ success: true, isActivated });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
