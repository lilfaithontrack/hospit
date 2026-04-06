/**
 * Advanced Doctor Management Modules Migration
 * Creates tables for diagnoses, clinical protocols, and doctor specializations
 */

require('dotenv').config();
const db = require('../config/db.config');

const tables = [
  // Diagnoses Table - ICD-10 based disease/diagnosis management
  `CREATE TABLE IF NOT EXISTS diagnoses (
    id VARCHAR(36) PRIMARY KEY,
    icd_10_code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    severity ENUM('Mild', 'Moderate', 'Severe', 'Critical') DEFAULT 'Moderate',
    symptoms JSON,
    risk_factors JSON,
    complications JSON,
    treatment_guidelines TEXT,
    is_chronic BOOLEAN DEFAULT FALSE,
    is_infectious BOOLEAN DEFAULT FALSE,
    requires_isolation BOOLEAN DEFAULT FALSE,
    status ENUM('Active', 'Deprecated', 'Under Review') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_icd_code (icd_10_code),
    INDEX idx_category (category),
    INDEX idx_severity (severity)
  )`,

  // Patient Diagnoses Table - Links patients to diagnoses
  `CREATE TABLE IF NOT EXISTS patient_diagnoses (
    id VARCHAR(36) PRIMARY KEY,
    patient_id VARCHAR(36) NOT NULL,
    doctor_id VARCHAR(36) NOT NULL,
    diagnosis_id VARCHAR(36) NOT NULL,
    diagnosis_date DATE NOT NULL,
    diagnosis_type ENUM('Primary', 'Secondary', 'Differential', 'Ruled Out') DEFAULT 'Primary',
    clinical_notes TEXT,
    treatment_plan TEXT,
    medications JSON,
    follow_up_required BOOLEAN DEFAULT FALSE,
    follow_up_date DATE,
    status ENUM('Active', 'Resolved', 'Chronic', 'Under Treatment') DEFAULT 'Active',
    severity_at_diagnosis VARCHAR(50),
    resolution_date DATE,
    outcome TEXT,
    visit_id VARCHAR(36),
    visit_type ENUM('OPD', 'IPD', 'Emergency', 'ICU') DEFAULT 'OPD',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    FOREIGN KEY (diagnosis_id) REFERENCES diagnoses(id) ON DELETE CASCADE,
    INDEX idx_patient (patient_id),
    INDEX idx_doctor (doctor_id),
    INDEX idx_diagnosis (diagnosis_id),
    INDEX idx_date (diagnosis_date),
    INDEX idx_status (status)
  )`,

  // Clinical Protocols Table - Treatment guidelines and protocols
  `CREATE TABLE IF NOT EXISTS clinical_protocols (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    specialty VARCHAR(100),
    version VARCHAR(20) DEFAULT '1.0',
    steps JSON,
    indications TEXT,
    contraindications JSON,
    required_equipment JSON,
    estimated_duration INT,
    evidence_level ENUM('A', 'B', 'C', 'D') DEFAULT 'C',
    last_reviewed_date DATE,
    review_frequency_months INT DEFAULT 12,
    status ENUM('Active', 'Draft', 'Archived', 'Under Review') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    INDEX idx_specialty (specialty),
    INDEX idx_status (status)
  )`,

  // Doctor Specializations Table - Advanced specialization tracking
  `CREATE TABLE IF NOT EXISTS doctor_specializations (
    id VARCHAR(36) PRIMARY KEY,
    doctor_id VARCHAR(36) NOT NULL,
    specialization VARCHAR(100) NOT NULL,
    sub_specialties JSON,
    board_certification BOOLEAN DEFAULT FALSE,
    certifying_body VARCHAR(255),
    certification_number VARCHAR(100),
    certification_date DATE,
    expiry_date DATE,
    is_primary BOOLEAN DEFAULT FALSE,
    years_of_experience INT DEFAULT 0,
    status ENUM('Active', 'Expired', 'Suspended') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    INDEX idx_doctor (doctor_id),
    INDEX idx_specialization (specialization),
    INDEX idx_expiry (expiry_date)
  )`,

  // Doctor Performance Metrics Table
  `CREATE TABLE IF NOT EXISTS doctor_performance_metrics (
    id VARCHAR(36) PRIMARY KEY,
    doctor_id VARCHAR(36) NOT NULL,
    metric_date DATE NOT NULL,
    total_consultations INT DEFAULT 0,
    total_diagnoses INT DEFAULT 0,
    average_consultation_time INT,
    patient_satisfaction_score DECIMAL(3,2),
    successful_treatments INT DEFAULT 0,
    referrals_made INT DEFAULT 0,
    follow_up_compliance_rate DECIMAL(5,2),
    emergency_cases_handled INT DEFAULT 0,
    surgeries_performed INT DEFAULT 0,
    research_publications INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    UNIQUE KEY unique_doctor_date (doctor_id, metric_date),
    INDEX idx_doctor (doctor_id),
    INDEX idx_date (metric_date)
  )`,

  // Doctor Availability Exceptions Table
  `CREATE TABLE IF NOT EXISTS doctor_availability_exceptions (
    id VARCHAR(36) PRIMARY KEY,
    doctor_id VARCHAR(36) NOT NULL,
    exception_date DATE NOT NULL,
    exception_type ENUM('Leave', 'Conference', 'Surgery', 'Emergency', 'Training', 'Other') NOT NULL,
    start_time TIME,
    end_time TIME,
    is_full_day BOOLEAN DEFAULT FALSE,
    reason TEXT,
    status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
    approved_by VARCHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    INDEX idx_doctor (doctor_id),
    INDEX idx_date (exception_date),
    INDEX idx_status (status)
  )`,

  // Medical Procedures Table
  `CREATE TABLE IF NOT EXISTS medical_procedures (
    id VARCHAR(36) PRIMARY KEY,
    procedure_code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    specialty VARCHAR(100),
    complexity_level ENUM('Simple', 'Moderate', 'Complex', 'Highly Complex') DEFAULT 'Moderate',
    estimated_duration INT,
    requires_anesthesia BOOLEAN DEFAULT FALSE,
    anesthesia_type VARCHAR(100),
    pre_procedure_requirements TEXT,
    post_procedure_care TEXT,
    potential_complications JSON,
    success_rate DECIMAL(5,2),
    cost_estimate DECIMAL(10,2),
    status ENUM('Active', 'Deprecated') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_code (procedure_code),
    INDEX idx_category (category),
    INDEX idx_specialty (specialty)
  )`,

  // Doctor Procedures Table - Links doctors to procedures they can perform
  `CREATE TABLE IF NOT EXISTS doctor_procedures (
    id VARCHAR(36) PRIMARY KEY,
    doctor_id VARCHAR(36) NOT NULL,
    procedure_id VARCHAR(36) NOT NULL,
    proficiency_level ENUM('Beginner', 'Intermediate', 'Advanced', 'Expert') DEFAULT 'Intermediate',
    procedures_performed INT DEFAULT 0,
    success_rate DECIMAL(5,2),
    last_performed_date DATE,
    certification_required BOOLEAN DEFAULT FALSE,
    certification_date DATE,
    certification_expiry DATE,
    status ENUM('Active', 'Inactive') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    FOREIGN KEY (procedure_id) REFERENCES medical_procedures(id) ON DELETE CASCADE,
    UNIQUE KEY unique_doctor_procedure (doctor_id, procedure_id),
    INDEX idx_doctor (doctor_id),
    INDEX idx_procedure (procedure_id)
  )`
];

async function migrate() {
  try {
    console.log('Starting advanced doctor modules migration...');

    for (const [index, tableQuery] of tables.entries()) {
      console.log(`Creating table ${index + 1}/${tables.length}...`);
      await db.query(tableQuery);
    }

    console.log('✓ All advanced doctor module tables created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
