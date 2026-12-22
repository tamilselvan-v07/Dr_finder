package com.medpulse.drfinder.dto.facility;

import jakarta.validation.constraints.Min;

public record BloodStockUpdateRequest(
        @Min(value = 0, message = "Units cannot be negative")
        int units
) {}
