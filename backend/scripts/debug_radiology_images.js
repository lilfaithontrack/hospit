
const db = require('../config/db.config');

async function checkImages() {
    try {
        const [rows] = await db.query('SELECT id, image_paths FROM radiology_orders ORDER BY created_at DESC LIMIT 1');
        console.log('Latest Order Image Paths:', JSON.stringify(rows, null, 2));
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

checkImages();
