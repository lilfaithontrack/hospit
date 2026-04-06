/**
 * Advanced Modules Migration
 * Creates tables: feedback, assets, asset_maintenance_log, inventory_items, inventory_transactions
 * Ethiopian context: ETB currency, CBHI references, Ethiopian hospital standards
 */

const mysql = require('mysql2/promise');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'hospital_management'
};

async function migrate() {
    let connection;
    try {
        console.log('🔄 Connecting to database...');
        connection = await mysql.createConnection(dbConfig);
        console.log('✅ Connected\n');

        // 1. FEEDBACK TABLE
        console.log('📋 Creating feedback table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS feedback (
                id VARCHAR(36) PRIMARY KEY,
                patient_id VARCHAR(36),
                feedback_type ENUM('Service','Staff','Facility','Food','Cleanliness','General') DEFAULT 'General',
                rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
                comment TEXT,
                department VARCHAR(100),
                staff_id VARCHAR(36),
                is_anonymous BOOLEAN DEFAULT FALSE,
                response TEXT,
                responded_by VARCHAR(36),
                responded_at DATETIME,
                status ENUM('Pending','Reviewed','Resolved','Archived') DEFAULT 'Pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE SET NULL
            )
        `);
        console.log('✅ feedback table created');

        // 2. ASSETS TABLE
        console.log('📋 Creating assets table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS assets (
                id VARCHAR(36) PRIMARY KEY,
                asset_code VARCHAR(50) UNIQUE NOT NULL,
                name VARCHAR(200) NOT NULL,
                category ENUM('Medical Equipment','Furniture','IT Equipment','Vehicle','Utility','Laboratory','Imaging','Surgical') DEFAULT 'Medical Equipment',
                description TEXT,
                manufacturer VARCHAR(200),
                model VARCHAR(200),
                serial_number VARCHAR(100),
                purchase_date DATE,
                purchase_price DECIMAL(12,2) DEFAULT 0,
                current_value DECIMAL(12,2) DEFAULT 0,
                depreciation_rate DECIMAL(5,2) DEFAULT 10.00,
                location VARCHAR(200),
                department VARCHAR(100),
                assigned_to VARCHAR(36),
                status ENUM('Active','Under Maintenance','Retired','Disposed','In Storage') DEFAULT 'Active',
                condition_rating ENUM('Excellent','Good','Fair','Poor','Non-functional') DEFAULT 'Good',
                warranty_expiry DATE,
                last_maintenance_date DATE,
                next_maintenance_date DATE,
                supplier VARCHAR(200),
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ assets table created');

        // 3. ASSET MAINTENANCE LOG
        console.log('📋 Creating asset_maintenance_log table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS asset_maintenance_log (
                id VARCHAR(36) PRIMARY KEY,
                asset_id VARCHAR(36) NOT NULL,
                maintenance_type ENUM('Preventive','Corrective','Emergency','Calibration','Inspection') DEFAULT 'Preventive',
                description TEXT,
                cost DECIMAL(12,2) DEFAULT 0,
                performed_by VARCHAR(200),
                performed_date DATE,
                next_due_date DATE,
                status ENUM('Scheduled','In Progress','Completed','Cancelled') DEFAULT 'Completed',
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE
            )
        `);
        console.log('✅ asset_maintenance_log table created');

        // 4. INVENTORY ITEMS TABLE
        console.log('📋 Creating inventory_items table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS inventory_items (
                id VARCHAR(36) PRIMARY KEY,
                item_code VARCHAR(50) UNIQUE NOT NULL,
                name VARCHAR(200) NOT NULL,
                category ENUM('Medical Supplies','Cleaning','Office','Kitchen','Linen','PPE','Laboratory','Surgical','General') DEFAULT 'General',
                description TEXT,
                unit_of_measure VARCHAR(50) DEFAULT 'Piece',
                stock_quantity INT DEFAULT 0,
                min_stock_level INT DEFAULT 10,
                max_stock_level INT DEFAULT 1000,
                reorder_level INT DEFAULT 20,
                unit_cost DECIMAL(10,2) DEFAULT 0,
                supplier VARCHAR(200),
                location VARCHAR(200),
                is_active BOOLEAN DEFAULT TRUE,
                last_restocked DATE,
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ inventory_items table created');

        // 5. INVENTORY TRANSACTIONS TABLE
        console.log('📋 Creating inventory_transactions table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS inventory_transactions (
                id VARCHAR(36) PRIMARY KEY,
                transaction_code VARCHAR(50) UNIQUE NOT NULL,
                item_id VARCHAR(36) NOT NULL,
                transaction_type ENUM('Received','Issued','Returned','Adjusted','Disposed','Transfer') DEFAULT 'Received',
                quantity INT NOT NULL,
                unit_cost DECIMAL(10,2) DEFAULT 0,
                total_cost DECIMAL(12,2) DEFAULT 0,
                department VARCHAR(100),
                requested_by VARCHAR(200),
                approved_by VARCHAR(200),
                reference_number VARCHAR(100),
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (item_id) REFERENCES inventory_items(id) ON DELETE CASCADE
            )
        `);
        console.log('✅ inventory_transactions table created');

        // ---- SEED DATA ----
        console.log('\n🌱 Seeding sample data...');

        // Seed Feedback
        const { v4: uuidv4 } = require('uuid');
        const [patients] = await connection.query('SELECT id, name FROM patients LIMIT 5');

        if (patients.length > 0) {
            const feedbackData = [
                { type: 'Service', rating: 5, comment: 'አገልግሎቱ በጣም ጥሩ ነበር! The doctors were very professional.', dept: 'Emergency' },
                { type: 'Staff', rating: 4, comment: 'ነርሶቹ ሞገስ ያላቸው ናቸው። Nursing staff was caring and attentive.', dept: 'Ward A' },
                { type: 'Food', rating: 3, comment: 'ምግቡ መሻሻል ያስፈልገዋል። Food could be improved, need more injera options.', dept: 'Kitchen' },
                { type: 'Facility', rating: 5, comment: 'ህንፃው ንፁህ ነው። Building is clean and well maintained.', dept: 'General' },
                { type: 'Cleanliness', rating: 4, comment: 'ንፅህናው ጥሩ ነው። Overall cleanliness is good.', dept: 'IPD' },
            ];

            for (let i = 0; i < Math.min(feedbackData.length, patients.length); i++) {
                const fb = feedbackData[i];
                await connection.query(
                    `INSERT INTO feedback (id, patient_id, feedback_type, rating, comment, department, status) VALUES (?, ?, ?, ?, ?, ?, 'Pending')`,
                    [uuidv4(), patients[i].id, fb.type, fb.rating, fb.comment, fb.dept]
                );
            }
            console.log(`✅ Seeded ${Math.min(feedbackData.length, patients.length)} feedback entries`);
        }

        // Seed Assets
        const assetSeedData = [
            { code: 'AST-MED-001', name: 'Digital X-Ray Machine', cat: 'Medical Equipment', mfr: 'GE Healthcare', price: 2500000, loc: 'Radiology Dept', dept: 'Radiology' },
            { code: 'AST-MED-002', name: 'Ultrasound Scanner', cat: 'Medical Equipment', mfr: 'Philips', price: 800000, loc: 'OPD Room 3', dept: 'OPD' },
            { code: 'AST-MED-003', name: 'Patient Monitor (5-Parameter)', cat: 'Medical Equipment', mfr: 'Mindray', price: 150000, loc: 'ICU Bed 1', dept: 'ICU' },
            { code: 'AST-FUR-001', name: 'Hospital Bed (Electric)', cat: 'Furniture', mfr: 'Invacare', price: 85000, loc: 'Ward B', dept: 'IPD' },
            { code: 'AST-IT-001', name: 'Desktop Computer', cat: 'IT Equipment', mfr: 'Dell', price: 45000, loc: 'Reception', dept: 'Admin' },
            { code: 'AST-VEH-001', name: 'Ambulance Toyota Land Cruiser', cat: 'Vehicle', mfr: 'Toyota', price: 3500000, loc: 'Parking Lot', dept: 'Emergency' },
            { code: 'AST-LAB-001', name: 'Hematology Analyzer', cat: 'Laboratory', mfr: 'Sysmex', price: 1200000, loc: 'Lab Room 1', dept: 'Laboratory' },
            { code: 'AST-SUR-001', name: 'Operating Table (Hydraulic)', cat: 'Surgical', mfr: 'Steris', price: 450000, loc: 'OR Room 1', dept: 'Surgery' },
        ];

        for (const a of assetSeedData) {
            const [existing] = await connection.query('SELECT id FROM assets WHERE asset_code = ?', [a.code]);
            if (existing.length === 0) {
                await connection.query(
                    `INSERT INTO assets (id, asset_code, name, category, manufacturer, purchase_price, current_value, location, department, status, condition_rating)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active', 'Good')`,
                    [uuidv4(), a.code, a.name, a.cat, a.mfr, a.price, a.price * 0.85, a.loc, a.dept]
                );
            }
        }
        console.log(`✅ Seeded ${assetSeedData.length} assets`);

        // Seed Inventory Items
        const inventorySeedData = [
            { code: 'INV-MED-001', name: 'Surgical Gloves (Box of 100)', cat: 'Medical Supplies', unit: 'Box', qty: 500, min: 50, cost: 350 },
            { code: 'INV-MED-002', name: 'Disposable Syringes 5ml', cat: 'Medical Supplies', unit: 'Pack', qty: 1200, min: 100, cost: 120 },
            { code: 'INV-MED-003', name: 'Cotton Bandage Roll', cat: 'Medical Supplies', unit: 'Roll', qty: 800, min: 80, cost: 45 },
            { code: 'INV-PPE-001', name: 'N95 Face Masks', cat: 'PPE', unit: 'Box', qty: 300, min: 30, cost: 850 },
            { code: 'INV-PPE-002', name: 'Surgical Gowns (Disposable)', cat: 'PPE', unit: 'Pack', qty: 200, min: 20, cost: 450 },
            { code: 'INV-CLN-001', name: 'Hand Sanitizer 500ml', cat: 'Cleaning', unit: 'Bottle', qty: 150, min: 30, cost: 180 },
            { code: 'INV-CLN-002', name: 'Disinfectant Solution 5L', cat: 'Cleaning', unit: 'Can', qty: 50, min: 10, cost: 650 },
            { code: 'INV-OFC-001', name: 'A4 Paper (Ream)', cat: 'Office', unit: 'Ream', qty: 100, min: 20, cost: 280 },
            { code: 'INV-LIN-001', name: 'Bed Sheet (White)', cat: 'Linen', unit: 'Piece', qty: 250, min: 50, cost: 350 },
            { code: 'INV-KIT-001', name: 'Injera Flour (Teff) 25kg', cat: 'Kitchen', unit: 'Bag', qty: 30, min: 5, cost: 2800 },
        ];

        for (const inv of inventorySeedData) {
            const [existing] = await connection.query('SELECT id FROM inventory_items WHERE item_code = ?', [inv.code]);
            if (existing.length === 0) {
                await connection.query(
                    `INSERT INTO inventory_items (id, item_code, name, category, unit_of_measure, stock_quantity, min_stock_level, unit_cost)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                    [uuidv4(), inv.code, inv.name, inv.cat, inv.unit, inv.qty, inv.min, inv.cost]
                );
            }
        }
        console.log(`✅ Seeded ${inventorySeedData.length} inventory items`);

        console.log('\n🎉 Migration completed successfully!');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        if (error.sqlMessage) console.error('SQL:', error.sqlMessage);
    } finally {
        if (connection) await connection.end();
    }
}

migrate();
