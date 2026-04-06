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

async function fixStaffUserLinks() {
    let connection;
    try {
        console.log('🔄 Connecting to database...');
        connection = await mysql.createConnection(dbConfig);
        console.log('✅ Connected');

        // Get staff without user_id
        const [staffMembers] = await connection.query('SELECT * FROM staff WHERE user_id IS NULL');
        console.log(`Found ${staffMembers.length} staff members without user_id.`);

        for (const staff of staffMembers) {
            console.log(`Processing staff: ${staff.name} (${staff.email || 'No Email'})`);

            try {
                let userId = null;
                // Check email
                if (staff.email) {
                    const [users] = await connection.query('SELECT id FROM users WHERE email = ?', [staff.email]);
                    if (users.length > 0) userId = users[0].id;
                }

                if (!userId) {
                    console.log(`   Creating new user...`);
                    userId = uuidv4();
                    const tempPassword = await bcrypt.hash('password123', 10);
                    // Use a unique email if staff has none
                    const email = staff.email || `${staff.name.replace(/\s+/g, '.').replace(/[^a-zA-Z0-9.]/g, '').toLowerCase()}.${Date.now()}@hospital.local`;

                    // Insert into users (id, email, password_hash, is_active)
                    await connection.query(
                        'INSERT INTO users (id, email, password_hash, is_active) VALUES (?, ?, ?, ?)',
                        [userId, email, tempPassword, true]
                    );
                    console.log(`   Created user: ${userId} (${email})`);

                    // Insert into user_roles
                    let userRole = 'staff';
                    if (staff.role && staff.role.toLowerCase().includes('nurse')) userRole = 'nurse';
                    if (staff.role && staff.role.toLowerCase().includes('doctor')) userRole = 'doctor';

                    await connection.query('INSERT IGNORE INTO user_roles (user_id, role) VALUES (?, ?)', [userId, userRole]);
                }

                await connection.query('UPDATE staff SET user_id = ? WHERE id = ?', [userId, staff.id]);
                console.log(`   ✅ Linked staff to user ${userId}`);

            } catch (innerError) {
                console.error(`   ❌ Failed to process ${staff.name}:`, innerError.message);
            }
        }

        console.log('🎉 All staff links fixed.');

    } catch (error) {
        console.error('❌ Global Error:', error);
    } finally {
        if (connection) await connection.end();
    }
}

fixStaffUserLinks();
