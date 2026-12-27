package com.medpulse.drfinder.controller;

import com.medpulse.drfinder.dto.ApiResponse;
import com.medpulse.drfinder.dto.doctor.DoctorApplicationRequest;
import com.medpulse.drfinder.dto.doctor.DoctorStatusUpdateRequest;
import com.medpulse.drfinder.model.Doctor;
import com.medpulse.drfinder.model.DoctorApplication;
import com.medpulse.drfinder.model.DoctorStatus;
import com.medpulse.drfinder.service.DoctorService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/doctors")
public class DoctorController {

    private final DoctorService doctorService;

    public DoctorController(DoctorService doctorService) {
        this.doctorService = doctorService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Doctor>>> listDoctors(
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) DoctorStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int size) {
        List<Doctor> all = doctorService.findDoctors(district, department, status);
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 200);
        long offset = (long) safePage * safeSize;
        int from = (int) Math.min(offset, all.size());
        int to = (int) Math.min(from + (long) safeSize, all.size());
        return ResponseEntity.ok()
                .header("X-Total-Count", String.valueOf(all.size()))
                .header("X-Page", String.valueOf(safePage))
                .header("X-Page-Size", String.valueOf(safeSize))
                .body(ApiResponse.ok(all.subList(from, to)));
    }

    @GetMapping("/{docCode}")
    public ApiResponse<Doctor> getDoctor(@PathVariable String docCode) {
        return ApiResponse.ok(doctorService.findByDocCode(docCode));
    }

    @PatchMapping("/{docCode}/status")
    public ApiResponse<Doctor> updateStatus(
            @PathVariable String docCode,
            @Valid @RequestBody DoctorStatusUpdateRequest request,
            Authentication authentication) {
        boolean isDoctorOnly = authentication != null
                && authentication.getAuthorities().stream().anyMatch(a -> "ROLE_DOCTOR".equals(a.getAuthority()))
                && authentication.getAuthorities().stream().noneMatch(a -> "ROLE_NURSE".equals(a.getAuthority()) || "ROLE_ADMIN".equals(a.getAuthority()));
        String email = authentication != null ? authentication.getName() : null;
        return ApiResponse.ok(doctorService.updateStatus(docCode, request, email, isDoctorOnly), "Doctor status updated.");
    }

    @PostMapping("/applications")
    public ResponseEntity<ApiResponse<DoctorApplication>> submitApplication(
            @Valid @RequestBody DoctorApplicationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(doctorService.submitApplication(request), "Application submitted for admin verification."));
    }
}
