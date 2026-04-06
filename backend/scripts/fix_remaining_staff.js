const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config({ path: '../.env' });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'hospital_management'
};

async function fixRemaining() {
    let connection;
    try {
        console.log('🔄 Connecting...');
        connection = await mysql.createConnection(dbConfig);
        console.log('✅ Connected');

        // Check columns to be safe
        let hasRole = false;
        try {
            const [cols] = await connection.query("SHOW COLUMNS FROM users LIKE 'role'");
            if (cols.length > 0) hasRole = true;
        } catch (e) { }

        const [staffMembers] = await connection.query('SELECT * FROM staff WHERE user_id IS NULL');
        console.log(`Found ${staffMembers.length} remaining unlinked staff.`);

        if (staffMembers.length === 0) return;

        const tempPassword = await bcrypt.hash('password123', 10);

        for (const staff of staffMembers) {
            console.log(`Processing: ${staff.name}`);

            // Generate a clean email if missing
            // Remove all non-alphanumeric chars for username part
            const cleanName = staff.name.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
            const email = staff.email || `user.${cleanName}.${Date.now()}@hospital.local`;
            const userId = uuidv4();

            console.log(`   Creating User: ${userId} / ${email}`);

            try {
                // Insert User - Only using standard columns we verified
                let query = 'INSERT INTO users (id, email, password_hash, is_active';
                let values = [userId, email, tempPassword, 1];
                let placeholders = '?, ?, ?, ?';

                if (hasRole) {
                    query += ', role';
                    values.push('staff');
                    placeholders += ', ?';
                }
                query += `) VALUES (${placeholders})`;

                await connection.query(query, values);

                // Insert Role
                let role = 'staff';
                if (staff.role && staff.role.toLowerCase().includes('nurse')) role = 'nurse';
                if (staff.role && staff.role.toLowerCase().includes('doctor')) role = 'doctor';

                await connection.query('INSERT IGNORE INTO user_roles (user_id, role) VALUES (?, ?)', [userId, role]);

                // Update Staff
                await connection.query('UPDATE staff SET user_id = ? WHERE id = ?', [userId, staff.id]);
                console.log(`   ✅ Fixed ${staff.name}`);

            } catch (err) {
                console.error(`   ❌ Failed: ${err.message}`);
            }
        }

    } catch (e) {
        console.error(e);
    } finally {
        if (connection) await connection.end();
    }
}

fixRemaining();
