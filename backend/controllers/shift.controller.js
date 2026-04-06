/**
 * Shift Controller
 * Handles shift management API requests
 */

const Shift = require('../models/shift.model');
const { successResponse, errorResponse } = require('../utils/responseHandler');
const { asyncHandler } = require('../utils/errorHandler');

const ShiftController = {
    getAll: asyncHandler(async (req, res) => {
        const shifts = await Shift.findAll(req.query);
        return successResponse(res, shifts, 'Shifts retrieved successfully');
    }),

    getById: asyncHandler(async (req, res) => {
        const shift = await Shift.findById(req.params.id);
        if (!shift) {
            return errorResponse(res, 'Shift not found', 404);
        }
        return successResponse(res, shift, 'Shift retrieved successfully');
    }),

    create: asyncHandler(async (req, res) => {
        const required = ['staff_id', 'shift_type', 'start_time', 'end_time', 'shift_date'];
        for (const field of required) {
            if (!req.body[field]) {
                return errorResponse(res, `Missing field: ${field}`, 400);
            }
        }

        const shift = await Shift.create(req.body);
        return successResponse(res, shift, 'Shift assigned successfully', 201);
    }),

    update: asyncHandler(async (req, res) => {
        const shift = await Shift.update(req.params.id, req.body);
        if (!shift) {
            return errorResponse(res, 'Shift not found', 404);
        }
        return successResponse(res, shift, 'Shift updated successfully');
    }),

    delete: asyncHandler(async (req, res) => {
        const success = await Shift.delete(req.params.id);
        if (!success) {
            return errorResponse(res, 'Shift not found', 404);
        }
        return successResponse(res, null, 'Shift removed successfully');
    }),

    getCurrent: asyncHandler(async (req, res) => {
        const shifts = await Shift.getCurrentShifts();
        return successResponse(res, shifts, 'Current active shifts retrieved');
    })
};

module.exports = ShiftController;
