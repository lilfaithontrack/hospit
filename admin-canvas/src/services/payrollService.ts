import api from './api';

export interface SalaryStructure {
    id: string;
    staff_id: string;
    staff_name: string;
    staff_code: string;
    role: string;
    department_name: string;
    basic_salary: number;
    housing_allowance: number;
    transport_allowance: number;
    medical_allowance: number;
    bank_name: string;
    account_number: string;
    account_name: string;
    effective_date: string;
}

export interface PayrollRecord {
    id: string;
    payroll_number: string;
    staff_id: string;
    staff_name: string;
    staff_code: string;
    role: string;
    department_name: string;
    pay_period_month: number;
    pay_period_year: number;
    basic_salary: number;
    housing_allowance: number;
    transport_allowance: number;
    medical_allowance: number;
    other_allowances: number;
    total_allowances: number;
    overtime_hours: number;
    overtime_amount: number;
    working_days: number;
    absent_days: number;
    income_tax: number;
    pension_employee: number;
    pension_employer: number;
    other_deductions: number;
    total_deductions: number;
    gross_salary: number;
    net_salary: number;
    status: 'Draft' | 'Approved' | 'Paid' | 'Cancelled';
    payment_method: string;
    payment_date: string;
    payment_reference: string;
    bank_name: string;
    account_number: string;
    created_at: string;
}

export const payrollService = {
    getStats: async (year?: number) => {
        const response = await api.get('/payroll/stats', { params: { year } });
        return response.data;
    },
    getAll: async (params?: any) => {
        const response = await api.get('/payroll', { params });
        return response.data;
    },
    getById: async (id: string) => {
        const response = await api.get(`/payroll/${id}`);
        return response.data;
    },
    generate: async (data: any) => {
        const response = await api.post('/payroll/generate', data);
        return response.data;
    },
    bulkGenerate: async (month: number, year: number) => {
        const response = await api.post('/payroll/bulk-generate', { month, year });
        return response.data;
    },
    update: async (id: string, data: any) => {
        const response = await api.put(`/payroll/${id}`, data);
        return response.data;
    },
    approve: async (id: string) => {
        const response = await api.put(`/payroll/${id}/approve`);
        return response.data;
    },
    markPaid: async (id: string, data: any) => {
        const response = await api.put(`/payroll/${id}/mark-paid`, data);
        return response.data;
    },
    delete: async (id: string) => {
        const response = await api.delete(`/payroll/${id}`);
        return response.data;
    },
    getAllSalaryStructures: async (params?: any) => {
        const response = await api.get('/payroll/salary-structures', { params });
        return response.data;
    },
    getSalaryStructure: async (staffId: string) => {
        const response = await api.get(`/payroll/salary-structures/${staffId}`);
        return response.data;
    },
    setSalaryStructure: async (staffId: string, data: any) => {
        const response = await api.put(`/payroll/salary-structures/${staffId}`, data);
        return response.data;
    },
};
