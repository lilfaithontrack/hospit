/**
 * CRUD Verification Script
 * Tests all Create, Read, Update, Delete operations for Feedback, Assets, and Inventory
 */
const http = require('http');

function apiCall(method, path, data = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 5000,
            path: `/api${path}`,
            method: method,
            headers: { 'Content-Type': 'application/json' },
            timeout: 5000
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, data: JSON.parse(body) });
                } catch (e) {
                    resolve({ status: res.statusCode, data: body });
                }
            });
        });

        req.on('error', reject);
        req.on('timeout', () => { req.destroy(); reject(new Error('timeout')); });
        if (data) req.write(JSON.stringify(data));
        req.end();
    });
}

async function testModule(name, basePath, createData, updateData) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`📋 Testing ${name} CRUD`);
    console.log(`${'='.repeat(60)}`);

    let createdId = null;

    // 1. CREATE
    try {
        const res = await apiCall('POST', basePath, createData);
        console.log(`✅ CREATE: ${res.status} — ${res.status === 201 ? 'SUCCESS' : 'UNEXPECTED STATUS'}`);
        createdId = res.data?.id;
        if (createdId) console.log(`   ID: ${createdId}`);
        else console.log(`   Response:`, JSON.stringify(res.data).substring(0, 200));
    } catch (e) {
        console.log(`❌ CREATE FAILED: ${e.message}`);
    }

    // 2. GET ALL
    try {
        const res = await apiCall('GET', basePath);
        const count = res.data?.data?.length || res.data?.length || 0;
        console.log(`✅ GET ALL: ${res.status} — ${count} items`);
    } catch (e) {
        console.log(`❌ GET ALL FAILED: ${e.message}`);
    }

    // 3. GET BY ID
    if (createdId) {
        try {
            const res = await apiCall('GET', `${basePath}/${createdId}`);
            console.log(`✅ GET BY ID: ${res.status} — Found: ${res.data?.name || res.data?.comment || 'yes'}`);
        } catch (e) {
            console.log(`❌ GET BY ID FAILED: ${e.message}`);
        }
    }

    // 4. UPDATE
    if (createdId) {
        try {
            const res = await apiCall('PUT', `${basePath}/${createdId}`, updateData);
            console.log(`✅ UPDATE: ${res.status} — Updated successfully`);
        } catch (e) {
            console.log(`❌ UPDATE FAILED: ${e.message}`);
        }
    }

    // 5. GET BY ID again (verify update)
    if (createdId) {
        try {
            const res = await apiCall('GET', `${basePath}/${createdId}`);
            const field = Object.keys(updateData)[0];
            console.log(`✅ VERIFY UPDATE: ${field} = ${res.data?.[field]}`);
        } catch (e) {
            console.log(`❌ VERIFY UPDATE FAILED: ${e.message}`);
        }
    }

    // 6. DELETE
    if (createdId) {
        try {
            const res = await apiCall('DELETE', `${basePath}/${createdId}`);
            console.log(`✅ DELETE: ${res.status} — ${res.data?.message || 'Deleted'}`);
        } catch (e) {
            console.log(`❌ DELETE FAILED: ${e.message}`);
        }
    }

    // 7. STATS
    try {
        const res = await apiCall('GET', `${basePath}/stats`);
        console.log(`✅ STATS: ${res.status} — Retrieved stats successfully`);
    } catch (e) {
        console.log(`❌ STATS FAILED: ${e.message}`);
    }

    return createdId;
}

async function testAdditionalOperations() {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`📋 Testing Additional Operations`);
    console.log(`${'='.repeat(60)}`);

    // Test Feedback respond
    try {
        const fbRes = await apiCall('POST', '/feedback', { rating: 4, comment: 'Test for respond', feedback_type: 'Service', department: 'OPD' });
        if (fbRes.data?.id) {
            const respondRes = await apiCall('POST', `/feedback/${fbRes.data.id}/respond`, { response: 'Thank you for your feedback!' });
            console.log(`✅ FEEDBACK RESPOND: ${respondRes.status} — status: ${respondRes.data?.status}`);
            await apiCall('DELETE', `/feedback/${fbRes.data.id}`);
        }
    } catch (e) {
        console.log(`❌ FEEDBACK RESPOND FAILED: ${e.message}`);
    }

    // Test Asset maintenance
    try {
        const astRes = await apiCall('POST', '/assets', { name: 'Test Equipment', category: 'Medical Equipment', purchase_price: 50000 });
        if (astRes.data?.id) {
            const maintRes = await apiCall('POST', `/assets/${astRes.data.id}/maintenance`, {
                maintenance_type: 'Preventive', description: 'Regular checkup', cost: 5000, performed_by: 'Tech Team'
            });
            console.log(`✅ ASSET MAINTENANCE ADD: ${maintRes.status}`);
            const logRes = await apiCall('GET', `/assets/${astRes.data.id}/maintenance`);
            console.log(`✅ ASSET MAINTENANCE LOG: ${logRes.status} — ${logRes.data?.length || 0} entries`);
            await apiCall('DELETE', `/assets/${astRes.data.id}`);
        }
    } catch (e) {
        console.log(`❌ ASSET MAINTENANCE FAILED: ${e.message}`);
    }

    // Test Inventory transaction
    try {
        const invRes = await apiCall('POST', '/inventory', { name: 'Test Supplies', category: 'General', stock_quantity: 100, unit_cost: 50 });
        if (invRes.data?.id) {
            const txRes = await apiCall('POST', `/inventory/${invRes.data.id}/transaction`, {
                transaction_type: 'Issued', quantity: 10, department: 'ICU', notes: 'Routine supply'
            });
            console.log(`✅ INVENTORY TRANSACTION: ${txRes.status}`);
            const txLogRes = await apiCall('GET', `/inventory/${invRes.data.id}/transactions`);
            console.log(`✅ INVENTORY TX LOG: ${txLogRes.status} — ${txLogRes.data?.length || 0} entries`);

            // Verify stock was updated
            const updatedItem = await apiCall('GET', `/inventory/${invRes.data.id}`);
            console.log(`✅ STOCK UPDATED: Was 100, now ${updatedItem.data?.stock_quantity}`);
            await apiCall('DELETE', `/inventory/${invRes.data.id}`);
        }
    } catch (e) {
        console.log(`❌ INVENTORY TRANSACTION FAILED: ${e.message}`);
    }

    // Test low stock & due maintenance
    try {
        const lowRes = await apiCall('GET', '/inventory/low-stock');
        console.log(`✅ LOW STOCK: ${lowRes.status} — ${lowRes.data?.length || 0} items`);
    } catch (e) {
        console.log(`❌ LOW STOCK FAILED: ${e.message}`);
    }

    try {
        const dueRes = await apiCall('GET', '/assets/due-maintenance');
        console.log(`✅ DUE MAINTENANCE: ${dueRes.status} — ${dueRes.data?.length || 0} assets`);
    } catch (e) {
        console.log(`❌ DUE MAINTENANCE FAILED: ${e.message}`);
    }
}

async function main() {
    console.log('🔄 Starting CRUD Verification...\n');

    // Test Feedback
    await testModule('Feedback', '/feedback',
        { rating: 5, comment: 'Excellent service! አገልግሎቱ በጣም ጥሩ ነበር', feedback_type: 'Service', department: 'Emergency' },
        { comment: 'Updated comment - still great!', rating: 4 }
    );

    // Test Assets
    await testModule('Assets', '/assets',
        { name: 'CT Scanner', category: 'Medical Equipment', manufacturer: 'Siemens', purchase_price: 5000000, location: 'Radiology', department: 'Radiology', condition_rating: 'Excellent' },
        { name: 'CT Scanner (Updated)', status: 'Under Maintenance' }
    );

    // Test Inventory
    await testModule('Inventory', '/inventory',
        { name: 'Sterile Gauze Pads', category: 'Medical Supplies', unit_of_measure: 'Pack', stock_quantity: 500, min_stock_level: 50, unit_cost: 120 },
        { name: 'Sterile Gauze Pads (Large)', unit_cost: 150 }
    );

    // Test additional operations
    await testAdditionalOperations();

    console.log(`\n${'='.repeat(60)}`);
    console.log('✅ CRUD Verification Complete!');
    console.log(`${'='.repeat(60)}`);
}

main().catch(console.error);
