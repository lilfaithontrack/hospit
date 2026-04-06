
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const FormData = require('form-data');
const db = require('../config/db.config');

const API_URL = 'http://localhost:5000/api';

async function testUpload() {
    try {
        console.log('0. Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@michutech.com',
            password: 'admin123'
        });
        const token = loginRes.data.data.token;
        console.log('   Logged in. Token length:', token.length);

        const uniqueOrderId = `TEST-${Date.now()}`;
        console.log('1. Creating a dummy radiology order with ID:', uniqueOrderId);
        // Insert order with valid patient ID
        const [result] = await db.query(`INSERT INTO radiology_orders (id, order_id, patient_id, status, order_date, image_paths) VALUES (UUID(), ?, 'ea69053b-e3da-4bf1-8555-0b1f8d5ea9a6', 'Ordered', NOW(), '[]')`, [uniqueOrderId]);

        // Get the inserted ID
        const [rows] = await db.query("SELECT id FROM radiology_orders WHERE order_id = ? ORDER BY created_at DESC LIMIT 1", [uniqueOrderId]);
        const orderId = rows[0].id;
        console.log('   Order created with ID:', orderId);

        console.log('2. Creating dummy image...');
        const dummyImagePath = path.join(__dirname, 'test.png');
        // Valid 1x1 red pixel PNG
        const base64Image = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
        fs.writeFileSync(dummyImagePath, Buffer.from(base64Image, 'base64'));

        console.log('3. Uploading image...');
        const form = new FormData();
        form.append('image', fs.createReadStream(dummyImagePath));

        const response = await axios.post(`${API_URL}/radiology/${orderId}/upload`, form, {
            headers: {
                ...form.getHeaders(),
                'Authorization': `Bearer ${token}`
            }
        });

        console.log('   Upload Response:', response.data.message);
        console.log('   Returned Data:', JSON.stringify(response.data.data.image_paths, null, 2));

        console.log('4. Verifying DB...');
        const [checkRows] = await db.query('SELECT image_paths FROM radiology_orders WHERE id = ?', [orderId]);
        console.log('   DB Content:', checkRows[0].image_paths);

        // Cleanup
        fs.unlinkSync(dummyImagePath);
        console.log('Done.');
        process.exit(0);

    } catch (e) {
        console.error('ERROR:', e.response ? e.response.data : e.message);
        process.exit(1);
    }
}

testUpload();
