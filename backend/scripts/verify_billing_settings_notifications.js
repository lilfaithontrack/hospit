/**
 * Verification script: Billing, Settings, Notifications
 */
const axios = require('axios');
const BASE = 'http://localhost:5000/api';

// Login first
async function verify() {
    console.log('🔄 Starting verification...\n');

    // Login
    let token;
    try {
        const loginRes = await axios.post(`${BASE}/auth/login`, { email: 'admin@michutech.com', password: 'admin123' });
        token = loginRes.data?.data?.token;
        if (!token) { console.log('⚠️  No token, trying without auth...'); }
        else { console.log('✅ Logged in\n'); }
    } catch {
        console.log('⚠️  Login failed, trying without auth...\n');
    }

    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const get = (url) => axios.get(`${BASE}${url}`, { headers });
    const post = (url, data) => axios.post(`${BASE}${url}`, data, { headers });
    const put = (url, data) => axios.put(`${BASE}${url}`, data || {}, { headers });
    const del = (url) => axios.delete(`${BASE}${url}`, { headers });

    let passed = 0;
    let failed = 0;
    const check = (label, ok) => { if (ok) { passed++; console.log(`  ✅ ${label}`); } else { failed++; console.log(`  ❌ ${label}`); } };

    // ========================
    // BILLING STATS
    // ========================
    console.log('='.repeat(50));
    console.log('📋 Testing Enhanced Billing');
    console.log('='.repeat(50));

    try {
        const statsRes = await get('/bills/stats');
        check(`Billing Stats: ${statsRes.status}`, statsRes.status === 200);
        const stats = statsRes.data?.data;
        check(`  Has totals: ${JSON.stringify(stats?.totals).substring(0, 60)}...`, !!stats?.totals);
        check(`  Has byStatus: ${stats?.byStatus?.length} items`, Array.isArray(stats?.byStatus));
        check(`  Has byType: ${stats?.byType?.length} items`, Array.isArray(stats?.byType));
        check(`  Has dailyTrend`, Array.isArray(stats?.dailyTrend));
        check(`  Collection rate: ${stats?.totals?.collection_rate}%`, stats?.totals?.collection_rate !== undefined);
    } catch (e) {
        check(`Billing Stats: ${e.response?.status || e.message}`, false);
    }

    // ========================
    // SETTINGS
    // ========================
    console.log('\n' + '='.repeat(50));
    console.log('📋 Testing Settings');
    console.log('='.repeat(50));

    try {
        const allRes = await get('/settings');
        check(`GET all: ${allRes.status} — ${allRes.data?.data?.length} settings`, allRes.status === 200);
    } catch (e) { check(`GET all: ${e.response?.status || e.message}`, false); }

    try {
        const mapRes = await get('/settings/map');
        check(`GET map: ${mapRes.status}`, mapRes.status === 200);
        const map = mapRes.data?.data;
        check(`  hospital_name = ${map?.hospital_name}`, !!map?.hospital_name);
        check(`  billing_vat_rate = ${map?.billing_vat_rate}`, map?.billing_vat_rate !== undefined);
    } catch (e) { check(`GET map: ${e.response?.status || e.message}`, false); }

    try {
        const catRes = await get('/settings/category/billing');
        check(`GET category/billing: ${catRes.status} — ${catRes.data?.data?.length} items`, catRes.status === 200);
    } catch (e) { check(`GET category: ${e.response?.status || e.message}`, false); }

    try {
        const keyRes = await get('/settings/hospital_name');
        check(`GET key: ${keyRes.status} — ${keyRes.data?.data?.setting_value}`, keyRes.status === 200);
    } catch (e) { check(`GET key: ${e.response?.status || e.message}`, false); }

    try {
        const updateRes = await put('/settings', { settings: { hospital_name: 'Tikur Anbessa Specialized Hospital' } });
        check(`PUT bulk update: ${updateRes.status}`, updateRes.status === 200);
    } catch (e) { check(`PUT bulk: ${e.response?.status || e.message}`, false); }

    // ========================
    // NOTIFICATIONS
    // ========================
    console.log('\n' + '='.repeat(50));
    console.log('📋 Testing Notifications');
    console.log('='.repeat(50));

    try {
        const allRes = await get('/notifications');
        check(`GET all: ${allRes.status} — ${allRes.data?.data?.length} notifications`, allRes.status === 200);
    } catch (e) { check(`GET all: ${e.response?.status || e.message}`, false); }

    try {
        const countRes = await get('/notifications/unread-count');
        check(`Unread count: ${countRes.status} — ${countRes.data?.data?.count} unread`, countRes.status === 200);
    } catch (e) { check(`Unread count: ${e.response?.status || e.message}`, false); }

    // Create a test notification
    let testNotifId;
    try {
        const createRes = await post('/notifications', {
            title: 'Test Alert', message: 'This is a test notification', type: 'info', priority: 'medium', module: 'system', is_global: true
        });
        check(`CREATE: ${createRes.status}`, createRes.status === 201);
        testNotifId = createRes.data?.data?.id;
    } catch (e) { check(`CREATE: ${e.response?.status || e.message}`, false); }

    // Mark read
    if (testNotifId) {
        try {
            const readRes = await put(`/notifications/${testNotifId}/read`);
            check(`Mark read: ${readRes.status} — is_read=${readRes.data?.data?.is_read}`, readRes.status === 200);
        } catch (e) { check(`Mark read: ${e.response?.status || e.message}`, false); }
    }

    // Mark all read
    try {
        const readAllRes = await put('/notifications/read-all');
        check(`Mark all read: ${readAllRes.status}`, readAllRes.status === 200);
    } catch (e) { check(`Mark all read: ${e.response?.status || e.message}`, false); }

    // Trigger module notification
    try {
        const triggerRes = await post('/notifications/trigger', {
            module: 'inventory', event_type: 'low_stock',
            data: { item_name: 'Surgical Gloves', quantity: 15 }
        });
        check(`Trigger low_stock: ${triggerRes.status} — "${triggerRes.data?.data?.title}"`, triggerRes.status === 201);
    } catch (e) { check(`Trigger: ${e.response?.status || e.message}`, false); }

    // Delete test notification
    if (testNotifId) {
        try {
            const delRes = await del(`/notifications/${testNotifId}`);
            check(`DELETE: ${delRes.status}`, delRes.status === 200);
        } catch (e) { check(`DELETE: ${e.response?.status || e.message}`, false); }
    }

    console.log('\n' + '='.repeat(50));
    console.log(`✅ Passed: ${passed}  ❌ Failed: ${failed}`);
    console.log('='.repeat(50));
}

verify().catch(e => console.error('Fatal:', e.message));
