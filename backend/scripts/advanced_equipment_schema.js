
const db = require('../config/db.config');

async function advancedEquipmentSchema() {
    try {
        console.log('Starting Advanced Equipment Schema Migration...');

        // Helper to check if table exists
        const checkTable = async (tableName) => {
            const [rows] = await db.query(`
                SELECT TABLE_NAME 
                FROM INFORMATION_SCHEMA.TABLES 
                WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
            `, [process.env.DB_NAME, tableName]);
            return rows.length > 0;
        };

        // Create medical_equipment table
        const tableExists = await checkTable('medical_equipment');
        if (!tableExists) {
            console.log('Creating medical_equipment table...');
            await db.query(`
                CREATE TABLE medical_equipment (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(100) NOT NULL,
                    type VARCHAR(50) NOT NULL COMMENT 'Radiology, Lab, Operation Theater, General',
                    status ENUM('Operational', 'Maintenance', 'Broken', 'Decommissioned') DEFAULT 'Operational',
                    location VARCHAR(100) NULL,
                    serial_number VARCHAR(100) NULL,
                    manufacturer VARCHAR(100) NULL,
                    purchase_date DATE NULL,
                    last_maintenance_date DATE NULL,
                    next_maintenance_due DATE NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
                )
            `);
            console.log('✅ medical_equipment table created.');

            // Seed initial data
            console.log('Seeding initial equipment data...');
            const initialData = [
                ['X-Ray Machine A', 'Radiology', 'Operational', 'Room 101', 'XR-2023-001'],
                ['CT Scanner Gen 3', 'Radiology', 'Operational', 'Room 102', 'CT-2022-045'],
                ['MRI Scanner 1.5T', 'Radiology', 'Maintenance', 'Room 103', 'MRI-2021-089'],
                ['Ultrasound Portable', 'Radiology', 'Operational', 'ER', 'US-2023-112'],
                ['Hematology Analyzer', 'Lab', 'Operational', 'Lab Main', 'HEM-2023-002']
            ];

            for (const item of initialData) {
                await db.query(`
                    INSERT INTO medical_equipment (name, type, status, location, serial_number)
                    VALUES (?, ?, ?, ?, ?)
                `, item);
            }
            console.log('✅ Initial equipment data seeded.');

        } else {
            console.log('ℹ️ medical_equipment table already exists.');
        }

        console.log('\n🎉 Equipment Schema Migration Completed Successfully.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

advancedEquipmentSchema();
