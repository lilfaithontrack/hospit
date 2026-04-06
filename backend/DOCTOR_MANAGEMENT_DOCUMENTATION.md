# Advanced Doctor Management System Documentation

## Overview

This comprehensive documentation covers the advanced doctor management modules in the Medical Hospital Management System, including OPD management, disease/diagnosis tracking with ICD-10 coding, clinical protocols, doctor specializations, and performance metrics.

---

## Table of Contents

1. [Doctor Module](#doctor-module)
2. [OPD (Outpatient Department) Management](#opd-management)
3. [Diagnosis Management (ICD-10)](#diagnosis-management)
4. [Patient Diagnosis Tracking](#patient-diagnosis-tracking)
5. [Clinical Protocols](#clinical-protocols)
6. [Doctor Specializations & Certifications](#doctor-specializations)
7. [Medical Procedures](#medical-procedures)
8. [Doctor Performance Metrics](#doctor-performance-metrics)
9. [API Endpoints Reference](#api-endpoints-reference)
10. [Integration Guide](#integration-guide)

---

## 1. Doctor Module

### Overview
The doctor module manages comprehensive doctor profiles, schedules, availability, and patient assignments.

### Database Schema

**Table: `doctors`**

| Field | Type | Description |
|-------|------|-------------|
| id | VARCHAR(36) | Primary key (UUID) |
| doctor_id | VARCHAR(20) | Unique doctor identifier (auto-generated) |
| user_id | VARCHAR(36) | Link to user account |
| name | VARCHAR(255) | Doctor's full name |
| specialization | VARCHAR(100) | Primary specialization |
| department_id | VARCHAR(36) | Department assignment |
| qualification | VARCHAR(255) | Educational qualifications |
| experience_years | INT | Years of experience |
| phone | VARCHAR(20) | Contact phone |
| email | VARCHAR(255) | Email address |
| consultation_fee | DECIMAL(10,2) | Consultation fee |
| available_days | JSON | Array of available days |
| available_time_start | TIME | Start of availability |
| available_time_end | TIME | End of availability |
| status | ENUM | Available, On Leave, Busy, Off Duty |
| rating | DECIMAL(2,1) | Average rating (0-5) |
| total_patients | INT | Total patients treated |
| profile_image | VARCHAR(500) | Profile image URL |

### Key Features

#### 1. Doctor Registration & Profile Management
- Complete profile with qualifications and experience
- Department assignment
- Specialization tracking
- Contact information management

#### 2. Availability Management
- Weekly schedule configuration
- Time slot management
- Status tracking (Available, On Leave, Busy, Off Duty)
- Exception handling for leaves and special events

#### 3. Patient Assignment
- Automatic patient count tracking
- Rating system
- Appointment scheduling
- Consultation history

### API Endpoints

```
GET    /api/doctors                    - Get all doctors (with filters)
GET    /api/doctors/:id                - Get doctor by ID
GET    /api/doctors/available          - Get available doctors
GET    /api/doctors/department/:deptId - Get doctors by department
POST   /api/doctors                    - Create new doctor
PUT    /api/doctors/:id                - Update doctor
DELETE /api/doctors/:id                - Delete doctor
GET    /api/doctors/:id/appointments   - Get doctor's appointments
GET    /api/doctors/:id/schedule       - Get doctor's schedule
PUT    /api/doctors/:id/availability   - Update availability
```

### Usage Examples

#### Create a Doctor
```javascript
POST /api/doctors
{
  "name": "Dr. Sarah Johnson",
  "specialization": "Cardiology",
  "department_id": "dept-uuid",
  "qualification": "MD, FACC",
  "experience_years": 15,
  "phone": "+1234567890",
  "email": "sarah.johnson@hospital.com",
  "consultation_fee": 150.00,
  "available_days": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  "available_time_start": "09:00:00",
  "available_time_end": "17:00:00",
  "status": "Available"
}
```

#### Get Available Doctors
```javascript
GET /api/doctors/available?date=2024-03-15&department_id=dept-uuid
```

---

## 2. OPD (Outpatient Department) Management

### Overview
The OPD module manages outpatient visits, consultations, and follow-ups with comprehensive clinical documentation.

### Database Schema

**Table: `opd_visits`**

| Field | Type | Description |
|-------|------|-------------|
| id | VARCHAR(36) | Primary key (UUID) |
| visit_id | VARCHAR(20) | Unique visit identifier |
| patient_id | VARCHAR(36) | Patient reference |
| doctor_id | VARCHAR(36) | Doctor reference |
| visit_date | DATE | Visit date |
| visit_time | TIME | Visit time |
| token_number | INT | Queue token number |
| department_id | VARCHAR(36) | Department |
| chief_complaint | TEXT | Primary complaint |
| history_of_present_illness | TEXT | HPI documentation |
| past_medical_history | TEXT | Past medical history |
| vitals | JSON | Vital signs |
| examination_findings | TEXT | Physical examination |
| diagnosis | TEXT | Clinical diagnosis |
| prescription | TEXT | Medications prescribed |
| investigations_ordered | JSON | Lab/imaging orders |
| procedures_done | TEXT | Procedures performed |
| follow_up_date | DATE | Next follow-up |
| follow_up_instructions | TEXT | Follow-up instructions |
| referral_to | VARCHAR(255) | Referral specialist |
| status | ENUM | Waiting, In Consultation, Completed, Cancelled |

### Key Features

#### 1. Visit Management
- Automatic token number generation
- Queue management
- Visit status tracking
- Real-time updates

#### 2. Clinical Documentation
- Chief complaint recording
- History of present illness (HPI)
- Past medical history
- Review of systems
- Physical examination findings

#### 3. Vital Signs Tracking
```json
{
  "temperature": 98.6,
  "blood_pressure": "120/80",
  "pulse": 72,
  "respiratory_rate": 16,
  "oxygen_saturation": 98,
  "weight": 70,
  "height": 170,
  "bmi": 24.2
}
```

#### 4. Diagnosis & Treatment
- Clinical diagnosis documentation
- Prescription management
- Investigation orders
- Procedure documentation
- Follow-up scheduling

### API Endpoints

```
GET    /api/opd                - Get all OPD visits
GET    /api/opd/:id            - Get visit by ID
POST   /api/opd                - Create new visit
PUT    /api/opd/:id            - Update visit
POST   /api/opd/:id/prescription - Add prescription
GET    /api/opd/today          - Get today's visits
GET    /api/opd/queue          - Get queue status
```

### Usage Examples

#### Create OPD Visit
```javascript
POST /api/opd
{
  "patient_id": "patient-uuid",
  "doctor_id": "doctor-uuid",
  "visit_date": "2024-03-15",
  "visit_time": "10:30:00",
  "department_id": "dept-uuid",
  "chief_complaint": "Chest pain and shortness of breath",
  "vitals": {
    "temperature": 98.6,
    "blood_pressure": "140/90",
    "pulse": 88,
    "respiratory_rate": 18,
    "oxygen_saturation": 96
  }
}
```

#### Update Visit with Diagnosis
```javascript
PUT /api/opd/:id
{
  "examination_findings": "Bilateral lung sounds clear, S1 S2 normal, no murmurs",
  "diagnosis": "Hypertension, Anxiety disorder",
  "prescription": "Amlodipine 5mg OD, Alprazolam 0.25mg PRN",
  "investigations_ordered": ["ECG", "Lipid Profile", "CBC"],
  "follow_up_date": "2024-03-29",
  "follow_up_instructions": "Monitor BP daily, lifestyle modifications",
  "status": "Completed"
}
```

---

## 3. Diagnosis Management (ICD-10)

### Overview
Comprehensive disease and diagnosis management system with ICD-10 coding, severity classification, and treatment guidelines.

### Database Schema

**Table: `diagnoses`**

| Field | Type | Description |
|-------|------|-------------|
| id | VARCHAR(36) | Primary key (UUID) |
| icd_10_code | VARCHAR(20) | ICD-10 code (unique) |
| name | VARCHAR(255) | Diagnosis name |
| description | TEXT | Detailed description |
| category | VARCHAR(100) | Disease category |
| severity | ENUM | Mild, Moderate, Severe, Critical |
| symptoms | JSON | Common symptoms |
| risk_factors | JSON | Risk factors |
| complications | JSON | Potential complications |
| treatment_guidelines | TEXT | Treatment protocols |
| is_chronic | BOOLEAN | Chronic condition flag |
| is_infectious | BOOLEAN | Infectious disease flag |
| requires_isolation | BOOLEAN | Isolation requirement |
| status | ENUM | Active, Deprecated, Under Review |

### Key Features

#### 1. ICD-10 Coding System
- Standard ICD-10 code integration
- Unique code validation
- Code-based search and retrieval
- Version tracking

#### 2. Disease Classification
- Category-based organization
- Severity levels (Mild, Moderate, Severe, Critical)
- Chronic vs. Acute classification
- Infectious disease tracking

#### 3. Clinical Information
- Symptom documentation
- Risk factor identification
- Complication tracking
- Evidence-based treatment guidelines

#### 4. Common Diagnoses Tracking
- Usage frequency monitoring
- Most common diagnoses reporting
- Trending analysis

### API Endpoints

```
GET    /api/diagnoses                  - Get all diagnoses
GET    /api/diagnoses/:id              - Get diagnosis by ID
GET    /api/diagnoses/icd/:code        - Get by ICD-10 code
GET    /api/diagnoses/category/:cat    - Get by category
GET    /api/diagnoses/common           - Get common diagnoses
POST   /api/diagnoses                  - Create diagnosis
PUT    /api/diagnoses/:id              - Update diagnosis
DELETE /api/diagnoses/:id              - Delete diagnosis
```

### Usage Examples

#### Create Diagnosis
```javascript
POST /api/diagnoses
{
  "icd_10_code": "I10",
  "name": "Essential (Primary) Hypertension",
  "description": "Persistently elevated blood pressure without identifiable cause",
  "category": "Cardiovascular",
  "severity": "Moderate",
  "symptoms": [
    "Headache",
    "Dizziness",
    "Blurred vision",
    "Chest pain"
  ],
  "risk_factors": [
    "Age > 60",
    "Family history",
    "Obesity",
    "High sodium intake",
    "Sedentary lifestyle"
  ],
  "complications": [
    "Stroke",
    "Heart attack",
    "Heart failure",
    "Kidney disease"
  ],
  "treatment_guidelines": "Lifestyle modifications, antihypertensive medications (ACE inhibitors, ARBs, CCBs, diuretics), regular monitoring",
  "is_chronic": true,
  "is_infectious": false,
  "requires_isolation": false
}
```

#### Search by Category
```javascript
GET /api/diagnoses/category/Cardiovascular?page=1&limit=20
```

---

## 4. Patient Diagnosis Tracking

### Overview
Links patients to their diagnoses with comprehensive clinical documentation, treatment plans, and outcomes tracking.

### Database Schema

**Table: `patient_diagnoses`**

| Field | Type | Description |
|-------|------|-------------|
| id | VARCHAR(36) | Primary key (UUID) |
| patient_id | VARCHAR(36) | Patient reference |
| doctor_id | VARCHAR(36) | Diagnosing doctor |
| diagnosis_id | VARCHAR(36) | Diagnosis reference |
| diagnosis_date | DATE | Date of diagnosis |
| diagnosis_type | ENUM | Primary, Secondary, Differential, Ruled Out |
| clinical_notes | TEXT | Clinical documentation |
| treatment_plan | TEXT | Treatment plan |
| medications | JSON | Prescribed medications |
| follow_up_required | BOOLEAN | Follow-up flag |
| follow_up_date | DATE | Next follow-up |
| status | ENUM | Active, Resolved, Chronic, Under Treatment |
| severity_at_diagnosis | VARCHAR(50) | Severity level |
| resolution_date | DATE | Resolution date |
| outcome | TEXT | Treatment outcome |
| visit_id | VARCHAR(36) | Associated visit |
| visit_type | ENUM | OPD, IPD, Emergency, ICU |

### Key Features

#### 1. Diagnosis Assignment
- Link diagnoses to patients
- Multiple diagnoses per patient
- Primary vs. secondary classification
- Differential diagnosis tracking

#### 2. Treatment Documentation
- Comprehensive treatment plans
- Medication tracking
- Clinical notes
- Progress monitoring

#### 3. Follow-up Management
- Scheduled follow-ups
- Compliance tracking
- Outcome documentation
- Resolution tracking

#### 4. Analytics & Reporting
- Patient diagnosis history
- Doctor statistics
- Disease prevalence
- Treatment outcomes

### API Endpoints

```
GET    /api/patient-diagnoses                      - Get all patient diagnoses
GET    /api/patient-diagnoses/:id                  - Get by ID
GET    /api/patient-diagnoses/patient/:id/active   - Get active diagnoses
GET    /api/patient-diagnoses/patient/:id/history  - Get diagnosis history
GET    /api/patient-diagnoses/doctor/:id/stats     - Get doctor statistics
POST   /api/patient-diagnoses                      - Create patient diagnosis
PUT    /api/patient-diagnoses/:id                  - Update patient diagnosis
```

### Usage Examples

#### Assign Diagnosis to Patient
```javascript
POST /api/patient-diagnoses
{
  "patient_id": "patient-uuid",
  "doctor_id": "doctor-uuid",
  "diagnosis_id": "diagnosis-uuid",
  "diagnosis_date": "2024-03-15",
  "diagnosis_type": "Primary",
  "clinical_notes": "Patient presents with persistent elevated BP readings over 3 months. No secondary causes identified.",
  "treatment_plan": "Start Amlodipine 5mg OD, lifestyle modifications (low sodium diet, regular exercise), monitor BP weekly",
  "medications": [
    {
      "name": "Amlodipine",
      "dosage": "5mg",
      "frequency": "Once daily",
      "duration": "Ongoing"
    }
  ],
  "follow_up_required": true,
  "follow_up_date": "2024-04-15",
  "status": "Under Treatment",
  "severity_at_diagnosis": "Moderate",
  "visit_id": "visit-uuid",
  "visit_type": "OPD"
}
```

#### Get Patient's Active Diagnoses
```javascript
GET /api/patient-diagnoses/patient/patient-uuid/active
```

---

## 5. Clinical Protocols

### Overview
Manages evidence-based clinical protocols, treatment guidelines, and standardized procedures.

### Database Schema

**Table: `clinical_protocols`**

| Field | Type | Description |
|-------|------|-------------|
| id | VARCHAR(36) | Primary key (UUID) |
| name | VARCHAR(255) | Protocol name |
| description | TEXT | Protocol description |
| category | VARCHAR(100) | Protocol category |
| specialty | VARCHAR(100) | Medical specialty |
| version | VARCHAR(20) | Version number |
| steps | JSON | Protocol steps |
| indications | TEXT | When to use |
| contraindications | JSON | When not to use |
| required_equipment | JSON | Equipment needed |
| estimated_duration | INT | Duration in minutes |
| evidence_level | ENUM | A, B, C, D |
| last_reviewed_date | DATE | Last review date |
| review_frequency_months | INT | Review frequency |
| status | ENUM | Active, Draft, Archived, Under Review |

### Key Features

#### 1. Protocol Management
- Step-by-step procedures
- Evidence-based guidelines
- Version control
- Regular review scheduling

#### 2. Specialty-Specific Protocols
- Organized by medical specialty
- Category classification
- Complexity levels
- Duration estimates

#### 3. Clinical Decision Support
- Indications and contraindications
- Required equipment lists
- Safety guidelines
- Best practices

#### 4. Quality Assurance
- Evidence level tracking (A-D)
- Regular review cycles
- Update notifications
- Compliance monitoring

### API Endpoints

```
GET    /api/clinical-protocols                 - Get all protocols
GET    /api/clinical-protocols/:id             - Get by ID
GET    /api/clinical-protocols/specialty/:spec - Get by specialty
GET    /api/clinical-protocols/due-for-review  - Get protocols due for review
POST   /api/clinical-protocols                 - Create protocol
PUT    /api/clinical-protocols/:id             - Update protocol
```

### Usage Examples

#### Create Clinical Protocol
```javascript
POST /api/clinical-protocols
{
  "name": "Acute Myocardial Infarction Management",
  "description": "Evidence-based protocol for managing acute MI patients",
  "category": "Emergency",
  "specialty": "Cardiology",
  "version": "2.1",
  "steps": [
    {
      "step": 1,
      "action": "Initial Assessment",
      "details": "Obtain vital signs, ECG within 10 minutes, establish IV access"
    },
    {
      "step": 2,
      "action": "Medication Administration",
      "details": "Aspirin 325mg, Clopidogrel 300mg, Morphine for pain"
    },
    {
      "step": 3,
      "action": "Reperfusion Therapy",
      "details": "PCI within 90 minutes or thrombolysis if PCI unavailable"
    }
  ],
  "indications": "Chest pain > 20 minutes, ST elevation on ECG, positive cardiac markers",
  "contraindications": [
    "Active bleeding",
    "Recent surgery (< 2 weeks)",
    "Severe uncontrolled hypertension"
  ],
  "required_equipment": [
    "ECG machine",
    "Defibrillator",
    "IV supplies",
    "Cardiac monitor"
  ],
  "estimated_duration": 120,
  "evidence_level": "A",
  "last_reviewed_date": "2024-01-15",
  "review_frequency_months": 12,
  "status": "Active"
}
```

---

## 6. Doctor Specializations & Certifications

### Overview
Tracks doctor specializations, board certifications, sub-specialties, and credential management.

### Database Schema

**Table: `doctor_specializations`**

| Field | Type | Description |
|-------|------|-------------|
| id | VARCHAR(36) | Primary key (UUID) |
| doctor_id | VARCHAR(36) | Doctor reference |
| specialization | VARCHAR(100) | Specialization name |
| sub_specialties | JSON | Sub-specialty areas |
| board_certification | BOOLEAN | Board certified flag |
| certifying_body | VARCHAR(255) | Certification authority |
| certification_number | VARCHAR(100) | Certificate number |
| certification_date | DATE | Date certified |
| expiry_date | DATE | Expiration date |
| is_primary | BOOLEAN | Primary specialization |
| years_of_experience | INT | Years in specialty |
| status | ENUM | Active, Expired, Suspended |

### Key Features

#### 1. Multiple Specializations
- Primary and secondary specializations
- Sub-specialty tracking
- Experience documentation
- Proficiency levels

#### 2. Certification Management
- Board certification tracking
- Certification numbers
- Expiry date monitoring
- Renewal reminders

#### 3. Credential Verification
- Certifying body documentation
- Status tracking
- Compliance monitoring
- Audit trail

### API Endpoints

```
GET    /api/doctor-specializations/doctor/:id      - Get doctor's specializations
GET    /api/doctor-specializations/:id             - Get by ID
GET    /api/doctor-specializations/expiring-soon   - Get expiring certifications
POST   /api/doctor-specializations                 - Create specialization
PUT    /api/doctor-specializations/:id             - Update specialization
DELETE /api/doctor-specializations/:id             - Delete specialization
```

### Usage Examples

#### Add Doctor Specialization
```javascript
POST /api/doctor-specializations
{
  "doctor_id": "doctor-uuid",
  "specialization": "Cardiology",
  "sub_specialties": [
    "Interventional Cardiology",
    "Electrophysiology"
  ],
  "board_certification": true,
  "certifying_body": "American Board of Internal Medicine",
  "certification_number": "ABIM-12345",
  "certification_date": "2015-06-15",
  "expiry_date": "2025-06-15",
  "is_primary": true,
  "years_of_experience": 9,
  "status": "Active"
}
```

---

## 7. Medical Procedures

### Overview
Comprehensive catalog of medical procedures with complexity levels, requirements, and doctor proficiency tracking.

### Database Schema

**Table: `medical_procedures`**

| Field | Type | Description |
|-------|------|-------------|
| procedure_code | VARCHAR(50) | Unique procedure code |
| name | VARCHAR(255) | Procedure name |
| category | VARCHAR(100) | Procedure category |
| specialty | VARCHAR(100) | Medical specialty |
| complexity_level | ENUM | Simple, Moderate, Complex, Highly Complex |
| estimated_duration | INT | Duration in minutes |
| requires_anesthesia | BOOLEAN | Anesthesia requirement |
| anesthesia_type | VARCHAR(100) | Type of anesthesia |
| pre_procedure_requirements | TEXT | Pre-procedure prep |
| post_procedure_care | TEXT | Post-procedure care |
| potential_complications | JSON | Possible complications |
| success_rate | DECIMAL(5,2) | Success rate percentage |
| cost_estimate | DECIMAL(10,2) | Estimated cost |

**Table: `doctor_procedures`**

| Field | Type | Description |
|-------|------|-------------|
| doctor_id | VARCHAR(36) | Doctor reference |
| procedure_id | VARCHAR(36) | Procedure reference |
| proficiency_level | ENUM | Beginner, Intermediate, Advanced, Expert |
| procedures_performed | INT | Number performed |
| success_rate | DECIMAL(5,2) | Doctor's success rate |
| last_performed_date | DATE | Last performed |
| certification_required | BOOLEAN | Certification needed |
| certification_date | DATE | Certification date |
| certification_expiry | DATE | Expiry date |

---

## 8. Doctor Performance Metrics

### Overview
Tracks comprehensive doctor performance metrics for quality assurance and continuous improvement.

### Database Schema

**Table: `doctor_performance_metrics`**

| Field | Type | Description |
|-------|------|-------------|
| doctor_id | VARCHAR(36) | Doctor reference |
| metric_date | DATE | Metric date |
| total_consultations | INT | Total consultations |
| total_diagnoses | INT | Total diagnoses made |
| average_consultation_time | INT | Avg time in minutes |
| patient_satisfaction_score | DECIMAL(3,2) | Satisfaction score |
| successful_treatments | INT | Successful outcomes |
| referrals_made | INT | Referrals to specialists |
| follow_up_compliance_rate | DECIMAL(5,2) | Follow-up compliance % |
| emergency_cases_handled | INT | Emergency cases |
| surgeries_performed | INT | Surgeries performed |
| research_publications | INT | Publications |

### Key Metrics

1. **Clinical Performance**
   - Consultation volume
   - Diagnosis accuracy
   - Treatment success rates
   - Complication rates

2. **Patient Satisfaction**
   - Patient ratings
   - Feedback scores
   - Complaint resolution
   - Return patient rate

3. **Efficiency Metrics**
   - Average consultation time
   - Patient wait time
   - Follow-up compliance
   - Documentation quality

4. **Professional Development**
   - Research publications
   - Conference participation
   - Training completed
   - Certifications maintained

---

## 9. API Endpoints Reference

### Complete Endpoint List

#### Doctor Management
```
GET    /api/doctors
GET    /api/doctors/:id
GET    /api/doctors/available
GET    /api/doctors/department/:deptId
POST   /api/doctors
PUT    /api/doctors/:id
DELETE /api/doctors/:id
GET    /api/doctors/:id/appointments
GET    /api/doctors/:id/schedule
PUT    /api/doctors/:id/availability
```

#### OPD Management
```
GET    /api/opd
GET    /api/opd/:id
POST   /api/opd
PUT    /api/opd/:id
POST   /api/opd/:id/prescription
GET    /api/opd/today
GET    /api/opd/queue
```

#### Diagnosis Management
```
GET    /api/diagnoses
GET    /api/diagnoses/:id
GET    /api/diagnoses/icd/:code
GET    /api/diagnoses/category/:category
GET    /api/diagnoses/common
POST   /api/diagnoses
PUT    /api/diagnoses/:id
DELETE /api/diagnoses/:id
```

#### Patient Diagnosis
```
GET    /api/patient-diagnoses
GET    /api/patient-diagnoses/:id
GET    /api/patient-diagnoses/patient/:patientId/active
GET    /api/patient-diagnoses/patient/:patientId/history
GET    /api/patient-diagnoses/doctor/:doctorId/stats
POST   /api/patient-diagnoses
PUT    /api/patient-diagnoses/:id
```

#### Clinical Protocols
```
GET    /api/clinical-protocols
GET    /api/clinical-protocols/:id
GET    /api/clinical-protocols/specialty/:specialty
GET    /api/clinical-protocols/due-for-review
POST   /api/clinical-protocols
PUT    /api/clinical-protocols/:id
```

#### Doctor Specializations
```
GET    /api/doctor-specializations/doctor/:doctorId
GET    /api/doctor-specializations/:id
GET    /api/doctor-specializations/expiring-soon
POST   /api/doctor-specializations
PUT    /api/doctor-specializations/:id
DELETE /api/doctor-specializations/:id
```

---

## 10. Integration Guide

### Setting Up the Advanced Doctor Modules

#### Step 1: Run Database Migration
```bash
node scripts/migrate_advanced_doctor_modules.js
```

#### Step 2: Update Route Configuration
Routes are automatically configured in `/routes/index.js`

#### Step 3: Seed Sample Data (Optional)
```bash
node scripts/seed_doctor_modules.js
```

### Frontend Integration

#### Doctor Profile Component
```typescript
import { doctorService } from '@/services/doctorService';

// Get doctor with specializations
const doctor = await doctorService.getById(doctorId);
const specializations = await doctorSpecializationService.getByDoctorId(doctorId);
```

#### OPD Visit Management
```typescript
import { opdService } from '@/services/opdService';

// Create OPD visit
const visit = await opdService.create({
  patient_id: patientId,
  doctor_id: doctorId,
  visit_date: '2024-03-15',
  chief_complaint: 'Chest pain'
});

// Update with diagnosis
await opdService.update(visit.id, {
  diagnosis: 'Hypertension',
  prescription: 'Amlodipine 5mg OD'
});
```

#### Diagnosis Assignment
```typescript
import { patientDiagnosisService } from '@/services/patientDiagnosisService';

// Assign diagnosis to patient
await patientDiagnosisService.create({
  patient_id: patientId,
  doctor_id: doctorId,
  diagnosis_id: diagnosisId,
  diagnosis_type: 'Primary',
  treatment_plan: 'Medication and lifestyle modifications'
});
```

### Best Practices

1. **Data Validation**
   - Always validate ICD-10 codes
   - Ensure required fields are present
   - Validate date formats

2. **Error Handling**
   - Implement try-catch blocks
   - Provide meaningful error messages
   - Log errors for debugging

3. **Performance Optimization**
   - Use pagination for large datasets
   - Implement caching where appropriate
   - Optimize database queries

4. **Security**
   - Authenticate all requests
   - Implement role-based access control
   - Sanitize user inputs

5. **Audit Trail**
   - Log all diagnosis assignments
   - Track protocol changes
   - Monitor certification expirations

---

## Conclusion

This advanced doctor management system provides comprehensive tools for managing doctors, OPD operations, diagnoses with ICD-10 coding, clinical protocols, and performance tracking. The system is designed to support evidence-based medicine, improve patient outcomes, and streamline clinical workflows.

For additional support or questions, please refer to the API documentation or contact the development team.

**Version:** 1.0  
**Last Updated:** March 2024  
**Author:** Michu Tech
