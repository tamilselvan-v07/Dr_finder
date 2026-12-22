<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
$requestOrigin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (!empty($requestOrigin) && (
    strpos($requestOrigin, 'http://127.0.0.1') === 0 ||
    strpos($requestOrigin, 'http://localhost') === 0 ||
    strpos($requestOrigin, 'https://medpulse.tn.gov.in') === 0
)) {
    header("Access-Control-Allow-Origin: $requestOrigin");
} else {
    header("Access-Control-Allow-Origin: *");
}
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Headers: Content-Type, X-MedPulse-Auth, X-CSRF-Token');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if (!headers_sent()) {
    header('Content-Type: application/json; charset=utf-8');
}

// File-based signaling state storage for PHP development environment
$storeFile = sys_get_temp_dir() . '/medpulse_signaling_store.json';

function getSignalingStore($file) {
    if (!file_exists($file)) return ['rooms' => []];
    return json_decode(file_get_contents($file), true) ?: ['rooms' => []];
}

function saveSignalingStore($file, $data) {
    file_put_contents($file, json_encode($data));
}

$inputRaw = file_get_contents('php://input');
$data = json_decode($inputRaw, true) ?: $_POST;
$action = $_GET['action'] ?? $data['action'] ?? '';
$roomId = htmlspecialchars($data['roomId'] ?? 'ROOM-DEMO');
$userId = htmlspecialchars($data['userId'] ?? 'ANONYMOUS');

$store = getSignalingStore($storeFile);

if (!isset($store['rooms'][$roomId])) {
    $store['rooms'][$roomId] = [
        'peers' => [],
        'offers' => [],
        'answers' => [],
        'candidates' => []
    ];
}

switch ($action) {
    case 'join_room':
        $store['rooms'][$roomId]['peers'][$userId] = [
            'joinedAt' => time(),
            'name' => htmlspecialchars($data['name'] ?? 'User'),
            'role' => htmlspecialchars($data['role'] ?? 'patient')
        ];
        saveSignalingStore($storeFile, $store);
        echo json_encode([
            'success' => true,
            'type' => 'ROOM_JOINED',
            'roomId' => $roomId,
            'peersCount' => count($store['rooms'][$roomId]['peers'])
        ]);
        break;

    case 'send_sdp':
        $type = $data['sdpType'] ?? 'offer'; // 'offer' or 'answer'
        if ($type === 'offer') {
            $store['rooms'][$roomId]['offers'][$userId] = $data['sdp'];
        } else {
            $store['rooms'][$roomId]['answers'][$userId] = $data['sdp'];
        }
        saveSignalingStore($storeFile, $store);
        echo json_encode(['success' => true, 'type' => 'SDP_SENT']);
        break;

    case 'send_ice':
        $store['rooms'][$roomId]['candidates'][] = [
            'senderId' => $userId,
            'candidate' => $data['candidate']
        ];
        saveSignalingStore($storeFile, $store);
        echo json_encode(['success' => true, 'type' => 'ICE_SENT']);
        break;

    case 'poll_room_state':
        echo json_encode([
            'success' => true,
            'roomId' => $roomId,
            'peersCount' => count($store['rooms'][$roomId]['peers']),
            'peers' => array_values($store['rooms'][$roomId]['peers']),
            'offers' => $store['rooms'][$roomId]['offers'],
            'answers' => $store['rooms'][$roomId]['answers'],
            'candidates' => $store['rooms'][$roomId]['candidates']
        ]);
        break;

    default:
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
        break;
}
?>
