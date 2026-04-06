/**
 * Radiology Controller
 */
const RadiologyOrder = require('../models/radiologyOrder.model');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/responseHandler');
const { asyncHandler } = require('../utils/errorHandler');

const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const RadiologyController = {
    getAll: asyncHandler(async (req, res) => {
        const result = await RadiologyOrder.findAll(req.query);
        return paginatedResponse(res, result, 'Radiology orders retrieved');
    }),

    getById: asyncHandler(async (req, res) => {
        const order = await RadiologyOrder.findById(req.params.id);
        if (!order) return errorResponse(res, 'Order not found', 404);
        return successResponse(res, order, 'Order retrieved');
    }),

    create: asyncHandler(async (req, res) => {
        const order = await RadiologyOrder.create(req.body);
        return successResponse(res, order, 'Order created', 201);
    }),

    update: asyncHandler(async (req, res) => {
        const order = await RadiologyOrder.update(req.params.id, req.body);
        return successResponse(res, order, 'Order updated');
    }),

    schedule: asyncHandler(async (req, res) => {
        const order = await RadiologyOrder.schedule(req.params.id, req.body.scheduled_date, req.body.scheduled_time, req.body.equipment_id);
        return successResponse(res, order, 'Exam scheduled');
    }),

    addReport: asyncHandler(async (req, res) => {
        const order = await RadiologyOrder.addReport(req.params.id, { ...req.body, radiologist_id: req.userId });
        return successResponse(res, order, 'Report added');
    }),

    uploadImage: asyncHandler(async (req, res) => {
        if (!req.file) {
            return errorResponse(res, 'No image file provided', 400);
        }

        const orderId = req.params.id;
        const inputPath = req.file.path;
        console.log("Input path:", inputPath);

        // Ensure uploads directory exists
        const uploadDir = 'uploads';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }

        const filename = path.parse(req.file.filename).name;
        // Output path relative to project root or controller? 
        // Multer usually saves to project root 'uploads/'. 
        // We'll save processed next to it.
        const outputPath = path.join(path.dirname(inputPath), `processed-${filename}-${Date.now()}.webp`);

        try {
            console.log("Processing image to:", outputPath);
            // Process image with sharp: resize if too huge, convert to webp
            await sharp(inputPath)
                .rotate() // Auto-rotate based on EXIF
                .webp({ quality: 80 })
                .toFile(outputPath);

            // Get current order to append image
            let order = await RadiologyOrder.findById(orderId);
            if (!order) {
                // Clean up files if order not found
                if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
                if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
                return errorResponse(res, 'Order not found', 404);
            }

            let currentImages = order.image_paths || [];
            if (typeof currentImages === 'string') {
                try { currentImages = JSON.parse(currentImages); } catch (e) { currentImages = []; }
            }
            if (!Array.isArray(currentImages)) currentImages = [];

            // Storing relative path from uploads root. Assuming uploads is static served.
            const dbPath = `uploads/${path.basename(outputPath)}`;
            currentImages.push(dbPath);

            // Update order
            const updatedOrder = await RadiologyOrder.update(orderId, { image_paths: JSON.stringify(currentImages) });

            return successResponse(res, updatedOrder, 'Image uploaded and processed successfully');
        } catch (error) {
            // Cleanup on error
            if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
            console.error("Image processing error:", error);
            return errorResponse(res, 'Image processing failed: ' + error.message, 500);
        }
    }),

    getEquipment: asyncHandler(async (req, res) => {
        const equipment = await RadiologyOrder.getEquipment();
        return successResponse(res, equipment, 'Equipment retrieved');
    }),

    getStats: asyncHandler(async (req, res) => {
        const stats = await RadiologyOrder.getStats();
        return successResponse(res, stats, 'Stats retrieved');
    })
};

module.exports = RadiologyController;
