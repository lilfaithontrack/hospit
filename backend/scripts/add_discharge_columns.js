
const db = require('../config/db.config');

async function addDischargeColumns() {
    try {
        console.log('Checking for discharge columns in ipd_admissions table...');

        // Helper to check if column exists
        const checkColumn = async (columnName) => {
            const [rows] = await db.query(`
        SELECT COLUMN_NAME 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'ipd_admissions' AND COLUMN_NAME = ?
      `, [process.env.DB_NAME, columnName]);
            return rows.length > 0;
        };

        const columnsToAdd = [
            { name: 'actual_discharge_date', type: 'DATETIME NULL' },
            { name: 'discharge_type', type: "ENUM('Normal', 'Death', 'Referred', 'LAMA') DEFAULT 'Normal'" },
            { name: 'discharge_summary', type: 'TEXT NULL' }
        ];

        for (const col of columnsToAdd) {
            const exists = await checkColumn(col.name);
            if (!exists) {
                console.log(`Adding column: ${col.name}...`);
                await db.query(`ALTER TABLE ipd_admissions ADD COLUMN ${col.name} ${col.type}`);
                console.log(`Column ${col.name} added successfully.`);
            } else {
                console.log(`Column ${col.name} already exists.`);
            }
        }

        console.log('Migration completed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

addDischargeColumns();
