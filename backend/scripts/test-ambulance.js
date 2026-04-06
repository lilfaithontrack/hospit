/**
 * Ambulance System Verification Script
 * Tests API endpoints and Socket.io connection
 */

const axios = require('axios');
const { io } = require('socket.io-client');

const API_URL = 'http://localhost:5000/api';
const SOCKET_URL = 'http://localhost:5000';

async function runTest() {
    console.log('🚑 Starting Ambulance System Test...');

    // 1. Create an Ambulance via API
    let ambulanceId;
    try {
        console.log('\nTEST 1: Creating Ambulance...');
        const response = await axios.post(`${API_URL}/ambulance`, {
            plate_number: 'AMB-' + Math.floor(Math.random() * 1000),
            vehicle_type: 'Advanced Life Support',
            driver_name: 'John Doe',
            driver_phone: '555-0101'
        });

        if (response.data.success) {
            ambulanceId = response.data.data.id;
            console.log('✅ Ambulance Created:', response.data.data.plate_number);
        } else {
            console.error('❌ Failed to create ambulance');
            return;
        }
    } catch (err) {
        console.error('❌ Error creating ambulance:', err.message);
        return;
    }

    // 2. Connect via Socket.io
    console.log('\nTEST 2: Connecting to Socket.io...');
    const socket = io(SOCKET_URL);

    socket.on('connect', () => {
        console.log('✅ Socket connected:', socket.id);

        // Join admin tracking
        socket.emit('join_tracking');

        // Listen for updates
        socket.on('ambulance_location_updated', (data) => {
            console.log('📡 RECEIVED LOCATION UPDATE:', data);
        });

        socket.on('new_ambulance_request', (data) => {
            console.log('🔔 RECEIVED NEW REQUEST:', data.id);
        });

        startSimulation(socket, ambulanceId);
    });

    socket.on('connect_error', (err) => {
        console.error('❌ Socket connection error:', err.message);
    });
}

async function startSimulation(socket, ambulanceId) {
    // 3. Create a Request
    try {
        console.log('\nTEST 3: Creating Ambulance Request...');
        const response = await axios.post(`${API_URL}/ambulance/requests`, {
            patient_id: null, // Anonymous or test patient
            pickup_location_lat: 40.7128,
            pickup_location_lng: -74.0060,
            pickup_address: '123 Main St',
            destination_address: 'General Hospital',
            notes: 'Test Request'
        });
        console.log('✅ Request Created:', response.data.data.request_id);
    } catch (err) {
        console.error('❌ Error creating request:', err.message);
    }

    // 4. Simulate Location Updates
    console.log('\nTEST 4: Simulating Location Updates...');
    let steps = 0;
    const interval = setInterval(() => {
        steps++;
        const lat = 40.7128 + (steps * 0.001);
        const lng = -74.0060 + (steps * 0.001);

        console.log(`📤 Sending update ${steps}...`);
        socket.emit('update_location', {
            ambulanceId,
            lat,
            lng
        });

        if (steps >= 3) {
            clearInterval(interval);
            console.log('\n✅ Simulation Complete. Press Ctrl+C to exit.');
            socket.disconnect();
            process.exit(0);
        }
    }, 2000);
}

runTest();
