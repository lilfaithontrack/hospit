const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../.env' });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'hospital_management'
};

async function inspect() {
    try {
        const conn = await mysql.createConnection(dbConfig);

        console.log("--- Table: staff ---");
        const [staffDesc] = await conn.query("DESCRIBE staff");
        console.table(staffDesc);

        console.log("--- Table: shifts ---");
        try {
            const [shiftsDesc] = await conn.query("DESCRIBE shifts");
            console.table(shiftsDesc);

            // Check FK constraints
            const [constraints] = await conn.query(`
                SELECT 
                    TABLE_NAME, 
                    COLUMN_NAME, 
                    CONSTRAINT_NAME, 
                    REFERENCED_TABLE_NAME, 
                    REFERENCED_COLUMN_NAME
                FROM
                    INFORMATION_SCHEMA.KEY_COLUMN_USAGE
                WHERE
                    REFERENCED_TABLE_SCHEMA = '${dbConfig.database}' AND
                    TABLE_NAME = 'shifts';
            `);
            console.log("--- Constraints on shifts ---");
            console.table(constraints);

        } catch (e) {
            console.log("Shifts table might not exist:", e.message);
        }

        await conn.end();
    } catch (e) {
        console.error(e);
    }
}

inspect();
