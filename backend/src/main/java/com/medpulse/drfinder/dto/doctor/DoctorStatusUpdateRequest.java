package com.medpulse.drfinder.dto.doctor;

import com.medpulse.drfinder.model.DoctorStatus;
import jakarta.validation.constraints.NotNull;

public record DoctorStatusUpdateRequest(
        @NotNull(message = "Status is required (IN, EMR, or OFF)")
        DoctorStatus status,
        String note
) {}
