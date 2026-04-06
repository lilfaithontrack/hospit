
/**
 * Diet Controller
 * Handles diet plan management
 */

const Diet = require('../models/diet.model');
const { successResponse, errorResponse } = require('../utils/responseHandler');
const { asyncHandler } = require('../utils/errorHandler');

const DietController = {
    /**
     * Get all diet plans
     */
    getAll: asyncHandler(async (req, res) => {
        const { page = 1, limit = 10, type, status, search } = req.query;
        const offset = (page - 1) * limit;

        const result = await Diet.findAll({
            limit,
            offset,
            type,
            status,
            search
        });

        return successResponse(res, result, 'Diet plans retrieved successfully');
    }),

    /**
     * Get diet plan by ID
     */
    getById: asyncHandler(async (req, res) => {
        const diet = await Diet.findById(req.params.id);
        if (!diet) {
            return errorResponse(res, 'Diet plan not found', 404);
        }
        return successResponse(res, diet, 'Diet plan retrieved successfully');
    }),

    /**
     * Create new diet plan
     */
    create: asyncHandler(async (req, res) => {
        const { patient_id, type, start_date } = req.body;

        if (!patient_id || !type || !start_date) {
            return errorResponse(res, 'Patient, diet type, and start date are required', 400);
        }

        const diet = await Diet.create(req.body);
        return successResponse(res, diet, 'Diet plan created successfully', 201);
    }),

    /**
     * Update diet plan status
     */
    updateStatus: asyncHandler(async (req, res) => {
        const { status } = req.body;
        if (!status) {
            return errorResponse(res, 'Status is required', 400);
        }

        const diet = await Diet.updateStatus(req.params.id, status);
        if (!diet) {
            return errorResponse(res, 'Diet plan not found', 404);
        }

        return successResponse(res, diet, 'Diet plan status updated successfully');
    }),

    /**
     * Delete diet plan
     */
    delete: asyncHandler(async (req, res) => {
        const deleted = await Diet.delete(req.params.id);
        if (!deleted) {
            return errorResponse(res, 'Diet plan not found', 404);
        }
        return successResponse(res, null, 'Diet plan deleted successfully');
    }),

    /**
     * Get diet plans by patient
     */
    getByPatient: asyncHandler(async (req, res) => {
        const plans = await Diet.findByPatientId(req.params.patientId);
        return successResponse(res, plans, 'Patient diet plans retrieved successfully');
    }),

    /**
     * Get diet statistics
     */
    getStats: asyncHandler(async (req, res) => {
        const stats = await Diet.getStats();
        return successResponse(res, stats, 'Diet statistics retrieved successfully');
    })
};

module.exports = DietController;
