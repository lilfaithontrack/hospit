/**
 * Doctor Specialization Model
 * Manages doctor certifications, specializations, and credentials
 */

const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

const DoctorSpecialization = {
    tableName: 'doctor_specializations',

    /**
     * Find all specializations for a doctor
     */
    findByDoctorId: async (doctorId) => {
        const [specializations] = await db.query(
            `SELECT * FROM doctor_specializations 
             WHERE doctor_id = ? 
             ORDER BY is_primary DESC, certification_date DESC`,
            [doctorId]
        );
        
        specializations.forEach(spec => {
            if (spec.sub_specialties && typeof spec.sub_specialties === 'string') {
                try {
                    spec.sub_specialties = JSON.parse(spec.sub_specialties);
                } catch (e) {
                    spec.sub_specialties = [];
                }
            }
        });
        
        return specializations;
    },

    /**
     * Find by ID
     */
    findById: async (id) => {
        const [[specialization]] = await db.query(
            `SELECT ds.*, d.name as doctor_name
             FROM doctor_specializations ds
             LEFT JOIN doctors d ON ds.doctor_id = d.id
             WHERE ds.id = ?`,
            [id]
        );
        
        if (specialization && specialization.sub_specialties && typeof specialization.sub_specialties === 'string') {
            try {
                specialization.sub_specialties = JSON.parse(specialization.sub_specialties);
            } catch (e) {
                specialization.sub_specialties = [];
            }
        }
        
        return specialization;
    },

    /**
     * Create new specialization
     */
    create: async (data) => {
        const id = uuidv4();

        await db.query(
            `INSERT INTO doctor_specializations (
                id, doctor_id, specialization, sub_specialties, board_certification,
                certifying_body, certification_number, certification_date,
                expiry_date, is_primary, years_of_experience, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id,
                data.doctor_id,
                data.specialization,
                data.sub_specialties ? JSON.stringify(data.sub_specialties) : null,
                data.board_certification || false,
                data.certifying_body || null,
                data.certification_number || null,
                data.certification_date || null,
                data.expiry_date || null,
                data.is_primary || false,
                data.years_of_experience || 0,
                data.status || 'Active'
            ]
        );

        return DoctorSpecialization.findById(id);
    },

    /**
     * Update specialization
     */
    update: async (id, data) => {
        const allowedFields = [
            'specialization', 'sub_specialties', 'board_certification',
            'certifying_body', 'certification_number', 'certification_date',
            'expiry_date', 'is_primary', 'years_of_experience', 'status'
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                if (field === 'sub_specialties' && Array.isArray(data[field])) {
                    fields.push(`${field} = ?`);
                    values.push(JSON.stringify(data[field]));
                } else {
                    fields.push(`${field} = ?`);
                    values.push(data[field]);
                }
            }
        }

        if (fields.length === 0) return DoctorSpecialization.findById(id);

        values.push(id);

        await db.query(
            `UPDATE doctor_specializations SET ${fields.join(', ')} WHERE id = ?`,
            values
        );

        return DoctorSpecialization.findById(id);
    },

    /**
     * Delete specialization
     */
    delete: async (id) => {
        const [result] = await db.query(
            `DELETE FROM doctor_specializations WHERE id = ?`,
            [id]
        );
        return result.affectedRows > 0;
    },

    /**
     * Get certifications expiring soon
     */
    getExpiringSoon: async (daysAhead = 90) => {
        const [specializations] = await db.query(
            `SELECT ds.*, d.name as doctor_name, d.email as doctor_email
             FROM doctor_specializations ds
             LEFT JOIN doctors d ON ds.doctor_id = d.id
             WHERE ds.expiry_date IS NOT NULL
             AND ds.expiry_date <= DATE_ADD(CURDATE(), INTERVAL ? DAY)
             AND ds.expiry_date >= CURDATE()
             AND ds.status = 'Active'
             ORDER BY ds.expiry_date ASC`,
            [daysAhead]
        );
        return specializations;
    }
};

module.exports = DoctorSpecialization;
