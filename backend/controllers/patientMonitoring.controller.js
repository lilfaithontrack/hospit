/**
 * Patient Monitoring Controller
 * Handles patient monitoring and I/O records
 */

const PatientMonitoring = require('../models/patientMonitoring.model');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/responseHandler');
const { asyncHandler } = require('../utils/errorHandler');

const PatientMonitoringController = {
    /**
     * Get all monitoring records
     */
    getAll: asyncHandler(async (req, res) => {
        const { page, limit, patient_id, ipd_admission_id, date, monitoring_type } = req.query;
        const result = await PatientMonitoring.findAll({ 
            page, limit, patient_id, ipd_admission_id, date, monitoring_type 
        });
        return paginatedResponse(res, result, 'Monitoring records retrieved successfully');
    }),

    /**
     * Get by ID
     */
    getById: asyncHandler(async (req, res) => {
        const record = await PatientMonitoring.findById(req.params.id);
        if (!record) {
            return errorResponse(res, 'Monitoring record not found', 404);
        }
        return successResponse(res, record, 'Record retrieved successfully');
    }),

    /**
     * Create monitoring record
     */
    create: asyncHandler(async (req, res) => {
        const record = await PatientMonitoring.create(req.body);
        return successResponse(res, record, 'Monitoring record created successfully', 201);
    }),

    /**
     * Update monitoring record
     */
    update: asyncHandler(async (req, res) => {
        const existing = await PatientMonitoring.findById(req.params.id);
        if (!existing) {
            return errorResponse(res, 'Record not found', 404);
        }
        
        const record = await PatientMonitoring.update(req.params.id, req.body);
        return successResponse(res, record, 'Record updated successfully');
    }),

    /**
     * Get patient monitoring history
     */
    getPatientHistory: asyncHandler(async (req, res) => {
        const { start_date, end_date } = req.query;
        
        if (!start_date || !end_date) {
            return errorResponse(res, 'Start date and end date are required', 400);
        }
        
        const history = await PatientMonitoring.getPatientHistory(
            req.params.patientId, 
            start_date, 
            end_date
        );
        return successResponse(res, history, 'Patient history retrieved successfully');
    }),

    /**
     * Get latest vitals
     */
    getLatestVitals: asyncHandler(async (req, res) => {
        const vitals = await PatientMonitoring.getLatestVitals(req.params.patientId);
        if (!vitals) {
            return errorResponse(res, 'No vital signs found', 404);
        }
        return successResponse(res, vitals, 'Latest vitals retrieved successfully');
    }),

    /**
     * Get intake/output summary
     */
    getIOSummary: asyncHandler(async (req, res) => {
        const { date } = req.query;
        
        if (!date) {
            return errorResponse(res, 'Date is required', 400);
        }
        
        const summary = await PatientMonitoring.getIOSummary(req.params.patientId, date);
        return successResponse(res, summary, 'I/O summary retrieved successfully');
    })
};

module.exports = PatientMonitoringController;
