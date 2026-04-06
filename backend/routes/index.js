/**
 * Route Index
 * Aggregates all routes
 */

const express = require('express');
const router = express.Router();

// Import routes
const authRoutes = require('./auth.routes');
const patientRoutes = require('./patient.routes');
const doctorRoutes = require('./doctor.routes');
const staffRoutes = require('./staff.routes');
const appointmentRoutes = require('./appointment.routes');
const emergencyRoutes = require('./emergency.routes');
const surgeryRoutes = require('./surgery.routes');
const icuRoutes = require('./icu.routes');
const opdRoutes = require('./opd.routes');
const ipdRoutes = require('./ipd.routes');
const labTestRoutes = require('./labTest.routes');
const radiologyRoutes = require('./radiology.routes');
const bloodBankRoutes = require('./bloodBank.routes');
const pharmacyRoutes = require('./pharmacy.routes');
const billingRoutes = require('./billing.routes');
const roomRoutes = require('./room.routes');
const staffRoleRoutes = require('./staffRole.routes');

const medicalEquipmentRoutes = require('./medicalEquipment.routes');

// Advanced Doctor Management Routes
const diagnosisRoutes = require('./diagnosis.routes');
const patientDiagnosisRoutes = require('./patientDiagnosis.routes');
const clinicalProtocolRoutes = require('./clinicalProtocol.routes');
const doctorSpecializationRoutes = require('./doctorSpecialization.routes');

// Patient Care and Nursing Routes
const medicationAdministrationRoutes = require('./medicationAdministration.routes');
const patientMonitoringRoutes = require('./patientMonitoring.routes');
const nursingDiagnosisRoutes = require('./nursingDiagnosis.routes');
const shiftHandoverRoutes = require('./shiftHandover.routes');

// Mount routes
router.use('/auth', authRoutes);
router.use('/patients', patientRoutes);
router.use('/doctors', doctorRoutes);
router.use('/staff', staffRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/emergency', emergencyRoutes);
router.use('/surgeries', surgeryRoutes);
router.use('/icu', icuRoutes);
router.use('/opd', opdRoutes);
router.use('/ipd', ipdRoutes);
router.use('/lab-tests', labTestRoutes);
router.use('/radiology', radiologyRoutes);
router.use('/equipment', medicalEquipmentRoutes);
router.use('/blood-bank', bloodBankRoutes);
router.use('/pharmacy', pharmacyRoutes);
router.use('/bills', billingRoutes);
router.use('/rooms', roomRoutes);
router.use('/staff-roles', staffRoleRoutes);
router.use('/shifts', require('./shift.routes'));
router.use('/insurance', require('./insurance.routes'));
router.use('/ict', require('./ict.routes'));
router.use('/security', require('./security.routes'));
router.use('/ambulance', require('./ambulance.routes'));
router.use('/diet', require('./diet.routes'));
router.use('/feedback', require('./feedback.routes'));
router.use('/assets', require('./asset.routes'));
router.use('/inventory', require('./inventory.routes'));
router.use('/settings', require('./settings.routes'));
router.use('/notifications', require('./notification.routes'));
router.use('/payroll', require('./payroll.routes'));
router.use('/license', require('./license.routes'));

// Advanced Doctor Management
router.use('/diagnoses', diagnosisRoutes);
router.use('/patient-diagnoses', patientDiagnosisRoutes);
router.use('/clinical-protocols', clinicalProtocolRoutes);
router.use('/doctor-specializations', doctorSpecializationRoutes);

// Patient Care and Nursing
router.use('/medication-administration', medicationAdministrationRoutes);
router.use('/patient-monitoring', patientMonitoringRoutes);
router.use('/nursing-diagnoses', nursingDiagnosisRoutes);
router.use('/shift-handovers', shiftHandoverRoutes);

// API info endpoint
router.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Medical Management System API v1.0',
        author: 'Michu Tech',
        endpoints: {
            auth: '/api/auth',
            patients: '/api/patients',
            doctors: '/api/doctors',
            staff: '/api/staff',
            staffRoles: '/api/staff-roles',
            appointments: '/api/appointments',
            emergency: '/api/emergency',
            surgeries: '/api/surgeries',
            icu: '/api/icu',
            opd: '/api/opd',
            ipd: '/api/ipd',
            labTests: '/api/lab-tests',
            radiology: '/api/radiology',
            bloodBank: '/api/blood-bank',
            pharmacy: '/api/pharmacy',
            billing: '/api/bills',
            rooms: '/api/rooms',
            feedback: '/api/feedback',
            assets: '/api/assets',
            inventory: '/api/inventory',
            settings: '/api/settings',
            notifications: '/api/notifications',
            payroll: '/api/payroll',
            diagnoses: '/api/diagnoses',
            patientDiagnoses: '/api/patient-diagnoses',
            clinicalProtocols: '/api/clinical-protocols',
            doctorSpecializations: '/api/doctor-specializations',
            medicationAdministration: '/api/medication-administration',
            patientMonitoring: '/api/patient-monitoring',
            nursingDiagnoses: '/api/nursing-diagnoses',
            shiftHandovers: '/api/shift-handovers'
        }
    });
});

module.exports = router;
