
const db = require('../config/db.config');

async function advancedMedicalSchemaMigration() {
    try {
        console.log('Starting Advanced Medical Schema Migration...');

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

        // 1. Emergency Cases (Triage & Advanced)
        console.log('\n--- Migrating Emergency Cases ---');
        await addColumn('emergency_cases', 'triage_score', 'INT NULL COMMENT "1-5 score"');
        await addColumn('emergency_cases', 'triage_notes', 'TEXT NULL');
        await addColumn('emergency_cases', 'primary_survey', 'JSON NULL COMMENT "Airway, Breathing, Circulation"');
        await addColumn('emergency_cases', 'procedures_performed', 'JSON NULL');
        await addColumn('emergency_cases', 'disposition_type', "ENUM('Admit', 'Discharge', 'Transfer', 'Death', 'LAMA') NULL");
        await addColumn('emergency_cases', 'disposition_notes', 'TEXT NULL');

        // 2. ICU Patients (Critical Care)
        console.log('\n--- Migrating ICU Patients ---');
        await addColumn('icu_patients', 'apache_ii_score', 'INT NULL');
        await addColumn('icu_patients', 'sofa_score', 'INT NULL');
        await addColumn('icu_patients', 'rass_score', 'INT NULL COMMENT "Sedation Score"');
        await addColumn('icu_patients', 'central_line_days', 'INT DEFAULT 0');
        await addColumn('icu_patients', 'arterial_line_days', 'INT DEFAULT 0');
        await addColumn('icu_patients', 'foley_catheter_days', 'INT DEFAULT 0');
        await addColumn('icu_patients', 'daily_intake', 'FLOAT NULL COMMENT "mL"');
        await addColumn('icu_patients', 'daily_output', 'FLOAT NULL COMMENT "mL"');
        await addColumn('icu_patients', 'fluid_balance', 'FLOAT NULL COMMENT "mL"');

        // 3. Surgeries (Safety & Timeline)
        console.log('\n--- Migrating Surgeries ---');
        await addColumn('surgeries', 'who_checklist_completed', 'JSON NULL COMMENT "Sign In, Time Out, Sign Out"');
        await addColumn('surgeries', 'anesthesia_start_time', 'DATETIME NULL');
        await addColumn('surgeries', 'incision_time', 'DATETIME NULL');
        await addColumn('surgeries', 'closure_time', 'DATETIME NULL');
        await addColumn('surgeries', 'anesthesia_end_time', 'DATETIME NULL');
        await addColumn('surgeries', 'aldrete_score', 'INT NULL COMMENT "Post-op Recovery Score"');
        await addColumn('surgeries', 'implants_used', 'JSON NULL');

        // 4. Ambulances (Fleet & Service)
        console.log('\n--- Migrating Ambulances ---');
        await addColumn('ambulances', 'service_level', "ENUM('BLS', 'ALS', 'MICU', 'Transport') DEFAULT 'BLS'");
        await addColumn('ambulances', 'oxygen_cylinder_status', "ENUM('Full', 'Half', 'Empty', 'Refill Needed') NULL");
        await addColumn('ambulances', 'suction_unit_status', "ENUM('Functional', 'Malfunctioning', 'Missing') NULL");
        await addColumn('ambulances', 'defibrillator_status', "ENUM('Functional', 'Malfunctioning', 'Missing', 'N/A') NULL");
        await addColumn('ambulances', 'last_service_date', 'DATE NULL');
        await addColumn('ambulances', 'next_service_due', 'DATE NULL');

        console.log('\n🎉 Advanced Medical Schema Migration Completed Successfully.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

advancedMedicalSchemaMigration();
