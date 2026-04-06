/**
 * Ambulance Request Model
 * Handles ambulance booking requests
 */

const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

const AmbulanceRequest = {
    tableName: 'ambulance_requests',

    /**
     * Create a new request
     */
    create: async (data) => {
        const id = uuidv4();
        // Generate a simple request ID (e.g., REQ-123456)
        const requestId = 'REQ-' + Math.floor(100000 + Math.random() * 900000);

        await db.query(
            `INSERT INTO ambulance_requests (
                id, request_id, patient_id, pickup_location_lat, pickup_location_lng, 
                pickup_address, destination_address, requested_by, status, notes,
                requester_name, requester_phone, patient_name, patient_gender, patient_age,
                priority, service_type, is_public_request
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id,
                requestId,
                data.patient_id || null,
                data.pickup_location_lat,
                data.pickup_location_lng,
                data.pickup_address,
                data.destination_address,
                data.requested_by || null,
                'Pending',
                data.notes,
                data.requester_name || null,
                data.requester_phone || null,
                data.patient_name || null,
                data.patient_gender || null,
                data.patient_age || null,
                data.priority || 'Normal',
                data.service_type || 'Emergency',
                data.is_public_request || false
            ]
        );
        return AmbulanceRequest.findById(id);
    },

    /**
     * Find request by ID
     */
    findById: async (id) => {
        const [[row]] = await db.query(
            `SELECT ar.*, a.plate_number, a.driver_name, a.driver_phone 
             FROM ambulance_requests ar
             LEFT JOIN ambulances a ON ar.ambulance_id = a.id
             WHERE ar.id = ?`,
            [id]
        );
        return row;
    },

    /**
     * Find all active requests
     */
    findActive: async () => {
        const [rows] = await db.query(
            `SELECT ar.*, p.name as patient_name, a.plate_number, a.vehicle_type
             FROM ambulance_requests ar
             LEFT JOIN patients p ON ar.patient_id = p.id
             LEFT JOIN ambulances a ON ar.ambulance_id = a.id
             WHERE ar.status NOT IN ('Completed', 'Cancelled')
             ORDER BY 
                CASE ar.priority 
                    WHEN 'Critical' THEN 1 
                    WHEN 'Urgent' THEN 2 
                    ELSE 3 
                END,
                ar.created_at ASC`
        );
        return rows;
    },

    /**
     * Assign ambulance to request
     */
    assignAmbulance: async (requestId, ambulanceId) => {
        await db.query(
            `UPDATE ambulance_requests 
             SET ambulance_id = ?, status = 'Assigned', assigned_at = NOW() 
             WHERE id = ?`,
            [ambulanceId, requestId]
        );

        // Also update ambulance status to Busy
        await db.query(
            `UPDATE ambulances SET status = 'Busy' WHERE id = ?`,
            [ambulanceId]
        );

        return AmbulanceRequest.findById(requestId);
    },

    /**
     * Update request status
     */
    updateStatus: async (id, status) => {
        let sql = 'UPDATE ambulance_requests SET status = ?';
        const params = [status];

        if (status === 'Completed') {
            sql += ', completed_at = NOW()';
        }

        sql += ' WHERE id = ?';
        params.push(id);

        await db.query(sql, params);

        // If completed, free up the ambulance
        if (status === 'Completed' || status === 'Cancelled') {
            const request = await AmbulanceRequest.findById(id);
            if (request && request.ambulance_id) {
                await db.query(
                    `UPDATE ambulances SET status = 'Available' WHERE id = ?`,
                    [request.ambulance_id]
                );
            }
        }

        return AmbulanceRequest.findById(id);
    }
};

module.exports = AmbulanceRequest;
