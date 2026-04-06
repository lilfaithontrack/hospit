
/**
 * Medical Equipment Controller
 * Handles equipment management
 */

const MedicalEquipment = require('../models/medicalEquipment.model');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/responseHandler');
const { asyncHandler } = require('../utils/errorHandler');

const MedicalEquipmentController = {
    getAll: asyncHandler(async (req, res) => {
        const type = req.query.type;
        const equipment = await MedicalEquipment.findAll({ type });
        return successResponse(res, equipment, 'Equipment list retrieved');
    }),

    getById: asyncHandler(async (req, res) => {
        const { id } = req.params;
        const equipment = await MedicalEquipment.findById(id);
        if (!equipment) {
            return errorResponse(res, 'Equipment not found', 404);
        }
        return successResponse(res, equipment, 'Equipment retrieved');
    }),

    create: asyncHandler(async (req, res) => {
        const requiredFields = ['name', 'type'];
        for (const field of requiredFields) {
            if (!req.body[field]) {
                return errorResponse(res, `Missing required field: ${field}`, 400);
            }
        }

        const equipment = await MedicalEquipment.create(req.body);
        return successResponse(res, equipment, 'Equipment created successfully', 201);
    }),

    update: asyncHandler(async (req, res) => {
        const { id } = req.params;
        const equipment = await MedicalEquipment.update(id, req.body);
        return successResponse(res, equipment, 'Equipment updated successfully');
    }),

    delete: asyncHandler(async (req, res) => {
        const { id } = req.params;
        await MedicalEquipment.delete(id);
        return successResponse(res, null, 'Equipment deleted successfully');
    })
};

module.exports = MedicalEquipmentController;
