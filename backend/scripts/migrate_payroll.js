/**
 * Payroll Migration Script
 * Creates all tables required for Staff Payroll & Payment module
 */
const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'hospital_ms',
    multipleStatements: true
};

async function migrate() {
    let connection;
    try {
        console.log('🔄 Connecting to database...');
        connection = await mysql.createConnection(dbConfig);
        console.log('✅ Connected\n');

        // ------------------------------------------------
        // 1. PAYROLL RECORDS (monthly payslip per staff)
        // ------------------------------------------------
        console.log('📋 Creating payroll_records table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS payroll_records (
                id VARCHAR(36) PRIMARY KEY,
                payroll_number VARCHAR(50) UNIQUE NOT NULL,
                staff_id VARCHAR(36) NOT NULL,
                pay_period_month INT NOT NULL COMMENT '1-12',
                pay_period_year INT NOT NULL,
                basic_salary DECIMAL(12,2) NOT NULL DEFAULT 0,
                housing_allowance DECIMAL(12,2) DEFAULT 0,
                transport_allowance DECIMAL(12,2) DEFAULT 0,
                medical_allowance DECIMAL(12,2) DEFAULT 0,
                other_allowances DECIMAL(12,2) DEFAULT 0,
                total_allowances DECIMAL(12,2) DEFAULT 0,
                income_tax DECIMAL(12,2) DEFAULT 0,
                pension_employee DECIMAL(12,2) DEFAULT 0 COMMENT '7% employee pension',
                pension_employer DECIMAL(12,2) DEFAULT 0 COMMENT '11% employer pension',
                other_deductions DECIMAL(12,2) DEFAULT 0,
                total_deductions DECIMAL(12,2) DEFAULT 0,
                gross_salary DECIMAL(12,2) DEFAULT 0,
                net_salary DECIMAL(12,2) DEFAULT 0,
                overtime_hours DECIMAL(6,2) DEFAULT 0,
                overtime_amount DECIMAL(12,2) DEFAULT 0,
                working_days INT DEFAULT 26,
                absent_days INT DEFAULT 0,
                leave_days INT DEFAULT 0,
                status ENUM('Draft','Approved','Paid','Cancelled') DEFAULT 'Draft',
                payment_method ENUM('Bank Transfer','Cash','Cheque','Mobile Money') DEFAULT 'Bank Transfer',
                bank_name VARCHAR(100),
                account_number VARCHAR(100),
                payment_date DATE,
                payment_reference VARCHAR(100),
                notes TEXT,
                created_by VARCHAR(36),
                approved_by VARCHAR(36),
                approved_at DATETIME,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                UNIQUE KEY unique_staff_period (staff_id, pay_period_month, pay_period_year),
                INDEX idx_staff_id (staff_id),
                INDEX idx_period (pay_period_year, pay_period_month),
                INDEX idx_status (status)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        `);
        console.log('  ✅ payroll_records');

        // ------------------------------------------------
        // 2. PAYROLL ALLOWANCES (line items)
        // ------------------------------------------------
        console.log('📋 Creating payroll_allowances table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS payroll_allowances (
                id VARCHAR(36) PRIMARY KEY,
                payroll_id VARCHAR(36) NOT NULL,
                name VARCHAR(100) NOT NULL,
                amount DECIMAL(12,2) NOT NULL DEFAULT 0,
                is_taxable BOOLEAN DEFAULT FALSE,
                notes VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_payroll_id (payroll_id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        `);
        console.log('  ✅ payroll_allowances');

        // ------------------------------------------------
        // 3. PAYROLL DEDUCTIONS (line items)
        // ------------------------------------------------
        console.log('📋 Creating payroll_deductions table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS payroll_deductions (
                id VARCHAR(36) PRIMARY KEY,
                payroll_id VARCHAR(36) NOT NULL,
                name VARCHAR(100) NOT NULL,
                amount DECIMAL(12,2) NOT NULL DEFAULT 0,
                deduction_type ENUM('Tax','Pension','Loan','Advance','Absent','Other') DEFAULT 'Other',
                notes VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_payroll_id (payroll_id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        `);
        console.log('  ✅ payroll_deductions');

        // ------------------------------------------------
        // 4. STAFF SALARY STRUCTURE (base config per staff)
        // ------------------------------------------------
        console.log('📋 Creating staff_salary_structure table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS staff_salary_structure (
                id VARCHAR(36) PRIMARY KEY,
                staff_id VARCHAR(36) NOT NULL UNIQUE,
                basic_salary DECIMAL(12,2) NOT NULL DEFAULT 0,
                housing_allowance DECIMAL(12,2) DEFAULT 0,
                transport_allowance DECIMAL(12,2) DEFAULT 0,
                medical_allowance DECIMAL(12,2) DEFAULT 0,
                bank_name VARCHAR(100),
                account_number VARCHAR(100),
                account_name VARCHAR(150),
                effective_date DATE,
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_staff_id (staff_id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        `);
        console.log('  ✅ staff_salary_structure');

        // ------------------------------------------------
        // 5. PAYROLL PAYMENTS (batch payment records)
        // ------------------------------------------------
        console.log('📋 Creating payroll_payments table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS payroll_payments (
                id VARCHAR(36) PRIMARY KEY,
                payment_batch_number VARCHAR(50) UNIQUE NOT NULL,
                pay_period_month INT NOT NULL,
                pay_period_year INT NOT NULL,
                total_staff INT DEFAULT 0,
                total_amount DECIMAL(14,2) DEFAULT 0,
                payment_method ENUM('Bank Transfer','Cash','Cheque','Mobile Money') DEFAULT 'Bank Transfer',
                payment_date DATE,
                status ENUM('Pending','Processing','Completed','Failed') DEFAULT 'Pending',
                notes TEXT,
                created_by VARCHAR(36),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        `);
        console.log('  ✅ payroll_payments\n');

        console.log('🎉 Payroll migration completed successfully!');
        console.log('\nTables created:');
        console.log('  - payroll_records');
        console.log('  - payroll_allowances');
        console.log('  - payroll_deductions');
        console.log('  - staff_salary_structure');
        console.log('  - payroll_payments');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        if (error.sqlMessage) console.error('SQL:', error.sqlMessage);
        process.exit(1);
    } finally {
        if (connection) await connection.end();
    }
}

migrate();
