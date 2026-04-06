/**
 * Shift Model
 * Handles staff shift management
 */

const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

const Shift = {
    tableName: 'shifts',

    /**
     * Create a new shift
     */
    create: async (data) => {
        const id = uuidv4();
        await db.query(
            `INSERT INTO shifts (id, staff_id, shift_type, start_time, end_time, shift_date, status, notes)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id, data.staff_id, data.shift_type, data.start_time,
                data.end_time, data.shift_date, data.status || 'Scheduled', data.notes || null
            ]
        );
        return Shift.findById(id);
    },

    /**
     * Find shift by ID
     */
    findById: async (id) => {
        const [[shift]] = await db.query(
            `SELECT s.*, 
                    COALESCE(d.name, st.name, u.email) as staff_name, 
                    COALESCE(d.specialization, st.role, 'Staff') as staff_role
             FROM shifts s
             JOIN users u ON s.staff_id = u.id
             LEFT JOIN doctors d ON s.staff_id = d.user_id
             LEFT JOIN staff st ON s.staff_id = st.user_id
             WHERE s.id = ?`,
            [id]
        );
        return shift;
    },

    /**
     * Find shifts with filters
     */
    findAll: async (options = {}) => {
        const { start_date, end_date, staff_id, shift_type } = options;

        let query = `SELECT s.*, 
                            COALESCE(d.name, st.name, u.email) as staff_name, 
                            COALESCE(d.specialization, st.role, 'Staff') as staff_role
                     FROM shifts s
                     JOIN users u ON s.staff_id = u.id
                     LEFT JOIN doctors d ON s.staff_id = d.user_id
                     LEFT JOIN staff st ON s.staff_id = st.user_id
                     WHERE 1=1`;
        const params = [];

        if (start_date) {
            query += ` AND s.shift_date >= ?`;
            params.push(start_date);
        }

        if (end_date) {
            query += ` AND s.shift_date <= ?`;
            params.push(end_date);
        }

        if (staff_id) {
            query += ` AND s.staff_id = ?`;
            params.push(staff_id);
        }

        if (shift_type) {
            query += ` AND s.shift_type = ?`;
            params.push(shift_type);
        }

        query += ` ORDER BY s.shift_date ASC, s.start_time ASC`;

        const [rows] = await db.query(query, params);
        return rows;
    },

    /**
     * Update shift status or details
     */
    update: async (id, data) => {
        const allowedFields = ['shift_type', 'start_time', 'end_time', 'shift_date', 'status', 'notes'];
        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                fields.push(`${field} = ?`);
                values.push(data[field]);
            }
        }

        if (fields.length === 0) return Shift.findById(id);

        values.push(id);

        await db.query(
            `UPDATE shifts SET ${fields.join(', ')} WHERE id = ?`,
            values
        );

        return Shift.findById(id);
    },

    /**
     * Delete shift
     */
    delete: async (id) => {
        const [result] = await db.query('DELETE FROM shifts WHERE id = ?', [id]);
        return result.affectedRows > 0;
    },

    /**
     * Get current ongoing shifts
     */
    getCurrentShifts: async () => {
        /* This is a bit complex with timezones, so we use simpler logic: 
           shifts where date is today and current time is between start and end */
        const now = new Date();
        const date = now.toISOString().split('T')[0];
        const time = now.toTimeString().split(' ')[0];

        const [rows] = await db.query(
            `SELECT s.*, 
                    COALESCE(d.name, st.name, u.email) as staff_name, 
                    COALESCE(d.specialization, st.role, 'Staff') as staff_role
             FROM shifts s
             JOIN users u ON s.staff_id = u.id
             LEFT JOIN doctors d ON s.staff_id = d.user_id
             LEFT JOIN staff st ON s.staff_id = st.user_id
             WHERE s.shift_date = ? 
             AND s.start_time <= ? AND s.end_time >= ?`,
            [date, time, time]
        );
        return rows;
    }
};

module.exports = Shift;
