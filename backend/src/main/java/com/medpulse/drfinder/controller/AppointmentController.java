package com.medpulse.drfinder.controller;

import com.medpulse.drfinder.dto.ApiResponse;
import com.medpulse.drfinder.dto.appointment.AppointmentCreateRequest;
import com.medpulse.drfinder.dto.appointment.AppointmentRescheduleRequest;
import com.medpulse.drfinder.dto.appointment.AppointmentStatusUpdateRequest;
import com.medpulse.drfinder.model.Appointment;
import com.medpulse.drfinder.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Appointment>> create(
            @Valid @RequestBody AppointmentCreateRequest request,
            Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(appointmentService.create(request, email), "Appointment booked."));
    }

    @GetMapping("/my")
    public ApiResponse<List<Appointment>> getMyAppointments(Authentication authentication) {
        return ApiResponse.ok(appointmentService.getMyAppointments(authentication.getName()));
    }

    @GetMapping("/queue")
    public ApiResponse<List<Appointment>> getQueue(
            @RequestParam String docCode,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ApiResponse.ok(appointmentService.getQueue(docCode, date));
    }

    @PatchMapping("/{id}/status")
    public ApiResponse<Appointment> updateStatus(
            @PathVariable String id,
            @Valid @RequestBody AppointmentStatusUpdateRequest request) {
        return ApiResponse.ok(appointmentService.updateStatus(id, request.status()), "Appointment status updated.");
    }

    @PatchMapping("/{id}/reschedule")
    public ApiResponse<Appointment> reschedule(
            @PathVariable String id,
            @Valid @RequestBody AppointmentRescheduleRequest request,
            Authentication authentication) {
        boolean isStaff = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> {
                    String role = a.getAuthority();
                    return "ROLE_DOCTOR".equals(role) || "ROLE_NURSE".equals(role) || "ROLE_ADMIN".equals(role);
                });
        String email = authentication != null ? authentication.getName() : null;
        return ApiResponse.ok(
                appointmentService.reschedule(id, request, email, isStaff),
                "Appointment rescheduled.");
    }

    @PostMapping("/recovery-otp")
    public ResponseEntity<ApiResponse<Map<String, String>>> requestRecoveryOtp(@RequestBody Map<String, String> payload) {
        return ResponseEntity.status(HttpStatus.NOT_IMPLEMENTED)
                .body(ApiResponse.error(
                        "OTP_NOT_CONFIGURED",
                        "OTP recovery is disabled until a live SMS gateway is configured. Please sign in to view your appointments."));
    }

    @PostMapping("/lookup")
    public ResponseEntity<ApiResponse<List<Appointment>>> lookupByPhone(@RequestBody Map<String, String> payload) {
        return ResponseEntity.status(HttpStatus.NOT_IMPLEMENTED)
                .body(ApiResponse.error(
                        "OTP_NOT_CONFIGURED",
                        "Phone OTP lookup is disabled until a live SMS gateway is configured. Please sign in to view your appointments."));
    }
}
