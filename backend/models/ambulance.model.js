/**
 * Ambulance Model
 * Handles ambulance vehicle data management
 */

const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

const Ambulance = {
    tableName: 'ambulances',

    /**
     * Find all ambulances
     */
    findAll: async () => {
        const [rows] = await db.query('SELECT * FROM ambulances ORDER BY created_at DESC');
        return rows;
    },

    /**
     * Find ambulance by ID
     */
    findById: async (id) => {
        const [[row]] = await db.query('SELECT * FROM ambulances WHERE id = ?', [id]);
        return row;
    },

    /**
     * Create new ambulance
     */
    create: async (data, equipmentList = []) => {
        const id = uuidv4();
        await db.query(
            `INSERT INTO ambulances (
                id, plate_number, vehicle_type, status, driver_name, driver_phone, equipment_list,
                service_level, oxygen_cylinder_status, suction_unit_status, defibrillator_status,
                last_service_date, next_service_due
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id,
                data.plate_number,
                data.vehicle_type,
                data.status || 'Available',
                data.driver_name,
                data.driver_phone,
                JSON.stringify(equipmentList),
                data.service_level || 'BLS',
                data.oxygen_cylinder_status || null,
                data.suction_unit_status || null,
                data.defibrillator_status || null,
                data.last_service_date || null,
                data.next_service_due || null
            ]
        );
        return Ambulance.findById(id);
    },

    update: async (id, data) => {
        const allowedFields = ['plate_number', 'vehicle_type', 'status', 'driver_name',
            'driver_phone', 'current_location_lat', 'current_location_lng',
            'service_level', 'oxygen_cylinder_status', 'suction_unit_status',
            'defibrillator_status', 'last_service_date', 'next_service_due'];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                fields.push(`${field} = ?`);
                values.push(data[field]);
            }
        }

        if (fields.length === 0) return Ambulance.findById(id);
        values.push(id);

        await db.query(`UPDATE ambulances SET ${fields.join(', ')} WHERE id = ?`, values);
        return Ambulance.findById(id);
    },

    /**
     * Update ambulance status
     */
    updateStatus: async (id, status) => {
        await db.query('UPDATE ambulances SET status = ? WHERE id = ?', [status, id]);
        return Ambulance.findById(id);
    },

    /**
     * Update ambulance location
     */
    updateLocation: async (id, lat, lng) => {
        await db.query(
            'UPDATE ambulances SET current_location_lat = ?, current_location_lng = ?, last_location_update = NOW() WHERE id = ?',
            [lat, lng, id]
        );
        return Ambulance.findById(id);
    },

    delete: async (id) => {
        const [result] = await db.query(`DELETE FROM ambulances WHERE id = ?`, [id]);
        return result.affectedRows > 0;
    }
};

module.exports = Ambulance;
