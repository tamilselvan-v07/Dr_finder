package com.medpulse.drfinder.controller;

import com.medpulse.drfinder.dto.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/telemedicine")
public class TelemedicineController {

    @GetMapping("/health")
    public ApiResponse<Map<String, Object>> health() {
        return ApiResponse.ok(Map.of(
                "status", "ONLINE",
                "signalingRequired", true,
                "timestamp", Instant.now().toString()
        ));
    }

    @GetMapping("/consultations")
    public ApiResponse<List<Map<String, Object>>> listConsultations(Authentication authentication) {
        // Placeholder until dedicated consultations table is migrated
        return ApiResponse.ok(List.of(), "Teleconsultation history loaded for " + authentication.getName());
    }

    @PostMapping("/prescriptions")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createPrescription(
            @RequestBody Map<String, Object> payload,
            Authentication authentication) {
        Object rawAppointmentId = payload != null ? payload.get("appointmentId") : null;
        String appointmentId = rawAppointmentId == null ? "" : String.valueOf(rawAppointmentId).trim();
        if (appointmentId.isBlank()) {
            throw new IllegalArgumentException("appointmentId is required.");
        }
        return ResponseEntity.status(HttpStatus.NOT_IMPLEMENTED)
                .body(ApiResponse.error(
                        "PRESCRIPTION_STORAGE_NOT_CONFIGURED",
                        "Digital prescription signing/persistence is not yet enabled on the backend."));
    }
}
