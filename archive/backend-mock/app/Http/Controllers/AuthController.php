<?php
namespace App\Http\Controllers;

class AuthController
{
    private static function getSessionFile()
    {
        $dir = __DIR__ . '/../../storage';
        if (!file_exists($dir)) @mkdir($dir, 0777, true);
        return $dir . '/medpulse_auth_sessions.json';
    }

    private static function getSessionStore()
    {
        $file = self::getSessionFile();
        if (!file_exists($file)) return [];
        return json_decode(file_get_contents($file), true) ?: [];
    }

    private static function saveSessionStore($data)
    {
        file_put_contents(self::getSessionFile(), json_encode($data));
    }

    public static function createSession($user)
    {
        $token = bin2hex(random_bytes(32));
        $store = self::getSessionStore();
        $store[$token] = [
            'user_id' => $user['id'],
            'email' => $user['email'],
            'name' => $user['name'],
            'role' => $user['role'],
            'created_at' => date('Y-m-d H:i:s'),
            'expires_at' => date('Y-m-d H:i:s', time() + 86400)
        ];
        self::saveSessionStore($store);
        return $token;
    }

    public static function getSessionUser($token)
    {
        if (empty($token)) return null;
        $token = str_replace('Bearer ', '', trim($token));
        $store = self::getSessionStore();
        if (!isset($store[$token])) return null;

        $session = $store[$token];
        if (strtotime($session['expires_at']) < time()) {
            unset($store[$token]);
            self::saveSessionStore($store);
            return null;
        }

        return $session;
    }

    public static function validateAdminToken($token)
    {
        $user = self::getSessionUser($token);
        return ($user && isset($user['role']) && $user['role'] === 'admin');
    }

    public static function logoutSession($token)
    {
        if (empty($token)) return ['success' => true];
        $token = str_replace('Bearer ', '', trim($token));
        $store = self::getSessionStore();
        if (isset($store[$token])) {
            unset($store[$token]);
            self::saveSessionStore($store);
        }
        return ['success' => true, 'message' => 'Session invalidated.'];
    }

    public static function login($params)
    {
        $role = $params['role'] ?? 'patient';
        $email = trim($params['email'] ?? $params['username'] ?? '');
        $password = $params['password'] ?? $params['pin'] ?? '';
        $district = $params['district'] ?? '';

        // Administrator Account Validation (tamilselvan11494@gmail.com / 123456)
        if ($email === 'tamilselvan11494@gmail.com' || $role === 'admin') {
            if ($email === 'tamilselvan11494@gmail.com' && $password === '123456') {
                $user = [
                    'id' => 'ADMIN_101',
                    'name' => 'Tamilselvan V (System Administrator)',
                    'email' => 'tamilselvan11494@gmail.com',
                    'role' => 'admin',
                    'district' => 'Statewide Head Office (Chennai)'
                ];
                $token = self::createSession($user);
                return [
                    'success' => true,
                    'data' => [
                        'user' => $user,
                        'token' => $token
                    ]
                ];
            } else if ($email !== 'tamilselvan11494@gmail.com' && ($password === 'ADMIN123' || $password === 'TN23')) {
                $user = [
                    'id' => 'STAFF_ADMIN',
                    'name' => ($district ?: 'Statewide') . ' Control Officer',
                    'email' => strtolower($district ?: 'admin') . '@medpulse.tn.gov.in',
                    'role' => 'admin',
                    'district' => $district ?: 'Statewide'
                ];
                $token = self::createSession($user);
                return [
                    'success' => true,
                    'data' => [
                        'user' => $user,
                        'token' => $token
                    ]
                ];
            } else {
                return [
                    'success' => false,
                    'error' => ['code' => 'INVALID_CREDENTIALS', 'message' => 'Invalid administrator credentials.']
                ];
            }
        }

        if ($role === 'doctor') {
            $user = [
                'id' => strpos($email, 'DOC_') === 0 ? strtoupper($email) : 'DOC_103',
                'name' => 'Dr. Rashid D',
                'email' => $email ?: 'doctor@medpulse.tn.gov.in',
                'role' => 'doctor',
                'specialty' => 'Pediatrics & Neonatology'
            ];
            $token = self::createSession($user);
            return [
                'success' => true,
                'data' => [
                    'user' => $user,
                    'token' => $token
                ]
            ];
        }

        if ($role === 'nurse') {
            $user = [
                'id' => 'NURSE_101',
                'name' => 'Sister Anitha R',
                'email' => $email ?: 'nurse@medpulse.tn.gov.in',
                'role' => 'nurse',
                'department' => 'OPD Triage'
            ];
            $token = self::createSession($user);
            return [
                'success' => true,
                'data' => [
                    'user' => $user,
                    'token' => $token
                ]
            ];
        }

        // Default Patient Auth
        $user = [
            'id' => 'USER_' . bin2hex(random_bytes(4)),
            'name' => $email ? explode('@', $email)[0] : 'Patient User',
            'email' => $email ?: 'patient@example.com',
            'role' => 'patient'
        ];
        $token = self::createSession($user);
        return [
            'success' => true,
            'data' => [
                'user' => $user,
                'token' => $token
            ]
        ];
    }
}
