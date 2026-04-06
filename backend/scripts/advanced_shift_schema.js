const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../.env' }); // Adjust path if necessary

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'hospital_management',
    multipleStatements: true
};

async function createShiftSchema() {
    let connection;
    try {
        console.log('🔄 Connecting to database...');
        connection = await mysql.createConnection(dbConfig);
        console.log('✅ Connected to database');

        const schema = `
            -- Create Shifts Table
            CREATE TABLE IF NOT EXISTS shifts (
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

            -- Add bio column to doctors if not exists (checking first to avoid errors)
            -- Note: We can't use IF NOT EXISTS for ADD COLUMN directly in standard MySQL in a simple way without a procedure, 
            -- but for this script we will try to add it and catch the error if it exists, or just leave it for now as shifts are priority.
        `;

        console.log('🔄 Executing schema migration...');
        await connection.query(schema);
        console.log('✅ Shifts table created successfully');

        // Optional: Seed some initial shifts for testing
        console.log('🌱 Seeding initial shift data...');

        // Get some staff users (Role: Nurse or Doctor)
        const [staff] = await connection.query(`
            SELECT u.id 
            FROM users u
            JOIN user_roles ur ON u.id = ur.user_id
            WHERE ur.role IN ('nurse', 'doctor') 
            LIMIT 5
        `);

        if (staff.length > 0) {
            const today = new Date().toISOString().split('T')[0];
            const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

            for (const user of staff) {
                // Assign a morning shift for today
                await connection.query(`
                    INSERT IGNORE INTO shifts (id, staff_id, shift_type, start_time, end_time, shift_date, status)
                    VALUES (UUID(), ?, 'Morning', '08:00:00', '16:00:00', ?, 'Scheduled')
                `, [user.id, today]);

                // Assign an afternoon shift for tomorrow
                await connection.query(`
                    INSERT IGNORE INTO shifts (id, staff_id, shift_type, start_time, end_time, shift_date, status)
                    VALUES (UUID(), ?, 'Afternoon', '16:00:00', '00:00:00', ?, 'Scheduled')
                `, [user.id, tomorrow]);
            }
            console.log('✅ Initial shifts seeded');
        } else {
            console.log('⚠️ No staff found to seed shifts');
        }

    } catch (error) {
        console.error('❌ Schema creation failed:', error);
    } finally {
        if (connection) await connection.end();
    }
}

createShiftSchema();
