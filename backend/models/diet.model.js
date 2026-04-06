
/**
 * Diet Model
 * Handles database operations for diet plans
 */

const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

const Diet = {
    tableName: 'diet_plans',

    /**
     * Create new diet plan
     */
    create: async (data) => {
        const id = uuidv4();
        const { patient_id, type, instructions, start_date, end_date, status } = data;

        await db.query(
            `INSERT INTO diet_plans (id, patient_id, type, instructions, start_date, end_date, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [id, patient_id, type, instructions, start_date, end_date, status || 'Active']
        );

        return Diet.findById(id);
    },

    /**
     * Find diet plan by ID
     */
    findById: async (id) => {
        const [[diet]] = await db.query(
            `SELECT d.*, p.name as patient_name 
             FROM diet_plans d 
             LEFT JOIN patients p ON d.patient_id = p.id 
             WHERE d.id = ?`,
            [id]
        );
        return diet;
    },

    /**
     * Find all diet plans
     */
    findAll: async (options = {}) => {
        const { limit = 10, offset = 0, type, status, search } = options;
        let query = `SELECT d.*, p.name as patient_name 
                     FROM diet_plans d 
                     LEFT JOIN patients p ON d.patient_id = p.id 
                     WHERE 1=1`;
        const params = [];

        if (type) {
            query += ` AND d.type = ?`;
            params.push(type);
        }

        if (status) {
            query += ` AND d.status = ?`;
            params.push(status);
        }

        if (search) {
            query += ` AND (p.name LIKE ? OR d.instructions LIKE ?)`;
            params.push(`%${search}%`, `%${search}%`);
        }

        query += ` ORDER BY d.created_at DESC LIMIT ? OFFSET ?`;
        params.push(Number(limit), Number(offset));

        const [rows] = await db.query(query, params);

        // Get total count
        const [countResult] = await db.query('SELECT COUNT(*) as total FROM diet_plans');
        const total = countResult[0]?.total || 0;

        return {
            data: rows,
            pagination: {
                total,
                page: Math.floor(offset / limit) + 1,
                totalPages: Math.ceil(total / limit)
            }
        };
    },

    /**
     * Find diet plans by patient ID
     */
    findByPatientId: async (patientId) => {
        const [rows] = await db.query(
            `SELECT * FROM diet_plans WHERE patient_id = ? ORDER BY created_at DESC`,
            [patientId]
        );
        return rows;
    },

    /**
     * Get diet stats (counts by type)
     */
    getStats: async () => {
        const [typeStats] = await db.query(
            `SELECT type, COUNT(*) as count FROM diet_plans GROUP BY type`
        );

        const [statusStats] = await db.query(
            `SELECT status, COUNT(*) as count FROM diet_plans GROUP BY status`
        );

        return {
            byType: typeStats,
            byStatus: statusStats
        };
    },

    /**
     * Update diet plan status
     */
    updateStatus: async (id, status) => {
        await db.query(
            `UPDATE diet_plans SET status = ? WHERE id = ?`,
            [status, id]
        );
        return Diet.findById(id);
    },

    /**
     * Delete diet plan
     */
    delete: async (id) => {
        const [result] = await db.query(
            `DELETE FROM diet_plans WHERE id = ?`,
            [id]
        );
        return result.affectedRows > 0;
    }
};

module.exports = Diet;
