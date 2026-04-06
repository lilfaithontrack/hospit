/**
 * Doctor Specialization Controller
 * Handles doctor specialization and certification operations
 */

const DoctorSpecialization = require('../models/doctorSpecialization.model');
const { successResponse, errorResponse } = require('../utils/responseHandler');
const { asyncHandler } = require('../utils/errorHandler');

const DoctorSpecializationController = {
    /**
     * Get all specializations for a doctor
     */
    getByDoctorId: asyncHandler(async (req, res) => {
        const specializations = await DoctorSpecialization.findByDoctorId(req.params.doctorId);
        return successResponse(res, specializations, 'Doctor specializations retrieved successfully');
    }),

    /**
     * Get specialization by ID
     */
    getById: asyncHandler(async (req, res) => {
        const specialization = await DoctorSpecialization.findById(req.params.id);
        if (!specialization) {
            return errorResponse(res, 'Specialization not found', 404);
        }
        return successResponse(res, specialization, 'Specialization retrieved successfully');
    }),

    /**
     * Create new specialization
     */
    create: asyncHandler(async (req, res) => {
        const specialization = await DoctorSpecialization.create(req.body);
        return successResponse(res, specialization, 'Specialization created successfully', 201);
    }),

    /**
     * Update specialization
     */
    update: asyncHandler(async (req, res) => {
        const existing = await DoctorSpecialization.findById(req.params.id);
        if (!existing) {
            return errorResponse(res, 'Specialization not found', 404);
        }
        
        const specialization = await DoctorSpecialization.update(req.params.id, req.body);
        return successResponse(res, specialization, 'Specialization updated successfully');
    }),

    /**
     * Delete specialization
     */
    delete: asyncHandler(async (req, res) => {
        const existing = await DoctorSpecialization.findById(req.params.id);
        if (!existing) {
            return errorResponse(res, 'Specialization not found', 404);
        }
        
        await DoctorSpecialization.delete(req.params.id);
        return successResponse(res, null, 'Specialization deleted successfully');
    }),

    /**
     * Get certifications expiring soon
     */
    getExpiringSoon: asyncHandler(async (req, res) => {
        const { days = 90 } = req.query;
        const specializations = await DoctorSpecialization.getExpiringSoon(Number(days));
        return successResponse(res, specializations, 'Expiring certifications retrieved successfully');
    })
};

module.exports = DoctorSpecializationController;
