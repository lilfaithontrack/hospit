const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../.env' });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'hospital_management',
    multipleStatements: true
};

async function resetShiftsTable() {
    let connection;
    try {
        console.log('🔄 Connecting to database...');
        connection = await mysql.createConnection(dbConfig);
        console.log('✅ Connected');

        console.log('🔄 Dropping shifts table...');
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');
        await connection.query('DROP TABLE IF EXISTS shifts');
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');
        console.log('✅ Shifts table dropped');

        const schema = `
            CREATE TABLE shifts (
                id VARCHAR(36) PRIMARY KEY,
                staff_id VARCHAR(36) NOT NULL,
                shift_type ENUM('Morning', 'Afternoon', 'Night', 'Rotating') NOT NULL,
                start_time TIME NOT NULL,
                end_time TIME NOT NULL,
                shift_date DATE NOT NULL,
                status ENUM('Scheduled', 'Completed', 'Absent', 'Swapped') DEFAULT 'Scheduled',
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (staff_id) REFERENCES users(id) ON DELETE CASCADE,
                INDEX idx_staff_date (staff_id, shift_date),
                INDEX idx_date_type (shift_date, shift_type)
            );
        `;

        console.log('🔄 Creating new shifts table...');
        await connection.query(schema);
        console.log('✅ Shifts table created referencing users(id)');

        // Check constraints immediately
        const [constraints] = await connection.query(`
            SELECT REFERENCED_TABLE_NAME 
            FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
            WHERE TABLE_NAME = 'shifts' AND REFERENCED_TABLE_NAME IS NOT NULL
        `);
        console.log('🔍 Constraints check:', constraints);

    } catch (error) {
        console.error('❌ Failed:', error);
    } finally {
        if (connection) await connection.end();
    }
}

resetShiftsTable();
