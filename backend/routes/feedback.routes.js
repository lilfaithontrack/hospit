const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedback.controller');

// GET /api/feedback/stats - Get feedback statistics
router.get('/stats', feedbackController.getStats);

// GET /api/feedback - Get all feedback
router.get('/', feedbackController.getAll);

// GET /api/feedback/:id - Get feedback by ID
router.get('/:id', feedbackController.getById);

// POST /api/feedback - Create new feedback
router.post('/', feedbackController.create);

// PUT /api/feedback/:id - Update feedback
router.put('/:id', feedbackController.update);

// DELETE /api/feedback/:id - Delete feedback
router.delete('/:id', feedbackController.delete);

// POST /api/feedback/:id/respond - Respond to feedback
router.post('/:id/respond', feedbackController.respond);

module.exports = router;
