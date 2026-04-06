/**
 * Feedback Controller
 */
const Feedback = require('../models/feedback.model');

const feedbackController = {
    getAll: async (req, res) => {
        try {
            const result = await Feedback.findAll(req.query);
            res.json(result);
        } catch (error) {
            console.error('Get feedback error:', error);
            res.status(500).json({ message: 'Failed to fetch feedback', error: error.message });
        }
    },

    getById: async (req, res) => {
        try {
            const feedback = await Feedback.findById(req.params.id);
            if (!feedback) return res.status(404).json({ message: 'Feedback not found' });
            res.json(feedback);
        } catch (error) {
            res.status(500).json({ message: 'Failed to fetch feedback', error: error.message });
        }
    },

    create: async (req, res) => {
        try {
            if (!req.body.rating) return res.status(400).json({ message: 'Rating is required' });
            const feedback = await Feedback.create(req.body);
            res.status(201).json(feedback);
        } catch (error) {
            console.error('Create feedback error:', error);
            res.status(500).json({ message: 'Failed to create feedback', error: error.message });
        }
    },

    update: async (req, res) => {
        try {
            const feedback = await Feedback.update(req.params.id, req.body);
            if (!feedback) return res.status(404).json({ message: 'Feedback not found' });
            res.json(feedback);
        } catch (error) {
            res.status(500).json({ message: 'Failed to update feedback', error: error.message });
        }
    },

    delete: async (req, res) => {
        try {
            const deleted = await Feedback.delete(req.params.id);
            if (!deleted) return res.status(404).json({ message: 'Feedback not found' });
            res.json({ message: 'Feedback deleted successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Failed to delete feedback', error: error.message });
        }
    },

    respond: async (req, res) => {
        try {
            if (!req.body.response) return res.status(400).json({ message: 'Response text is required' });
            const feedback = await Feedback.respond(req.params.id, req.body);
            res.json(feedback);
        } catch (error) {
            res.status(500).json({ message: 'Failed to respond to feedback', error: error.message });
        }
    },

    getStats: async (req, res) => {
        try {
            const stats = await Feedback.getStats();
            res.json(stats);
        } catch (error) {
            res.status(500).json({ message: 'Failed to get feedback stats', error: error.message });
        }
    }
};

module.exports = feedbackController;
