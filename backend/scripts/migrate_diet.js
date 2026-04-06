
const fs = require('fs');
const path = require('path');
const db = require('../config/db.config');

const runMigration = async () => {
    try {
        console.log('Reading SQL file...');
        const sqlPath = path.join(__dirname, '../sql/create_diet_table.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        console.log('Executing SQL migration...');
        // Split by semicolon to handle multiple statements if any, though our file is single statement
        const statements = sql.split(';').filter(stmt => stmt.trim().length > 0);

        for (const statement of statements) {
            await db.query(statement);
        }

        console.log('✅ Migration completed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
};

runMigration();
