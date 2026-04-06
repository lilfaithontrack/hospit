/**
 * Payroll Controller
 */
const Payroll = require('../models/payroll.model');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/responseHandler');
const { asyncHandler } = require('../utils/errorHandler');

const PayrollController = {

    // ---- Salary Structure ----
    getSalaryStructure: asyncHandler(async (req, res) => {
        const structure = await Payroll.getSalaryStructure(req.params.staffId);
        if (!structure) return errorResponse(res, 'No salary structure found for this staff', 404);
        return successResponse(res, structure, 'Salary structure retrieved');
    }),

    getAllSalaryStructures: asyncHandler(async (req, res) => {
        const structures = await Payroll.getAllSalaryStructures(req.query);
        return successResponse(res, structures, 'Salary structures retrieved');
    }),

    setSalaryStructure: asyncHandler(async (req, res) => {
        const structure = await Payroll.setSalaryStructure(req.params.staffId, req.body);
        return successResponse(res, structure, 'Salary structure saved');
    }),

    // ---- Payroll Records ----
    getAll: asyncHandler(async (req, res) => {
        const result = await Payroll.findAll(req.query);
        return paginatedResponse(res, result, 'Payroll records retrieved');
    }),

    getById: asyncHandler(async (req, res) => {
        const record = await Payroll.findById(req.params.id);
        if (!record) return errorResponse(res, 'Payroll record not found', 404);
        return successResponse(res, record, 'Payroll record retrieved');
    }),

    generate: asyncHandler(async (req, res) => {
        const { staff_id, month, year, ...overrides } = req.body;
        if (!staff_id || !month || !year) {
            return errorResponse(res, 'staff_id, month, and year are required', 400);
        }
        const record = await Payroll.generatePayroll(staff_id, month, year, overrides, req.userId);
        return successResponse(res, record, 'Payroll generated', 201);
    }),

    bulkGenerate: asyncHandler(async (req, res) => {
        const { month, year } = req.body;
        if (!month || !year) return errorResponse(res, 'month and year are required', 400);
        const results = await Payroll.bulkGenerate(month, year, req.userId);
        return successResponse(res, results, 'Bulk payroll generation completed', 201);
    }),

    update: asyncHandler(async (req, res) => {
        const record = await Payroll.update(req.params.id, req.body);
        return successResponse(res, record, 'Payroll updated');
    }),

    approve: asyncHandler(async (req, res) => {
        const record = await Payroll.approve(req.params.id, req.userId);
        if (!record) return errorResponse(res, 'Payroll not found or not in Draft status', 404);
        return successResponse(res, record, 'Payroll approved');
    }),

    markPaid: asyncHandler(async (req, res) => {
        const record = await Payroll.markPaid(req.params.id, req.body);
        if (!record) return errorResponse(res, 'Payroll not found or not in Approved status', 404);
        return successResponse(res, record, 'Payroll marked as paid');
    }),

    delete: asyncHandler(async (req, res) => {
        try {
            const deleted = await Payroll.delete(req.params.id);
            if (!deleted) return errorResponse(res, 'Payroll record not found', 404);
            return successResponse(res, null, 'Payroll record deleted');
        } catch (e) {
            return errorResponse(res, e.message, 400);
        }
    }),

    // ---- Stats ----
    getStats: asyncHandler(async (req, res) => {
        const stats = await Payroll.getStats(req.query.year);
        return successResponse(res, stats, 'Payroll stats retrieved');
    }),
};

module.exports = PayrollController;
