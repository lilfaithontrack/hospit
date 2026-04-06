/**
 * Service Index
 * Exports all services for easy importing
 */
export { default as api } from './api';
export { authService } from './authService';
export { patientService } from './patientService';
export { doctorService } from './doctorService';
export { appointmentService } from './appointmentService';
export { staffService } from './staffService';
export { emergencyService } from './emergencyService';
export { ipdService, opdService } from './admissionService';
export { labTestService, radiologyService } from './diagnosticService';
export { pharmacyService } from './pharmacyService';
export { billingService, bloodBankService } from './billingService';
export { roomService, icuService, surgeryService } from './facilityService';
export * from './staffRoleService';
export * from './insuranceService';
export * from './ictService';
export * from './securityService';
