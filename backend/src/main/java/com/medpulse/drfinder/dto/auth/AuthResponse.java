package com.medpulse.drfinder.dto.auth;

public record AuthResponse(
        String token,
        UserDto user
) {}
