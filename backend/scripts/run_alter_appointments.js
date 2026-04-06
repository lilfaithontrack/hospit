
const fs = require('fs');
const path = require('path');
const db = require('../config/db.config');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const runMigration = async () => {
    try {
        console.log('Starting migration...');
        const sqlPath = path.join(__dirname, '../sql/alter_appointments_table.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        // Split by semicolon and filter empty statements
        const queries = sql.split(';').filter(query => query.trim().length > 0);

        const connection = await db.pool.getConnection();

        try {
            await connection.beginTransaction();

            for (const query of queries) {
                if (query.trim()) {
                    console.log(`Executing: ${query.substring(0, 50)}...`);
                    await connection.query(query);
                }
            }

            await connection.commit();
            console.log('✅ Migration executed successfully.');
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
};

runMigration();
