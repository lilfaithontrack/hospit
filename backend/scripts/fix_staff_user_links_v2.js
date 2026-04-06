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

        // Check if users table has role column
        let hasRoleColumn = false;
        try {
            const [cols] = await connection.query("SHOW COLUMNS FROM users LIKE 'role'");
            if (cols.length > 0) hasRoleColumn = true;
            console.log(`ℹ️ Users table has 'role' column: ${hasRoleColumn}`);
        } catch (e) {
            console.log("Could not check columns:", e.message);
        }

        const [staffMembers] = await connection.query('SELECT * FROM staff WHERE user_id IS NULL');
        console.log(`Found ${staffMembers.length} staff members without user_id.`);

        for (const staff of staffMembers) {
            console.log(`Processing staff: ${staff.name}`);

            try {
                let userId = null;
                // Check email
                if (staff.email) {
                    const [users] = await connection.query('SELECT id FROM users WHERE email = ?', [staff.email]);
                    if (users.length > 0) userId = users[0].id;
                }

                // Check name
                if (!userId) {
                    const [usersByName] = await connection.query('SELECT id FROM users WHERE name = ?', [staff.name]);
                    if (usersByName.length > 0) userId = usersByName[0].id;
                }

                if (!userId) {
                    console.log(`   Creating new user...`);
                    userId = uuidv4();
                    const tempPassword = await bcrypt.hash('password123', 10);
                    const email = staff.email || `${staff.name.replace(/\s+/g, '.').replace(/[^a-zA-Z0-9.]/g, '').toLowerCase()}@hospital.local`;

                    // Construct INSERT query based on schema
                    let insertQuery = 'INSERT INTO users (id, name, email, password, status';
                    let insertValues = [userId, staff.name, email, tempPassword, 'Active'];
                    let placeholders = '?, ?, ?, ?, ?';

                    if (hasRoleColumn) {
                        insertQuery += ', role';
                        insertValues.push('staff');
                        placeholders += ', ?';
                    }
                    insertQuery += `) VALUES (${placeholders})`;

                    await connection.query(insertQuery, insertValues);
                    console.log(`   Created user: ${userId}`);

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

    } catch (error) {
        console.error('❌ Global Error:', error);
    } finally {
        if (connection) await connection.end();
    }
}

fixStaffUserLinks();
