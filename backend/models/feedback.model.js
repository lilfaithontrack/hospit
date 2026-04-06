/**
 * Feedback Model
 * Handles patient feedback and satisfaction tracking
 * Ethiopian context: bilingual comments, Ethiopian hospital departments
 */

const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

const Feedback = {
    tableName: 'feedback',

    /**
     * Create new feedback
     */
    create: async (data) => {
        const id = uuidv4();
        await db.query(
            `INSERT INTO feedback (id, patient_id, feedback_type, rating, comment, department, staff_id, is_anonymous, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [id, data.patient_id || null, data.feedback_type || 'General', data.rating,
                data.comment || null, data.department || null, data.staff_id || null,
                data.is_anonymous || false, data.status || 'Pending']
        );
        return Feedback.findById(id);
    },

    /**
     * Find feedback by ID
     */
    findById: async (id) => {
        const [[feedback]] = await db.query(
            `SELECT f.*, p.name as patient_name
             FROM feedback f
             LEFT JOIN patients p ON f.patient_id = p.id
             WHERE f.id = ?`,
            [id]
        );
        return feedback;
    },

    /**
     * Find all feedback with filters
     */
    findAll: async (options = {}) => {
        const { page = 1, limit = 10, feedback_type, rating, status, search, start_date, end_date } = options;
        const offset = (page - 1) * limit;

        let query = `SELECT f.*, p.name as patient_name
                     FROM feedback f
                     LEFT JOIN patients p ON f.patient_id = p.id
                     WHERE 1=1`;
        const params = [];

        if (feedback_type) { query += ` AND f.feedback_type = ?`; params.push(feedback_type); }
        if (rating) { query += ` AND f.rating = ?`; params.push(rating); }
        if (status) { query += ` AND f.status = ?`; params.push(status); }
        if (start_date) { query += ` AND f.created_at >= ?`; params.push(start_date); }
        if (end_date) { query += ` AND f.created_at <= ?`; params.push(end_date); }
        if (search) {
            query += ` AND (f.comment LIKE ? OR p.name LIKE ? OR f.department LIKE ?)`;
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        const countQuery = query.replace('SELECT f.*, p.name as patient_name', 'SELECT COUNT(*) as total');
        const [countResult] = await db.query(countQuery, params);
        const total = countResult?.[0]?.total || 0;

        query += ` ORDER BY f.created_at DESC LIMIT ? OFFSET ?`;
        params.push(Number(limit), Number(offset));

        const [rows] = await db.query(query, params);
        return {
            data: rows,
            pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) }
        };
    },

    /**
     * Update feedback
     */
    update: async (id, data) => {
        const allowedFields = ['feedback_type', 'rating', 'comment', 'department', 'staff_id', 'is_anonymous', 'status'];
        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                fields.push(`${field} = ?`);
                values.push(data[field]);
            }
        }

        if (fields.length === 0) return Feedback.findById(id);
        values.push(id);

        await db.query(`UPDATE feedback SET ${fields.join(', ')} WHERE id = ?`, values);
        return Feedback.findById(id);
    },

    /**
     * Delete feedback
     */
    delete: async (id) => {
        const [result] = await db.query(`DELETE FROM feedback WHERE id = ?`, [id]);
        return result.affectedRows > 0;
    },

    /**
     * Respond to feedback
     */
    respond: async (id, data) => {
        await db.query(
            `UPDATE feedback SET response = ?, responded_by = ?, responded_at = NOW(), status = 'Reviewed' WHERE id = ?`,
            [data.response, data.responded_by || null, id]
        );
        return Feedback.findById(id);
    },

    /**
     * Get feedback statistics
     */
    getStats: async () => {
        const [[overall]] = await db.query(
            `SELECT COUNT(*) as total, AVG(rating) as avg_rating,
                    SUM(CASE WHEN rating >= 4 THEN 1 ELSE 0 END) as positive,
                    SUM(CASE WHEN rating <= 2 THEN 1 ELSE 0 END) as negative
             FROM feedback`
        );

        const [byType] = await db.query(
            `SELECT feedback_type, COUNT(*) as count, AVG(rating) as avg_rating FROM feedback GROUP BY feedback_type`
        );

        const [byStatus] = await db.query(
            `SELECT status, COUNT(*) as count FROM feedback GROUP BY status`
        );

        const [recent] = await db.query(
            `SELECT f.*, p.name as patient_name FROM feedback f LEFT JOIN patients p ON f.patient_id = p.id ORDER BY f.created_at DESC LIMIT 5`
        );

        return {
            overall: {
                total: overall.total,
                avg_rating: parseFloat(overall.avg_rating || 0).toFixed(1),
                positive_percent: overall.total > 0 ? Math.round((overall.positive / overall.total) * 100) : 0,
                negative_percent: overall.total > 0 ? Math.round((overall.negative / overall.total) * 100) : 0,
            },
            byType,
            byStatus,
            recent
        };
    }
};

module.exports = Feedback;
