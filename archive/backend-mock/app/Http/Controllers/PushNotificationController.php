<?php
namespace App\Http\Controllers;

use App\Services\FcmPushService;

class PushNotificationController
{
    private static $registeredDevices = [];

    public static function registerDevice(array $params)
    {
        $userId = $params['user_id'] ?? '';
        $role = $params['role'] ?? 'patient';
        $token = $params['device_token'] ?? '';
        $platform = $params['platform'] ?? 'android';
        $deviceName = $params['device_name'] ?? 'Android Device';

        if (empty($userId) || empty($token)) {
            return [
                'success' => false,
                'error' => ['code' => 'INVALID_PARAMETERS', 'message' => 'user_id and device_token are required.']
            ];
        }

        // RBAC Rule: Patients cannot register tokens for doctor accounts
        if ($role === 'patient' && strpos($userId, 'DOC_') === 0) {
            return [
                'success' => false,
                'error' => ['code' => 'FORBIDDEN', 'message' => 'Patients cannot register push tokens for doctor profiles.']
            ];
        }

        self::$registeredDevices[$userId][] = [
            'user_id' => $userId,
            'role' => $role,
            'device_token' => $token,
            'platform' => $platform,
            'device_name' => $deviceName,
            'last_seen_at' => date('c'),
            'active' => true
        ];

        return [
            'success' => true,
            'data' => [
                'registered' => true,
                'user_id' => $userId,
                'platform' => $platform,
                'active_devices_count' => count(self::$registeredDevices[$userId])
            ]
        ];
    }

    public static function getStatus()
    {
        return [
            'success' => true,
            'data' => [
                'fcm_configured' => FcmPushService::isConfigured(),
                'project_id' => 'medpulse-tn',
                'realtime_fallback' => true,
                'packages' => [
                    'patient' => 'com.medpulse.tn.patient',
                    'doctor' => 'com.medpulse.tn.doctor',
                    'nurse' => 'com.medpulse.tn.nurse'
                ]
            ]
        ];
    }
}
