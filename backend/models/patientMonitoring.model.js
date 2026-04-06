/**
 * Patient Monitoring Model
 * Handles Input/Output monitoring, vital signs, and patient observations
 */

const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

const PatientMonitoring = {
    tableName: 'patient_monitoring_records',

    /**
     * Find all monitoring records
     */
    findAll: async (options = {}) => {
        const { page = 1, limit = 10, patient_id, ipd_admission_id, date, monitoring_type } = options;
        const offset = (page - 1) * limit;

        let query = `SELECT pm.*, 
                     p.name as patient_name, p.patient_id as patient_code,
                     ipd.admission_id as admission_code,
                     s.name as recorded_by_name
                     FROM patient_monitoring_records pm
                     LEFT JOIN patients p ON pm.patient_id = p.id
                     LEFT JOIN ipd_admissions ipd ON pm.ipd_admission_id = ipd.id
                     LEFT JOIN staff s ON pm.recorded_by = s.id
                     WHERE 1=1`;
        const params = [];

        if (patient_id) {
            query += ` AND pm.patient_id = ?`;
            params.push(patient_id);
        }

        if (ipd_admission_id) {
            query += ` AND pm.ipd_admission_id = ?`;
            params.push(ipd_admission_id);
        }

        if (date) {
            query += ` AND pm.monitoring_date = ?`;
            params.push(date);
        }

        if (monitoring_type) {
            query += ` AND pm.monitoring_type = ?`;
            params.push(monitoring_type);
        }

        const countQuery = query.replace(
            'SELECT pm.*, p.name as patient_name, p.patient_id as patient_code, ipd.admission_id as admission_code, s.name as recorded_by_name',
            'SELECT COUNT(*) as total'
        );
        const [countResult] = await db.query(countQuery, params);
        const total = countResult?.[0]?.total || 0;

        query += ` ORDER BY pm.monitoring_date DESC, pm.monitoring_time DESC LIMIT ? OFFSET ?`;
        params.push(Number(limit), Number(offset));

        const [rows] = await db.query(query, params);

        const JSON_FIELDS = ['vital_signs', 'intake_records', 'output_records', 'observations'];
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
            `SELECT pm.*, 
             p.name as patient_name, p.patient_id as patient_code,
             ipd.admission_id as admission_code,
             s.name as recorded_by_name
             FROM patient_monitoring_records pm
             LEFT JOIN patients p ON pm.patient_id = p.id
             LEFT JOIN ipd_admissions ipd ON pm.ipd_admission_id = ipd.id
             LEFT JOIN staff s ON pm.recorded_by = s.id
             WHERE pm.id = ?`,
            [id]
        );

        if (record) {
            ['vital_signs', 'intake_records', 'output_records', 'observations'].forEach(field => {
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
     * Create monitoring record
     */
    create: async (data) => {
        const id = uuidv4();

        await db.query(
            `INSERT INTO patient_monitoring_records (
                id, patient_id, ipd_admission_id, monitoring_date, monitoring_time,
                monitoring_type, vital_signs, intake_records, output_records,
                observations, consciousness_level, pain_score, mobility_status,
                recorded_by, notes
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id,
                data.patient_id,
                data.ipd_admission_id || null,
                data.monitoring_date || new Date().toISOString().split('T')[0],
                data.monitoring_time || new Date().toTimeString().split(' ')[0],
                data.monitoring_type || 'Routine',
                data.vital_signs ? JSON.stringify(data.vital_signs) : null,
                data.intake_records ? JSON.stringify(data.intake_records) : null,
                data.output_records ? JSON.stringify(data.output_records) : null,
                data.observations ? JSON.stringify(data.observations) : null,
                data.consciousness_level || null,
                data.pain_score || null,
                data.mobility_status || null,
                data.recorded_by,
                data.notes || null
            ]
        );

        return PatientMonitoring.findById(id);
    },

    /**
     * Update monitoring record
     */
    update: async (id, data) => {
        const allowedFields = [
            'monitoring_date', 'monitoring_time', 'monitoring_type', 'vital_signs',
            'intake_records', 'output_records', 'observations', 'consciousness_level',
            'pain_score', 'mobility_status', 'recorded_by', 'notes'
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                if (['vital_signs', 'intake_records', 'output_records', 'observations'].includes(field) && 
                    typeof data[field] === 'object') {
                    fields.push(`${field} = ?`);
                    values.push(JSON.stringify(data[field]));
                } else {
                    fields.push(`${field} = ?`);
                    values.push(data[field]);
                }
            }
        }

        if (fields.length === 0) return PatientMonitoring.findById(id);

        values.push(id);

        await db.query(
            `UPDATE patient_monitoring_records SET ${fields.join(', ')} WHERE id = ?`,
            values
        );

        return PatientMonitoring.findById(id);
    },

    /**
     * Get patient monitoring history
     */
    getPatientHistory: async (patientId, startDate, endDate) => {
        const [history] = await db.query(
            `SELECT pm.*, s.name as recorded_by_name
             FROM patient_monitoring_records pm
             LEFT JOIN staff s ON pm.recorded_by = s.id
             WHERE pm.patient_id = ?
             AND pm.monitoring_date BETWEEN ? AND ?
             ORDER BY pm.monitoring_date DESC, pm.monitoring_time DESC`,
            [patientId, startDate, endDate]
        );

        return history;
    },

    /**
     * Get latest vitals for patient
     */
    getLatestVitals: async (patientId) => {
        const [[record]] = await db.query(
            `SELECT vital_signs, monitoring_date, monitoring_time
             FROM patient_monitoring_records
             WHERE patient_id = ? AND vital_signs IS NOT NULL
             ORDER BY monitoring_date DESC, monitoring_time DESC
             LIMIT 1`,
            [patientId]
        );

        if (record && record.vital_signs && typeof record.vital_signs === 'string') {
            try {
                record.vital_signs = JSON.parse(record.vital_signs);
            } catch (e) {
                record.vital_signs = null;
            }
        }

        return record;
    },

    /**
     * Get intake/output summary
     */
    getIOSummary: async (patientId, date) => {
        const [records] = await db.query(
            `SELECT intake_records, output_records, monitoring_time
             FROM patient_monitoring_records
             WHERE patient_id = ? AND monitoring_date = ?
             AND (intake_records IS NOT NULL OR output_records IS NOT NULL)
             ORDER BY monitoring_time ASC`,
            [patientId, date]
        );

        let totalIntake = 0;
        let totalOutput = 0;

        records.forEach(record => {
            if (record.intake_records) {
                try {
                    const intake = typeof record.intake_records === 'string' 
                        ? JSON.parse(record.intake_records) 
                        : record.intake_records;
                    if (Array.isArray(intake)) {
                        totalIntake += intake.reduce((sum, item) => sum + (item.amount || 0), 0);
                    }
                } catch (e) {}
            }

            if (record.output_records) {
                try {
                    const output = typeof record.output_records === 'string' 
                        ? JSON.parse(record.output_records) 
                        : record.output_records;
                    if (Array.isArray(output)) {
                        totalOutput += output.reduce((sum, item) => sum + (item.amount || 0), 0);
                    }
                } catch (e) {}
            }
        });

        return {
            date,
            total_intake: totalIntake,
            total_output: totalOutput,
            balance: totalIntake - totalOutput,
            records
        };
    }
};

module.exports = PatientMonitoring;
