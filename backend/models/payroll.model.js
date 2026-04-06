/**
 * Payroll Model
 * Handles staff payroll, salary structure, deductions, allowances, and payments
 * Uses Ethiopian income tax calculation (progressive brackets)
 */
const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

// ============================================================
// Ethiopian Income Tax Brackets (2024)
// ============================================================
function calculateIncomeTax(taxableIncome) {
    if (taxableIncome <= 600) return 0;
    if (taxableIncome <= 1650) return (taxableIncome - 600) * 0.10;
    if (taxableIncome <= 3200) return 105 + (taxableIncome - 1650) * 0.15;
    if (taxableIncome <= 5250) return 337.5 + (taxableIncome - 3200) * 0.20;
    if (taxableIncome <= 7800) return 747.5 + (taxableIncome - 5250) * 0.25;
    if (taxableIncome <= 10900) return 1385 + (taxableIncome - 7800) * 0.30;
    return 2315 + (taxableIncome - 10900) * 0.35;
}

// Generate payroll number: PAY-YYYYMM-XXXX
async function generatePayrollNumber(month, year) {
    const padMonth = String(month).padStart(2, '0');
    const [[row]] = await db.query(
        `SELECT COUNT(*) as cnt FROM payroll_records WHERE pay_period_month = ? AND pay_period_year = ?`,
        [month, year]
    );
    const seq = String((row.cnt || 0) + 1).padStart(4, '0');
    return `PAY-${year}${padMonth}-${seq}`;
}

const Payroll = {

    // ============================================================
    // SALARY STRUCTURE
    // ============================================================
    getSalaryStructure: async (staffId) => {
        const [[row]] = await db.query(
            `SELECT ss.*, s.name as staff_name, s.staff_id as staff_code, s.role, s.department_id,
                    dep.name as department_name
             FROM staff_salary_structure ss
             LEFT JOIN staff s ON ss.staff_id = s.id
             LEFT JOIN departments dep ON s.department_id = dep.id
             WHERE ss.staff_id = ?`, [staffId]
        );
        return row || null;
    },

    getAllSalaryStructures: async (options = {}) => {
        const { search, department_id } = options;
        let query = `SELECT ss.*, s.name as staff_name, s.staff_id as staff_code, s.role, s.status as staff_status,
                            dep.name as department_name
                     FROM staff_salary_structure ss
                     LEFT JOIN staff s ON ss.staff_id = s.id
                     LEFT JOIN departments dep ON s.department_id = dep.id
                     WHERE 1=1`;
        const params = [];
        if (search) { query += ` AND (s.name LIKE ? OR s.staff_id LIKE ?)`; params.push(`%${search}%`, `%${search}%`); }
        if (department_id) { query += ` AND s.department_id = ?`; params.push(department_id); }
        query += ` ORDER BY s.name`;
        const [rows] = await db.query(query, params);
        return rows;
    },

    setSalaryStructure: async (staffId, data) => {
        const existing = await Payroll.getSalaryStructure(staffId);
        if (existing) {
            await db.query(
                `UPDATE staff_salary_structure SET basic_salary=?, housing_allowance=?, transport_allowance=?,
                 medical_allowance=?, bank_name=?, account_number=?, account_name=?, effective_date=?, notes=?
                 WHERE staff_id=?`,
                [data.basic_salary, data.housing_allowance || 0, data.transport_allowance || 0,
                data.medical_allowance || 0, data.bank_name || null, data.account_number || null,
                data.account_name || null, data.effective_date || null, data.notes || null, staffId]
            );
        } else {
            await db.query(
                `INSERT INTO staff_salary_structure (id, staff_id, basic_salary, housing_allowance, transport_allowance,
                 medical_allowance, bank_name, account_number, account_name, effective_date, notes)
                 VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
                [uuidv4(), staffId, data.basic_salary, data.housing_allowance || 0, data.transport_allowance || 0,
                data.medical_allowance || 0, data.bank_name || null, data.account_number || null,
                data.account_name || null, data.effective_date || null, data.notes || null]
            );
        }
        return Payroll.getSalaryStructure(staffId);
    },

    // ============================================================
    // PAYROLL RECORDS
    // ============================================================
    findAll: async (options = {}) => {
        const { page = 1, limit = 20, month, year, status, staff_id, search } = options;
        const offset = (page - 1) * limit;

        // Build WHERE conditions
        const conditions = ['1=1'];
        const filterParams = [];
        if (month) { conditions.push('pr.pay_period_month = ?'); filterParams.push(month); }
        if (year) { conditions.push('pr.pay_period_year = ?'); filterParams.push(year); }
        if (status) { conditions.push('pr.status = ?'); filterParams.push(status); }
        if (staff_id) { conditions.push('pr.staff_id = ?'); filterParams.push(staff_id); }
        if (search) {
            conditions.push('(s.name LIKE ? OR s.staff_id LIKE ? OR pr.payroll_number LIKE ?)');
            filterParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }
        const whereClause = conditions.join(' AND ');

        // Count query (explicit — avoids multiline regex)
        const countQuery = `SELECT COUNT(*) as total
                            FROM payroll_records pr
                            LEFT JOIN staff s ON pr.staff_id = s.id
                            LEFT JOIN departments dep ON s.department_id = dep.id
                            WHERE ${whereClause}`;
        const [[countRow]] = await db.query(countQuery, filterParams);
        const total = countRow ? Number(countRow.total) : 0;

        // Data query
        const dataParams = [...filterParams, Number(limit), Number(offset)];
        const dataQuery = `SELECT pr.*, s.name as staff_name, s.staff_id as staff_code, s.role,
                                  dep.name as department_name
                           FROM payroll_records pr
                           LEFT JOIN staff s ON pr.staff_id = s.id
                           LEFT JOIN departments dep ON s.department_id = dep.id
                           WHERE ${whereClause}
                           ORDER BY pr.pay_period_year DESC, pr.pay_period_month DESC, s.name ASC
                           LIMIT ? OFFSET ?`;
        const [rows] = await db.query(dataQuery, dataParams);

        return { data: rows, total, page: Number(page), limit: Number(limit) };
    },

    findById: async (id) => {
        const [[record]] = await db.query(
            `SELECT pr.*, s.name as staff_name, s.staff_id as staff_code, s.role, s.email as staff_email,
                    dep.name as department_name
             FROM payroll_records pr
             LEFT JOIN staff s ON pr.staff_id = s.id
             LEFT JOIN departments dep ON s.department_id = dep.id
             WHERE pr.id = ?`, [id]
        );
        if (!record) return null;

        const [allowances] = await db.query(`SELECT * FROM payroll_allowances WHERE payroll_id = ?`, [id]);
        const [deductions] = await db.query(`SELECT * FROM payroll_deductions WHERE payroll_id = ?`, [id]);
        return { ...record, allowances, deductions };
    },

    // Generate a payroll for one staff member for a given month/year
    generatePayroll: async (staffId, month, year, overrides = {}, createdBy = null) => {
        // Check if already exists
        const [[existing]] = await db.query(
            `SELECT id FROM payroll_records WHERE staff_id = ? AND pay_period_month = ? AND pay_period_year = ?`,
            [staffId, month, year]
        );
        if (existing) throw new Error(`Payroll already exists for this staff and period`);

        // Get salary structure
        const structure = await Payroll.getSalaryStructure(staffId);
        const basicSalary = parseFloat(overrides.basic_salary || structure?.basic_salary || 0);
        const housingAllowance = parseFloat(overrides.housing_allowance ?? structure?.housing_allowance ?? 0);
        const transportAllowance = parseFloat(overrides.transport_allowance ?? structure?.transport_allowance ?? 0);
        const medicalAllowance = parseFloat(overrides.medical_allowance ?? structure?.medical_allowance ?? 0);
        const overtimeHours = parseFloat(overrides.overtime_hours || 0);
        const absentDays = parseInt(overrides.absent_days || 0);
        const workingDays = parseInt(overrides.working_days || 26);
        const otherAllowances = parseFloat(overrides.other_allowances || 0);
        const otherDeductions = parseFloat(overrides.other_deductions || 0);

        // Overtime: 1.25x hourly rate
        const hourlyRate = basicSalary / (workingDays * 8);
        const overtimeAmount = overtimeHours * hourlyRate * 1.25;

        // Absent deduction
        const dailyRate = basicSalary / workingDays;
        const absentDeduction = absentDays * dailyRate;

        // Gross = basic + allowances + overtime - absent
        const totalAllowances = housingAllowance + transportAllowance + medicalAllowance + otherAllowances;
        const grossSalary = basicSalary + totalAllowances + overtimeAmount - absentDeduction;

        // Ethiopian pension: 7% employee, 11% employer (on basic salary only)
        const pensionEmployee = basicSalary * 0.07;
        const pensionEmployer = basicSalary * 0.11;

        // Taxable income = gross - pension employee
        const taxableIncome = grossSalary - pensionEmployee;
        const incomeTax = calculateIncomeTax(taxableIncome);

        const totalDeductions = incomeTax + pensionEmployee + otherDeductions;
        const netSalary = grossSalary - totalDeductions;

        const id = uuidv4();
        const payrollNumber = await generatePayrollNumber(month, year);

        await db.query(
            `INSERT INTO payroll_records (id, payroll_number, staff_id, pay_period_month, pay_period_year,
             basic_salary, housing_allowance, transport_allowance, medical_allowance, other_allowances,
             total_allowances, overtime_hours, overtime_amount, working_days, absent_days,
             income_tax, pension_employee, pension_employer, other_deductions, total_deductions,
             gross_salary, net_salary, bank_name, account_number, notes, created_by)
             VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
            [id, payrollNumber, staffId, month, year, basicSalary, housingAllowance, transportAllowance,
                medicalAllowance, otherAllowances, totalAllowances, overtimeHours, overtimeAmount, workingDays,
                absentDays, incomeTax, pensionEmployee, pensionEmployer, otherDeductions, totalDeductions,
                grossSalary, netSalary,
                overrides.bank_name || structure?.bank_name || null,
                overrides.account_number || structure?.account_number || null,
                overrides.notes || null, createdBy]
        );

        return Payroll.findById(id);
    },

    // Bulk generate payroll for all staff who have a salary structure
    bulkGenerate: async (month, year, createdBy = null) => {
        const [structures] = await db.query(
            `SELECT ss.staff_id FROM staff_salary_structure ss
             LEFT JOIN staff s ON ss.staff_id = s.id
             WHERE s.status = 'Active'`
        );
        const results = [];
        for (const { staff_id } of structures) {
            try {
                const record = await Payroll.generatePayroll(staff_id, month, year, {}, createdBy);
                results.push({ staff_id, success: true, id: record.id });
            } catch (e) {
                results.push({ staff_id, success: false, error: e.message });
            }
        }
        return results;
    },

    update: async (id, data) => {
        const allowed = ['basic_salary', 'housing_allowance', 'transport_allowance', 'medical_allowance',
            'other_allowances', 'overtime_hours', 'overtime_amount', 'absent_days', 'working_days',
            'other_deductions', 'bank_name', 'account_number', 'payment_method', 'notes'];
        const fields = [];
        const values = [];
        for (const f of allowed) {
            if (data[f] !== undefined) { fields.push(`${f} = ?`); values.push(data[f]); }
        }
        if (fields.length === 0) return Payroll.findById(id);
        values.push(id);
        await db.query(`UPDATE payroll_records SET ${fields.join(', ')} WHERE id = ?`, values);
        return Payroll.findById(id);
    },

    approve: async (id, approvedBy) => {
        await db.query(
            `UPDATE payroll_records SET status = 'Approved', approved_by = ?, approved_at = NOW() WHERE id = ? AND status = 'Draft'`,
            [approvedBy, id]
        );
        return Payroll.findById(id);
    },

    markPaid: async (id, paymentData) => {
        await db.query(
            `UPDATE payroll_records SET status = 'Paid', payment_date = ?, payment_method = ?, payment_reference = ?
             WHERE id = ? AND status = 'Approved'`,
            [paymentData.payment_date || new Date(), paymentData.payment_method || 'Bank Transfer',
            paymentData.payment_reference || null, id]
        );
        return Payroll.findById(id);
    },

    delete: async (id) => {
        const [[rec]] = await db.query(`SELECT status FROM payroll_records WHERE id = ?`, [id]);
        if (!rec) return false;
        if (rec.status !== 'Draft') throw new Error('Only Draft payrolls can be deleted');
        await db.query(`DELETE FROM payroll_allowances WHERE payroll_id = ?`, [id]);
        await db.query(`DELETE FROM payroll_deductions WHERE payroll_id = ?`, [id]);
        const [result] = await db.query(`DELETE FROM payroll_records WHERE id = ?`, [id]);
        return result.affectedRows > 0;
    },

    // ============================================================
    // STATS
    // ============================================================
    getStats: async (year) => {
        const currentYear = Number(year) || new Date().getFullYear();
        const currentMonth = new Date().getMonth() + 1;

        const [[overall]] = await db.query(
            `SELECT COUNT(*) as total_payrolls,
                    COALESCE(SUM(gross_salary), 0) as total_gross,
                    COALESCE(SUM(net_salary), 0) as total_net,
                    COALESCE(SUM(income_tax), 0) as total_tax,
                    COALESCE(SUM(pension_employee + pension_employer), 0) as total_pension
             FROM payroll_records WHERE pay_period_year = ?`, [currentYear]
        );

        const [[monthly]] = await db.query(
            `SELECT COALESCE(SUM(gross_salary), 0) as gross, COALESCE(SUM(net_salary), 0) as net,
                    COUNT(*) as count
             FROM payroll_records WHERE pay_period_month = ? AND pay_period_year = ?`,
            [currentMonth, currentYear]
        );

        const [byStatus] = await db.query(
            `SELECT status, COUNT(*) as count, COALESCE(SUM(net_salary), 0) as amount
             FROM payroll_records WHERE pay_period_year = ? GROUP BY status`, [currentYear]
        );

        const [monthlyTrend] = await db.query(
            `SELECT pay_period_month as month, COALESCE(SUM(gross_salary),0) as gross,
                    COALESCE(SUM(net_salary),0) as net, COUNT(*) as staff_count
             FROM payroll_records WHERE pay_period_year = ?
             GROUP BY pay_period_month ORDER BY pay_period_month`, [currentYear]
        );

        const [[staffWithSalary]] = await db.query(
            `SELECT COUNT(*) as count FROM staff_salary_structure ss
             LEFT JOIN staff s ON ss.staff_id = s.id WHERE s.status = 'Active'`
        );

        return { overall, monthly, byStatus, monthlyTrend, staffWithSalary: staffWithSalary.count, year: currentYear };
    }
};

module.exports = Payroll;
