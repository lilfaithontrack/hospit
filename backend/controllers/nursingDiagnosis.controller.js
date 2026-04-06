/**
 * Nursing Diagnosis Controller
 * Handles nursing diagnosis operations
 */

const NursingDiagnosis = require('../models/nursingDiagnosis.model');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/responseHandler');
const { asyncHandler } = require('../utils/errorHandler');

const NursingDiagnosisController = {
    /**
     * Get all nursing diagnoses
     */
    getAll: asyncHandler(async (req, res) => {
        const { page, limit, patient_id, ipd_admission_id, status } = req.query;
        const result = await NursingDiagnosis.findAll({ 
            page, limit, patient_id, ipd_admission_id, status 
        });
        return paginatedResponse(res, result, 'Nursing diagnoses retrieved successfully');
    }),

    /**
     * Get by ID
     */
    getById: asyncHandler(async (req, res) => {
        const record = await NursingDiagnosis.findById(req.params.id);
        if (!record) {
            return errorResponse(res, 'Nursing diagnosis not found', 404);
        }
        return successResponse(res, record, 'Record retrieved successfully');
    }),

    /**
     * Create nursing diagnosis
     */
    create: asyncHandler(async (req, res) => {
        const record = await NursingDiagnosis.create(req.body);
        return successResponse(res, record, 'Nursing diagnosis created successfully', 201);
    }),

    /**
     * Update nursing diagnosis
     */
    update: asyncHandler(async (req, res) => {
        const existing = await NursingDiagnosis.findById(req.params.id);
        if (!existing) {
            return errorResponse(res, 'Record not found', 404);
        }
        
        const record = await NursingDiagnosis.update(req.params.id, req.body);
        return successResponse(res, record, 'Record updated successfully');
    }),

    /**
     * Get active diagnoses for patient
     */
    getActiveByPatient: asyncHandler(async (req, res) => {
        const diagnoses = await NursingDiagnosis.getActiveByPatient(req.params.patientId);
        return successResponse(res, diagnoses, 'Active nursing diagnoses retrieved successfully');
    })
};

module.exports = NursingDiagnosisController;
