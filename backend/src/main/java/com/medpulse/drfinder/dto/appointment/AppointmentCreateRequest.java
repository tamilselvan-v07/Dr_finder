package com.medpulse.drfinder.dto.appointment;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record AppointmentCreateRequest(
        @NotBlank(message = "Doctor code is required") String docCode,
        @NotBlank(message = "Doctor name is required") String doctorName,
        @NotBlank(message = "Department is required") String department,
        @NotBlank(message = "Hospital name is required") String hospitalName,
        @NotBlank(message = "District is required") String district,
        @NotNull(message = "Appointment date is required")
        @FutureOrPresent(message = "Appointment date cannot be in the past")
        LocalDate appointmentDate,
        @NotBlank(message = "Time slot is required") String timeSlot,
        @NotBlank(message = "Patient name is required") String patientName,
        @NotBlank(message = "Patient phone is required") String patientPhone,
        String notes
) {}
