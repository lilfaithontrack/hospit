/**
 * Patient Diagnosis Model
 * Links patients to their diagnoses with clinical details
 */

const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

const PatientDiagnosis = {
    tableName: 'patient_diagnoses',

    /**
     * Find all patient diagnoses
     */
    findAll: async (options = {}) => {
        const { page = 1, limit = 10, patient_id, doctor_id, diagnosis_id, status } = options;
        const offset = (page - 1) * limit;

        let query = `SELECT pd.*, 
                     p.name as patient_name, p.patient_id as patient_code,
                     d.name as doctor_name,
                     diag.name as diagnosis_name, diag.icd_10_code, diag.severity
                     FROM patient_diagnoses pd
                     LEFT JOIN patients p ON pd.patient_id = p.id
                     LEFT JOIN doctors d ON pd.doctor_id = d.id
                     LEFT JOIN diagnoses diag ON pd.diagnosis_id = diag.id
                     WHERE 1=1`;
        const params = [];

        if (patient_id) {
            query += ` AND pd.patient_id = ?`;
            params.push(patient_id);
        }

        if (doctor_id) {
            query += ` AND pd.doctor_id = ?`;
            params.push(doctor_id);
        }

        if (diagnosis_id) {
            query += ` AND pd.diagnosis_id = ?`;
            params.push(diagnosis_id);
        }

        if (status) {
            query += ` AND pd.status = ?`;
            params.push(status);
        }

        const countQuery = query.replace('SELECT pd.*, p.name as patient_name, p.patient_id as patient_code, d.name as doctor_name, diag.name as diagnosis_name, diag.icd_10_code, diag.severity', 'SELECT COUNT(*) as total');
        const [countResult] = await db.query(countQuery, params);
        const total = countResult?.[0]?.total || 0;

        query += ` ORDER BY pd.diagnosis_date DESC LIMIT ? OFFSET ?`;
        params.push(Number(limit), Number(offset));

        const [rows] = await db.query(query, params);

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
            `SELECT pd.*, 
             p.name as patient_name, p.patient_id as patient_code,
             d.name as doctor_name,
             diag.name as diagnosis_name, diag.icd_10_code, diag.severity,
             diag.treatment_guidelines
             FROM patient_diagnoses pd
             LEFT JOIN patients p ON pd.patient_id = p.id
             LEFT JOIN doctors d ON pd.doctor_id = d.id
             LEFT JOIN diagnoses diag ON pd.diagnosis_id = diag.id
             WHERE pd.id = ?`,
            [id]
        );
        return record;
    },

    /**
     * Create new patient diagnosis
     */
    create: async (data) => {
        const id = uuidv4();

        await db.query(
            `INSERT INTO patient_diagnoses (
                id, patient_id, doctor_id, diagnosis_id, diagnosis_date,
                diagnosis_type, clinical_notes, treatment_plan, medications,
                follow_up_required, follow_up_date, status, severity_at_diagnosis,
                visit_id, visit_type
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id,
                data.patient_id,
                data.doctor_id,
                data.diagnosis_id,
                data.diagnosis_date || new Date().toISOString().split('T')[0],
                data.diagnosis_type || 'Primary',
                data.clinical_notes || null,
                data.treatment_plan || null,
                data.medications ? JSON.stringify(data.medications) : null,
                data.follow_up_required || false,
                data.follow_up_date || null,
                data.status || 'Active',
                data.severity_at_diagnosis || null,
                data.visit_id || null,
                data.visit_type || 'OPD'
            ]
        );

        return PatientDiagnosis.findById(id);
    },

    /**
     * Update patient diagnosis
     */
    update: async (id, data) => {
        const allowedFields = [
            'clinical_notes', 'treatment_plan', 'medications', 'follow_up_required',
            'follow_up_date', 'status', 'severity_at_diagnosis', 'resolution_date',
            'outcome'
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

        if (fields.length === 0) return PatientDiagnosis.findById(id);

        values.push(id);

        await db.query(
            `UPDATE patient_diagnoses SET ${fields.join(', ')} WHERE id = ?`,
            values
        );

        return PatientDiagnosis.findById(id);
    },

    /**
     * Get patient's active diagnoses
     */
    getActiveByPatient: async (patientId) => {
        const [diagnoses] = await db.query(
            `SELECT pd.*, 
             diag.name as diagnosis_name, diag.icd_10_code, diag.severity,
             d.name as doctor_name
             FROM patient_diagnoses pd
             LEFT JOIN diagnoses diag ON pd.diagnosis_id = diag.id
             LEFT JOIN doctors d ON pd.doctor_id = d.id
             WHERE pd.patient_id = ? AND pd.status = 'Active'
             ORDER BY pd.diagnosis_date DESC`,
            [patientId]
        );
        return diagnoses;
    },

    /**
     * Get diagnosis history for patient
     */
    getHistoryByPatient: async (patientId) => {
        const [history] = await db.query(
            `SELECT pd.*, 
             diag.name as diagnosis_name, diag.icd_10_code,
             d.name as doctor_name
             FROM patient_diagnoses pd
             LEFT JOIN diagnoses diag ON pd.diagnosis_id = diag.id
             LEFT JOIN doctors d ON pd.doctor_id = d.id
             WHERE pd.patient_id = ?
             ORDER BY pd.diagnosis_date DESC`,
            [patientId]
        );
        return history;
    },

    /**
     * Get statistics for a doctor
     */
    getDoctorStats: async (doctorId, startDate = null, endDate = null) => {
        let query = `SELECT 
                     COUNT(DISTINCT pd.patient_id) as total_patients,
                     COUNT(pd.id) as total_diagnoses,
                     COUNT(DISTINCT pd.diagnosis_id) as unique_diagnoses,
                     diag.category,
                     COUNT(*) as count_by_category
                     FROM patient_diagnoses pd
                     LEFT JOIN diagnoses diag ON pd.diagnosis_id = diag.id
                     WHERE pd.doctor_id = ?`;
        const params = [doctorId];

        if (startDate) {
            query += ` AND pd.diagnosis_date >= ?`;
            params.push(startDate);
        }

        if (endDate) {
            query += ` AND pd.diagnosis_date <= ?`;
            params.push(endDate);
        }

        query += ` GROUP BY diag.category`;

        const [stats] = await db.query(query, params);
        return stats;
    }
};

module.exports = PatientDiagnosis;
