/**
 * Shift Handover Controller
 * Handles shift handover operations
 */

const ShiftHandover = require('../models/shiftHandover.model');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/responseHandler');
const { asyncHandler } = require('../utils/errorHandler');

const ShiftHandoverController = {
    /**
     * Get all shift handovers
     */
    getAll: asyncHandler(async (req, res) => {
        const { page, limit, date, shift, ward_id, department_id } = req.query;
        const result = await ShiftHandover.findAll({ 
            page, limit, date, shift, ward_id, department_id 
        });
        return paginatedResponse(res, result, 'Shift handovers retrieved successfully');
    }),

    /**
     * Get by ID
     */
    getById: asyncHandler(async (req, res) => {
        const record = await ShiftHandover.findById(req.params.id);
        if (!record) {
            return errorResponse(res, 'Shift handover not found', 404);
        }
        return successResponse(res, record, 'Record retrieved successfully');
    }),

    /**
     * Create shift handover
     */
    create: asyncHandler(async (req, res) => {
        const record = await ShiftHandover.create(req.body);
        return successResponse(res, record, 'Shift handover created successfully', 201);
    }),

    /**
     * Update shift handover
     */
    update: asyncHandler(async (req, res) => {
        const existing = await ShiftHandover.findById(req.params.id);
        if (!existing) {
            return errorResponse(res, 'Record not found', 404);
        }
        
        const record = await ShiftHandover.update(req.params.id, req.body);
        return successResponse(res, record, 'Record updated successfully');
    }),

    /**
     * Get latest handover for ward/shift
     */
    getLatest: asyncHandler(async (req, res) => {
        const { ward_id, shift } = req.query;
        
        if (!ward_id || !shift) {
            return errorResponse(res, 'Ward ID and shift are required', 400);
        }
        
        const handover = await ShiftHandover.getLatest(ward_id, shift);
        if (!handover) {
            return errorResponse(res, 'No handover found', 404);
        }
        return successResponse(res, handover, 'Latest handover retrieved successfully');
    }),

    /**
     * Acknowledge handover
     */
    acknowledge: asyncHandler(async (req, res) => {
        const existing = await ShiftHandover.findById(req.params.id);
        if (!existing) {
            return errorResponse(res, 'Record not found', 404);
        }
        
        const { incoming_nurse_id } = req.body;
        if (!incoming_nurse_id) {
            return errorResponse(res, 'Incoming nurse ID is required', 400);
        }
        
        const record = await ShiftHandover.acknowledge(req.params.id, incoming_nurse_id);
        return successResponse(res, record, 'Handover acknowledged successfully');
    })
};

module.exports = ShiftHandoverController;
