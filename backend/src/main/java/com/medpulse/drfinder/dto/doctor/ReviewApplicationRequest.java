package com.medpulse.drfinder.dto.doctor;

import com.medpulse.drfinder.model.ApplicationStatus;
import jakarta.validation.constraints.NotNull;

public record ReviewApplicationRequest(
        @NotNull(message = "Decision status is required (VERIFIED or REJECTED)")
        ApplicationStatus status,
        String assignedHospitalId,
        String docCode,
        String rejectionReason
) {}
