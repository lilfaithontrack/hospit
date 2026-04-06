/**
 * Migration: Advanced Billing, Settings & Notifications
 * - Adds columns to bills table (vat_amount, vat_rate, currency, billing_type)
 * - Creates billing_credit_notes table
 * - Creates settings table (key-value store)
 * - Creates notifications table
 * - Seeds default settings and sample notifications
 */

const mysql = require('mysql2/promise');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'hospital_management'
};

async function migrate() {
    let connection;
    try {
        console.log('🔄 Connecting to database...');
        connection = await mysql.createConnection(dbConfig);
        console.log('✅ Connected\n');

        // ============================================================
        // 1. ENHANCE BILLS TABLE
        // ============================================================
        console.log('📋 Enhancing bills table...');
        const columnsToAdd = [
            { name: 'vat_rate', sql: "ALTER TABLE bills ADD COLUMN vat_rate DECIMAL(5,2) DEFAULT 15.00" },
            { name: 'vat_amount', sql: "ALTER TABLE bills ADD COLUMN vat_amount DECIMAL(12,2) DEFAULT 0" },
            { name: 'currency', sql: "ALTER TABLE bills ADD COLUMN currency VARCHAR(10) DEFAULT 'ETB'" },
            { name: 'billing_type', sql: "ALTER TABLE bills ADD COLUMN billing_type ENUM('OPD','IPD','Emergency','Laboratory','Pharmacy','Radiology','Surgery','General') DEFAULT 'General'" },
            { name: 'payment_deadline_days', sql: "ALTER TABLE bills ADD COLUMN payment_deadline_days INT DEFAULT 30" },
        ];

        for (const col of columnsToAdd) {
            try {
                await connection.query(col.sql);
                console.log(`  ✅ Added column: ${col.name}`);
            } catch (e) {
                if (e.code === 'ER_DUP_FIELDNAME') {
                    console.log(`  ⏭️  Column ${col.name} already exists`);
                } else {
                    throw e;
                }
            }
        }
        console.log('✅ Bills table enhanced\n');

        // ============================================================
        // 2. BILLING CREDIT NOTES TABLE
        // ============================================================
        console.log('📋 Creating billing_credit_notes table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS billing_credit_notes (
                id VARCHAR(36) PRIMARY KEY,
                credit_note_number VARCHAR(50) UNIQUE NOT NULL,
                bill_id VARCHAR(36) NOT NULL,
                patient_id VARCHAR(36),
                amount DECIMAL(12,2) NOT NULL,
                reason ENUM('Overcharge','Service Not Rendered','Insurance Adjustment','Duplicate Payment','Other') DEFAULT 'Other',
                description TEXT,
                status ENUM('Draft','Approved','Applied','Cancelled') DEFAULT 'Draft',
                approved_by VARCHAR(36),
                applied_at DATETIME,
                created_by VARCHAR(36),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (bill_id) REFERENCES bills(id) ON DELETE CASCADE
            )
        `);
        console.log('✅ billing_credit_notes table created\n');

        // ============================================================
        // 3. SETTINGS TABLE
        // ============================================================
        console.log('📋 Creating settings table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS settings (
                id VARCHAR(36) PRIMARY KEY,
                setting_key VARCHAR(100) UNIQUE NOT NULL,
                setting_value TEXT,
                category ENUM('hospital','billing','notifications','system','appearance') DEFAULT 'system',
                data_type ENUM('string','number','boolean','json') DEFAULT 'string',
                description VARCHAR(500),
                is_public BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ settings table created\n');

        // ============================================================
        // 4. NOTIFICATIONS TABLE
        // ============================================================
        console.log('📋 Creating notifications table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS notifications (
                id VARCHAR(36) PRIMARY KEY,
                title VARCHAR(200) NOT NULL,
                message TEXT NOT NULL,
                type ENUM('info','success','warning','error','critical') DEFAULT 'info',
                priority ENUM('low','medium','high','urgent') DEFAULT 'medium',
                module ENUM('billing','inventory','assets','feedback','emergency','pharmacy','appointment','lab','patient','system') DEFAULT 'system',
                reference_id VARCHAR(36),
                reference_type VARCHAR(50),
                user_id VARCHAR(36),
                is_read BOOLEAN DEFAULT FALSE,
                read_at DATETIME,
                is_global BOOLEAN DEFAULT FALSE,
                expires_at DATETIME,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ notifications table created\n');

        // ============================================================
        // 5. SEED DEFAULT SETTINGS
        // ============================================================
        console.log('🌱 Seeding default settings...');
        const { v4: uuidv4 } = require('uuid');

        const defaultSettings = [
            // Hospital Info
            { key: 'hospital_name', value: 'Tikur Anbessa Specialized Hospital', category: 'hospital', type: 'string', desc: 'Hospital name displayed across the system' },
            { key: 'hospital_address', value: 'Zambia St, Addis Ababa, Ethiopia', category: 'hospital', type: 'string', desc: 'Hospital physical address' },
            { key: 'hospital_phone', value: '+251 11 551 1211', category: 'hospital', type: 'string', desc: 'Main contact phone number' },
            { key: 'hospital_email', value: 'info@tikuranbessa.edu.et', category: 'hospital', type: 'string', desc: 'Main contact email' },
            { key: 'hospital_tin', value: '0000000000', category: 'hospital', type: 'string', desc: 'Tax Identification Number (TIN)' },
            { key: 'hospital_logo_url', value: '/logo.png', category: 'hospital', type: 'string', desc: 'Hospital logo URL' },

            // Billing Config
            { key: 'billing_vat_rate', value: '15', category: 'billing', type: 'number', desc: 'VAT rate percentage (Ethiopian standard: 15%)' },
            { key: 'billing_currency', value: 'ETB', category: 'billing', type: 'string', desc: 'Default currency code' },
            { key: 'billing_payment_deadline_days', value: '30', category: 'billing', type: 'number', desc: 'Default payment deadline in days' },
            { key: 'billing_enable_insurance', value: 'true', category: 'billing', type: 'boolean', desc: 'Enable insurance claims processing' },
            { key: 'billing_enable_vat', value: 'true', category: 'billing', type: 'boolean', desc: 'Apply VAT to bills' },
            { key: 'billing_auto_bill_number', value: 'true', category: 'billing', type: 'boolean', desc: 'Auto-generate bill numbers' },

            // Notification Config
            { key: 'notify_low_stock', value: 'true', category: 'notifications', type: 'boolean', desc: 'Alert when inventory items are below minimum stock' },
            { key: 'notify_maintenance_due', value: 'true', category: 'notifications', type: 'boolean', desc: 'Alert when asset maintenance is due' },
            { key: 'notify_new_feedback', value: 'true', category: 'notifications', type: 'boolean', desc: 'Alert when new patient feedback is submitted' },
            { key: 'notify_emergency', value: 'true', category: 'notifications', type: 'boolean', desc: 'Alert on new emergency cases' },
            { key: 'notify_overdue_bills', value: 'true', category: 'notifications', type: 'boolean', desc: 'Alert when bills are overdue' },
            { key: 'notify_new_appointment', value: 'true', category: 'notifications', type: 'boolean', desc: 'Alert on new appointment bookings' },

            // System
            { key: 'system_language', value: 'en', category: 'system', type: 'string', desc: 'System default language' },
            { key: 'system_timezone', value: 'Africa/Addis_Ababa', category: 'system', type: 'string', desc: 'System timezone' },
            { key: 'system_date_format', value: 'DD/MM/YYYY', category: 'system', type: 'string', desc: 'Date display format' },
        ];

        for (const s of defaultSettings) {
            const [existing] = await connection.query('SELECT id FROM settings WHERE setting_key = ?', [s.key]);
            if (existing.length === 0) {
                await connection.query(
                    `INSERT INTO settings (id, setting_key, setting_value, category, data_type, description, is_public) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [uuidv4(), s.key, s.value, s.category, s.type, s.desc, s.category === 'hospital']
                );
            }
        }
        console.log(`✅ Seeded ${defaultSettings.length} default settings\n`);

        // ============================================================
        // 6. SEED SAMPLE NOTIFICATIONS
        // ============================================================
        console.log('🌱 Seeding sample notifications...');
        const sampleNotifications = [
            { title: 'Low Stock Alert', message: 'N95 Face Masks stock is below minimum level (30 remaining)', type: 'warning', priority: 'high', module: 'inventory' },
            { title: 'Maintenance Due', message: 'Digital X-Ray Machine (AST-MED-001) maintenance is overdue', type: 'warning', priority: 'medium', module: 'assets' },
            { title: 'New Feedback', message: 'Patient submitted 5-star feedback for Emergency department', type: 'info', priority: 'low', module: 'feedback' },
            { title: 'Payment Received', message: 'Payment of ETB 15,000 received for Bill #BIL-0042', type: 'success', priority: 'medium', module: 'billing' },
            { title: 'Emergency Case', message: 'New critical emergency case registered — Trauma, Priority 1', type: 'critical', priority: 'urgent', module: 'emergency' },
            { title: 'Overdue Bill', message: 'Bill #BIL-0038 is 15 days overdue (ETB 25,000)', type: 'error', priority: 'high', module: 'billing' },
            { title: 'Appointment Tomorrow', message: '12 appointments scheduled for tomorrow across 5 departments', type: 'info', priority: 'low', module: 'appointment' },
            { title: 'Lab Results Ready', message: 'Blood panel results ready for Patient #P-0025', type: 'success', priority: 'medium', module: 'lab' },
        ];

        for (const n of sampleNotifications) {
            await connection.query(
                `INSERT INTO notifications (id, title, message, type, priority, module, is_global, created_at) VALUES (?, ?, ?, ?, ?, ?, TRUE, ?)`,
                [uuidv4(), n.title, n.message, n.type, n.priority, n.module, new Date(Date.now() - Math.random() * 86400000 * 7)]
            );
        }
        console.log(`✅ Seeded ${sampleNotifications.length} sample notifications\n`);

        console.log('🎉 Migration completed successfully!');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        if (error.sqlMessage) console.error('SQL:', error.sqlMessage);
    } finally {
        if (connection) await connection.end();
    }
}

migrate();
