/**
 * Medication Administration Controller
 * Handles medication administration record (MAR) operations
 */

const MedicationAdministration = require('../models/medicationAdministration.model');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/responseHandler');
const { asyncHandler } = require('../utils/errorHandler');

const MedicationAdministrationController = {
    /**
     * Get all medication administrations
     */
    getAll: asyncHandler(async (req, res) => {
        const { page, limit, patient_id, ipd_admission_id, date, status } = req.query;
        const result = await MedicationAdministration.findAll({ 
            page, limit, patient_id, ipd_admission_id, date, status 
        });
        return paginatedResponse(res, result, 'Medication administrations retrieved successfully');
    }),

    /**
     * Get by ID
     */
    getById: asyncHandler(async (req, res) => {
        const record = await MedicationAdministration.findById(req.params.id);
        if (!record) {
            return errorResponse(res, 'Medication administration record not found', 404);
        }
        return successResponse(res, record, 'Record retrieved successfully');
    }),

    /**
     * Create medication administration
     */
    create: asyncHandler(async (req, res) => {
        const record = await MedicationAdministration.create(req.body);
        return successResponse(res, record, 'Medication administration scheduled successfully', 201);
    }),

    /**
     * Update medication administration
     */
    update: asyncHandler(async (req, res) => {
        const existing = await MedicationAdministration.findById(req.params.id);
        if (!existing) {
            return errorResponse(res, 'Record not found', 404);
        }
        
        const record = await MedicationAdministration.update(req.params.id, req.body);
        return successResponse(res, record, 'Record updated successfully');
    }),

    /**
     * Get patient medication schedule
     */
    getPatientSchedule: asyncHandler(async (req, res) => {
        const { start_date, end_date } = req.query;
        
        if (!start_date || !end_date) {
            return errorResponse(res, 'Start date and end date are required', 400);
        }
        
        const schedule = await MedicationAdministration.getPatientSchedule(
            req.params.patientId, 
            start_date, 
            end_date
        );
        return successResponse(res, schedule, 'Patient schedule retrieved successfully');
    }),

    /**
     * Get pending administrations
     */
    getPending: asyncHandler(async (req, res) => {
        const { date } = req.query;
        const pending = await MedicationAdministration.getPending(date);
        return successResponse(res, pending, 'Pending administrations retrieved successfully');
    }),

    /**
     * Mark as administered
     */
    markAsAdministered: asyncHandler(async (req, res) => {
        const existing = await MedicationAdministration.findById(req.params.id);
        if (!existing) {
            return errorResponse(res, 'Record not found', 404);
        }
        
        const record = await MedicationAdministration.markAsAdministered(req.params.id, req.body);
        return successResponse(res, record, 'Marked as administered successfully');
    }),

    /**
     * Get administration statistics
     */
    getStats: asyncHandler(async (req, res) => {
        const { start_date, end_date } = req.query;
        
        if (!start_date || !end_date) {
            return errorResponse(res, 'Start date and end date are required', 400);
        }
        
        const stats = await MedicationAdministration.getStats(start_date, end_date);
        return successResponse(res, stats, 'Statistics retrieved successfully');
    })
};

module.exports = MedicationAdministrationController;
