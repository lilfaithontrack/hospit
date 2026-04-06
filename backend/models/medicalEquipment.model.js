
/**
 * Medical Equipment Model
 * Handles CRUD operations for medical equipment (Radiology, Lab, etc.)
 */

const db = require('../config/db.config');

const MedicalEquipment = {
    tableName: 'medical_equipment',

    findAll: async (options = {}) => {
        const { type } = options;
        let query = `SELECT * FROM medical_equipment`;
        const params = [];

        if (type) {
            query += ` WHERE type = ?`;
            params.push(type);
        }

        query += ` ORDER BY name ASC`;

        const [rows] = await db.query(query, params);
        return rows;
    },

    findById: async (id) => {
        const [rows] = await db.query(`SELECT * FROM medical_equipment WHERE id = ?`, [id]);
        return rows[0];
    },

    create: async (data) => {
        const { name, type, status, location, serial_number, manufacturer, purchase_date, next_maintenance_due } = data;
        const [result] = await db.query(
            `INSERT INTO medical_equipment (name, type, status, location, serial_number, manufacturer, purchase_date, next_maintenance_due)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [name, type, status, location, serial_number, manufacturer, purchase_date, next_maintenance_due]
        );
        return MedicalEquipment.findById(result.insertId);
    },

    update: async (id, data) => {
        const fields = [];
        const values = [];

        // Dynamic update builder
        Object.keys(data).forEach(key => {
            if (['name', 'type', 'status', 'location', 'serial_number', 'manufacturer', 'purchase_date', 'last_maintenance_date', 'next_maintenance_due'].includes(key)) {
                fields.push(`${key} = ?`);
                values.push(data[key]);
            }
        });

        if (fields.length === 0) return MedicalEquipment.findById(id);

        values.push(id);

        await db.query(
            `UPDATE medical_equipment SET ${fields.join(', ')} WHERE id = ?`,
            values
        );

        return MedicalEquipment.findById(id);
    },

    delete: async (id) => {
        await db.query(`DELETE FROM medical_equipment WHERE id = ?`, [id]);
        return { message: 'Equipment deleted successfully' };
    }
};

module.exports = MedicalEquipment;
