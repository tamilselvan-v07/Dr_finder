package com.medpulse.drfinder.controller;

import com.medpulse.drfinder.dto.ApiResponse;
import com.medpulse.drfinder.dto.admin.CreateDoctorAccountRequest;
import com.medpulse.drfinder.dto.admin.ResetPasswordRequest;
import com.medpulse.drfinder.dto.auth.UserDto;
import com.medpulse.drfinder.dto.doctor.ReviewApplicationRequest;
import com.medpulse.drfinder.model.ApplicationStatus;
import com.medpulse.drfinder.model.DoctorApplication;
import com.medpulse.drfinder.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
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
    public ResponseEntity<ApiResponse<List<UserDto>>> listUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        Page<UserDto> result = adminService.getUsersPage(page, size);
        return ResponseEntity.ok()
                .header("X-Total-Count", String.valueOf(result.getTotalElements()))
                .header("X-Page", String.valueOf(result.getNumber()))
                .header("X-Page-Size", String.valueOf(result.getSize()))
                .body(ApiResponse.ok(result.getContent()));
    }

    @GetMapping("/summary")
    public ApiResponse<Map<String, Object>> getSummary() {
        return ApiResponse.ok(adminService.getSummary());
    }

    @PostMapping("/doctors")
    public ResponseEntity<ApiResponse<UserDto>> createDoctorAccount(
            @Valid @RequestBody CreateDoctorAccountRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(adminService.createDoctorAccount(request), "Doctor account and profile created."));
    }

    @PostMapping("/{role}/{identifier}/reset-password")
    public ApiResponse<Void> resetPassword(
            @PathVariable String role,
            @PathVariable String identifier,
            @Valid @RequestBody ResetPasswordRequest request) {
        adminService.resetPassword(role, identifier, request.newPassword());
        return ApiResponse.ok(null, "Password reset and active sessions revoked.");
    }
}
