package com.medpulse.drfinder.dto.appointment;

import com.medpulse.drfinder.model.AppointmentStatus;
import jakarta.validation.constraints.NotNull;

public record AppointmentStatusUpdateRequest(
        @NotNull(message = "Status is required") AppointmentStatus status
) {}
