const db = require('../config/db.config');

const runMigration = async () => {
    try {
        const alterations = [
            "ADD COLUMN IF NOT EXISTS emergency_contact_name VARCHAR(255) NULL",
            "ADD COLUMN IF NOT EXISTS emergency_contact_phone VARCHAR(20) NULL",
            "ADD COLUMN IF NOT EXISTS emergency_contact_relation VARCHAR(50) NULL",
            "ADD COLUMN IF NOT EXISTS height VARCHAR(10) NULL",
            "ADD COLUMN IF NOT EXISTS weight VARCHAR(10) NULL",
            "ADD COLUMN IF NOT EXISTS bp VARCHAR(20) NULL",
            "ADD COLUMN IF NOT EXISTS pulse VARCHAR(10) NULL",
            "ADD COLUMN IF NOT EXISTS temperature VARCHAR(10) NULL",
            "ADD COLUMN IF NOT EXISTS spo2 VARCHAR(10) NULL"
        ];

        for (const alteration of alterations) {
            await db.query(`ALTER TABLE ipd_admissions ${alteration}`);
            console.log(`Executed: ${alteration}`);
        }

        console.log('IPD Schema Migration completed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
};

runMigration();
