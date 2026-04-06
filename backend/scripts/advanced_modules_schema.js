
const db = require('../config/db.config');

async function advancedModulesMigration() {
    try {
        console.log('Starting Advanced Medical Modules Schema Migration...');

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

        console.log('\n--- Migrating Radiology Orders ---');
        await addColumn('radiology_orders', 'modality', "ENUM('X-Ray', 'CT', 'MRI', 'Ultrasound', 'PET', 'Fluoroscopy', 'Mammography', 'Other') DEFAULT 'X-Ray'");
        await addColumn('radiology_orders', 'contrast_info', 'JSON NULL'); // For contrast type, volume, route
        await addColumn('radiology_orders', 'dicom_metadata', 'JSON NULL');
        await addColumn('radiology_orders', 'image_paths', 'JSON NULL'); // Array of paths (original, webp, thumbnail)

        console.log('\n--- Migrating Lab Tests ---');
        await addColumn('lab_tests', 'specimen_info', 'JSON NULL'); // type, collection_site, method
        await addColumn('lab_tests', 'reference_ranges', 'JSON NULL'); // min, max, unit for numeric results
        await addColumn('lab_tests', 'units', 'VARCHAR(50) NULL');
        await addColumn('lab_tests', 'critical_flag', 'BOOLEAN DEFAULT FALSE');

        console.log('\n--- Migrating Blood Inventory ---');
        await addColumn('blood_inventory', 'storage_location', 'VARCHAR(100) NULL');
        await addColumn('blood_inventory', 'component_type', "ENUM('Whole Blood', 'Packed Red Blood Cells', 'Plasma', 'Platelets', 'Cryoprecipitate') DEFAULT 'Whole Blood'");

        console.log('\n--- Migrating Blood Requests ---');
        await addColumn('blood_requests', 'cross_match_details', 'JSON NULL'); // compatibility test results

        console.log('\n🎉 Advanced Medical Modules Migration Completed Successfully.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

advancedModulesMigration();
