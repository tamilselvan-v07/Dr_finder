package com.medpulse.drfinder.dto.doctor;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record DoctorApplicationRequest(
        @NotBlank(message = "Doctor name is required") String doctorName,
        @NotBlank(message = "Email is required") @Email(message = "Invalid email") String email,
        @NotBlank(message = "Phone is required") String phone,
        @NotBlank(message = "District is required") String district,
        @NotBlank(message = "HPR ID is required") String hprId,
        @NotBlank(message = "Medical council number is required") String medicalCouncilNo,
        @NotBlank(message = "Qualification is required") String qualification,
        @NotBlank(message = "Specialization is required") String specialization,
        String employmentStatus
) {}
