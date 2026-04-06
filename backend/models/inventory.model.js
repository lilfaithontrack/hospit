/**
 * Inventory Model
 * Handles general hospital inventory (non-pharmacy)
 * Ethiopian context: local supplies, ETB pricing, Ethiopian hospital items
 */

const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

const Inventory = {
    tableName: 'inventory_items',

    /**
     * Create new inventory item
     */
    create: async (data) => {
        const id = uuidv4();
        const itemCode = data.item_code || `INV-${Date.now().toString(36).toUpperCase()}`;

        await db.query(
            `INSERT INTO inventory_items (id, item_code, name, category, description, unit_of_measure,
                stock_quantity, min_stock_level, max_stock_level, reorder_level, unit_cost, supplier, location, notes)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [id, itemCode, data.name, data.category || 'General', data.description || null,
                data.unit_of_measure || 'Piece', data.stock_quantity || 0, data.min_stock_level || 10,
                data.max_stock_level || 1000, data.reorder_level || 20, data.unit_cost || 0,
                data.supplier || null, data.location || null, data.notes || null]
        );
        return Inventory.findById(id);
    },

    /**
     * Find item by ID
     */
    findById: async (id) => {
        const [[item]] = await db.query(`SELECT * FROM inventory_items WHERE id = ?`, [id]);
        return item;
    },

    /**
     * Find all items with filters
     */
    findAll: async (options = {}) => {
        const { page = 1, limit = 10, category, search, low_stock } = options;
        const offset = (page - 1) * limit;

        let query = `SELECT * FROM inventory_items WHERE is_active = 1`;
        const params = [];

        if (category) { query += ` AND category = ?`; params.push(category); }
        if (low_stock) { query += ` AND stock_quantity <= min_stock_level`; }
        if (search) {
            query += ` AND (name LIKE ? OR item_code LIKE ? OR supplier LIKE ?)`;
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
        const [countResult] = await db.query(countQuery, params);
        const total = countResult?.[0]?.total || 0;

        query += ` ORDER BY name ASC LIMIT ? OFFSET ?`;
        params.push(Number(limit), Number(offset));

        const [rows] = await db.query(query, params);
        return {
            data: rows,
            pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) }
        };
    },

    /**
     * Update item
     */
    update: async (id, data) => {
        const allowedFields = ['name', 'category', 'description', 'unit_of_measure', 'stock_quantity',
            'min_stock_level', 'max_stock_level', 'reorder_level', 'unit_cost', 'supplier', 'location', 'is_active', 'notes'];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                fields.push(`${field} = ?`);
                values.push(data[field]);
            }
        }

        if (fields.length === 0) return Inventory.findById(id);
        values.push(id);

        await db.query(`UPDATE inventory_items SET ${fields.join(', ')} WHERE id = ?`, values);
        return Inventory.findById(id);
    },

    /**
     * Delete item
     */
    delete: async (id) => {
        const [result] = await db.query(`UPDATE inventory_items SET is_active = 0 WHERE id = ?`, [id]);
        return result.affectedRows > 0;
    },

    /**
     * Add stock transaction
     */
    addTransaction: async (itemId, data) => {
        const id = uuidv4();
        const transactionCode = `TRX-${Date.now().toString(36).toUpperCase()}`;
        const totalCost = (data.quantity || 0) * (data.unit_cost || 0);

        await db.query(
            `INSERT INTO inventory_transactions (id, transaction_code, item_id, transaction_type, quantity, unit_cost, total_cost, department, requested_by, approved_by, reference_number, notes)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [id, transactionCode, itemId, data.transaction_type || 'Received', data.quantity,
                data.unit_cost || 0, totalCost, data.department || null,
                data.requested_by || null, data.approved_by || null,
                data.reference_number || null, data.notes || null]
        );

        // Update stock quantity
        const type = data.transaction_type || 'Received';
        if (['Received', 'Returned'].includes(type)) {
            await db.query(`UPDATE inventory_items SET stock_quantity = stock_quantity + ?, last_restocked = CURDATE() WHERE id = ?`, [data.quantity, itemId]);
        } else if (['Issued', 'Disposed'].includes(type)) {
            await db.query(`UPDATE inventory_items SET stock_quantity = GREATEST(stock_quantity - ?, 0) WHERE id = ?`, [data.quantity, itemId]);
        }

        const [[transaction]] = await db.query(`SELECT * FROM inventory_transactions WHERE id = ?`, [id]);
        return transaction;
    },

    /**
     * Get transactions for an item
     */
    getTransactions: async (itemId, options = {}) => {
        const { page = 1, limit = 20 } = options;
        const offset = (page - 1) * limit;

        const [rows] = await db.query(
            `SELECT t.*, i.name as item_name FROM inventory_transactions t
             LEFT JOIN inventory_items i ON t.item_id = i.id
             WHERE t.item_id = ? ORDER BY t.created_at DESC LIMIT ? OFFSET ?`,
            [itemId, Number(limit), Number(offset)]
        );
        return rows;
    },

    /**
     * Get low stock items
     */
    getLowStock: async () => {
        const [items] = await db.query(
            `SELECT * FROM inventory_items WHERE stock_quantity <= min_stock_level AND is_active = 1 ORDER BY stock_quantity ASC`
        );
        return items;
    },

    /**
     * Get inventory statistics
     */
    getStats: async () => {
        const [[totals]] = await db.query(
            `SELECT COUNT(*) as total_items,
                    SUM(stock_quantity) as total_stock,
                    SUM(stock_quantity * unit_cost) as total_value,
                    SUM(CASE WHEN stock_quantity <= min_stock_level THEN 1 ELSE 0 END) as low_stock_count,
                    SUM(CASE WHEN stock_quantity = 0 THEN 1 ELSE 0 END) as out_of_stock_count
             FROM inventory_items WHERE is_active = 1`
        );

        const [byCategory] = await db.query(
            `SELECT category, COUNT(*) as count, SUM(stock_quantity * unit_cost) as value
             FROM inventory_items WHERE is_active = 1 GROUP BY category ORDER BY value DESC`
        );

        return { totals, byCategory };
    }
};

module.exports = Inventory;
