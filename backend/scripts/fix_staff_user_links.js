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

        if (staffMembers.length === 0) {
            console.log('✅ All staff members have user_id.');
            return;
        }

        for (const staff of staffMembers) {
            console.log(`Processing staff: ${staff.name} (${staff.email || 'No Email'})`);

            let userId = null;

            // 1. Check if user exists by email
            if (staff.email) {
                const [users] = await connection.query('SELECT id FROM users WHERE email = ?', [staff.email]);
                if (users.length > 0) {
                    userId = users[0].id;
                    console.log(`   Found existing user by email: ${userId}`);
                }
            }

            // 2. Check if user exists by matching name (fuzzy match or exact)
            if (!userId) {
                // Try exact name match
                const [usersByName] = await connection.query('SELECT id FROM users WHERE name = ?', [staff.name]);
                if (usersByName.length > 0) {
                    userId = usersByName[0].id;
                    console.log(`   Found existing user by name: ${userId}`);
                }
            }

            // 3. If no user found, create one
            if (!userId) {
                console.log(`   Creating new user for ${staff.name}...`);
                userId = uuidv4();
                const tempPassword = await bcrypt.hash('password123', 10);
                const email = staff.email || `${staff.name.replace(/\s+/g, '.').toLowerCase()}@hospital.local`;

                await connection.query(
                    'INSERT INTO users (id, name, email, password, role, status) VALUES (?, ?, ?, ?, ?, ?)',
                    [userId, staff.name, email, tempPassword, 'staff', 'Active'] // Defaulting to 'staff' role in users table
                );
                console.log(`   Created user: ${userId} (${email})`);

                // Add role in user_roles table
                // Map staff role to user role
                let userRole = 'staff';
                if (staff.role && staff.role.toLowerCase().includes('nurse')) userRole = 'nurse';
                if (staff.role && staff.role.toLowerCase().includes('doctor')) userRole = 'doctor';
                if (staff.role && staff.role.toLowerCase().includes('admin')) userRole = 'admin';

                await connection.query(
                    'INSERT INTO user_roles (user_id, role) VALUES (?, ?)',
                    [userId, userRole]
                );
                console.log(`   Assigned role: ${userRole}`);
            }

            // 4. Update staff record with user_id
            await connection.query('UPDATE staff SET user_id = ? WHERE id = ?', [userId, staff.id]);
            console.log(`   ✅ Linked staff ${staff.id} to user ${userId}`);
        }

        console.log('🎉 All staff links fixed.');

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        if (connection) await connection.end();
    }
}

fixStaffUserLinks();
