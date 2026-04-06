/**
 * Patient Diagnosis Controller
 * Handles patient diagnosis operations
 */

const PatientDiagnosis = require('../models/patientDiagnosis.model');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/responseHandler');
const { asyncHandler } = require('../utils/errorHandler');

const PatientDiagnosisController = {
    /**
     * Get all patient diagnoses
     */
    getAll: asyncHandler(async (req, res) => {
        const { page, limit, patient_id, doctor_id, diagnosis_id, status } = req.query;
        const result = await PatientDiagnosis.findAll({ page, limit, patient_id, doctor_id, diagnosis_id, status });
        return paginatedResponse(res, result, 'Patient diagnoses retrieved successfully');
    }),

    /**
     * Get patient diagnosis by ID
     */
    getById: asyncHandler(async (req, res) => {
        const record = await PatientDiagnosis.findById(req.params.id);
        if (!record) {
            return errorResponse(res, 'Patient diagnosis not found', 404);
        }
        return successResponse(res, record, 'Patient diagnosis retrieved successfully');
    }),

    /**
     * Create new patient diagnosis
     */
    create: asyncHandler(async (req, res) => {
        const record = await PatientDiagnosis.create(req.body);
        return successResponse(res, record, 'Patient diagnosis created successfully', 201);
    }),

    /**
     * Update patient diagnosis
     */
    update: asyncHandler(async (req, res) => {
        const existing = await PatientDiagnosis.findById(req.params.id);
        if (!existing) {
            return errorResponse(res, 'Patient diagnosis not found', 404);
        }
        
        const record = await PatientDiagnosis.update(req.params.id, req.body);
        return successResponse(res, record, 'Patient diagnosis updated successfully');
    }),

    /**
     * Get active diagnoses for a patient
     */
    getActiveByPatient: asyncHandler(async (req, res) => {
        const diagnoses = await PatientDiagnosis.getActiveByPatient(req.params.patientId);
        return successResponse(res, diagnoses, 'Active diagnoses retrieved successfully');
    }),

    /**
     * Get diagnosis history for a patient
     */
    getHistoryByPatient: asyncHandler(async (req, res) => {
        const history = await PatientDiagnosis.getHistoryByPatient(req.params.patientId);
        return successResponse(res, history, 'Diagnosis history retrieved successfully');
    }),

    /**
     * Get doctor statistics
     */
    getDoctorStats: asyncHandler(async (req, res) => {
        const { start_date, end_date } = req.query;
        const stats = await PatientDiagnosis.getDoctorStats(req.params.doctorId, start_date, end_date);
        return successResponse(res, stats, 'Doctor statistics retrieved successfully');
    })
};

module.exports = PatientDiagnosisController;
