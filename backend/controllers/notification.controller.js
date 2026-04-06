/**
 * Notification Controller
 */
const Notification = require('../models/notification.model');
const { successResponse, errorResponse } = require('../utils/responseHandler');
const { asyncHandler } = require('../utils/errorHandler');

const NotificationController = {
    getAll: asyncHandler(async (req, res) => {
        const notifications = await Notification.getAll(req.query);
        return successResponse(res, notifications, 'Notifications retrieved');
    }),

    getForUser: asyncHandler(async (req, res) => {
        const userId = req.userId || req.params.userId;
        const notifications = await Notification.getForUser(userId, req.query);
        return successResponse(res, notifications, 'Notifications retrieved');
    }),

    getUnreadCount: asyncHandler(async (req, res) => {
        const userId = req.userId;
        const count = await Notification.getUnreadCount(userId);
        return successResponse(res, { count }, 'Unread count retrieved');
    }),

    create: asyncHandler(async (req, res) => {
        const notification = await Notification.create(req.body);
        return successResponse(res, notification, 'Notification created', 201);
    }),

    markRead: asyncHandler(async (req, res) => {
        const notification = await Notification.markRead(req.params.id);
        if (!notification) return errorResponse(res, 'Notification not found', 404);
        return successResponse(res, notification, 'Notification marked as read');
    }),

    markAllRead: asyncHandler(async (req, res) => {
        const userId = req.userId;
        await Notification.markAllRead(userId);
        return successResponse(res, null, 'All notifications marked as read');
    }),

    delete: asyncHandler(async (req, res) => {
        const deleted = await Notification.delete(req.params.id);
        if (!deleted) return errorResponse(res, 'Notification not found', 404);
        return successResponse(res, null, 'Notification deleted');
    }),

    // Trigger a module notification (called internally or via API)
    triggerModuleNotification: asyncHandler(async (req, res) => {
        const { module, event_type, data } = req.body;
        const notification = await Notification.createModuleNotification(module, event_type, data);
        if (!notification) return errorResponse(res, 'Unknown module/event combination', 400);
        return successResponse(res, notification, 'Module notification created', 201);
    })
};

module.exports = NotificationController;
