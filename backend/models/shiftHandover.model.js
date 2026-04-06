/**
 * Shift Handover Model
 * Handles shift handover notes and patient progress reports
 */

const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

const ShiftHandover = {
    tableName: 'shift_handovers',

    /**
     * Find all shift handovers
     */
    findAll: async (options = {}) => {
        const { page = 1, limit = 10, date, shift, ward_id, department_id } = options;
        const offset = (page - 1) * limit;

        let query = `SELECT sh.*, 
                     s1.name as outgoing_nurse_name,
                     s2.name as incoming_nurse_name
                     FROM shift_handovers sh
                     LEFT JOIN staff s1 ON sh.outgoing_nurse_id = s1.id
                     LEFT JOIN staff s2 ON sh.incoming_nurse_id = s2.id
                     WHERE 1=1`;
        const params = [];

        if (date) {
            query += ` AND sh.handover_date = ?`;
            params.push(date);
        }

        if (shift) {
            query += ` AND sh.shift = ?`;
            params.push(shift);
        }

        if (ward_id) {
            query += ` AND sh.ward_id = ?`;
            params.push(ward_id);
        }

        if (department_id) {
            query += ` AND sh.department_id = ?`;
            params.push(department_id);
        }

        const countQuery = query.replace(
            'SELECT sh.*, s1.name as outgoing_nurse_name, s2.name as incoming_nurse_name',
            'SELECT COUNT(*) as total'
        );
        const [countResult] = await db.query(countQuery, params);
        const total = countResult?.[0]?.total || 0;

        query += ` ORDER BY sh.handover_date DESC, sh.handover_time DESC LIMIT ? OFFSET ?`;
        params.push(Number(limit), Number(offset));

        const [rows] = await db.query(query, params);

        rows.forEach(row => {
            if (row.patient_updates && typeof row.patient_updates === 'string') {
                try { row.patient_updates = JSON.parse(row.patient_updates); } catch { row.patient_updates = []; }
            }
        });

        return {
            data: rows,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                totalPages: Math.ceil(total / limit)
            }
        };
    },

    /**
     * Find by ID
     */
    findById: async (id) => {
        const [[record]] = await db.query(
            `SELECT sh.*, 
             s1.name as outgoing_nurse_name,
             s2.name as incoming_nurse_name,
             w.name as ward_name,
             d.name as department_name
             FROM shift_handovers sh
             LEFT JOIN staff s1 ON sh.outgoing_nurse_id = s1.id
             LEFT JOIN staff s2 ON sh.incoming_nurse_id = s2.id
             LEFT JOIN wards w ON sh.ward_id = w.id
             LEFT JOIN departments d ON sh.department_id = d.id
             WHERE sh.id = ?`,
            [id]
        );

        if (record && record.patient_updates && typeof record.patient_updates === 'string') {
            try {
                record.patient_updates = JSON.parse(record.patient_updates);
            } catch (e) {
                record.patient_updates = [];
            }
        }

        return record;
    },

    /**
     * Create shift handover
     */
    create: async (data) => {
        const id = uuidv4();

        await db.query(
            `INSERT INTO shift_handovers (
                id, handover_date, handover_time, shift, ward_id, department_id,
                outgoing_nurse_id, incoming_nurse_id, total_patients, critical_patients,
                new_admissions, discharges, patient_updates, pending_tasks,
                equipment_status, medication_concerns, general_notes, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id,
                data.handover_date || new Date().toISOString().split('T')[0],
                data.handover_time || new Date().toTimeString().split(' ')[0],
                data.shift,
                data.ward_id || null,
                data.department_id || null,
                data.outgoing_nurse_id,
                data.incoming_nurse_id || null,
                data.total_patients || 0,
                data.critical_patients || 0,
                data.new_admissions || 0,
                data.discharges || 0,
                data.patient_updates ? JSON.stringify(data.patient_updates) : null,
                data.pending_tasks || null,
                data.equipment_status || null,
                data.medication_concerns || null,
                data.general_notes || null,
                data.status || 'Pending'
            ]
        );

        return ShiftHandover.findById(id);
    },

    /**
     * Update shift handover
     */
    update: async (id, data) => {
        const allowedFields = [
            'incoming_nurse_id', 'total_patients', 'critical_patients', 'new_admissions',
            'discharges', 'patient_updates', 'pending_tasks', 'equipment_status',
            'medication_concerns', 'general_notes', 'status', 'acknowledged_at'
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                if (field === 'patient_updates' && Array.isArray(data[field])) {
                    fields.push(`${field} = ?`);
                    values.push(JSON.stringify(data[field]));
                } else {
                    fields.push(`${field} = ?`);
                    values.push(data[field]);
                }
            }
        }

        if (fields.length === 0) return ShiftHandover.findById(id);

        values.push(id);

        await db.query(
            `UPDATE shift_handovers SET ${fields.join(', ')} WHERE id = ?`,
            values
        );

        return ShiftHandover.findById(id);
    },

    /**
     * Get latest handover for ward/shift
     */
    getLatest: async (wardId, shift) => {
        const [[handover]] = await db.query(
            `SELECT sh.*, 
             s1.name as outgoing_nurse_name,
             s2.name as incoming_nurse_name
             FROM shift_handovers sh
             LEFT JOIN staff s1 ON sh.outgoing_nurse_id = s1.id
             LEFT JOIN staff s2 ON sh.incoming_nurse_id = s2.id
             WHERE sh.ward_id = ? AND sh.shift = ?
             ORDER BY sh.handover_date DESC, sh.handover_time DESC
             LIMIT 1`,
            [wardId, shift]
        );

        return handover;
    },

    /**
     * Acknowledge handover
     */
    acknowledge: async (id, incomingNurseId) => {
        await db.query(
            `UPDATE shift_handovers 
             SET status = 'Acknowledged',
                 incoming_nurse_id = ?,
                 acknowledged_at = NOW()
             WHERE id = ?`,
            [incomingNurseId, id]
        );

        return ShiftHandover.findById(id);
    }
};

module.exports = ShiftHandover;
