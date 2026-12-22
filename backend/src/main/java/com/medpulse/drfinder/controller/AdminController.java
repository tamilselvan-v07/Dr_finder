package com.medpulse.drfinder.controller;

import com.medpulse.drfinder.dto.ApiResponse;
import com.medpulse.drfinder.dto.auth.UserDto;
import com.medpulse.drfinder.dto.doctor.ReviewApplicationRequest;
import com.medpulse.drfinder.model.ApplicationStatus;
import com.medpulse.drfinder.model.DoctorApplication;
import com.medpulse.drfinder.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/applications")
    public ApiResponse<List<DoctorApplication>> listApplications(
            @RequestParam(required = false) ApplicationStatus status) {
        return ApiResponse.ok(adminService.getApplications(status));
    }

    @PatchMapping("/applications/{id}/review")
    public ApiResponse<DoctorApplication> reviewApplication(
            @PathVariable Long id,
            @Valid @RequestBody ReviewApplicationRequest request) {
        return ApiResponse.ok(adminService.reviewApplication(id, request), "Application reviewed.");
    }

    @GetMapping("/users")
    public ApiResponse<List<UserDto>> listUsers() {
        return ApiResponse.ok(adminService.getUsers());
    }

    @GetMapping("/summary")
    public ApiResponse<Map<String, Object>> getSummary() {
        return ApiResponse.ok(adminService.getSummary());
    }

    @PostMapping("/doctors")
    public ResponseEntity<ApiResponse<UserDto>> createDoctorAccount(@RequestBody Map<String, String> payload) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(adminService.createDoctorAccount(payload), "Doctor account created."));
    }

    @PostMapping("/{role}/{identifier}/reset-password")
    public ApiResponse<Void> resetPassword(
            @PathVariable String role,
            @PathVariable String identifier,
            @RequestBody Map<String, String> payload) {
        adminService.resetPassword(identifier, payload.get("newPassword"));
        return ApiResponse.ok(null, "Password reset successfully.");
    }
}
