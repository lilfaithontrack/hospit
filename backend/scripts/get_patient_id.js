
const db = require('../config/db.config');

async function getPatientId() {
    try {
        const [rows] = await db.query('SELECT id FROM patients LIMIT 1');
        if (rows.length > 0) {
            console.log(rows[0].id);
        } else {
            console.error('No patients found');
            process.exit(1);
        }
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

getPatientId();
