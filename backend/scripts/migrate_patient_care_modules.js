/**
 * Patient Care and Nursing Modules Migration
 * Creates tables for medication administration, patient monitoring, nursing diagnosis, and shift handovers
 */

require('dotenv').config();
const db = require('../config/db.config');

const tables = [
  // Medication Administration Records (MAR)
  `CREATE TABLE IF NOT EXISTS medication_administrations (
    id VARCHAR(36) PRIMARY KEY,
    patient_id VARCHAR(36) NOT NULL,
    ipd_admission_id VARCHAR(36),
    doctor_id VARCHAR(36) NOT NULL,
    administration_date DATE NOT NULL,
    administration_time TIME NOT NULL,
    regimen_type VARCHAR(100),
    cycle_number INT,
    weight DECIMAL(5,2),
    height DECIMAL(5,2),
    body_surface_area DECIMAL(5,3),
    medications JSON,
    past_diagnoses TEXT,
    working_diagnosis TEXT,
    administered_by VARCHAR(36),
    verified_by VARCHAR(36),
    actual_administration_time TIME,
    adverse_reactions TEXT,
    patient_response TEXT,
    notes TEXT,
    status ENUM('Scheduled', 'In Progress', 'Administered', 'Missed', 'Cancelled') DEFAULT 'Scheduled',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (ipd_admission_id) REFERENCES ipd_admissions(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    INDEX idx_patient (patient_id),
    INDEX idx_admission (ipd_admission_id),
    INDEX idx_date (administration_date),
    INDEX idx_status (status)
  )`,

  // Patient Monitoring Records (Vitals, I/O, Observations)
  `CREATE TABLE IF NOT EXISTS patient_monitoring_records (
    id VARCHAR(36) PRIMARY KEY,
    patient_id VARCHAR(36) NOT NULL,
    ipd_admission_id VARCHAR(36),
    monitoring_date DATE NOT NULL,
    monitoring_time TIME NOT NULL,
    monitoring_type ENUM('Routine', 'Critical', 'Post-Op', 'ICU', 'Emergency') DEFAULT 'Routine',
    vital_signs JSON,
    intake_records JSON,
    output_records JSON,
    observations JSON,
    consciousness_level VARCHAR(50),
    pain_score INT,
    mobility_status VARCHAR(100),
    recorded_by VARCHAR(36),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (ipd_admission_id) REFERENCES ipd_admissions(id) ON DELETE CASCADE,
    FOREIGN KEY (recorded_by) REFERENCES staff(id) ON DELETE SET NULL,
    INDEX idx_patient (patient_id),
    INDEX idx_admission (ipd_admission_id),
    INDEX idx_date (monitoring_date),
    INDEX idx_type (monitoring_type)
  )`,

  // Nursing Diagnoses
  `CREATE TABLE IF NOT EXISTS nursing_diagnoses (
    id VARCHAR(36) PRIMARY KEY,
    patient_id VARCHAR(36) NOT NULL,
    ipd_admission_id VARCHAR(36),
    nurse_id VARCHAR(36) NOT NULL,
    diagnosis_date DATE NOT NULL,
    diagnosis_statement TEXT NOT NULL,
    related_factors JSON,
    defining_characteristics JSON,
    priority ENUM('High', 'Medium', 'Low') DEFAULT 'Medium',
    goals JSON,
    interventions JSON,
    evaluation JSON,
    status ENUM('Active', 'Resolved', 'Discontinued') DEFAULT 'Active',
    resolution_date DATE,
    outcome TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (ipd_admission_id) REFERENCES ipd_admissions(id) ON DELETE CASCADE,
    FOREIGN KEY (nurse_id) REFERENCES staff(id) ON DELETE CASCADE,
    INDEX idx_patient (patient_id),
    INDEX idx_admission (ipd_admission_id),
    INDEX idx_nurse (nurse_id),
    INDEX idx_status (status),
    INDEX idx_priority (priority)
  )`,

  // Shift Handovers
  `CREATE TABLE IF NOT EXISTS shift_handovers (
    id VARCHAR(36) PRIMARY KEY,
    handover_date DATE NOT NULL,
    handover_time TIME NOT NULL,
    shift ENUM('Morning', 'Afternoon', 'Night') NOT NULL,
    ward_id VARCHAR(36),
    department_id VARCHAR(36),
    outgoing_nurse_id VARCHAR(36) NOT NULL,
    incoming_nurse_id VARCHAR(36),
    total_patients INT DEFAULT 0,
    critical_patients INT DEFAULT 0,
    new_admissions INT DEFAULT 0,
    discharges INT DEFAULT 0,
    patient_updates JSON,
    pending_tasks TEXT,
    equipment_status TEXT,
    medication_concerns TEXT,
    general_notes TEXT,
    status ENUM('Pending', 'Acknowledged', 'Completed') DEFAULT 'Pending',
    acknowledged_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (ward_id) REFERENCES wards(id) ON DELETE CASCADE,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE,
    FOREIGN KEY (outgoing_nurse_id) REFERENCES staff(id) ON DELETE CASCADE,
    FOREIGN KEY (incoming_nurse_id) REFERENCES staff(id) ON DELETE SET NULL,
    INDEX idx_date (handover_date),
    INDEX idx_shift (shift),
    INDEX idx_ward (ward_id),
    INDEX idx_department (department_id),
    INDEX idx_status (status)
  )`,

  // Proactive Patient Rounds
  `CREATE TABLE IF NOT EXISTS patient_rounds (
    id VARCHAR(36) PRIMARY KEY,
    patient_id VARCHAR(36) NOT NULL,
    ipd_admission_id VARCHAR(36),
    round_date DATE NOT NULL,
    round_time TIME NOT NULL,
    round_type ENUM('Hourly', 'Two-Hourly', 'Four-Hourly', 'PRN') DEFAULT 'Two-Hourly',
    performed_by VARCHAR(36) NOT NULL,
    pain_assessment VARCHAR(100),
    position_changed BOOLEAN DEFAULT FALSE,
    toileting_needs_met BOOLEAN DEFAULT FALSE,
    environment_safe BOOLEAN DEFAULT FALSE,
    call_bell_within_reach BOOLEAN DEFAULT FALSE,
    patient_comfortable BOOLEAN DEFAULT FALSE,
    observations TEXT,
    interventions_performed TEXT,
    follow_up_required BOOLEAN DEFAULT FALSE,
    follow_up_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (ipd_admission_id) REFERENCES ipd_admissions(id) ON DELETE CASCADE,
    FOREIGN KEY (performed_by) REFERENCES staff(id) ON DELETE CASCADE,
    INDEX idx_patient (patient_id),
    INDEX idx_admission (ipd_admission_id),
    INDEX idx_date (round_date),
    INDEX idx_type (round_type)
  )`,

  // MIS Order Information (Medical Information System Orders)
  `CREATE TABLE IF NOT EXISTS mis_orders (
    id VARCHAR(36) PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    patient_id VARCHAR(36) NOT NULL,
    doctor_id VARCHAR(36) NOT NULL,
    order_date DATE NOT NULL,
    order_time TIME NOT NULL,
    order_type ENUM('Medication', 'Laboratory', 'Radiology', 'Procedure', 'Consultation', 'Diet', 'Other') NOT NULL,
    order_details JSON,
    working_diagnosis TEXT,
    priority ENUM('Routine', 'Urgent', 'STAT', 'ASAP') DEFAULT 'Routine',
    status ENUM('Pending', 'In Progress', 'Completed', 'Cancelled', 'On Hold') DEFAULT 'Pending',
    ordered_by VARCHAR(36),
    verified_by VARCHAR(36),
    executed_by VARCHAR(36),
    execution_date DATE,
    execution_time TIME,
    results TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    INDEX idx_patient (patient_id),
    INDEX idx_doctor (doctor_id),
    INDEX idx_order_number (order_number),
    INDEX idx_order_type (order_type),
    INDEX idx_status (status),
    INDEX idx_priority (priority)
  )`,

  // Department Statistics (for appointment summary tracking)
  `CREATE TABLE IF NOT EXISTS department_statistics (
    id VARCHAR(36) PRIMARY KEY,
    department_id VARCHAR(36) NOT NULL,
    stat_date DATE NOT NULL,
    stat_type ENUM('OPD', 'IPD', 'Emergency', 'Surgery', 'Procedure') NOT NULL,
    total_count INT DEFAULT 0,
    new_count INT DEFAULT 0,
    follow_up_count INT DEFAULT 0,
    critical_count INT DEFAULT 0,
    average_wait_time INT,
    average_consultation_time INT,
    patient_satisfaction_score DECIMAL(3,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE,
    UNIQUE KEY unique_dept_date_type (department_id, stat_date, stat_type),
    INDEX idx_department (department_id),
    INDEX idx_date (stat_date),
    INDEX idx_type (stat_type)
  )`
];

async function migrate() {
  try {
    console.log('Starting patient care and nursing modules migration...\n');

    for (const [index, tableQuery] of tables.entries()) {
      console.log(`Creating table ${index + 1}/${tables.length}...`);
      await db.query(tableQuery);
    }

    console.log('\n✓ All patient care and nursing module tables created successfully!');
    console.log('\nCreated tables:');
    console.log('  - medication_administrations');
    console.log('  - patient_monitoring_records');
    console.log('  - nursing_diagnoses');
    console.log('  - shift_handovers');
    console.log('  - patient_rounds');
    console.log('  - mis_orders');
    console.log('  - department_statistics');
    
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
