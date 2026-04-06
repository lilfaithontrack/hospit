const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../.env' });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'hospital_management'
};

async function checkStaffUserIds() {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        const [rows] = await connection.query('SELECT id, name, user_id FROM staff');
        console.table(rows);

        const missing = rows.filter(r => !r.user_id);
        if (missing.length > 0) {
            console.log("WARNING: Some staff members do not have user_id!");
        } else {
            console.log("All staff members have user_id.");
        }
    } catch (e) {
        console.error(e);
    } finally {
        if (connection) await connection.end();
    }
}

checkStaffUserIds();
