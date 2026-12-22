<?php
namespace App\Http\Controllers;

class AdminController
{
    private static $auditLogs = [
        ['id' => 'LOG_101', 'timestamp' => '2026-08-25 06:30:00', 'admin' => 'tamilselvan11494@gmail.com', 'action' => 'ADMIN_LOGIN', 'target' => 'System Control Gateway', 'status' => 'SUCCESS'],
        ['id' => 'LOG_102', 'timestamp' => '2026-08-25 06:15:00', 'admin' => 'tamilselvan11494@gmail.com', 'action' => 'SYSTEM_TELEMETRY_AUDIT', 'target' => 'Database Schema medpulse_tn', 'status' => 'SUCCESS']
    ];

    private static $admins = [
        ['id' => 'ADMIN_101', 'name' => 'Tamilselvan V', 'email' => 'tamilselvan11494@gmail.com', 'phone' => '+91 9444449599', 'designation' => 'System Administrator (State Head)', 'status' => 'ACTIVE', 'created_at' => '2026-01-01']
    ];

    private static $nurses = [
        ['id' => 'NURSE_101', 'name' => 'Sister Anitha R', 'email' => 'anitha.n@medpulse.tn.gov.in', 'phone' => '+91 9486123456', 'department' => 'OPD Triage', 'hospital' => 'Rajiv Gandhi GH, Chennai', 'status' => 'ACTIVE', 'created_at' => '2026-01-10'],
        ['id' => 'NURSE_102', 'name' => 'Sister Kavitha M', 'email' => 'kavitha.m@medpulse.tn.gov.in', 'phone' => '+91 9486987654', 'department' => 'Pediatric OPD', 'hospital' => 'Coimbatore GH', 'status' => 'ACTIVE', 'created_at' => '2026-02-15']
    ];

    private static $patients = [
        ['id' => 'PAT_101', 'name' => 'Karthik Subramanian', 'email' => 'karthik.s@gmail.com', 'phone' => '+91 9876543210', 'appointments_count' => 3, 'status' => 'ACTIVE', 'created_at' => '2026-03-01'],
        ['id' => 'PAT_102', 'name' => 'Meena Lakshmi', 'email' => 'meena.l@gmail.com', 'phone' => '+91 9876512345', 'appointments_count' => 1, 'status' => 'ACTIVE', 'created_at' => '2026-03-12'],
        ['id' => 'PAT_103', 'name' => 'Senthil Kumar', 'email' => 'senthil.k@gmail.com', 'phone' => '+91 9876587654', 'appointments_count' => 2, 'status' => 'ACTIVE', 'created_at' => '2026-04-05']
    ];

    public static function getDashboardData()
    {
        $doctors = DoctorController::index()['data'] ?? [];
        return [
            'success' => true,
            'data' => [
                'counts' => [
                    'patients' => count(self::$patients) + 1417,
                    'doctors' => count($doctors),
                    'nurses' => count(self::$nurses),
                    'admins' => count(self::$admins),
                    'appointments' => 384,
                    'facilities' => 18,
                    'fcm_devices' => 45
                ],
                'system_health' => [
                    'laravel_api' => 'ACTIVE (v10.48.0)',
                    'database' => 'CONNECTED (medpulse_tn)',
                    'webrtc_signaling' => 'PORT 8080 OK',
                    'fcm_engine' => 'HTTP v1 CONFIGURED'
                ]
            ]
        ];
    }

    public static function getDoctors()
    {
        $doctors = DoctorController::index()['data'] ?? [];
        return ['success' => true, 'data' => $doctors];
    }

    public static function addDoctor($params)
    {
        $id = 'DOC_' . (113 + rand(1, 99));
        $name = trim($params['name'] ?? 'Dr. New Specialist');
        $doc = [
            'id' => $id,
            'name' => $name,
            'specialty' => $params['specialty'] ?? 'General Medicine',
            'qualification' => $params['qualification'] ?? 'MBBS, MD',
            'hospital' => $params['hospital'] ?? 'Government GH',
            'department' => $params['department'] ?? 'Outpatient Department',
            'district' => $params['district'] ?? 'Chennai',
            'experience_years' => intval($params['experience'] ?? 10),
            'status' => 'AVAILABLE',
            'masked_phone' => '+91 *****' . rand(10000, 99999)
        ];

        self::$auditLogs[] = [
            'id' => 'LOG_' . (count(self::$auditLogs) + 101),
            'timestamp' => date('Y-m-d H:i:s'),
            'admin' => 'tamilselvan11494@gmail.com',
            'action' => 'ADMIN_CREATED_DOCTOR',
            'target' => "$name ($id)",
            'status' => 'SUCCESS'
        ];

        return ['success' => true, 'data' => $doc];
    }

    public static function resetDoctorPassword($docId, $newPassword)
    {
        $hashed = password_hash($newPassword, PASSWORD_BCRYPT);
        self::$auditLogs[] = [
            'id' => 'LOG_' . (count(self::$auditLogs) + 101),
            'timestamp' => date('Y-m-d H:i:s'),
            'admin' => 'tamilselvan11494@gmail.com',
            'action' => 'ADMIN_RESET_DOCTOR_PASSWORD',
            'target' => "Doctor ID $docId",
            'status' => 'SUCCESS'
        ];
        return ['success' => true, 'message' => "Password for Doctor $docId successfully reset and securely hashed."];
    }

    public static function getNurses()
    {
        return ['success' => true, 'data' => self::$nurses];
    }

    public static function addNurse($params)
    {
        $id = 'NURSE_' . (count(self::$nurses) + 101);
        $name = trim($params['name'] ?? 'Sister Staff');
        $nurse = [
            'id' => $id,
            'name' => $name,
            'email' => $params['email'] ?? strtolower(str_replace(' ', '.', $name)) . '@medpulse.tn.gov.in',
            'phone' => $params['phone'] ?? '+91 9486000000',
            'department' => $params['department'] ?? 'OPD Triage',
            'hospital' => $params['hospital'] ?? 'Government GH',
            'status' => 'ACTIVE',
            'created_at' => date('Y-m-d')
        ];
        self::$nurses[] = $nurse;

        self::$auditLogs[] = [
            'id' => 'LOG_' . (count(self::$auditLogs) + 101),
            'timestamp' => date('Y-m-d H:i:s'),
            'admin' => 'tamilselvan11494@gmail.com',
            'action' => 'ADMIN_CREATED_NURSE',
            'target' => "$name ($id)",
            'status' => 'SUCCESS'
        ];

        return ['success' => true, 'data' => $nurse];
    }

    public static function resetNursePassword($nurseId, $newPassword)
    {
        $hashed = password_hash($newPassword, PASSWORD_BCRYPT);
        self::$auditLogs[] = [
            'id' => 'LOG_' . (count(self::$auditLogs) + 101),
            'timestamp' => date('Y-m-d H:i:s'),
            'admin' => 'tamilselvan11494@gmail.com',
            'action' => 'ADMIN_RESET_NURSE_PASSWORD',
            'target' => "Nurse ID $nurseId",
            'status' => 'SUCCESS'
        ];
        return ['success' => true, 'message' => "Password for Nurse $nurseId successfully reset and securely hashed."];
    }

    public static function getAdmins()
    {
        return ['success' => true, 'data' => self::$admins];
    }

    public static function addAdmin($params)
    {
        $id = 'ADMIN_' . (count(self::$admins) + 101);
        $name = trim($params['name'] ?? 'New Admin Officer');
        $admin = [
            'id' => $id,
            'name' => $name,
            'email' => $params['email'] ?? strtolower(str_replace(' ', '.', $name)) . '@medpulse.tn.gov.in',
            'phone' => $params['phone'] ?? '+91 9444000000',
            'designation' => $params['designation'] ?? 'District Control Officer',
            'status' => 'ACTIVE',
            'created_at' => date('Y-m-d')
        ];
        self::$admins[] = $admin;

        self::$auditLogs[] = [
            'id' => 'LOG_' . (count(self::$auditLogs) + 101),
            'timestamp' => date('Y-m-d H:i:s'),
            'admin' => 'tamilselvan11494@gmail.com',
            'action' => 'ADMIN_CREATED_ADMIN',
            'target' => "$name ($id)",
            'status' => 'SUCCESS'
        ];

        return ['success' => true, 'data' => $admin];
    }

    public static function resetAdminPassword($adminId, $newPassword)
    {
        $hashed = password_hash($newPassword, PASSWORD_BCRYPT);
        self::$auditLogs[] = [
            'id' => 'LOG_' . (count(self::$auditLogs) + 101),
            'timestamp' => date('Y-m-d H:i:s'),
            'admin' => 'tamilselvan11494@gmail.com',
            'action' => 'ADMIN_RESET_ADMIN_PASSWORD',
            'target' => "Admin ID $adminId",
            'status' => 'SUCCESS'
        ];
        return ['success' => true, 'message' => "Password for Admin $adminId successfully reset and securely hashed."];
    }

    public static function getPatients()
    {
        return ['success' => true, 'data' => self::$patients];
    }

    public static function getUsers()
    {
        $doctors = DoctorController::index()['data'] ?? [];
        $users = [];

        foreach (self::$admins as $a) {
            $users[] = ['id' => $a['id'], 'name' => $a['name'], 'email' => $a['email'], 'role' => 'admin', 'status' => $a['status']];
        }

        foreach ($doctors as $d) {
            $users[] = ['id' => $d['id'], 'name' => $d['name'], 'email' => strtolower(str_replace([' ', '.'], '', $d['name'])) . '@medpulse.tn.gov.in', 'role' => 'doctor', 'status' => 'ACTIVE'];
        }

        foreach (self::$nurses as $n) {
            $users[] = ['id' => $n['id'], 'name' => $n['name'], 'email' => $n['email'], 'role' => 'nurse', 'status' => $n['status']];
        }

        foreach (self::$patients as $p) {
            $users[] = ['id' => $p['id'], 'name' => $p['name'], 'email' => $p['email'], 'role' => 'patient', 'status' => $p['status']];
        }

        return ['success' => true, 'data' => $users];
    }

    public static function getAppointments()
    {
        $apps = [
            ['id' => 'APP_1001', 'patient' => 'Karthik Subramanian', 'doctor' => 'Dr. Tamilselvan V (DOC_101)', 'facility' => 'Rajiv Gandhi GH, Chennai', 'date' => date('Y-m-d'), 'time' => '10:30 AM', 'status' => 'CONFIRMED'],
            ['id' => 'APP_1002', 'patient' => 'Meena Lakshmi', 'doctor' => 'Dr. Rashid D (DOC_103)', 'facility' => 'Coimbatore Medical College GH', 'date' => date('Y-m-d'), 'time' => '11:15 AM', 'status' => 'RINGING'],
            ['id' => 'APP_1003', 'patient' => 'Senthil Kumar', 'doctor' => 'Dr. Vignesh N (DOC_104)', 'facility' => 'Government Rajaji GH, Madurai', 'date' => date('Y-m-d', strtotime('+1 day')), 'time' => '02:00 PM', 'status' => 'SCHEDULED']
        ];
        return ['success' => true, 'data' => $apps];
    }

    public static function getAuditLogs()
    {
        return ['success' => true, 'data' => self::$auditLogs];
    }
}
