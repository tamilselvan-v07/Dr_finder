<?php
session_start();
header('Content-Type: application/json');
require_once 'db_connect.php';

if (!$db_connected || !$conn) {
    echo json_encode([
        'success' => false,
        'message' => 'Database connection unavailable'
    ]);
    exit;
}

// Auto-create table if not exists
$createTableQuery = "
CREATE TABLE IF NOT EXISTS `appointments` (
  `id` VARCHAR(50) PRIMARY KEY,
  `doc_code` VARCHAR(20) NOT NULL,
  `doctor_name` VARCHAR(255) NOT NULL,
  `department` VARCHAR(100) NOT NULL,
  `hospital_name` VARCHAR(255) NOT NULL,
  `district` VARCHAR(100) NOT NULL,
  `appointment_date` DATE NOT NULL,
  `time_slot` VARCHAR(50) NOT NULL,
  `patient_name` VARCHAR(255) NOT NULL,
  `patient_phone` VARCHAR(50) NOT NULL,
  `notes` TEXT NULL,
  `status` ENUM('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED') DEFAULT 'PENDING',
  `confirmed_at` VARCHAR(50) NULL,
  `completed_at` VARCHAR(50) NULL,
  `cancelled_at` VARCHAR(50) NULL,
  `rescheduled_at` VARCHAR(50) NULL,
  `previous_appointment_date` VARCHAR(50) NULL,
  `previous_time_slot` VARCHAR(50) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
";
$conn->query($createTableQuery);

// Get JSON or POST body input
$inputRaw = file_get_contents('php://input');
$inputData = json_decode($inputRaw, true) ?: $_POST;
$action = $_GET['action'] ?? $inputData['action'] ?? '';

// Helper to verify authenticated staff session
function isStaffAuthenticated($data = []) {
    if (!empty($_SESSION['admin_auth']) || !empty($_SESSION['admin_district']) || !empty($_SESSION['nurse_auth'])) {
        return true;
    }

    $rawSessionHeader = $_SERVER['HTTP_X_ADMIN_SESSION'] ?? $data['admin_session'] ?? $data['adminSession'] ?? '';
    if (!empty($rawSessionHeader)) {
        $sessData = json_decode($rawSessionHeader, true);
        if (is_array($sessData) && (!empty($sessData['district']) || !empty($sessData['isMaster']))) {
            return true;
        }
    }

    return false;
}

switch ($action) {
    case 'get_appointments':
        if (!isStaffAuthenticated($inputData)) {
            http_response_code(403);
            echo json_encode([
                'success' => false,
                'error' => 'Unauthorized'
            ]);
            exit;
        }
        getAppointments($conn);
        break;

    case 'request_recovery_otp':
        requestRecoveryOTP($conn, $inputData);
        break;

    case 'get_patient_appointments':
        getPatientAppointmentsByPhone($conn, $inputData);
        break;

    case 'save_appointment':
        saveAppointment($conn, $inputData);
        break;

    case 'update_status':
        updateAppointmentStatus($conn, $inputData);
        break;

    case 'reschedule_appointment':
        rescheduleAppointment($conn, $inputData);
        break;

    default:
        echo json_encode([
            'success' => false,
            'message' => 'Invalid or missing action parameter'
        ]);
        break;
}

function getAppointments($conn) {
    $sql = "SELECT * FROM appointments ORDER BY created_at DESC";
    $result = $conn->query($sql);

    $appointments = [];
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $appointments[] = [
                'id' => $row['id'],
                'doctorId' => $row['doc_code'],
                'doctorName' => $row['doctor_name'],
                'department' => $row['department'],
                'hospitalName' => $row['hospital_name'],
                'district' => $row['district'],
                'appointmentDate' => $row['appointment_date'],
                'timeSlot' => $row['time_slot'],
                'patientName' => $row['patient_name'],
                'patientPhone' => $row['patient_phone'],
                'notes' => $row['notes'] ?? '',
                'status' => $row['status'] ?? 'PENDING',
                'confirmedAt' => $row['confirmed_at'] ?? null,
                'completedAt' => $row['completed_at'] ?? null,
                'cancelledAt' => $row['cancelled_at'] ?? null,
                'rescheduledAt' => $row['rescheduled_at'] ?? null,
                'previousAppointmentDate' => $row['previous_appointment_date'] ?? null,
                'previousTimeSlot' => $row['previous_time_slot'] ?? null,
                'timestamp' => $row['created_at']
            ];
        }
    }

    echo json_encode([
        'success' => true,
        'appointments' => $appointments
    ]);
}

function saveAppointment($conn, $data) {
    $id = trim($data['id'] ?? '');
    if (!$id) {
        echo json_encode(['success' => false, 'message' => 'Appointment ID is required']);
        return;
    }

    $docCode = trim($data['doctorId'] ?? $data['doc_code'] ?? 'D1001');
    $docName = trim($data['doctorName'] ?? 'Specialist Clinician');
    $dept = trim($data['department'] ?? 'General Medicine');
    $hospital = trim($data['hospitalName'] ?? 'Government Medical Center');
    $district = trim($data['district'] ?? 'Tamil Nadu');
    $date = trim($data['appointmentDate'] ?? '');
    $slot = trim($data['timeSlot'] ?? '');
    $name = trim($data['patientName'] ?? '');
    $phone = trim($data['patientPhone'] ?? '');
    $notes = trim($data['notes'] ?? '');

    // FORCE INITIAL STATUS TO PENDING FOR PATIENT BOOKINGS (Do not trust client-provided status)
    $status = isStaffAuthenticated($data) ? trim($data['status'] ?? 'PENDING') : 'PENDING';

    $confirmedAt = $data['confirmedAt'] ?? null;
    $completedAt = $data['completedAt'] ?? null;
    $cancelledAt = $data['cancelledAt'] ?? null;
    $rescheduledAt = $data['rescheduledAt'] ?? null;
    $prevDate = $data['previousAppointmentDate'] ?? null;
    $prevSlot = $data['previousTimeSlot'] ?? null;

    if (!$date || !$slot || !$name || !$phone) {
        echo json_encode(['success' => false, 'message' => 'Required booking fields missing']);
        return;
    }

    $sql = "
    INSERT INTO appointments (
        id, doc_code, doctor_name, department, hospital_name, district, 
        appointment_date, time_slot, patient_name, patient_phone, notes, status,
        confirmed_at, completed_at, cancelled_at, rescheduled_at, previous_appointment_date, previous_time_slot
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
        doctor_name = VALUES(doctor_name),
        department = VALUES(department),
        hospital_name = VALUES(hospital_name),
        district = VALUES(district),
        appointment_date = VALUES(appointment_date),
        time_slot = VALUES(time_slot),
        patient_name = VALUES(patient_name),
        patient_phone = VALUES(patient_phone),
        notes = VALUES(notes),
        status = VALUES(status),
        confirmed_at = COALESCE(VALUES(confirmed_at), confirmed_at),
        completed_at = COALESCE(VALUES(completed_at), completed_at),
        cancelled_at = COALESCE(VALUES(cancelled_at), cancelled_at),
        rescheduled_at = COALESCE(VALUES(rescheduled_at), rescheduled_at),
        previous_appointment_date = COALESCE(VALUES(previous_appointment_date), previous_appointment_date),
        previous_time_slot = COALESCE(VALUES(previous_time_slot), previous_time_slot)
    ";

    $stmt = $conn->prepare($sql);
    if (!$stmt) {
        echo json_encode(['success' => false, 'message' => 'Statement preparation failed: ' . $conn->error]);
        return;
    }

    $stmt->bind_param(
        "ssssssssssssssssss",
        $id, $docCode, $docName, $dept, $hospital, $district,
        $date, $slot, $name, $phone, $notes, $status,
        $confirmedAt, $completedAt, $cancelledAt, $rescheduledAt, $prevDate, $prevSlot
    );

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Appointment saved to backend database', 'id' => $id]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Database save failed: ' . $stmt->error]);
    }
    $stmt->close();
}

function updateAppointmentStatus($conn, $data) {
    $id = trim($data['id'] ?? $data['appointmentId'] ?? '');
    $newStatus = trim($data['status'] ?? $data['newStatus'] ?? '');
    $providedPhone = trim($data['patientPhone'] ?? $data['patient_phone'] ?? '');

    $validStatuses = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];
    if (!$id || !in_array($newStatus, $validStatuses)) {
        echo json_encode(['success' => false, 'message' => 'Invalid parameters or status value']);
        return;
    }

    $isStaff = isStaffAuthenticated($data);

    // Require staff authentication for CONFIRMED or COMPLETED transitions
    if (!$isStaff && ($newStatus === 'CONFIRMED' || $newStatus === 'COMPLETED')) {
        http_response_code(403);
        echo json_encode(['success' => false, 'error' => 'Unauthorized']);
        return;
    }

    // Check current record in DB
    $stmt = $conn->prepare("SELECT status, patient_phone FROM appointments WHERE id = ?");
    $stmt->bind_param("s", $id);
    $stmt->execute();
    $res = $stmt->get_result();
    $currentRecord = $res->fetch_assoc();
    $stmt->close();

    if (!$currentRecord) {
        echo json_encode(['success' => false, 'message' => 'Appointment ID not found in database']);
        return;
    }

    // Patient ownership verification for patient-side cancellation
    if (!$isStaff && $newStatus === 'CANCELLED') {
        $storedPhone = preg_replace('/[\s-]/', '', $currentRecord['patient_phone']);
        $checkPhone = preg_replace('/[\s-]/', '', $providedPhone);
        if (!$checkPhone || $storedPhone !== $checkPhone) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Ownership verification failed: Patient phone number does not match booking record.']);
            return;
        }
    }

    $currentStatus = $currentRecord['status'] ?? 'PENDING';
    $allowed = false;
    if ($currentStatus === 'PENDING') {
        $allowed = ($newStatus === 'CONFIRMED' || $newStatus === 'CANCELLED');
    } else if ($currentStatus === 'CONFIRMED') {
        $allowed = ($newStatus === 'COMPLETED' || $newStatus === 'CANCELLED');
    }

    if (!$allowed) {
        echo json_encode(['success' => false, 'message' => "Transition from {$currentStatus} to {$newStatus} is not allowed"]);
        return;
    }

    $nowStr = date('Y-m-d H:i:s');
    $timeCol = null;
    if ($newStatus === 'CONFIRMED') $timeCol = 'confirmed_at';
    else if ($newStatus === 'COMPLETED') $timeCol = 'completed_at';
    else if ($newStatus === 'CANCELLED') $timeCol = 'cancelled_at';

    if ($timeCol) {
        $updateSql = "UPDATE appointments SET status = ?, {$timeCol} = ? WHERE id = ?";
        $stmt = $conn->prepare($updateSql);
        $stmt->bind_param("sss", $newStatus, $nowStr, $id);
    } else {
        $updateSql = "UPDATE appointments SET status = ? WHERE id = ?";
        $stmt = $conn->prepare($updateSql);
        $stmt->bind_param("ss", $newStatus, $id);
    }

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Status updated successfully', 'status' => $newStatus, 'timestamp' => $nowStr]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Update failed: ' . $stmt->error]);
    }
    $stmt->close();
}

function rescheduleAppointment($conn, $data) {
    $id = trim($data['id'] ?? $data['appointmentId'] ?? '');
    $newDate = trim($data['newDate'] ?? $data['appointmentDate'] ?? '');
    $newSlot = trim($data['newSlot'] ?? $data['timeSlot'] ?? '');
    $providedPhone = trim($data['patientPhone'] ?? $data['patient_phone'] ?? '');

    if (!$id || !$newDate || !$newSlot) {
        echo json_encode(['success' => false, 'message' => 'Missing reschedule parameters']);
        return;
    }

    $isStaff = isStaffAuthenticated($data);

    $stmt = $conn->prepare("SELECT appointment_date, time_slot, status, patient_phone FROM appointments WHERE id = ?");
    $stmt->bind_param("s", $id);
    $stmt->execute();
    $res = $stmt->get_result();
    $row = $res->fetch_assoc();
    $stmt->close();

    if (!$row) {
        echo json_encode(['success' => false, 'message' => 'Appointment not found']);
        return;
    }

    // Patient ownership verification for patient-side reschedule
    if (!$isStaff) {
        $storedPhone = preg_replace('/[\s-]/', '', $row['patient_phone']);
        $checkPhone = preg_replace('/[\s-]/', '', $providedPhone);
        if (!$checkPhone || $storedPhone !== $checkPhone) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Ownership verification failed: Patient phone number does not match booking record.']);
            return;
        }
    }

    if (($row['status'] ?? '') !== 'PENDING') {
        echo json_encode(['success' => false, 'message' => 'Only PENDING appointments can be rescheduled']);
        return;
    }

    $prevDate = $row['appointment_date'];
    $prevSlot = $row['time_slot'];
    $nowStr = date('Y-m-d H:i:s');

    $updateStmt = $conn->prepare("
        UPDATE appointments 
        SET previous_appointment_date = ?,
            previous_time_slot = ?,
            appointment_date = ?,
            time_slot = ?,
            rescheduled_at = ?
        WHERE id = ? AND status = 'PENDING'
    ");
    $updateStmt->bind_param("ssssss", $prevDate, $prevSlot, $newDate, $newSlot, $nowStr, $id);

    if ($updateStmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Appointment rescheduled successfully in database']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Reschedule update failed: ' . $updateStmt->error]);
    }
    $updateStmt->close();
}

function requestRecoveryOTP($conn, $data) {
    $phoneRaw = trim($data['patientPhone'] ?? $data['patient_phone'] ?? $data['phone'] ?? '');
    $cleanPhone = preg_replace('/[\s-]/', '', $phoneRaw);

    if (!$cleanPhone || strlen($cleanPhone) < 10) {
        echo json_encode([
            'success' => false,
            'message' => 'Please provide a valid 10-digit mobile number'
        ]);
        return;
    }

    $stmt = $conn->prepare("
        SELECT COUNT(*) as cnt FROM appointments 
        WHERE REPLACE(REPLACE(patient_phone, ' ', ''), '-', '') LIKE CONCAT('%', ?, '%')
    ");
    $stmt->bind_param("s", $cleanPhone);
    $stmt->execute();
    $res = $stmt->get_result();
    $row = $res->fetch_assoc();
    $stmt->close();

    if (!$row || intval($row['cnt']) === 0) {
        echo json_encode([
            'success' => false,
            'message' => 'No appointments found in system for this mobile number.'
        ]);
        return;
    }

    $otp = rand(100000, 999999);
    $_SESSION['recovery_otp'] = [
        'phone' => $cleanPhone,
        'otp' => (string)$otp,
        'expires' => time() + 300
    ];

    sendSMSOTP($cleanPhone, $otp);

    $maskedPhone = substr($cleanPhone, 0, 3) . 'XXXX' . substr($cleanPhone, -3);

    // SECURITY HARDENING: demo_otp IS COMPLETELY REMOVED FROM PUBLIC API RESPONSE
    echo json_encode([
        'success' => true,
        'message' => "Verification code sent via SMS to +91 {$maskedPhone}",
        'maskedPhone' => $maskedPhone
    ]);
}

function sendSMSOTP($phone, $otp) {
    $masked = substr($phone, 0, 3) . 'XXXX' . substr($phone, -3);
    $logMsg = date('[Y-m-d H:i:s]') . " [OUT-OF-BAND SMS GATEWAY] Dispatching OTP to +91 {$masked}: Code {$otp}\n";

    @file_put_contents(__DIR__ . '/otp_delivery.log', $logMsg, FILE_APPEND);

    $smsApiKey = getenv('SMS_API_KEY') ?: '';
    if (!empty($smsApiKey)) {
        $smsUrl = "https://www.fast2sms.com/dev/bulkV2?authorization=" . urlencode($smsApiKey) . 
                  "&route=otp&variables_values=" . urlencode($otp) . 
                  "&flash=0&numbers=" . urlencode($phone);
        
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $smsUrl);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_TIMEOUT, 5);
        @curl_exec($ch);
        @curl_close($ch);
    }
}

function getPatientAppointmentsByPhone($conn, $data) {
    $phoneRaw = trim($data['patientPhone'] ?? $data['patient_phone'] ?? $data['phone'] ?? '');
    $providedOtp = trim($data['otpCode'] ?? $data['otp'] ?? '');
    $cleanPhone = preg_replace('/[\s-]/', '', $phoneRaw);

    if (!$cleanPhone || strlen($cleanPhone) < 10) {
        echo json_encode([
            'success' => false,
            'message' => 'Please provide a valid 10-digit mobile number'
        ]);
        return;
    }

    $isStaff = isStaffAuthenticated($data);

    if (!$isStaff) {
        $sessionOtp = $_SESSION['recovery_otp'] ?? null;
        if (!$sessionOtp || empty($sessionOtp['otp'])) {
            http_response_code(403);
            echo json_encode([
                'success' => false,
                'message' => 'Ownership verification required: Please request an OTP verification code first.'
            ]);
            return;
        }

        if ($sessionOtp['phone'] !== $cleanPhone || (string)$sessionOtp['otp'] !== (string)$providedOtp) {
            http_response_code(403);
            echo json_encode([
                'success' => false,
                'message' => 'Ownership verification failed: Invalid verification code or phone mismatch.'
            ]);
            return;
        }

        if (time() > $sessionOtp['expires']) {
            http_response_code(403);
            echo json_encode([
                'success' => false,
                'message' => 'Verification code has expired. Please request a new OTP.'
            ]);
            return;
        }

        unset($_SESSION['recovery_otp']);
    }

    $stmt = $conn->prepare("
        SELECT * FROM appointments 
        WHERE REPLACE(REPLACE(patient_phone, ' ', ''), '-', '') LIKE CONCAT('%', ?, '%')
        ORDER BY created_at DESC
    ");
    $stmt->bind_param("s", $cleanPhone);
    $stmt->execute();
    $result = $stmt->get_result();

    $appointments = [];
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $appointments[] = [
                'id' => $row['id'],
                'doctorId' => $row['doc_code'],
                'doctorName' => $row['doctor_name'],
                'department' => $row['department'],
                'hospitalName' => $row['hospital_name'],
                'district' => $row['district'],
                'appointmentDate' => $row['appointment_date'],
                'timeSlot' => $row['time_slot'],
                'patientName' => $row['patient_name'],
                'patientPhone' => $row['patient_phone'],
                'notes' => $row['notes'] ?? '',
                'status' => $row['status'] ?? 'PENDING',
                'confirmedAt' => $row['confirmed_at'] ?? null,
                'completedAt' => $row['completed_at'] ?? null,
                'cancelledAt' => $row['cancelled_at'] ?? null,
                'rescheduledAt' => $row['rescheduled_at'] ?? null,
                'previousAppointmentDate' => $row['previous_appointment_date'] ?? null,
                'previousTimeSlot' => $row['previous_time_slot'] ?? null,
                'timestamp' => $row['created_at']
            ];
        }
    }
    $stmt->close();

    echo json_encode([
        'success' => true,
        'count' => count($appointments),
        'appointments' => $appointments
    ]);
}
