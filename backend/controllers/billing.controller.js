/**
 * Billing Controller
 */
const Billing = require('../models/billing.model');
const Notification = require('../models/notification.model');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/responseHandler');
const { asyncHandler } = require('../utils/errorHandler');

const BillingController = {
    getAllBills: asyncHandler(async (req, res) => {
        const result = await Billing.findAllBills(req.query);
        return paginatedResponse(res, result, 'Bills retrieved');
    }),

    getBillById: asyncHandler(async (req, res) => {
        const bill = await Billing.findBillById(req.params.id);
        if (!bill) return errorResponse(res, 'Bill not found', 404);
        return successResponse(res, bill, 'Bill retrieved');
    }),

    createBill: asyncHandler(async (req, res) => {
        const bill = await Billing.createBill({ ...req.body, created_by: req.userId });

        // Trigger notification
        try {
            await Notification.createModuleNotification('billing', 'new_bill', {
                bill_number: bill.bill_number, amount: bill.total_amount, reference_id: bill.id
            });
        } catch (e) { /* notification failure should not block bill creation */ }

        return successResponse(res, bill, 'Bill created', 201);
    }),

    updateBill: asyncHandler(async (req, res) => {
        const bill = await Billing.updateBill(req.params.id, req.body);
        return successResponse(res, bill, 'Bill updated');
    }),

    deleteBill: asyncHandler(async (req, res) => {
        const deleted = await Billing.deleteBill(req.params.id);
        if (!deleted) return errorResponse(res, 'Bill not found', 404);
        return successResponse(res, null, 'Bill deleted');
    }),

    addBillItem: asyncHandler(async (req, res) => {
        const bill = await Billing.addBillItem(req.params.id, req.body);
        return successResponse(res, bill, 'Item added to bill');
    }),

    recordPayment: asyncHandler(async (req, res) => {
        const payment = await Billing.recordPayment({ ...req.body, created_by: req.userId });

        // Trigger notification
        try {
            await Notification.createModuleNotification('billing', 'payment_received', {
                amount: payment.amount, bill_number: req.body.bill_number || '', reference_id: payment.id
            });
        } catch (e) { /* silent */ }

        return successResponse(res, payment, 'Payment recorded', 201);
    }),

    getPayments: asyncHandler(async (req, res) => {
        const payments = await Billing.getPayments(req.query);
        return successResponse(res, payments, 'Payments retrieved');
    }),

    getBillingItems: asyncHandler(async (req, res) => {
        const items = await Billing.getBillingItems();
        return successResponse(res, items, 'Billing items retrieved');
    }),

    getBillingStats: asyncHandler(async (req, res) => {
        const stats = await Billing.getBillingStats();
        return successResponse(res, stats, 'Billing stats retrieved');
    }),

    createCreditNote: asyncHandler(async (req, res) => {
        const note = await Billing.createCreditNote(req.params.id, { ...req.body, created_by: req.userId });
        return successResponse(res, note, 'Credit note created', 201);
    }),

    getCreditNotes: asyncHandler(async (req, res) => {
        const notes = await Billing.getCreditNotes(req.params.id);
        return successResponse(res, notes, 'Credit notes retrieved');
    })
};

module.exports = BillingController;
