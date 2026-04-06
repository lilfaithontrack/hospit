const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../.env' });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'hospital_management'
};

/*
    Query from Shift Model:
    SELECT s.*, 
            COALESCE(d.name, st.name, u.email) as staff_name, 
            COALESCE(d.specialization, st.role, 'Staff') as staff_role
        FROM shifts s
        JOIN users u ON s.staff_id = u.id
        LEFT JOIN doctors d ON s.staff_id = d.user_id
        LEFT JOIN staff st ON s.staff_id = st.user_id
        WHERE 1=1
*/

async function simulateFetch() {
    let connection;
    try {
        console.log('🔄 Connecting...');
        connection = await mysql.createConnection(dbConfig);
        console.log('✅ Connected');

        console.log('🔍 Executing FindAll Query...');
        const [rows] = await connection.query(`
             SELECT s.*, 
                    COALESCE(d.name, st.name, u.email) as staff_name, 
                    COALESCE(d.specialization, st.role, 'Staff') as staff_role
             FROM shifts s
             JOIN users u ON s.staff_id = u.id
             LEFT JOIN doctors d ON s.staff_id = d.user_id
             LEFT JOIN staff st ON s.staff_id = st.user_id
             ORDER BY s.created_at DESC
             LIMIT 5
        `);
        console.table(rows);

        if (rows.length === 0) {
            console.log('⚠️ No shifts found.');
            // Check raw count
            const [count] = await connection.query('SELECT COUNT(*) as c FROM shifts');
            console.log(`(Raw table count: ${count[0].c})`);
        } else {
            console.log('✅ Shifts found.');
            rows.forEach(r => {
                console.log(`Shift: ${r.id} | Staff: ${r.staff_name} (${r.staff_role}) | ID: ${r.staff_id}`);
            });
        }

    } catch (e) {
        console.error('❌ Error:', e);
    } finally {
        if (connection) await connection.end();
    }
}

simulateFetch();
