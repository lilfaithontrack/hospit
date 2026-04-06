/**
 * Patient Insurance Model
 * Handles comprehensive insurance policy data
 */

const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

const PatientInsurance = {
    tableName: 'patient_insurance',

    /**
     * Get insurance by patient ID
     */
    findByPatientId: async (patientId) => {
        const [rows] = await db.query(
            `SELECT pi.*, ip.name as provider_name 
             FROM patient_insurance pi
             LEFT JOIN insurance_providers ip ON pi.provider_id = ip.id
             WHERE pi.patient_id = ?`,
            [patientId]
        );

        // Parse JSON fields
        return rows.map(row => ({
            ...row,
            coverage_limits: typeof row.coverage_limits === 'string' ? JSON.parse(row.coverage_limits) : row.coverage_limits,
            employer_info: typeof row.employer_info === 'string' ? JSON.parse(row.employer_info) : row.employer_info,
            documents: typeof row.documents === 'string' ? JSON.parse(row.documents) : row.documents
        }));
    },

    /**
     * Create or Update Insurance
     */
    save: async (data) => {
        // Check if exists
        const [existing] = await db.query(
            `SELECT id FROM patient_insurance WHERE patient_id = ?`,
            [data.patient_id]
        );

        const coverageLimits = JSON.stringify({
            percentage: data.coverage_percentage,
            deductible: data.deductible_amount,
            copay: data.copay,
            max_limit: data.max_coverage_limit,
            pre_auth_required: data.pre_auth_required || false
        });

        const employerInfo = JSON.stringify({
            company_name: data.employer_company_name,
            employee_id: data.employee_id,
            contact: data.employer_contact
        });

        const documents = data.documents ? JSON.stringify(data.documents) : null;

        if (existing.length > 0) {
            // Update
            const id = existing[0].id;
            await db.query(
                `UPDATE patient_insurance SET 
                    provider_id = ?, policy_number = ?, member_id = ?, group_number = ?, 
                    plan_type = ?, coverage_type = ?, policy_start_date = ?, policy_expiry_date = ?, 
                    coverage_limits = ?, employer_info = ?, documents = ?, verification_status = ?,
                    approval_code = ?
                WHERE id = ?`,
                [
                    data.provider_id, data.policy_number, data.member_id, data.group_number,
                    data.plan_type, data.coverage_type, data.policy_start_date, data.policy_expiry_date,
                    coverageLimits, employerInfo, documents, data.verification_status || 'Pending',
                    data.approval_code, id
                ]
            );
            return { id, ...data };
        } else {
            // Create
            const id = uuidv4();
            await db.query(
                `INSERT INTO patient_insurance (
                    id, patient_id, provider_id, policy_number, member_id, group_number,
                    plan_type, coverage_type, policy_start_date, policy_expiry_date,
                    coverage_limits, employer_info, documents, verification_status, approval_code
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    id, data.patient_id, data.provider_id, data.policy_number, data.member_id, data.group_number,
                    data.plan_type, data.coverage_type, data.policy_start_date, data.policy_expiry_date,
                    coverageLimits, employerInfo, documents, data.verification_status || 'Pending', data.approval_code
                ]
            );
            return { id, ...data };
        }
    }
};

module.exports = PatientInsurance;
