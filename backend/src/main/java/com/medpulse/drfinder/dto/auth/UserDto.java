package com.medpulse.drfinder.dto.auth;

public record UserDto(
        Long id,
        String name,
        String email,
        String phone,
        String role,
        String district,
        String linkedDocCode
) {}
