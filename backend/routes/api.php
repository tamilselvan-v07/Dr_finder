<?php
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DoctorController;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\TelemedicineController;
use App\Http\Controllers\FacilityController;
use App\Http\Controllers\PushNotificationController;

/*
|--------------------------------------------------------------------------
| MedPulse TN REST API Routes
|--------------------------------------------------------------------------
*/

return [
    // Authentication
    'POST /api/v1/auth/login' => [AuthController::class, 'login'],
    'POST /api/v1/auth/register' => [AuthController::class, 'register'],
    'POST /api/v1/auth/logout' => [AuthController::class, 'logout'],
    'GET /api/v1/auth/me' => [AuthController::class, 'me'],

    // Canonical Doctors (DOC_101 - DOC_112)
    'GET /api/v1/doctors' => [DoctorController::class, 'index'],
    'GET /api/v1/doctors/{id}' => [DoctorController::class, 'show'],

    // Healthcare Facilities (GIS Infrastructure)
    'GET /api/v1/facilities' => [FacilityController::class, 'index'],
    'GET /api/v1/facilities/{id}' => [FacilityController::class, 'show'],

    // Appointments & Consultations
    'GET /api/v1/appointments' => [AppointmentController::class, 'index'],
    'POST /api/v1/appointments' => [AppointmentController::class, 'store'],
    'GET /api/v1/appointments/{id}' => [AppointmentController::class, 'show'],

    // Telemedicine & Realtime WebRTC Calls
    'POST /api/v1/telemedicine/calls' => [TelemedicineController::class, 'createCall'],
    'GET /api/v1/telemedicine/calls/incoming' => [TelemedicineController::class, 'getIncomingCalls'],
    'POST /api/v1/telemedicine/calls/{id}/accept' => [TelemedicineController::class, 'acceptCall'],
    'POST /api/v1/telemedicine/calls/{id}/reject' => [TelemedicineController::class, 'rejectCall'],
    'POST /api/v1/telemedicine/calls/{id}/cancel' => [TelemedicineController::class, 'cancelCall'],
    'POST /api/v1/telemedicine/calls/{id}/end' => [TelemedicineController::class, 'endCall'],

    // FCM Push Notifications & Devices
    'POST /api/v1/push/register' => [PushNotificationController::class, 'registerDevice'],
    'GET /api/v1/push/status' => [PushNotificationController::class, 'getStatus']
];
