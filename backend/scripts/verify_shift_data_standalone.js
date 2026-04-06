const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../.env' });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'hospital_management'
};

const Shift = require('../models/shift.model');

// Mock list of db.query usage in Shift model dependent on 'db' module which we aren't using here directly
// The Shift model imports '../config/db.config' which exports a pool.
// We need to make sure the process env is set BEFORE the model is required if the model uses process.env at top level.
// However, the model requires ../config/db.config. Let's see if we can just set the env vars and let it work.

async function run() {
    try {
        console.log("DB Config:", { ...dbConfig, password: '***' });

        // We'll use the model directly. Since we set the env vars above (dotenv), 
        // the db.config.js should pick them up when Shift model requires it.

        const today = new Date().toISOString().split('T')[0];
        console.log(`Fetching shifts for today: ${today}`);

        const shifts = await Shift.findAll({ start_date: today, end_date: today });
        console.log(`Found ${shifts.length} shifts.`);

        if (shifts.length > 0) {
            console.log("First shift data:", JSON.stringify(shifts[0], null, 2));
            if (!shifts[0].staff_name) {
                console.error("ERROR: staff_name is missing!");
            } else {
                console.log("SUCCESS: staff_name is present:", shifts[0].staff_name);
            }
        } else {
            console.log("No shifts found. Creating a test shift...");
            // Need a db connection to find a user first
            const conn = await mysql.createConnection(dbConfig);
            const [users] = await conn.query("SELECT id FROM users LIMIT 1");
            await conn.end();

            if (users.length > 0) {
                const newShift = await Shift.create({
                    staff_id: users[0].id,
                    shift_type: 'Morning',
                    start_time: '08:00:00',
                    end_time: '16:00:00',
                    shift_date: today,
                    status: 'Scheduled'
                });
                console.log("Created shift:", newShift);
                // Fetch again
                const shiftsAgain = await Shift.findAll({ start_date: today, end_date: today });
                console.log("First shift data after create:", JSON.stringify(shiftsAgain[0], null, 2));
            } else {
                console.log("Cannot create shift: No users found.");
            }
        }

    } catch (e) {
        console.error("Execution failed:", e);
    } finally {
        process.exit(0);
    }
}

run();
