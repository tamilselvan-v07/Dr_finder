package com.medpulse.drfinder.dto.appointment;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record AppointmentRescheduleRequest(
        @NotNull(message = "New appointment date is required")
        @FutureOrPresent(message = "New appointment date cannot be in the past")
        LocalDate appointmentDate,
        @NotBlank(message = "New time slot is required") String timeSlot
) {}
