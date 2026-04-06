/**
 * Medication Administration Model
 * Handles medication administration records (MAR) for inpatients
 */

const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

const MedicationAdministration = {
    tableName: 'medication_administrations',

    /**
     * Find all medication administration records
     */
    findAll: async (options = {}) => {
        const { page = 1, limit = 10, patient_id, ipd_admission_id, date, status } = options;
        const offset = (page - 1) * limit;

        let query = `SELECT ma.*, 
                     p.name as patient_name, p.patient_id as patient_code,
                     ipd.admission_id as admission_code,
                     d.name as doctor_name
                     FROM medication_administrations ma
                     LEFT JOIN patients p ON ma.patient_id = p.id
                     LEFT JOIN ipd_admissions ipd ON ma.ipd_admission_id = ipd.id
                     LEFT JOIN doctors d ON ma.doctor_id = d.id
                     WHERE 1=1`;
        const params = [];

        if (patient_id) {
            query += ` AND ma.patient_id = ?`;
            params.push(patient_id);
        }

        if (ipd_admission_id) {
            query += ` AND ma.ipd_admission_id = ?`;
            params.push(ipd_admission_id);
        }

        if (date) {
            query += ` AND ma.administration_date = ?`;
            params.push(date);
        }

        if (status) {
            query += ` AND ma.status = ?`;
            params.push(status);
        }

        const countQuery = query.replace(
            'SELECT ma.*, p.name as patient_name, p.patient_id as patient_code, ipd.admission_id as admission_code, d.name as doctor_name',
            'SELECT COUNT(*) as total'
        );
        const [countResult] = await db.query(countQuery, params);
        const total = countResult?.[0]?.total || 0;

        query += ` ORDER BY ma.administration_date DESC, ma.administration_time DESC LIMIT ? OFFSET ?`;
        params.push(Number(limit), Number(offset));

        const [rows] = await db.query(query, params);

        rows.forEach(row => {
            if (row.medications && typeof row.medications === 'string') {
                try { row.medications = JSON.parse(row.medications); } catch { row.medications = []; }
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
            `SELECT ma.*, 
             p.name as patient_name, p.patient_id as patient_code,
             ipd.admission_id as admission_code,
             d.name as doctor_name
             FROM medication_administrations ma
             LEFT JOIN patients p ON ma.patient_id = p.id
             LEFT JOIN ipd_admissions ipd ON ma.ipd_admission_id = ipd.id
             LEFT JOIN doctors d ON ma.doctor_id = d.id
             WHERE ma.id = ?`,
            [id]
        );

        if (record && record.medications && typeof record.medications === 'string') {
            try {
                record.medications = JSON.parse(record.medications);
            } catch (e) {
                record.medications = [];
            }
        }

        return record;
    },

    /**
     * Create medication administration record
     */
    create: async (data) => {
        const id = uuidv4();

        await db.query(
            `INSERT INTO medication_administrations (
                id, patient_id, ipd_admission_id, doctor_id, administration_date,
                administration_time, regimen_type, cycle_number, weight, height,
                body_surface_area, medications, past_diagnoses, working_diagnosis,
                administered_by, verified_by, notes, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id,
                data.patient_id,
                data.ipd_admission_id || null,
                data.doctor_id,
                data.administration_date || new Date().toISOString().split('T')[0],
                data.administration_time || new Date().toTimeString().split(' ')[0],
                data.regimen_type || null,
                data.cycle_number || null,
                data.weight || null,
                data.height || null,
                data.body_surface_area || null,
                data.medications ? JSON.stringify(data.medications) : null,
                data.past_diagnoses || null,
                data.working_diagnosis || null,
                data.administered_by || null,
                data.verified_by || null,
                data.notes || null,
                data.status || 'Scheduled'
            ]
        );

        return MedicationAdministration.findById(id);
    },

    /**
     * Update medication administration
     */
    update: async (id, data) => {
        const allowedFields = [
            'administration_date', 'administration_time', 'regimen_type', 'cycle_number',
            'weight', 'height', 'body_surface_area', 'medications', 'past_diagnoses',
            'working_diagnosis', 'administered_by', 'verified_by', 'notes', 'status',
            'actual_administration_time', 'adverse_reactions', 'patient_response'
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                if (field === 'medications' && Array.isArray(data[field])) {
                    fields.push(`${field} = ?`);
                    values.push(JSON.stringify(data[field]));
                } else {
                    fields.push(`${field} = ?`);
                    values.push(data[field]);
                }
            }
        }

        if (fields.length === 0) return MedicationAdministration.findById(id);

        values.push(id);

        await db.query(
            `UPDATE medication_administrations SET ${fields.join(', ')} WHERE id = ?`,
            values
        );

        return MedicationAdministration.findById(id);
    },

    /**
     * Get medication schedule for patient
     */
    getPatientSchedule: async (patientId, startDate, endDate) => {
        const [schedule] = await db.query(
            `SELECT ma.*, d.name as doctor_name
             FROM medication_administrations ma
             LEFT JOIN doctors d ON ma.doctor_id = d.id
             WHERE ma.patient_id = ?
             AND ma.administration_date BETWEEN ? AND ?
             ORDER BY ma.administration_date ASC, ma.administration_time ASC`,
            [patientId, startDate, endDate]
        );

        schedule.forEach(record => {
            if (record.medications && typeof record.medications === 'string') {
                try {
                    record.medications = JSON.parse(record.medications);
                } catch (e) {
                    record.medications = [];
                }
            }
        });

        return schedule;
    },

    /**
     * Get pending administrations
     */
    getPending: async (date = null) => {
        const targetDate = date || new Date().toISOString().split('T')[0];
        
        const [pending] = await db.query(
            `SELECT ma.*, 
             p.name as patient_name, p.patient_id as patient_code,
             ipd.room_number, ipd.bed_number
             FROM medication_administrations ma
             LEFT JOIN patients p ON ma.patient_id = p.id
             LEFT JOIN ipd_admissions ipd ON ma.ipd_admission_id = ipd.id
             WHERE ma.administration_date = ?
             AND ma.status IN ('Scheduled', 'In Progress')
             ORDER BY ma.administration_time ASC`,
            [targetDate]
        );

        return pending;
    },

    /**
     * Mark as administered
     */
    markAsAdministered: async (id, data) => {
        await db.query(
            `UPDATE medication_administrations 
             SET status = 'Administered',
                 actual_administration_time = ?,
                 administered_by = ?,
                 patient_response = ?,
                 adverse_reactions = ?
             WHERE id = ?`,
            [
                data.actual_administration_time || new Date().toTimeString().split(' ')[0],
                data.administered_by,
                data.patient_response || null,
                data.adverse_reactions || null,
                id
            ]
        );

        return MedicationAdministration.findById(id);
    },

    /**
     * Get administration statistics
     */
    getStats: async (startDate, endDate) => {
        const [stats] = await db.query(
            `SELECT 
                COUNT(*) as total_administrations,
                SUM(CASE WHEN status = 'Administered' THEN 1 ELSE 0 END) as completed,
                SUM(CASE WHEN status = 'Scheduled' THEN 1 ELSE 0 END) as scheduled,
                SUM(CASE WHEN status = 'Missed' THEN 1 ELSE 0 END) as missed,
                SUM(CASE WHEN adverse_reactions IS NOT NULL THEN 1 ELSE 0 END) as with_adverse_reactions
             FROM medication_administrations
             WHERE administration_date BETWEEN ? AND ?`,
            [startDate, endDate]
        );

        return stats[0];
    }
};

module.exports = MedicationAdministration;
