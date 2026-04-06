/**
 * Clinical Protocol Controller
 * Handles clinical protocol operations
 */

const ClinicalProtocol = require('../models/clinicalProtocol.model');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/responseHandler');
const { asyncHandler } = require('../utils/errorHandler');

const ClinicalProtocolController = {
    /**
     * Get all protocols
     */
    getAll: asyncHandler(async (req, res) => {
        const { page, limit, search, category, specialty, status } = req.query;
        const result = await ClinicalProtocol.findAll({ page, limit, search, category, specialty, status });
        return paginatedResponse(res, result, 'Clinical protocols retrieved successfully');
    }),

    /**
     * Get protocol by ID
     */
    getById: asyncHandler(async (req, res) => {
        const protocol = await ClinicalProtocol.findById(req.params.id);
        if (!protocol) {
            return errorResponse(res, 'Clinical protocol not found', 404);
        }
        return successResponse(res, protocol, 'Clinical protocol retrieved successfully');
    }),

    /**
     * Create new protocol
     */
    create: asyncHandler(async (req, res) => {
        const protocol = await ClinicalProtocol.create(req.body);
        return successResponse(res, protocol, 'Clinical protocol created successfully', 201);
    }),

    /**
     * Update protocol
     */
    update: asyncHandler(async (req, res) => {
        const existing = await ClinicalProtocol.findById(req.params.id);
        if (!existing) {
            return errorResponse(res, 'Clinical protocol not found', 404);
        }
        
        const protocol = await ClinicalProtocol.update(req.params.id, req.body);
        return successResponse(res, protocol, 'Clinical protocol updated successfully');
    }),

    /**
     * Get protocols by specialty
     */
    getBySpecialty: asyncHandler(async (req, res) => {
        const protocols = await ClinicalProtocol.getBySpecialty(req.params.specialty);
        return successResponse(res, protocols, 'Protocols retrieved successfully');
    }),

    /**
     * Get protocols due for review
     */
    getDueForReview: asyncHandler(async (req, res) => {
        const protocols = await ClinicalProtocol.getDueForReview();
        return successResponse(res, protocols, 'Protocols due for review retrieved successfully');
    })
};

module.exports = ClinicalProtocolController;
