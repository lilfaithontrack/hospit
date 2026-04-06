/**
 * Notification Model
 * Handles notifications linked to all modules
 */
const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

const Notification = {
    create: async (data) => {
        const id = uuidv4();
        await db.query(
            `INSERT INTO notifications (id, title, message, type, priority, module, reference_id, reference_type, user_id, is_global, expires_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [id, data.title, data.message, data.type || 'info', data.priority || 'medium',
                data.module || 'system', data.reference_id || null, data.reference_type || null,
                data.user_id || null, data.is_global || false, data.expires_at || null]
        );
        const [[notification]] = await db.query(`SELECT * FROM notifications WHERE id = ?`, [id]);
        return notification;
    },

    getForUser: async (userId, options = {}) => {
        const { limit = 50, module, type, priority, is_read } = options;

        let query = `SELECT * FROM notifications WHERE (user_id = ? OR is_global = TRUE)`;
        const params = [userId];

        if (module && module !== 'all') { query += ` AND module = ?`; params.push(module); }
        if (type) { query += ` AND type = ?`; params.push(type); }
        if (priority) { query += ` AND priority = ?`; params.push(priority); }
        if (is_read !== undefined) { query += ` AND is_read = ?`; params.push(is_read === 'true' || is_read === true); }

        query += ` ORDER BY created_at DESC LIMIT ?`;
        params.push(Number(limit));

        const [rows] = await db.query(query, params);
        return rows;
    },

    // Get all (admin-level, bypasses user filter)
    getAll: async (options = {}) => {
        const { limit = 50, module, type, priority } = options;

        let query = `SELECT * FROM notifications WHERE 1=1`;
        const params = [];

        if (module && module !== 'all') { query += ` AND module = ?`; params.push(module); }
        if (type) { query += ` AND type = ?`; params.push(type); }
        if (priority) { query += ` AND priority = ?`; params.push(priority); }

        query += ` ORDER BY created_at DESC LIMIT ?`;
        params.push(Number(limit));

        const [rows] = await db.query(query, params);
        return rows;
    },

    markRead: async (id) => {
        await db.query(`UPDATE notifications SET is_read = TRUE, read_at = NOW() WHERE id = ?`, [id]);
        const [[notification]] = await db.query(`SELECT * FROM notifications WHERE id = ?`, [id]);
        return notification;
    },

    markAllRead: async (userId) => {
        await db.query(`UPDATE notifications SET is_read = TRUE, read_at = NOW() WHERE (user_id = ? OR is_global = TRUE) AND is_read = FALSE`, [userId]);
        return { success: true };
    },

    getUnreadCount: async (userId) => {
        const [[result]] = await db.query(
            `SELECT COUNT(*) as count FROM notifications WHERE (user_id = ? OR is_global = TRUE) AND is_read = FALSE`, [userId]
        );
        return result.count;
    },

    delete: async (id) => {
        const [result] = await db.query(`DELETE FROM notifications WHERE id = ?`, [id]);
        return result.affectedRows > 0;
    },

    // Module integration helper — create notifications from module events
    createModuleNotification: async (module, eventType, data) => {
        const templates = {
            'billing.new_bill': { title: 'New Bill Created', type: 'info', priority: 'medium', msg: `Bill #${data.bill_number || ''} created for ETB ${data.amount || 0}` },
            'billing.payment_received': { title: 'Payment Received', type: 'success', priority: 'medium', msg: `Payment of ETB ${data.amount || 0} received for Bill #${data.bill_number || ''}` },
            'billing.overdue': { title: 'Overdue Bill', type: 'error', priority: 'high', msg: `Bill #${data.bill_number || ''} is overdue (ETB ${data.amount || 0})` },
            'inventory.low_stock': { title: 'Low Stock Alert', type: 'warning', priority: 'high', msg: `${data.item_name || 'Item'} stock is below minimum (${data.quantity || 0} remaining)` },
            'assets.maintenance_due': { title: 'Maintenance Due', type: 'warning', priority: 'medium', msg: `${data.asset_name || 'Asset'} maintenance is due` },
            'feedback.new': { title: 'New Feedback', type: 'info', priority: 'low', msg: `New ${data.rating || 0}-star ${data.feedback_type || ''} feedback from ${data.department || 'unknown dept'}` },
            'emergency.new': { title: 'Emergency Case', type: 'critical', priority: 'urgent', msg: `New emergency: ${data.description || 'Critical case registered'}` },
            'appointment.new': { title: 'New Appointment', type: 'info', priority: 'low', msg: `New appointment booked for ${data.patient_name || 'patient'}` },
            'lab.results_ready': { title: 'Lab Results Ready', type: 'success', priority: 'medium', msg: `Lab results ready for ${data.patient_name || 'patient'}` },
        };

        const template = templates[`${module}.${eventType}`];
        if (!template) return null;

        return Notification.create({
            title: template.title,
            message: template.msg,
            type: template.type,
            priority: template.priority,
            module: module,
            reference_id: data.reference_id || null,
            reference_type: data.reference_type || eventType,
            is_global: true
        });
    }
};

module.exports = Notification;
