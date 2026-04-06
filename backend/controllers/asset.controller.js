/**
 * Asset Controller
 */
const Asset = require('../models/asset.model');

const assetController = {
    getAll: async (req, res) => {
        try {
            const result = await Asset.findAll(req.query);
            res.json(result);
        } catch (error) {
            console.error('Get assets error:', error);
            res.status(500).json({ message: 'Failed to fetch assets', error: error.message });
        }
    },

    getById: async (req, res) => {
        try {
            const asset = await Asset.findById(req.params.id);
            if (!asset) return res.status(404).json({ message: 'Asset not found' });
            res.json(asset);
        } catch (error) {
            res.status(500).json({ message: 'Failed to fetch asset', error: error.message });
        }
    },

    create: async (req, res) => {
        try {
            if (!req.body.name) return res.status(400).json({ message: 'Asset name is required' });
            const asset = await Asset.create(req.body);
            res.status(201).json(asset);
        } catch (error) {
            console.error('Create asset error:', error);
            res.status(500).json({ message: 'Failed to create asset', error: error.message });
        }
    },

    update: async (req, res) => {
        try {
            const asset = await Asset.update(req.params.id, req.body);
            if (!asset) return res.status(404).json({ message: 'Asset not found' });
            res.json(asset);
        } catch (error) {
            res.status(500).json({ message: 'Failed to update asset', error: error.message });
        }
    },

    delete: async (req, res) => {
        try {
            const deleted = await Asset.delete(req.params.id);
            if (!deleted) return res.status(404).json({ message: 'Asset not found' });
            res.json({ message: 'Asset deleted successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Failed to delete asset', error: error.message });
        }
    },

    addMaintenance: async (req, res) => {
        try {
            const log = await Asset.addMaintenance(req.params.id, req.body);
            res.status(201).json(log);
        } catch (error) {
            res.status(500).json({ message: 'Failed to add maintenance log', error: error.message });
        }
    },

    getMaintenanceLog: async (req, res) => {
        try {
            const logs = await Asset.getMaintenanceLog(req.params.id);
            res.json(logs);
        } catch (error) {
            res.status(500).json({ message: 'Failed to get maintenance log', error: error.message });
        }
    },

    getDueMaintenance: async (req, res) => {
        try {
            const assets = await Asset.getDueMaintenance();
            res.json(assets);
        } catch (error) {
            res.status(500).json({ message: 'Failed to get due maintenance', error: error.message });
        }
    },

    getStats: async (req, res) => {
        try {
            const stats = await Asset.getStats();
            res.json(stats);
        } catch (error) {
            res.status(500).json({ message: 'Failed to get asset stats', error: error.message });
        }
    }
};

module.exports = assetController;
