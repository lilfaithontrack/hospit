/**
 * Clinical Protocol Model
 * Manages clinical protocols, treatment guidelines, and best practices
 */

const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

const ClinicalProtocol = {
    tableName: 'clinical_protocols',

    /**
     * Find all protocols
     */
    findAll: async (options = {}) => {
        const { page = 1, limit = 10, search, category, specialty, status } = options;
        const offset = (page - 1) * limit;

        let query = `SELECT * FROM clinical_protocols WHERE 1=1`;
        const params = [];

        if (search) {
            query += ` AND (name LIKE ? OR description LIKE ?)`;
            params.push(`%${search}%`, `%${search}%`);
        }

        if (category) {
            query += ` AND category = ?`;
            params.push(category);
        }

        if (specialty) {
            query += ` AND specialty = ?`;
            params.push(specialty);
        }

        if (status) {
            query += ` AND status = ?`;
            params.push(status);
        }

        const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
        const [countResult] = await db.query(countQuery, params);
        const total = countResult?.[0]?.total || 0;

        query += ` ORDER BY name ASC LIMIT ? OFFSET ?`;
        params.push(Number(limit), Number(offset));

        const [rows] = await db.query(query, params);

        return {
            data: rows,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                totalPages: Math.ceil(total / limit)
            }
        };
    },

    /**
     * Find by ID
     */
    findById: async (id) => {
        const [[protocol]] = await db.query(
            `SELECT * FROM clinical_protocols WHERE id = ?`,
            [id]
        );
        
        if (protocol) {
            if (protocol.steps && typeof protocol.steps === 'string') {
                try {
                    protocol.steps = JSON.parse(protocol.steps);
                } catch (e) {
                    protocol.steps = [];
                }
            }
            if (protocol.contraindications && typeof protocol.contraindications === 'string') {
                try {
                    protocol.contraindications = JSON.parse(protocol.contraindications);
                } catch (e) {
                    protocol.contraindications = [];
                }
            }
            if (protocol.required_equipment && typeof protocol.required_equipment === 'string') {
                try {
                    protocol.required_equipment = JSON.parse(protocol.required_equipment);
                } catch (e) {
                    protocol.required_equipment = [];
                }
            }
        }
        
        return protocol;
    },

    /**
     * Create new protocol
     */
    create: async (data) => {
        const id = uuidv4();

        await db.query(
            `INSERT INTO clinical_protocols (
                id, name, description, category, specialty, version,
                steps, indications, contraindications, required_equipment,
                estimated_duration, evidence_level, last_reviewed_date,
                review_frequency_months, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id,
                data.name,
                data.description || null,
                data.category || null,
                data.specialty || null,
                data.version || '1.0',
                data.steps ? JSON.stringify(data.steps) : null,
                data.indications || null,
                data.contraindications ? JSON.stringify(data.contraindications) : null,
                data.required_equipment ? JSON.stringify(data.required_equipment) : null,
                data.estimated_duration || null,
                data.evidence_level || 'C',
                data.last_reviewed_date || new Date().toISOString().split('T')[0],
                data.review_frequency_months || 12,
                data.status || 'Active'
            ]
        );

        return ClinicalProtocol.findById(id);
    },

    /**
     * Update protocol
     */
    update: async (id, data) => {
        const allowedFields = [
            'name', 'description', 'category', 'specialty', 'version',
            'steps', 'indications', 'contraindications', 'required_equipment',
            'estimated_duration', 'evidence_level', 'last_reviewed_date',
            'review_frequency_months', 'status'
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                if (['steps', 'contraindications', 'required_equipment'].includes(field) && Array.isArray(data[field])) {
                    fields.push(`${field} = ?`);
                    values.push(JSON.stringify(data[field]));
                } else {
                    fields.push(`${field} = ?`);
                    values.push(data[field]);
                }
            }
        }

        if (fields.length === 0) return ClinicalProtocol.findById(id);

        values.push(id);

        await db.query(
            `UPDATE clinical_protocols SET ${fields.join(', ')} WHERE id = ?`,
            values
        );

        return ClinicalProtocol.findById(id);
    },

    /**
     * Get protocols by specialty
     */
    getBySpecialty: async (specialty) => {
        const [protocols] = await db.query(
            `SELECT id, name, category, version, evidence_level
             FROM clinical_protocols
             WHERE specialty = ? AND status = 'Active'
             ORDER BY name ASC`,
            [specialty]
        );
        return protocols;
    },

    /**
     * Get protocols due for review
     */
    getDueForReview: async () => {
        const [protocols] = await db.query(
            `SELECT id, name, specialty, last_reviewed_date, review_frequency_months
             FROM clinical_protocols
             WHERE status = 'Active'
             AND DATE_ADD(last_reviewed_date, INTERVAL review_frequency_months MONTH) <= CURDATE()
             ORDER BY last_reviewed_date ASC`
        );
        return protocols;
    }
};

module.exports = ClinicalProtocol;
