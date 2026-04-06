-- Migration: Add new columns to appointments table
-- Description: Adds department, symptoms, payment_status, payment_method, and amount columns

ALTER TABLE appointments
ADD COLUMN department VARCHAR(100) AFTER type,
ADD COLUMN symptoms TEXT AFTER reason,
ADD COLUMN payment_status ENUM('Pending', 'Paid', 'Partially Paid', 'Waived') DEFAULT 'Pending' AFTER status,
ADD COLUMN payment_method VARCHAR(50) AFTER payment_status,
ADD COLUMN amount DECIMAL(10, 2) DEFAULT 0.00 AFTER payment_method;
