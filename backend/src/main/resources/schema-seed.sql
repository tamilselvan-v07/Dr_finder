-- MedPulse TN / Dr_finder MySQL Initialization & Seed Data
-- Run manually in MySQL Workbench or CLI after creating the schema:
--   mysql -u root -p < backend/src/main/resources/schema-seed.sql

CREATE DATABASE IF NOT EXISTS `medpulse_tn`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE `medpulse_tn`;

-- Hospitals (Sample key districts across Tamil Nadu)
INSERT INTO `hospitals` (`hospital_name`, `district`, `specialty`, `address`, `contact`, `lat`, `lon`, `created_at`) VALUES
('Rajiv Gandhi Government General Hospital (RGGGH)', 'Chennai', 'Cardiology, Neurology, Multi-Specialty Trauma', 'EVR Periyar Salai, Park Town, Chennai - 600003', '+91 44 2530 5000', 13.08270000, 80.27070000, NOW()),
('Govt Stanley Medical College Hospital', 'Chennai', 'Plastic Surgery, Pediatrics, Emergency Care', 'Old Jail Road, Royapuram, Chennai - 600013', '+91 44 2528 1351', 13.10750000, 80.28720000, NOW()),
('Coimbatore Medical College Hospital', 'Coimbatore', 'Cardiology, Orthopedics, Intensive Care', 'Trichy Road, Coimbatore - 641018', '+91 422 230 1393', 11.01680000, 76.95580000, NOW()),
('Madurai Govt Rajaji Hospital', 'Madurai', 'Multi-Specialty, Cardiology, Pediatrics', 'Panagal Road, Shenoy Nagar, Madurai - 625020', '+91 452 253 2535', 9.92520000, 78.11980000, NOW()),
('Govt Mohan Kumaramangalam Medical College Hospital', 'Salem', 'Neurology, Oncology, Emergency Trauma Center', 'Steel Plant Road, Salem - 636030', '+91 427 226 0204', 11.66430000, 78.14600000, NOW()),
('Vellore Government Medical College Hospital', 'Vellore', 'Pulmonology, General Surgery, ICU', 'Adukkamparai, Vellore - 632011', '+91 416 226 0900', 12.91650000, 79.13250000, NOW()),
('Govt KAP Viswanatham Medical College Hospital', 'Tiruchirappalli', 'Gastroenterology, Orthopedics, General Care', 'Periyamilaguparai, Tiruchirappalli - 620001', '+91 431 240 1011', 10.79050000, 78.70470000, NOW()),
('Tirunelveli Medical College Hospital', 'Tirunelveli', 'Nephrology, Pediatrics, Cardiology', 'High Ground, Tirunelveli - 627011', '+91 462 257 2733', 8.71390000, 77.75670000, NOW());

-- Blood Bank Stock
INSERT INTO `blood_bank` (`blood_bank_name`, `district`, `address`, `blood_group`, `units`, `contact`, `lat`, `lon`, `last_updated`) VALUES
('RGGGH Central Blood Bank', 'Chennai', 'EVR Periyar Salai, Park Town, Chennai', 'A+', 28, '+91 44 2530 5000', 13.08270000, 80.27070000, NOW()),
('RGGGH Central Blood Bank', 'Chennai', 'EVR Periyar Salai, Park Town, Chennai', 'O+', 45, '+91 44 2530 5000', 13.08270000, 80.27070000, NOW()),
('Stanley Hospital Blood Center', 'Chennai', 'Old Jail Road, Royapuram, Chennai', 'O-', 8, '+91 44 2528 1351', 13.10750000, 80.28720000, NOW()),
('Salem Medical College Blood Bank', 'Salem', 'Steel Plant Road, Salem', 'B+', 18, '+91 427 226 0204', 11.66430000, 78.14600000, NOW()),
('Coimbatore GH Blood Bank', 'Coimbatore', 'Trichy Road, Coimbatore', 'A+', 30, '+91 422 230 1393', 11.01680000, 76.95580000, NOW()),
('Madurai Rajaji Blood Center', 'Madurai', 'Panagal Road, Madurai', 'AB-', 2, '+91 452 253 2535', 9.92520000, 78.11980000, NOW());

-- Canonical Doctors (reusing schema.sql structure; enum values IN/EMR/OFF)
INSERT INTO `doctors` (`doc_code`, `hpr_id`, `doctor_name`, `qualification`, `department`, `hospital_name`, `district`, `cabin`, `status`, `note`, `lat`, `lon`, `opd_start_time`, `opd_end_time`, `created_at`) VALUES
('D1001', 'HPR_18492', 'Dr. K. Raman', 'MD Cardiology', 'Cardiology', 'Rajiv Gandhi Government General Hospital (RGGGH)', 'Chennai', 'Cabin 1, Block A', 'IN', 'In OPD Consultation', 13.08270000, 80.27070000, '09:00:00', '16:00:00', NOW()),
('D1002', 'HPR_29104', 'Dr. S. Meenakshi', 'DM Neurology', 'Neurology', 'Govt Stanley Medical College Hospital', 'Chennai', 'Cabin 3, Block B', 'EMR', 'In Emergency Surgery Wing', 13.10750000, 80.28720000, '08:30:00', '15:30:00', NOW()),
('D1007', 'HPR_30491', 'Dr. P. Vijayakumar', 'MS Orthopedics', 'Orthopedics', 'Govt Mohan Kumaramangalam Medical College Hospital', 'Salem', 'Cabin 2, Block C', 'IN', 'Available for OP Patients', 11.66430000, 78.14600000, '09:00:00', '17:00:00', NOW()),
('D1013', 'HPR_41920', 'Dr. M. Sundar', 'MD Cardiology', 'Cardiology', 'Coimbatore Medical College Hospital', 'Coimbatore', 'Cabin 1, Main Block', 'IN', 'Conducting rounds until 1:00 PM', 11.01680000, 76.95580000, '09:00:00', '16:30:00', NOW()),
('D1019', 'HPR_52819', 'Dr. R. Anitha', 'MS Obstetrics', 'Gynecology', 'Madurai Govt Rajaji Hospital', 'Madurai', 'Cabin 4, Maternity Block', 'OFF', 'Post-duty rest', 9.92520000, 78.11980000, '10:00:00', '16:00:00', NOW());

-- Full 40-hospital Tamil Nadu seed can also be copied from archive/php-legacy/schema.sql.
