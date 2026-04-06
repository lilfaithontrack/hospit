/**
 * Notification Routes
 */
const express = require('express');
const router = express.Router();
const NotificationController = require('../controllers/notification.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);

router.get('/', NotificationController.getAll);
router.get('/my', NotificationController.getForUser);
router.get('/unread-count', NotificationController.getUnreadCount);
router.post('/', authorize(['admin']), NotificationController.create);
router.post('/trigger', authorize(['admin']), NotificationController.triggerModuleNotification);
router.put('/read-all', NotificationController.markAllRead);
router.put('/:id/read', NotificationController.markRead);
router.delete('/:id', NotificationController.delete);

module.exports = router;
