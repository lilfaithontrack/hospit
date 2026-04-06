/**
 * Diagnosis Model
 * Handles disease/diagnosis management with ICD-10 coding
 */

const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

const Diagnosis = {
    tableName: 'diagnoses',

    /**
     * Find all diagnoses with pagination and filters
     */
    findAll: async (options = {}) => {
        const { page = 1, limit = 10, search, icd_code, category, severity } = options;
        const offset = (page - 1) * limit;

        let query = `SELECT * FROM diagnoses WHERE 1=1`;
        const params = [];

        if (search) {
            query += ` AND (name LIKE ? OR icd_10_code LIKE ? OR description LIKE ?)`;
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        if (icd_code) {
            query += ` AND icd_10_code LIKE ?`;
            params.push(`%${icd_code}%`);
        }

        if (category) {
            query += ` AND category = ?`;
            params.push(category);
        }

        if (severity) {
            query += ` AND severity = ?`;
            params.push(severity);
        }

        const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
        const [countResult] = await db.query(countQuery, params);
        const total = countResult?.[0]?.total || 0;

        query += ` ORDER BY name ASC LIMIT ? OFFSET ?`;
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
     * Find diagnosis by ID
     */
    findById: async (id) => {
        const [[diagnosis]] = await db.query(
            `SELECT * FROM diagnoses WHERE id = ?`,
            [id]
        );
        return diagnosis;
    },

    /**
     * Find diagnosis by ICD-10 code
     */
    findByIcdCode: async (icdCode) => {
        const [[diagnosis]] = await db.query(
            `SELECT * FROM diagnoses WHERE icd_10_code = ?`,
            [icdCode]
        );
        return diagnosis;
    },

    /**
     * Create new diagnosis
     */
    create: async (data) => {
        const id = uuidv4();

        await db.query(
            `INSERT INTO diagnoses (
                id, icd_10_code, name, description, category, severity,
                symptoms, risk_factors, complications, treatment_guidelines,
                is_chronic, is_infectious, requires_isolation, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id,
                data.icd_10_code,
                data.name,
                data.description || null,
                data.category || null,
                data.severity || 'Moderate',
                data.symptoms ? JSON.stringify(data.symptoms) : null,
                data.risk_factors ? JSON.stringify(data.risk_factors) : null,
                data.complications ? JSON.stringify(data.complications) : null,
                data.treatment_guidelines || null,
                data.is_chronic || false,
                data.is_infectious || false,
                data.requires_isolation || false,
                data.status || 'Active'
            ]
        );

        return Diagnosis.findById(id);
    },

    /**
     * Update diagnosis
     */
    update: async (id, data) => {
        const allowedFields = [
            'icd_10_code', 'name', 'description', 'category', 'severity',
            'symptoms', 'risk_factors', 'complications', 'treatment_guidelines',
            'is_chronic', 'is_infectious', 'requires_isolation', 'status'
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                if (['symptoms', 'risk_factors', 'complications'].includes(field) && Array.isArray(data[field])) {
                    fields.push(`${field} = ?`);
                    values.push(JSON.stringify(data[field]));
                } else {
                    fields.push(`${field} = ?`);
                    values.push(data[field]);
                }
            }
        }

        if (fields.length === 0) return Diagnosis.findById(id);

        values.push(id);

        await db.query(
            `UPDATE diagnoses SET ${fields.join(', ')} WHERE id = ?`,
            values
        );

        return Diagnosis.findById(id);
    },

    /**
     * Delete diagnosis
     */
    delete: async (id) => {
        const [result] = await db.query(
            `DELETE FROM diagnoses WHERE id = ?`,
            [id]
        );
        return result.affectedRows > 0;
    },

    /**
     * Search by category
     */
    getByCategory: async (category) => {
        const [diagnoses] = await db.query(
            `SELECT id, icd_10_code, name, severity, is_chronic, is_infectious
             FROM diagnoses WHERE category = ? AND status = 'Active'
             ORDER BY name ASC`,
            [category]
        );
        return diagnoses;
    },

    /**
     * Get common diagnoses (most frequently used)
     */
    getCommon: async (limit = 20) => {
        const [diagnoses] = await db.query(
            `SELECT d.*, COUNT(pd.id) as usage_count
             FROM diagnoses d
             LEFT JOIN patient_diagnoses pd ON d.id = pd.diagnosis_id
             WHERE d.status = 'Active'
             GROUP BY d.id
             ORDER BY usage_count DESC, d.name ASC
             LIMIT ?`,
            [limit]
        );
        return diagnoses;
    }
};

module.exports = Diagnosis;
