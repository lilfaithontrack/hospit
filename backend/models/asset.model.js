/**
 * Asset Model
 * Handles hospital asset management and maintenance tracking
 * Ethiopian context: ETB currency, local suppliers, Ethiopian hospital equipment
 */

const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

const Asset = {
    tableName: 'assets',

    /**
     * Create new asset
     */
    create: async (data) => {
        const id = uuidv4();
        const assetCode = data.asset_code || `AST-${Date.now().toString(36).toUpperCase()}`;

        await db.query(
            `INSERT INTO assets (id, asset_code, name, category, description, manufacturer, model, serial_number,
                purchase_date, purchase_price, current_value, depreciation_rate, location, department,
                assigned_to, status, condition_rating, warranty_expiry, next_maintenance_date, supplier, notes)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [id, assetCode, data.name, data.category || 'Medical Equipment', data.description || null,
                data.manufacturer || null, data.model || null, data.serial_number || null,
                data.purchase_date || null, data.purchase_price || 0, data.current_value || data.purchase_price || 0,
                data.depreciation_rate || 10, data.location || null, data.department || null,
                data.assigned_to || null, data.status || 'Active', data.condition_rating || 'Good',
                data.warranty_expiry || null, data.next_maintenance_date || null, data.supplier || null, data.notes || null]
        );
        return Asset.findById(id);
    },

    /**
     * Find asset by ID
     */
    findById: async (id) => {
        const [[asset]] = await db.query(`SELECT * FROM assets WHERE id = ?`, [id]);
        return asset;
    },

    /**
     * Find all assets with filters
     */
    findAll: async (options = {}) => {
        const { page = 1, limit = 10, category, status, department, condition_rating, search } = options;
        const offset = (page - 1) * limit;

        let query = `SELECT * FROM assets WHERE 1=1`;
        const params = [];

        if (category) { query += ` AND category = ?`; params.push(category); }
        if (status) { query += ` AND status = ?`; params.push(status); }
        if (department) { query += ` AND department = ?`; params.push(department); }
        if (condition_rating) { query += ` AND condition_rating = ?`; params.push(condition_rating); }
        if (search) {
            query += ` AND (name LIKE ? OR asset_code LIKE ? OR manufacturer LIKE ? OR location LIKE ?)`;
            params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
        }

        const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
        const [countResult] = await db.query(countQuery, params);
        const total = countResult?.[0]?.total || 0;

        query += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
        params.push(Number(limit), Number(offset));

        const [rows] = await db.query(query, params);
        return {
            data: rows,
            pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) }
        };
    },

    /**
     * Update asset
     */
    update: async (id, data) => {
        const allowedFields = ['name', 'category', 'description', 'manufacturer', 'model', 'serial_number',
            'purchase_date', 'purchase_price', 'current_value', 'depreciation_rate', 'location', 'department',
            'assigned_to', 'status', 'condition_rating', 'warranty_expiry', 'last_maintenance_date',
            'next_maintenance_date', 'supplier', 'notes'];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                fields.push(`${field} = ?`);
                values.push(data[field]);
            }
        }

        if (fields.length === 0) return Asset.findById(id);
        values.push(id);

        await db.query(`UPDATE assets SET ${fields.join(', ')} WHERE id = ?`, values);
        return Asset.findById(id);
    },

    /**
     * Delete asset
     */
    delete: async (id) => {
        const [result] = await db.query(`DELETE FROM assets WHERE id = ?`, [id]);
        return result.affectedRows > 0;
    },

    /**
     * Add maintenance log entry
     */
    addMaintenance: async (assetId, data) => {
        const id = uuidv4();
        await db.query(
            `INSERT INTO asset_maintenance_log (id, asset_id, maintenance_type, description, cost, performed_by, performed_date, next_due_date, status, notes)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [id, assetId, data.maintenance_type || 'Preventive', data.description || null,
                data.cost || 0, data.performed_by || null, data.performed_date || new Date(),
                data.next_due_date || null, data.status || 'Completed', data.notes || null]
        );

        // Update asset maintenance dates
        await db.query(
            `UPDATE assets SET last_maintenance_date = ?, next_maintenance_date = ? WHERE id = ?`,
            [data.performed_date || new Date(), data.next_due_date || null, assetId]
        );

        const [[log]] = await db.query(`SELECT * FROM asset_maintenance_log WHERE id = ?`, [id]);
        return log;
    },

    /**
     * Get maintenance log for an asset
     */
    getMaintenanceLog: async (assetId) => {
        const [logs] = await db.query(
            `SELECT * FROM asset_maintenance_log WHERE asset_id = ? ORDER BY performed_date DESC`,
            [assetId]
        );
        return logs;
    },

    /**
     * Get assets due for maintenance
     */
    getDueMaintenance: async () => {
        const [assets] = await db.query(
            `SELECT * FROM assets WHERE next_maintenance_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) AND status = 'Active' ORDER BY next_maintenance_date ASC`
        );
        return assets;
    },

    /**
     * Get asset statistics
     */
    getStats: async () => {
        const [[totals]] = await db.query(
            `SELECT COUNT(*) as total_assets,
                    SUM(purchase_price) as total_purchase_value,
                    SUM(current_value) as total_current_value,
                    SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) as active_count,
                    SUM(CASE WHEN status = 'Under Maintenance' THEN 1 ELSE 0 END) as maintenance_count
             FROM assets`
        );

        const [byCategory] = await db.query(
            `SELECT category, COUNT(*) as count, SUM(current_value) as value FROM assets GROUP BY category ORDER BY count DESC`
        );

        const [byStatus] = await db.query(
            `SELECT status, COUNT(*) as count FROM assets GROUP BY status`
        );

        return { totals, byCategory, byStatus };
    }
};

module.exports = Asset;
