/**
 * Inventory Controller
 */
const Inventory = require('../models/inventory.model');

const inventoryController = {
    getAll: async (req, res) => {
        try {
            const result = await Inventory.findAll(req.query);
            res.json(result);
        } catch (error) {
            console.error('Get inventory error:', error);
            res.status(500).json({ message: 'Failed to fetch inventory', error: error.message });
        }
    },

    getById: async (req, res) => {
        try {
            const item = await Inventory.findById(req.params.id);
            if (!item) return res.status(404).json({ message: 'Item not found' });
            res.json(item);
        } catch (error) {
            res.status(500).json({ message: 'Failed to fetch item', error: error.message });
        }
    },

    create: async (req, res) => {
        try {
            if (!req.body.name) return res.status(400).json({ message: 'Item name is required' });
            const item = await Inventory.create(req.body);
            res.status(201).json(item);
        } catch (error) {
            console.error('Create inventory item error:', error);
            res.status(500).json({ message: 'Failed to create item', error: error.message });
        }
    },

    update: async (req, res) => {
        try {
            const item = await Inventory.update(req.params.id, req.body);
            if (!item) return res.status(404).json({ message: 'Item not found' });
            res.json(item);
        } catch (error) {
            res.status(500).json({ message: 'Failed to update item', error: error.message });
        }
    },

    delete: async (req, res) => {
        try {
            const deleted = await Inventory.delete(req.params.id);
            if (!deleted) return res.status(404).json({ message: 'Item not found' });
            res.json({ message: 'Item deleted successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Failed to delete item', error: error.message });
        }
    },

    addTransaction: async (req, res) => {
        try {
            if (!req.body.quantity) return res.status(400).json({ message: 'Quantity is required' });
            const transaction = await Inventory.addTransaction(req.params.id, req.body);
            res.status(201).json(transaction);
        } catch (error) {
            res.status(500).json({ message: 'Failed to add transaction', error: error.message });
        }
    },

    getTransactions: async (req, res) => {
        try {
            const transactions = await Inventory.getTransactions(req.params.id, req.query);
            res.json(transactions);
        } catch (error) {
            res.status(500).json({ message: 'Failed to get transactions', error: error.message });
        }
    },

    getLowStock: async (req, res) => {
        try {
            const items = await Inventory.getLowStock();
            res.json(items);
        } catch (error) {
            res.status(500).json({ message: 'Failed to get low stock', error: error.message });
        }
    },

    getStats: async (req, res) => {
        try {
            const stats = await Inventory.getStats();
            res.json(stats);
        } catch (error) {
            res.status(500).json({ message: 'Failed to get inventory stats', error: error.message });
        }
    }
};

module.exports = inventoryController;
