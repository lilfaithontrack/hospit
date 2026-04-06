
const db = require('../config/db.config');

async function advancedAmbulanceRequestMigration() {
    try {
        console.log('Starting Advanced Ambulance Request Schema Migration...');

        // Helper to check if column exists
        const checkColumn = async (tableName, columnName) => {
            const [rows] = await db.query(`
        SELECT COLUMN_NAME 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?
      `, [process.env.DB_NAME, tableName, columnName]);
            return rows.length > 0;
        };

        // Helper to add column if not exists
        const addColumn = async (tableName, colName, colType) => {
            const exists = await checkColumn(tableName, colName);
            if (!exists) {
                console.log(`Adding ${colName} to ${tableName}...`);
                await db.query(`ALTER TABLE ${tableName} ADD COLUMN ${colName} ${colType}`);
                console.log(`✅ ${colName} added.`);
            } else {
                console.log(`ℹ️ ${colName} already exists in ${tableName}.`);
            }
        };

        console.log('\n--- Migrating Ambulance Requests ---');

        await addColumn('ambulance_requests', 'requester_name', 'VARCHAR(255) NULL');
        await addColumn('ambulance_requests', 'requester_phone', 'VARCHAR(20) NULL');
        await addColumn('ambulance_requests', 'patient_name', 'VARCHAR(255) NULL COMMENT "For non-registered patients"');
        await addColumn('ambulance_requests', 'patient_gender', "ENUM('Male', 'Female', 'Other') NULL");
        await addColumn('ambulance_requests', 'patient_age', 'INT NULL');
        await addColumn('ambulance_requests', 'priority', "ENUM('Critical', 'Urgent', 'Normal') DEFAULT 'Normal'");
        await addColumn('ambulance_requests', 'service_type', "ENUM('Emergency', 'Transport', 'Event') DEFAULT 'Emergency'");
        await addColumn('ambulance_requests', 'is_public_request', 'BOOLEAN DEFAULT FALSE');

        console.log('\n🎉 Advanced Ambulance Request Migration Completed Successfully.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

advancedAmbulanceRequestMigration();
