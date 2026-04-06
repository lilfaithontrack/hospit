const Shift = require('../models/shift.model');
const db = require('../config/db.config');

const testShiftFetch = async () => {
    try {
        console.log("Fetching shifts...");
        // Simulate the query params sent from frontend
        const today = new Date().toISOString().split('T')[0];
        const shifts = await Shift.findAll({ start_date: today, end_date: today });
        console.log("Shifts found:", shifts.length);
        if (shifts.length > 0) {
            console.log("First shift sample:", JSON.stringify(shifts[0], null, 2));
        } else {
            console.log("No shifts found for today. Creating a dummy one...");
            // Create a dummy shift to test retrieval
            // We need a staff ID. Let's find one.
            const [users] = await db.query("SELECT id FROM users LIMIT 1");
            if (users.length > 0) {
                const newShift = await Shift.create({
                    staff_id: users[0].id,
                    shift_type: 'Morning',
                    start_time: '08:00:00',
                    end_time: '16:00:00',
                    shift_date: today,
                    status: 'Scheduled'
                });
                console.log("Created dummy shift:", newShift);
                console.log("Fetching again...");
                const shiftsAgain = await Shift.findAll({ start_date: today, end_date: today });
                console.log("Shifts found:", shiftsAgain.length);
                console.log("First shift sample:", JSON.stringify(shiftsAgain[0], null, 2));
            } else {
                console.log("No users found to create a shift.");
            }
        }
    } catch (error) {
        console.error("Error fetching shifts:", error);
    } finally {
        process.exit();
    }
};

testShiftFetch();
