<?php
// MedPulse TN Laravel REST API Gateway Front Controller
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

require_once __DIR__ . '/../app/Http/Controllers/AuthController.php';
require_once __DIR__ . '/../app/Http/Controllers/DoctorController.php';
require_once __DIR__ . '/../app/Http/Controllers/AdminController.php';

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (!empty($origin) && (
    strpos($origin, 'http://127.0.0.1') === 0 ||
    strpos($origin, 'http://localhost') === 0 ||
    strpos($origin, 'https://medpulse.tn.gov.in') === 0
)) {
    header("Access-Control-Allow-Origin: $origin");
} else {
    header("Access-Control-Allow-Origin: *");
}
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Headers: Content-Type, X-MedPulse-Auth, Authorization, X-CSRF-Token');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(200);
    exit;
}

header('Content-Type: application/json; charset=utf-8');

$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);

// Canonical Doctor Dataset (DOC_101 to DOC_112)
$canonicalDoctors = [
    ['id' => 'DOC_101', 'name' => 'Dr. Tamilselvan V', 'specialty' => 'General Medicine & Diabetology', 'hospital' => 'Rajiv Gandhi Government General Hospital', 'district' => 'Chennai', 'rating' => 4.9, 'experience_years' => 18, 'status' => 'AVAILABLE', 'masked_phone' => '+91 *****44959'],
    ['id' => 'DOC_102', 'name' => 'Dr. Vishal K.R', 'specialty' => 'Cardiology & Intensive Care', 'hospital' => 'Government Stanley Medical College Hospital', 'district' => 'Chennai', 'rating' => 4.8, 'experience_years' => 15, 'status' => 'AVAILABLE', 'masked_phone' => '+91 *****70923'],
    ['id' => 'DOC_103', 'name' => 'Dr. Rashid D', 'specialty' => 'Pediatrics & Neonatology', 'hospital' => 'Coimbatore Medical College Hospital', 'district' => 'Coimbatore', 'rating' => 4.9, 'experience_years' => 14, 'status' => 'AVAILABLE', 'masked_phone' => '+91 *****08149'],
    ['id' => 'DOC_104', 'name' => 'Dr. Vignesh N', 'specialty' => 'Orthopedics & Trauma Surgery', 'hospital' => 'Government Rajaji Hospital', 'district' => 'Madurai', 'rating' => 4.7, 'experience_years' => 12, 'status' => 'AVAILABLE', 'masked_phone' => '+91 *****57514'],
    ['id' => 'DOC_105', 'name' => 'Dr. Vinoth M', 'specialty' => 'Neurology & Stroke Care', 'hospital' => 'Tiruchirappalli GH', 'district' => 'Tiruchirappalli', 'rating' => 4.8, 'experience_years' => 16, 'status' => 'AVAILABLE', 'masked_phone' => '+91 *****98119'],
    ['id' => 'DOC_106', 'name' => 'Dr. Udhayaprasath K', 'specialty' => 'Dermatology & Venereology', 'hospital' => 'Government Mohan Kumaramangalam Hospital', 'district' => 'Salem', 'rating' => 4.7, 'experience_years' => 11, 'status' => 'AVAILABLE', 'masked_phone' => '+91 *****97920'],
    ['id' => 'DOC_107', 'name' => 'Dr. Yukesh', 'specialty' => 'Pulmonology & Respiratory Care', 'hospital' => 'Government Medical College Hospital', 'district' => 'Tirunelveli', 'rating' => 4.8, 'experience_years' => 13, 'status' => 'AVAILABLE', 'masked_phone' => '+91 *****98025'],
    ['id' => 'DOC_108', 'name' => 'Dr. Siva Shankar', 'specialty' => 'General Surgery & Laparoscopy', 'hospital' => 'Government Medical College Hospital', 'district' => 'Vellore', 'rating' => 4.9, 'experience_years' => 17, 'status' => 'AVAILABLE', 'masked_phone' => '+91 *****80442'],
    ['id' => 'DOC_109', 'name' => 'Dr. Sudarsan Sabare', 'specialty' => 'Nephrology & Dialysis', 'hospital' => 'Government Headquarters Hospital', 'district' => 'Erode', 'rating' => 4.7, 'experience_years' => 10, 'status' => 'AVAILABLE', 'masked_phone' => '+91 *****05507'],
    ['id' => 'DOC_110', 'name' => 'Dr. Suresh', 'specialty' => 'Gastroenterology & Hepatology', 'hospital' => 'Government Medical College Hospital', 'district' => 'Thanjavur', 'rating' => 4.8, 'experience_years' => 15, 'status' => 'AVAILABLE', 'masked_phone' => '+91 *****63490'],
    ['id' => 'DOC_111', 'name' => 'Dr. Tharanishwaran', 'specialty' => 'ENT & Head & Neck Surgery', 'hospital' => 'Government Headquarters Hospital', 'district' => 'Dindigul', 'rating' => 4.7, 'experience_years' => 9, 'status' => 'AVAILABLE', 'masked_phone' => '+91 *****055997'],
    ['id' => 'DOC_112', 'name' => 'Dr. Santhosh', 'specialty' => 'Emergency Medicine & Critical Care', 'hospital' => 'Kanyakumari Government Medical College', 'district' => 'Kanyakumari', 'rating' => 4.9, 'experience_years' => 14, 'status' => 'AVAILABLE', 'masked_phone' => '+91 *****88824']
];

if (strpos($uri, '/api/v1/doctors') !== false) {
    echo json_encode(['success' => true, 'data' => $canonicalDoctors]);
    exit;
}

if (strpos($uri, '/api/v1/facilities') !== false) {
    $facilities = [
        ['id' => 'FAC_101', 'name' => 'Rajiv Gandhi Government General Hospital', 'type' => 'Hospital', 'district' => 'Chennai', 'latitude' => 13.0827, 'longitude' => 80.2707, 'status' => '24/7 OPEN', 'contact_phone' => '044-25305000'],
        ['id' => 'FAC_102', 'name' => 'Government Stanley Medical College Hospital', 'type' => 'Hospital', 'district' => 'Chennai', 'latitude' => 13.1075, 'longitude' => 80.2872, 'status' => '24/7 OPEN', 'contact_phone' => '044-25281351'],
        ['id' => 'FAC_103', 'name' => 'Coimbatore Medical College Hospital', 'type' => 'Hospital', 'district' => 'Coimbatore', 'latitude' => 11.0018, 'longitude' => 76.9629, 'status' => '24/7 OPEN', 'contact_phone' => '0422-2301393']
    ];
    echo json_encode(['success' => true, 'data' => $facilities]);
    exit;
}

if (strpos($uri, '/api/v1/auth/login') !== false || strpos($uri, '/api/v1/auth/register') !== false) {
    $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    echo json_encode(\App\Http\Controllers\AuthController::login($input));
    exit;
}

if (strpos($uri, '/api/v1/auth/logout') !== false) {
    $requestHeaders = function_exists('getallheaders') ? getallheaders() : [];
    $rawToken = $requestHeaders['Authorization'] ?? $requestHeaders['authorization'] ?? $requestHeaders['X-MedPulse-Auth'] ?? $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['HTTP_X_MEDPULSE_AUTH'] ?? '';
    echo json_encode(\App\Http\Controllers\AuthController::logoutSession($rawToken));
    exit;
}

if (strpos($uri, '/api/v1/telemedicine/calls') !== false) {
    echo json_encode([
        'success' => true,
        'data' => [
            'call_id' => 'CALL_' . bin2hex(random_bytes(6)),
            'room_id' => 'ROOM_' . bin2hex(random_bytes(4)),
            'status' => 'RINGING',
            'created_at' => date('c')
        ]
    ]);
    exit;
}

if (strpos($uri, '/api/v1/push/status') !== false) {
    echo json_encode([
        'success' => true,
        'data' => [
            'fcm_configured' => !empty(getenv('MEDPULSE_FCM_PRIVATE_KEY')),
            'project_id' => 'medpulse-tn',
            'realtime_fallback' => true,
            'packages' => [
                'patient' => 'com.medpulse.tn.patient',
                'doctor' => 'com.medpulse.tn.doctor',
                'nurse' => 'com.medpulse.tn.nurse'
            ]
        ]
    ]);
    exit;
}

if (strpos($uri, '/api/v1/admin') !== false) {
    // Server-Side RBAC Session Token Authorization Check
    $requestHeaders = function_exists('getallheaders') ? getallheaders() : [];
    $rawToken = $requestHeaders['Authorization'] ?? $requestHeaders['authorization'] ?? $requestHeaders['X-MedPulse-Auth'] ?? $requestHeaders['x-medpulse-auth'] ?? $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['HTTP_X_MEDPULSE_AUTH'] ?? '';
    $token = str_replace('Bearer ', '', trim($rawToken));

    if (strpos($uri, '/api/v1/admin/public') === false && !\App\Http\Controllers\AuthController::validateAdminToken($token)) {
        // Enforce RBAC HTTP 403 Forbidden for Invalid / Fake / Non-Admin Tokens
        http_response_code(403);
        echo json_encode([
            'success' => false,
            'error' => ['code' => 'FORBIDDEN', 'message' => 'Administrative authorization required. Server-side token session validation failed.']
        ]);
        exit;
    }

    if (strpos($uri, '/api/v1/admin/dashboard') !== false) {
        echo json_encode(\App\Http\Controllers\AdminController::getDashboardData());
        exit;
    }

    if (strpos($uri, '/api/v1/admin/doctors') !== false) {
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
            if (strpos($uri, '/reset-password') !== false) {
                preg_match('/doctors\/([^\/]+)\/reset-password/', $uri, $m);
                $docId = $m[1] ?? 'DOC_101';
                echo json_encode(\App\Http\Controllers\AdminController::resetDoctorPassword($docId, $input['new_password'] ?? 'MedPulse123'));
            } else {
                echo json_encode(\App\Http\Controllers\AdminController::addDoctor($input));
            }
        } else {
            echo json_encode(\App\Http\Controllers\AdminController::getDoctors());
        }
        exit;
    }

    if (strpos($uri, '/api/v1/admin/nurses') !== false) {
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
            if (strpos($uri, '/reset-password') !== false) {
                preg_match('/nurses\/([^\/]+)\/reset-password/', $uri, $m);
                $nurseId = $m[1] ?? 'NURSE_101';
                echo json_encode(\App\Http\Controllers\AdminController::resetNursePassword($nurseId, $input['new_password'] ?? 'NurseMed123'));
            } else {
                echo json_encode(\App\Http\Controllers\AdminController::addNurse($input));
            }
        } else {
            echo json_encode(\App\Http\Controllers\AdminController::getNurses());
        }
        exit;
    }

    if (strpos($uri, '/api/v1/admin/admins') !== false) {
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
            if (strpos($uri, '/reset-password') !== false) {
                preg_match('/admins\/([^\/]+)\/reset-password/', $uri, $m);
                $adminId = $m[1] ?? 'ADMIN_101';
                echo json_encode(\App\Http\Controllers\AdminController::resetAdminPassword($adminId, $input['new_password'] ?? 'AdminMed123'));
            } else {
                echo json_encode(\App\Http\Controllers\AdminController::addAdmin($input));
            }
        } else {
            echo json_encode(\App\Http\Controllers\AdminController::getAdmins());
        }
        exit;
    }

    if (strpos($uri, '/api/v1/admin/patients') !== false) {
        echo json_encode(\App\Http\Controllers\AdminController::getPatients());
        exit;
    }

    if (strpos($uri, '/api/v1/admin/users') !== false) {
        echo json_encode(\App\Http\Controllers\AdminController::getUsers());
        exit;
    }

    if (strpos($uri, '/api/v1/admin/appointments') !== false) {
        echo json_encode(\App\Http\Controllers\AdminController::getAppointments());
        exit;
    }

    if (strpos($uri, '/api/v1/admin/audit/logs') !== false) {
        echo json_encode(\App\Http\Controllers\AdminController::getAuditLogs());
        exit;
    }
}

echo json_encode(['success' => true, 'version' => '10.48.0', 'engine' => 'MedPulse TN Laravel REST API Gateway']);
