/**
 * Nursing Diagnosis Model
 * Handles nursing diagnoses and care plans
 */

const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

const NursingDiagnosis = {
    tableName: 'nursing_diagnoses',

    /**
     * Find all nursing diagnoses
     */
    findAll: async (options = {}) => {
        const { page = 1, limit = 10, patient_id, ipd_admission_id, status } = options;
        const offset = (page - 1) * limit;

        let query = `SELECT nd.*, 
                     p.name as patient_name, p.patient_id as patient_code,
                     ipd.admission_id as admission_code,
                     s.name as nurse_name
                     FROM nursing_diagnoses nd
                     LEFT JOIN patients p ON nd.patient_id = p.id
                     LEFT JOIN ipd_admissions ipd ON nd.ipd_admission_id = ipd.id
                     LEFT JOIN staff s ON nd.nurse_id = s.id
                     WHERE 1=1`;
        const params = [];

        if (patient_id) {
            query += ` AND nd.patient_id = ?`;
            params.push(patient_id);
        }

        if (ipd_admission_id) {
            query += ` AND nd.ipd_admission_id = ?`;
            params.push(ipd_admission_id);
        }

        if (status) {
            query += ` AND nd.status = ?`;
            params.push(status);
        }

        const countQuery = query.replace(
            'SELECT nd.*, p.name as patient_name, p.patient_id as patient_code, ipd.admission_id as admission_code, s.name as nurse_name',
            'SELECT COUNT(*) as total'
        );
        const [countResult] = await db.query(countQuery, params);
        const total = countResult?.[0]?.total || 0;

        query += ` ORDER BY nd.diagnosis_date DESC LIMIT ? OFFSET ?`;
        params.push(Number(limit), Number(offset));

        const [rows] = await db.query(query, params);

        const JSON_FIELDS = ['related_factors', 'defining_characteristics', 'goals', 'interventions', 'evaluation'];
        rows.forEach(row => {
            JSON_FIELDS.forEach(f => {
                if (row[f] && typeof row[f] === 'string') {
                    try { row[f] = JSON.parse(row[f]); } catch { row[f] = null; }
                }
            });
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
            `SELECT nd.*, 
             p.name as patient_name, p.patient_id as patient_code,
             ipd.admission_id as admission_code,
             s.name as nurse_name
             FROM nursing_diagnoses nd
             LEFT JOIN patients p ON nd.patient_id = p.id
             LEFT JOIN ipd_admissions ipd ON nd.ipd_admission_id = ipd.id
             LEFT JOIN staff s ON nd.nurse_id = s.id
             WHERE nd.id = ?`,
            [id]
        );

        if (record) {
            ['related_factors', 'defining_characteristics', 'goals', 'interventions', 'evaluation'].forEach(field => {
                if (record[field] && typeof record[field] === 'string') {
                    try {
                        record[field] = JSON.parse(record[field]);
                    } catch (e) {
                        record[field] = null;
                    }
                }
            });
        }

        return record;
    },

    /**
     * Create nursing diagnosis
     */
    create: async (data) => {
        const id = uuidv4();

        await db.query(
            `INSERT INTO nursing_diagnoses (
                id, patient_id, ipd_admission_id, nurse_id, diagnosis_date,
                diagnosis_statement, related_factors, defining_characteristics,
                priority, goals, interventions, evaluation, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id,
                data.patient_id,
                data.ipd_admission_id || null,
                data.nurse_id,
                data.diagnosis_date || new Date().toISOString().split('T')[0],
                data.diagnosis_statement,
                data.related_factors ? JSON.stringify(data.related_factors) : null,
                data.defining_characteristics ? JSON.stringify(data.defining_characteristics) : null,
                data.priority || 'Medium',
                data.goals ? JSON.stringify(data.goals) : null,
                data.interventions ? JSON.stringify(data.interventions) : null,
                data.evaluation ? JSON.stringify(data.evaluation) : null,
                data.status || 'Active'
            ]
        );

        return NursingDiagnosis.findById(id);
    },

    /**
     * Update nursing diagnosis
     */
    update: async (id, data) => {
        const allowedFields = [
            'diagnosis_statement', 'related_factors', 'defining_characteristics',
            'priority', 'goals', 'interventions', 'evaluation', 'status',
            'resolution_date', 'outcome'
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                if (['related_factors', 'defining_characteristics', 'goals', 'interventions', 'evaluation'].includes(field) && 
                    typeof data[field] === 'object') {
                    fields.push(`${field} = ?`);
                    values.push(JSON.stringify(data[field]));
                } else {
                    fields.push(`${field} = ?`);
                    values.push(data[field]);
                }
            }
        }

        if (fields.length === 0) return NursingDiagnosis.findById(id);

        values.push(id);

        await db.query(
            `UPDATE nursing_diagnoses SET ${fields.join(', ')} WHERE id = ?`,
            values
        );

        return NursingDiagnosis.findById(id);
    },

    /**
     * Get active diagnoses for patient
     */
    getActiveByPatient: async (patientId) => {
        const [diagnoses] = await db.query(
            `SELECT nd.*, s.name as nurse_name
             FROM nursing_diagnoses nd
             LEFT JOIN staff s ON nd.nurse_id = s.id
             WHERE nd.patient_id = ? AND nd.status = 'Active'
             ORDER BY nd.priority DESC, nd.diagnosis_date DESC`,
            [patientId]
        );

        return diagnoses;
    }
};

module.exports = NursingDiagnosis;
