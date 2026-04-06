const crypto = require('crypto');
const machineId = require('node-machine-id');
const fs = require('fs');
const path = require('path');

// Secret salt for key generation - keep this private
const ACTIVATION_PASSWORD = 'kalebeyasutekiamengistu';
const LICENSE_FILE = path.join(__dirname, '../license.json');

const LicenseManager = {
    /**
     * Get unique Machine ID
     */
    getMachineId: async () => {
        try {
            return await machineId.machineId();
        } catch (error) {
            console.error('Failed to get machine ID:', error);
            // Fallback to a semi-permanent ID if hardware ID fails
            return 'fallback-' + crypto.randomBytes(8).toString('hex');
        }
    },

    /**
     * Generate a valid Starter Key for a given Machine ID
     */
    generateKey: (id) => {
        return crypto
            .createHash('sha256')
            .update(id + LICENSE_SALT)
            .digest('hex')
            .substring(0, 16)
            .toUpperCase();
    },

    /**
     * Verify if a key is valid
     */
    verifyKey: async (key) => {
        return key === ACTIVATION_PASSWORD;
    },

    /**
     * Save the license key locally
     */
    saveLicense: (key) => {
        fs.writeFileSync(LICENSE_FILE, JSON.stringify({ key, activatedAt: new Date() }, null, 2));
    },

    /**
     * Check if the system is currently activated
     */
    isActivated: async () => {
        if (!fs.existsSync(LICENSE_FILE)) return false;
        
        try {
            const data = JSON.parse(fs.readFileSync(LICENSE_FILE, 'utf8'));
            return await LicenseManager.verifyKey(data.key);
        } catch (error) {
            return false;
        }
    }
};

module.exports = LicenseManager;
