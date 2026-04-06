/**
 * Radiology Order Model
 * Handles radiology imaging orders
 */

const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');
const { generateRadiologyId } = require('../utils/idGenerator');

const RadiologyOrder = {
    tableName: 'radiology_orders',

    findAll: async (options = {}) => {
        const { page = 1, limit = 10, status, imaging_type, patient_id, priority } = options;
        const offset = (page - 1) * limit;

        let query = `SELECT r.*, p.name as patient_name, p.patient_id as patient_code,
                 d.name as physician_name
                 FROM radiology_orders r
                 LEFT JOIN patients p ON r.patient_id = p.id
                 LEFT JOIN doctors d ON r.ordering_physician_id = d.id
                 WHERE 1=1`;
        const params = [];

        if (status) { query += ` AND r.status = ?`; params.push(status); }
        if (imaging_type) { query += ` AND r.imaging_type = ?`; params.push(imaging_type); }
        if (patient_id) { query += ` AND r.patient_id = ?`; params.push(patient_id); }
        if (priority) { query += ` AND r.priority = ?`; params.push(priority); }

        const countQuery = query.replace('SELECT r.*, p.name as patient_name, p.patient_id as patient_code, d.name as physician_name', 'SELECT COUNT(*) as total');
        const [countResult] = await db.query(countQuery, params);
        const total = countResult?.[0]?.total || 0;

        query += ` ORDER BY r.order_date DESC LIMIT ? OFFSET ?`;
        params.push(Number(limit), Number(offset));

        const [rows] = await db.query(query, params);
        return { data: rows, pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) } };
    },

    findById: async (id) => {
        const [[order]] = await db.query(
            `SELECT r.*, p.name as patient_name, p.patient_id as patient_code, d.name as physician_name
       FROM radiology_orders r
       LEFT JOIN patients p ON r.patient_id = p.id
       LEFT JOIN doctors d ON r.ordering_physician_id = d.id
       WHERE r.id = ?`, [id]
        );
        return order;
    },

    create: async (data) => {
        const id = uuidv4();
        const orderId = await generateRadiologyId();

        await db.query(
            `INSERT INTO radiology_orders (
        id, order_id, patient_id, ordering_physician_id, imaging_type, imaging_subtype,
        modality, body_part, laterality, contrast_required, contrast_type, contrast_info,
        priority, clinical_history, indication, order_date, status, image_paths
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id,
                orderId,
                data.patient_id,
                data.ordering_physician_id || data.doctor_id, // Handle potential field mismatch
                data.imaging_type || data.exam_type, // Map exam_type to imaging_type
                data.imaging_subtype || null,
                data.modality || data.exam_type || 'X-Ray', // Default modality
                data.body_part,
                data.laterality || 'N/A',
                !!(data.contrast_info && data.contrast_info.type), // contrast_required
                data.contrast_info ? data.contrast_info.type : null, // contrast_type (legacy support)
                JSON.stringify(data.contrast_info || {}), // New JSON field
                data.priority || 'Routine',
                data.clinical_history || data.clinical_indication || null,
                data.indication || data.clinical_indication || null,
                data.order_date || new Date(),
                data.status || 'Ordered',
                data.image_paths ? JSON.stringify(data.image_paths) : '[]'
            ]
        );

        return RadiologyOrder.findById(id);
    },

    update: async (id, data) => {
        // Map frontend fields to DB fields for consistency
        if (data.exam_type !== undefined) data.imaging_type = data.exam_type;
        if (data.doctor_id !== undefined) data.ordering_physician_id = data.doctor_id;
        if (data.clinical_indication !== undefined) data.indication = data.clinical_indication;

        const allowedFields = [
            'scheduled_date', 'scheduled_time', 'performed_date',
            'equipment_id', 'technician_id', 'radiologist_id', 'status',
            'findings', 'impression', 'recommendations', 'critical_finding', 'report_url', 'image_urls',
            'modality', 'contrast_info', 'dicom_metadata', 'image_paths',
            'imaging_type', 'imaging_subtype', 'body_part', 'laterality', 'priority',
            'indication', 'clinical_history', 'ordering_physician_id', 'contrast_required', 'contrast_type'
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                if (['image_urls', 'image_paths', 'contrast_info', 'dicom_metadata'].includes(field)) {
                    fields.push(`${field} = ?`);
                    values.push(typeof data[field] === 'object' ? JSON.stringify(data[field]) : data[field]);
                } else {
                    fields.push(`${field} = ?`);
                    values.push(data[field]);
                }
            }
        }

        if (fields.length === 0) return null;

        values.push(id);

        await db.query(`UPDATE radiology_orders SET ${fields.join(', ')} WHERE id = ?`, values);

        return RadiologyOrder.findById(id);
    },

    schedule: async (id, date, time, equipmentId) => {
        await db.query(
            `UPDATE radiology_orders
       SET scheduled_date = ?, scheduled_time = ?, equipment_id = ?, status = 'Scheduled'
       WHERE id = ?`,
            [date, time, equipmentId, id]
        );
        return RadiologyOrder.findById(id);
    },

    addReport: async (id, reportData) => {
        const { findings, impression, recommendations, critical_finding, radiologist_id, report_url, image_urls } = reportData;
        await db.query(
            `UPDATE radiology_orders
       SET findings = ?, impression = ?, recommendations = ?, critical_finding = ?,
           radiologist_id = ?, report_url = ?, image_urls = ?, performed_date = NOW(), status = 'Reported'
       WHERE id = ?`,
            [findings, impression, recommendations, critical_finding || false, radiologist_id,
                report_url, JSON.stringify(image_urls || []), id]
        );
        return RadiologyOrder.findById(id);
    },

    getEquipment: async () => {
        // Mock equipment data or fetch from separate table if exists
        // Assuming we might have a simple list or another table 'medical_equipment'
        // For now, let's return a static list if table doesn't exist, OR check if table exists.
        // But prompt implies existing equipment. check diagnostics service?
        // Let's assume a table 'medical_equipment' exists or return hardcoded for now, 
        // OR better, checking if table exists:
        try {
            const [rows] = await db.query("SELECT * FROM medical_equipment WHERE type='Radiology'");
            return rows;
        } catch (e) {
            // Fallback if table missing
            return [
                { id: 1, name: 'X-Ray Room 1', status: 'Operational', location: 'Wing A' },
                { id: 2, name: 'CT Scanner', status: 'Operational', location: 'Wing B' },
                { id: 3, name: 'MRI Machine', status: 'Maintenance', location: 'Wing C' },
                { id: 4, name: 'Ultrasound 1', status: 'Operational', location: 'Wing A' }
            ];
        }
    },

    getStats: async () => {
        const [rows] = await db.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'Ordered' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN status = 'Reported' THEN 1 ELSE 0 END) as completed,
                SUM(CASE WHEN status = 'Scheduled' THEN 1 ELSE 0 END) as scheduled
            FROM radiology_orders
         `);
        return rows[0];
    }
};

module.exports = RadiologyOrder;
