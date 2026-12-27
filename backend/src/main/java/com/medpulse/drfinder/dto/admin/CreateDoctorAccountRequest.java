package com.medpulse.drfinder.dto.admin;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateDoctorAccountRequest(
        @NotBlank(message = "Doctor code is required")
        String docCode,

        @NotBlank(message = "Doctor name is required")
        String doctorName,

        @NotBlank(message = "Email is required")
        @Email(message = "Valid email is required")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 8, message = "Password must be at least 8 characters")
        String password,

        @NotBlank(message = "Department is required")
        String department,

        @NotBlank(message = "Hospital name is required")
        String hospitalName,

        @NotBlank(message = "District is required")
        String district,

        String qualification,
        String hprId,
        String cabin,
        String phone
) {}
