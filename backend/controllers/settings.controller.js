/**
 * Settings Controller
 */
const Settings = require('../models/settings.model');
const { successResponse, errorResponse } = require('../utils/responseHandler');
const { asyncHandler } = require('../utils/errorHandler');

const SettingsController = {
    getAll: asyncHandler(async (req, res) => {
        const settings = await Settings.getAll();
        return successResponse(res, settings, 'Settings retrieved');
    }),

    getByCategory: asyncHandler(async (req, res) => {
        const settings = await Settings.getByCategory(req.params.category);
        return successResponse(res, settings, 'Settings retrieved');
    }),

    getAsMap: asyncHandler(async (req, res) => {
        const map = await Settings.getAsMap();
        return successResponse(res, map, 'Settings map retrieved');
    }),

    get: asyncHandler(async (req, res) => {
        const setting = await Settings.get(req.params.key);
        if (!setting) return errorResponse(res, 'Setting not found', 404);
        return successResponse(res, setting, 'Setting retrieved');
    }),

    update: asyncHandler(async (req, res) => {
        const { settings } = req.body;
        if (settings && typeof settings === 'object') {
            const result = await Settings.bulkUpdate(settings);
            return successResponse(res, result, 'Settings updated');
        }
        return errorResponse(res, 'Invalid settings format. Expected { settings: { key: value } }', 400);
    }),

    set: asyncHandler(async (req, res) => {
        const { value, category, data_type, description } = req.body;
        const setting = await Settings.set(req.params.key, value, { category, data_type, description });
        return successResponse(res, setting, 'Setting saved');
    }),

    delete: asyncHandler(async (req, res) => {
        const deleted = await Settings.delete(req.params.key);
        if (!deleted) return errorResponse(res, 'Setting not found', 404);
        return successResponse(res, null, 'Setting deleted');
    })
};

module.exports = SettingsController;
