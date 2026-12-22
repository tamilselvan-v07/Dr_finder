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
            @Valid @RequestBody AppointmentRescheduleRequest request) {
        return ApiResponse.ok(appointmentService.reschedule(id, request), "Appointment rescheduled.");
    }

    @PostMapping("/recovery-otp")
    public ApiResponse<Map<String, String>> requestRecoveryOtp(@RequestBody Map<String, String> payload) {
        String phone = payload.getOrDefault("patientPhone", "").trim();
        if (phone.length() < 10) {
            throw new IllegalArgumentException("Please enter a valid 10-digit mobile number.");
        }
        return ApiResponse.ok(
                Map.of("phone", phone, "demoOtp", "123456"),
                "Demo OTP generated (integrate SMS gateway for production)."
        );
    }

    @PostMapping("/lookup")
    public ApiResponse<List<Appointment>> lookupByPhone(@RequestBody Map<String, String> payload) {
        String phone = payload.getOrDefault("patientPhone", "").trim();
        String otp = payload.getOrDefault("otpCode", "").trim();
        if (phone.length() < 10 || !"123456".equals(otp)) {
            throw new IllegalArgumentException("Invalid mobile number or demo OTP (use 123456 in dev).");
        }
        return ApiResponse.ok(appointmentService.getByPhone(phone));
    }
}
