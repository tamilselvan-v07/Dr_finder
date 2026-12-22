package com.medpulse.drfinder;

import com.medpulse.drfinder.model.Role;
import com.medpulse.drfinder.security.JwtService;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class DrFinderApplicationTests {

    @Test
    void jwtServiceGeneratesAndValidatesToken() {
        JwtService jwt = new JwtService("UnitTest-SecretKey-MustBeAtLeast32BytesLong-12345!", 60_000L);
        String token = jwt.generateToken("admin@medpulse.tn.gov.in", Role.ADMIN, 1L);

        assertTrue(jwt.isValid(token));
        assertEquals("admin@medpulse.tn.gov.in", jwt.extractEmail(token));
        assertEquals("ADMIN", jwt.extractRole(token));
    }
}
