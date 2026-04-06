/**
 * Payroll Routes
 */
const express = require('express');
const router = express.Router();
const PayrollController = require('../controllers/payroll.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);

// Stats
router.get('/stats', PayrollController.getStats);

// Salary Structures
router.get('/salary-structures', PayrollController.getAllSalaryStructures);
router.get('/salary-structures/:staffId', PayrollController.getSalaryStructure);
router.put('/salary-structures/:staffId', authorize(['admin', 'accountant']), PayrollController.setSalaryStructure);

// Payroll Records
router.get('/', PayrollController.getAll);
router.get('/:id', PayrollController.getById);
router.post('/generate', authorize(['admin', 'accountant']), PayrollController.generate);
router.post('/bulk-generate', authorize(['admin', 'accountant']), PayrollController.bulkGenerate);
router.put('/:id', authorize(['admin', 'accountant']), PayrollController.update);
router.put('/:id/approve', authorize(['admin']), PayrollController.approve);
router.put('/:id/mark-paid', authorize(['admin', 'accountant']), PayrollController.markPaid);
router.delete('/:id', authorize(['admin', 'accountant']), PayrollController.delete);

module.exports = router;
