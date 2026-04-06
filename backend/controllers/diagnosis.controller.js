/**
 * Diagnosis Controller
 * Handles disease/diagnosis management operations
 */

const Diagnosis = require('../models/diagnosis.model');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/responseHandler');
const { asyncHandler } = require('../utils/errorHandler');

const DiagnosisController = {
    /**
     * Get all diagnoses
     */
    getAll: asyncHandler(async (req, res) => {
        const { page, limit, search, icd_code, category, severity } = req.query;
        const result = await Diagnosis.findAll({ page, limit, search, icd_code, category, severity });
        return paginatedResponse(res, result, 'Diagnoses retrieved successfully');
    }),

    /**
     * Get diagnosis by ID
     */
    getById: asyncHandler(async (req, res) => {
        const diagnosis = await Diagnosis.findById(req.params.id);
        if (!diagnosis) {
            return errorResponse(res, 'Diagnosis not found', 404);
        }
        return successResponse(res, diagnosis, 'Diagnosis retrieved successfully');
    }),

    /**
     * Get diagnosis by ICD-10 code
     */
    getByIcdCode: asyncHandler(async (req, res) => {
        const diagnosis = await Diagnosis.findByIcdCode(req.params.code);
        if (!diagnosis) {
            return errorResponse(res, 'Diagnosis not found', 404);
        }
        return successResponse(res, diagnosis, 'Diagnosis retrieved successfully');
    }),

    /**
     * Create new diagnosis
     */
    create: asyncHandler(async (req, res) => {
        const existingDiagnosis = await Diagnosis.findByIcdCode(req.body.icd_10_code);
        if (existingDiagnosis) {
            return errorResponse(res, 'Diagnosis with this ICD-10 code already exists', 400);
        }
        
        const diagnosis = await Diagnosis.create(req.body);
        return successResponse(res, diagnosis, 'Diagnosis created successfully', 201);
    }),

    /**
     * Update diagnosis
     */
    update: asyncHandler(async (req, res) => {
        const existing = await Diagnosis.findById(req.params.id);
        if (!existing) {
            return errorResponse(res, 'Diagnosis not found', 404);
        }
        
        const diagnosis = await Diagnosis.update(req.params.id, req.body);
        return successResponse(res, diagnosis, 'Diagnosis updated successfully');
    }),

    /**
     * Delete diagnosis
     */
    delete: asyncHandler(async (req, res) => {
        const existing = await Diagnosis.findById(req.params.id);
        if (!existing) {
            return errorResponse(res, 'Diagnosis not found', 404);
        }
        
        await Diagnosis.delete(req.params.id);
        return successResponse(res, null, 'Diagnosis deleted successfully');
    }),

    /**
     * Get diagnoses by category
     */
    getByCategory: asyncHandler(async (req, res) => {
        const diagnoses = await Diagnosis.getByCategory(req.params.category);
        return successResponse(res, diagnoses, 'Diagnoses retrieved successfully');
    }),

    /**
     * Get common diagnoses
     */
    getCommon: asyncHandler(async (req, res) => {
        const { limit = 20 } = req.query;
        const diagnoses = await Diagnosis.getCommon(Number(limit));
        return successResponse(res, diagnoses, 'Common diagnoses retrieved successfully');
    })
};

module.exports = DiagnosisController;
