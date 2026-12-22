<?php
namespace App\Http\Controllers;

class DoctorController
{
    private static $canonicalDoctors = [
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

    public static function index()
    {
        return [
            'success' => true,
            'data' => self::$canonicalDoctors
        ];
    }

    public static function show($id)
    {
        foreach (self::$canonicalDoctors as $doc) {
            if ($doc['id'] === $id) {
                return ['success' => true, 'data' => $doc];
            }
        }
        return ['success' => false, 'error' => ['code' => 'NOT_FOUND', 'message' => "Doctor $id not found"]];
    }
}
