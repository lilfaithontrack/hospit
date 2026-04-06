CREATE TABLE IF NOT EXISTS patient_insurance (
    id CHAR(36) PRIMARY KEY,
    patient_id CHAR(36) NOT NULL,
    provider_id CHAR(36) NOT NULL,
    policy_number VARCHAR(100) UNIQUE NOT NULL,
    member_id VARCHAR(100),
    group_number VARCHAR(100),
    plan_type VARCHAR(100),
    coverage_type VARCHAR(50) DEFAULT 'Both', -- Inpatient, Outpatient, Both
    policy_start_date DATE,
    policy_expiry_date DATE,
    coverage_limits JSON, -- { percentage, deductible, max_limit, copay }
    employer_info JSON, -- { company_name, employee_id, contact }
    documents JSON, -- { card_front, card_back, id_proof, auth_letter }
    verification_status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
    verification_date DATETIME,
    approval_code VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (provider_id) REFERENCES insurance_providers(id)
);
