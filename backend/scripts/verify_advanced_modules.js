
const db = require('../config/db.config');

async function verify() {
    try {
        console.log('Verifying Advanced Modules Schema...');

        const check = async (table, col) => {
            const [rows] = await db.query(`SHOW COLUMNS FROM ${table} LIKE '${col}'`);
            if (rows.length) console.log(`✅ ${table}.${col} exists`);
            else console.error(`❌ ${table}.${col} MISSING`);
        };

        await check('radiology_orders', 'modality');
        await check('radiology_orders', 'contrast_info');
        await check('radiology_orders', 'dicom_metadata');
        await check('radiology_orders', 'image_paths');

        await check('lab_tests', 'specimen_info');
        await check('lab_tests', 'reference_ranges');
        await check('lab_tests', 'units');
        await check('lab_tests', 'critical_flag');

        await check('blood_inventory', 'storage_location');
        await check('blood_inventory', 'component_type');
        await check('blood_requests', 'cross_match_details');

        console.log('Verification Complete.');
        process.exit(0);
    } catch (e) {
        console.error('Verification Error:', e);
        process.exit(1);
    }
}

verify();
