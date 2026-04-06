/**
 * Settings Model
 * Key-value store for hospital-wide configuration
 */
const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

const Settings = {
    getAll: async () => {
        const [rows] = await db.query(`SELECT * FROM settings ORDER BY category, setting_key`);
        return rows;
    },

    getByCategory: async (category) => {
        const [rows] = await db.query(`SELECT * FROM settings WHERE category = ? ORDER BY setting_key`, [category]);
        return rows;
    },

    get: async (key) => {
        const [[row]] = await db.query(`SELECT * FROM settings WHERE setting_key = ?`, [key]);
        if (!row) return null;

        // Parse value based on data_type
        switch (row.data_type) {
            case 'number': return { ...row, parsed_value: Number(row.setting_value) };
            case 'boolean': return { ...row, parsed_value: row.setting_value === 'true' };
            case 'json': try { return { ...row, parsed_value: JSON.parse(row.setting_value) }; } catch { return row; }
            default: return { ...row, parsed_value: row.setting_value };
        }
    },

    set: async (key, value, meta = {}) => {
        const existing = await Settings.get(key);
        if (existing) {
            await db.query(`UPDATE settings SET setting_value = ? WHERE setting_key = ?`, [String(value), key]);
        } else {
            await db.query(
                `INSERT INTO settings (id, setting_key, setting_value, category, data_type, description) VALUES (?, ?, ?, ?, ?, ?)`,
                [uuidv4(), key, String(value), meta.category || 'system', meta.data_type || 'string', meta.description || null]
            );
        }
        return Settings.get(key);
    },

    bulkUpdate: async (settings) => {
        for (const [key, value] of Object.entries(settings)) {
            await Settings.set(key, value);
        }
        return Settings.getAll();
    },

    delete: async (key) => {
        const [result] = await db.query(`DELETE FROM settings WHERE setting_key = ?`, [key]);
        return result.affectedRows > 0;
    },

    // Get all settings formatted as { key: value } map
    getAsMap: async () => {
        const [rows] = await db.query(`SELECT setting_key, setting_value, data_type FROM settings`);
        const map = {};
        for (const row of rows) {
            switch (row.data_type) {
                case 'number': map[row.setting_key] = Number(row.setting_value); break;
                case 'boolean': map[row.setting_key] = row.setting_value === 'true'; break;
                case 'json': try { map[row.setting_key] = JSON.parse(row.setting_value); } catch { map[row.setting_key] = row.setting_value; } break;
                default: map[row.setting_key] = row.setting_value;
            }
        }
        return map;
    }
};

module.exports = Settings;
