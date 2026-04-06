/**
 * Seed Script for Advanced Doctor Modules
 * Populates sample data for diagnoses, clinical protocols, and specializations
 */

require('dotenv').config();
const db = require('../config/db.config');
const { v4: uuidv4 } = require('uuid');

// Sample Diagnoses (ICD-10)
const sampleDiagnoses = [
  {
    id: uuidv4(),
    icd_10_code: 'I10',
    name: 'Essential (Primary) Hypertension',
    description: 'Persistently elevated blood pressure without identifiable cause',
    category: 'Cardiovascular',
    severity: 'Moderate',
    symptoms: JSON.stringify(['Headache', 'Dizziness', 'Blurred vision', 'Chest pain']),
    risk_factors: JSON.stringify(['Age > 60', 'Family history', 'Obesity', 'High sodium intake', 'Sedentary lifestyle']),
    complications: JSON.stringify(['Stroke', 'Heart attack', 'Heart failure', 'Kidney disease']),
    treatment_guidelines: 'Lifestyle modifications, antihypertensive medications (ACE inhibitors, ARBs, CCBs, diuretics), regular monitoring',
    is_chronic: true,
    is_infectious: false,
    requires_isolation: false,
    status: 'Active'
  },
  {
    id: uuidv4(),
    icd_10_code: 'E11',
    name: 'Type 2 Diabetes Mellitus',
    description: 'Metabolic disorder characterized by high blood sugar, insulin resistance, and relative insulin deficiency',
    category: 'Endocrine',
    severity: 'Moderate',
    symptoms: JSON.stringify(['Increased thirst', 'Frequent urination', 'Increased hunger', 'Fatigue', 'Blurred vision', 'Slow healing wounds']),
    risk_factors: JSON.stringify(['Obesity', 'Sedentary lifestyle', 'Family history', 'Age > 45', 'Gestational diabetes history']),
    complications: JSON.stringify(['Diabetic retinopathy', 'Diabetic nephropathy', 'Diabetic neuropathy', 'Cardiovascular disease', 'Foot ulcers']),
    treatment_guidelines: 'Diet and exercise, oral hypoglycemic agents (Metformin, Sulfonylureas, DPP-4 inhibitors), insulin therapy if needed, regular HbA1c monitoring',
    is_chronic: true,
    is_infectious: false,
    requires_isolation: false,
    status: 'Active'
  },
  {
    id: uuidv4(),
    icd_10_code: 'J18.9',
    name: 'Pneumonia, Unspecified Organism',
    description: 'Inflammation of the lung parenchyma caused by various infectious agents',
    category: 'Respiratory',
    severity: 'Severe',
    symptoms: JSON.stringify(['Cough with sputum', 'Fever', 'Chest pain', 'Shortness of breath', 'Fatigue', 'Confusion (elderly)']),
    risk_factors: JSON.stringify(['Age < 2 or > 65', 'Chronic lung disease', 'Smoking', 'Immunocompromised', 'Recent viral infection']),
    complications: JSON.stringify(['Respiratory failure', 'Sepsis', 'Pleural effusion', 'Lung abscess', 'Bacteremia']),
    treatment_guidelines: 'Antibiotics (based on severity and risk factors), oxygen therapy, hydration, respiratory support if needed, hospitalization for severe cases',
    is_chronic: false,
    is_infectious: true,
    requires_isolation: true,
    status: 'Active'
  },
  {
    id: uuidv4(),
    icd_10_code: 'M79.3',
    name: 'Panniculitis, Unspecified',
    description: 'Inflammation of subcutaneous adipose tissue',
    category: 'Musculoskeletal',
    severity: 'Mild',
    symptoms: JSON.stringify(['Tender subcutaneous nodules', 'Skin redness', 'Fever', 'Malaise']),
    risk_factors: JSON.stringify(['Obesity', 'Trauma', 'Infection', 'Autoimmune conditions']),
    complications: JSON.stringify(['Ulceration', 'Scarring', 'Chronic pain']),
    treatment_guidelines: 'NSAIDs, corticosteroids, treat underlying cause, rest and elevation',
    is_chronic: false,
    is_infectious: false,
    requires_isolation: false,
    status: 'Active'
  },
  {
    id: uuidv4(),
    icd_10_code: 'K21.9',
    name: 'Gastro-Esophageal Reflux Disease (GERD)',
    description: 'Chronic digestive disease where stomach acid flows back into the esophagus',
    category: 'Gastrointestinal',
    severity: 'Mild',
    symptoms: JSON.stringify(['Heartburn', 'Regurgitation', 'Chest pain', 'Difficulty swallowing', 'Chronic cough']),
    risk_factors: JSON.stringify(['Obesity', 'Hiatal hernia', 'Pregnancy', 'Smoking', 'Certain foods and beverages']),
    complications: JSON.stringify(['Esophagitis', 'Esophageal stricture', 'Barretts esophagus', 'Esophageal cancer']),
    treatment_guidelines: 'Lifestyle modifications, antacids, H2 blockers, PPIs (Omeprazole, Pantoprazole), surgery for severe cases',
    is_chronic: true,
    is_infectious: false,
    requires_isolation: false,
    status: 'Active'
  },
  {
    id: uuidv4(),
    icd_10_code: 'F41.1',
    name: 'Generalized Anxiety Disorder',
    description: 'Persistent and excessive worry about various aspects of life',
    category: 'Mental Health',
    severity: 'Moderate',
    symptoms: JSON.stringify(['Excessive worry', 'Restlessness', 'Fatigue', 'Difficulty concentrating', 'Muscle tension', 'Sleep disturbance']),
    risk_factors: JSON.stringify(['Family history', 'Stressful life events', 'Chronic medical conditions', 'Substance abuse']),
    complications: JSON.stringify(['Depression', 'Substance abuse', 'Impaired quality of life', 'Physical health problems']),
    treatment_guidelines: 'Cognitive behavioral therapy (CBT), SSRIs (Sertraline, Escitalopram), SNRIs, benzodiazepines for short-term use, relaxation techniques',
    is_chronic: true,
    is_infectious: false,
    requires_isolation: false,
    status: 'Active'
  },
  {
    id: uuidv4(),
    icd_10_code: 'N18.3',
    name: 'Chronic Kidney Disease, Stage 3',
    description: 'Moderate decrease in kidney function (GFR 30-59 mL/min)',
    category: 'Renal',
    severity: 'Moderate',
    symptoms: JSON.stringify(['Fatigue', 'Swelling', 'Changes in urination', 'Nausea', 'Loss of appetite']),
    risk_factors: JSON.stringify(['Diabetes', 'Hypertension', 'Family history', 'Age > 60', 'Cardiovascular disease']),
    complications: JSON.stringify(['Progression to ESRD', 'Cardiovascular disease', 'Anemia', 'Bone disease', 'Electrolyte imbalances']),
    treatment_guidelines: 'Control blood pressure and diabetes, ACE inhibitors/ARBs, dietary modifications, treat complications, nephrology referral',
    is_chronic: true,
    is_infectious: false,
    requires_isolation: false,
    status: 'Active'
  },
  {
    id: uuidv4(),
    icd_10_code: 'I21.9',
    name: 'Acute Myocardial Infarction, Unspecified',
    description: 'Heart attack due to blocked blood flow to heart muscle',
    category: 'Cardiovascular',
    severity: 'Critical',
    symptoms: JSON.stringify(['Chest pain', 'Shortness of breath', 'Nausea', 'Sweating', 'Arm/jaw pain', 'Dizziness']),
    risk_factors: JSON.stringify(['Smoking', 'Hypertension', 'High cholesterol', 'Diabetes', 'Family history', 'Obesity', 'Sedentary lifestyle']),
    complications: JSON.stringify(['Heart failure', 'Arrhythmias', 'Cardiogenic shock', 'Cardiac rupture', 'Death']),
    treatment_guidelines: 'Emergency PCI or thrombolysis, aspirin, clopidogrel, beta-blockers, ACE inhibitors, statins, cardiac rehabilitation',
    is_chronic: false,
    is_infectious: false,
    requires_isolation: false,
    status: 'Active'
  }
];

// Sample Clinical Protocols
const sampleProtocols = [
  {
    id: uuidv4(),
    name: 'Acute Myocardial Infarction Management',
    description: 'Evidence-based protocol for managing acute MI patients in emergency department',
    category: 'Emergency',
    specialty: 'Cardiology',
    version: '2.1',
    steps: JSON.stringify([
      { step: 1, action: 'Initial Assessment', details: 'Obtain vital signs, 12-lead ECG within 10 minutes, establish IV access, oxygen if SpO2 < 94%' },
      { step: 2, action: 'Medication Administration', details: 'Aspirin 325mg chewed, Clopidogrel 300-600mg, Morphine 2-4mg IV for pain, Nitroglycerin SL if BP permits' },
      { step: 3, action: 'Risk Stratification', details: 'STEMI vs NSTEMI, calculate TIMI/GRACE score, assess for contraindications to reperfusion' },
      { step: 4, action: 'Reperfusion Therapy', details: 'Primary PCI within 90 minutes (door-to-balloon) or fibrinolysis within 30 minutes if PCI unavailable' },
      { step: 5, action: 'Post-Reperfusion Care', details: 'Beta-blocker, ACE inhibitor, statin, dual antiplatelet therapy, cardiac monitoring, risk factor modification' }
    ]),
    indications: 'Chest pain > 20 minutes, ST elevation on ECG, positive cardiac biomarkers, high-risk NSTEMI',
    contraindications: JSON.stringify(['Active bleeding', 'Recent surgery < 2 weeks', 'Severe uncontrolled hypertension > 180/110', 'History of hemorrhagic stroke']),
    required_equipment: JSON.stringify(['ECG machine', 'Defibrillator', 'Cardiac monitor', 'IV supplies', 'Oxygen delivery system', 'Emergency medications']),
    estimated_duration: 120,
    evidence_level: 'A',
    last_reviewed_date: '2024-01-15',
    review_frequency_months: 12,
    status: 'Active'
  },
  {
    id: uuidv4(),
    name: 'Diabetic Ketoacidosis (DKA) Management',
    description: 'Protocol for managing diabetic ketoacidosis in emergency and ICU settings',
    category: 'Emergency',
    specialty: 'Endocrinology',
    version: '1.5',
    steps: JSON.stringify([
      { step: 1, action: 'Diagnosis Confirmation', details: 'Blood glucose > 250 mg/dL, pH < 7.3, serum bicarbonate < 18 mEq/L, positive ketones' },
      { step: 2, action: 'Fluid Resuscitation', details: '0.9% NS 1-1.5 L in first hour, then 250-500 mL/hr based on hydration status' },
      { step: 3, action: 'Insulin Therapy', details: 'Regular insulin 0.1 units/kg IV bolus, then 0.1 units/kg/hr continuous infusion' },
      { step: 4, action: 'Electrolyte Replacement', details: 'Potassium replacement when K+ < 5.3 mEq/L, monitor closely' },
      { step: 5, action: 'Monitoring', details: 'Hourly glucose, q2h electrolytes and VBG until resolution, neuro checks' }
    ]),
    indications: 'Hyperglycemia with ketoacidosis, altered mental status, dehydration, Kussmaul respirations',
    contraindications: JSON.stringify(['Hyperosmolar hyperglycemic state (different protocol)', 'Euglycemic DKA (modify insulin dose)']),
    required_equipment: JSON.stringify(['IV pumps', 'Cardiac monitor', 'Blood glucose monitor', 'Laboratory access', 'ICU bed']),
    estimated_duration: 360,
    evidence_level: 'A',
    last_reviewed_date: '2024-02-01',
    review_frequency_months: 12,
    status: 'Active'
  },
  {
    id: uuidv4(),
    name: 'Hypertensive Emergency Management',
    description: 'Protocol for managing severe hypertension with end-organ damage',
    category: 'Emergency',
    specialty: 'Internal Medicine',
    version: '1.3',
    steps: JSON.stringify([
      { step: 1, action: 'Assessment', details: 'BP measurement, assess for end-organ damage (chest pain, dyspnea, neurological symptoms, visual changes)' },
      { step: 2, action: 'Initial Monitoring', details: 'Continuous BP monitoring, ECG, labs (BMP, troponin, BNP), imaging as indicated' },
      { step: 3, action: 'IV Antihypertensive', details: 'Labetalol 20mg IV bolus or nicardipine infusion, target 25% BP reduction in first hour' },
      { step: 4, action: 'Gradual BP Control', details: 'Reduce BP to 160/100 over 2-6 hours, avoid rapid reduction' },
      { step: 5, action: 'Transition to Oral', details: 'Once stable, transition to oral antihypertensives, identify and treat underlying cause' }
    ]),
    indications: 'SBP > 180 mmHg or DBP > 120 mmHg with signs of acute end-organ damage',
    contraindications: JSON.stringify(['Aortic dissection (different protocol)', 'Ischemic stroke (permissive hypertension initially)']),
    required_equipment: JSON.stringify(['Arterial line or automated BP cuff', 'IV pump', 'Cardiac monitor', 'Emergency medications']),
    estimated_duration: 240,
    evidence_level: 'B',
    last_reviewed_date: '2024-01-20',
    review_frequency_months: 12,
    status: 'Active'
  }
];

async function seed() {
  try {
    console.log('Starting seed process for advanced doctor modules...\n');

    // Seed Diagnoses
    console.log('Seeding diagnoses...');
    for (const diagnosis of sampleDiagnoses) {
      await db.query(
        `INSERT INTO diagnoses (
          id, icd_10_code, name, description, category, severity,
          symptoms, risk_factors, complications, treatment_guidelines,
          is_chronic, is_infectious, requires_isolation, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE name = VALUES(name)`,
        [
          diagnosis.id,
          diagnosis.icd_10_code,
          diagnosis.name,
          diagnosis.description,
          diagnosis.category,
          diagnosis.severity,
          diagnosis.symptoms,
          diagnosis.risk_factors,
          diagnosis.complications,
          diagnosis.treatment_guidelines,
          diagnosis.is_chronic,
          diagnosis.is_infectious,
          diagnosis.requires_isolation,
          diagnosis.status
        ]
      );
    }
    console.log(`✓ Seeded ${sampleDiagnoses.length} diagnoses\n`);

    // Seed Clinical Protocols
    console.log('Seeding clinical protocols...');
    for (const protocol of sampleProtocols) {
      await db.query(
        `INSERT INTO clinical_protocols (
          id, name, description, category, specialty, version,
          steps, indications, contraindications, required_equipment,
          estimated_duration, evidence_level, last_reviewed_date,
          review_frequency_months, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE name = VALUES(name)`,
        [
          protocol.id,
          protocol.name,
          protocol.description,
          protocol.category,
          protocol.specialty,
          protocol.version,
          protocol.steps,
          protocol.indications,
          protocol.contraindications,
          protocol.required_equipment,
          protocol.estimated_duration,
          protocol.evidence_level,
          protocol.last_reviewed_date,
          protocol.review_frequency_months,
          protocol.status
        ]
      );
    }
    console.log(`✓ Seeded ${sampleProtocols.length} clinical protocols\n`);

    console.log('✓ Seed process completed successfully!');
    console.log('\nSample data has been added to:');
    console.log('  - Diagnoses (ICD-10 codes)');
    console.log('  - Clinical Protocols');
    console.log('\nYou can now test the advanced doctor management features.');

    process.exit(0);
  } catch (error) {
    console.error('Seed process failed:', error);
    process.exit(1);
  }
}

seed();
