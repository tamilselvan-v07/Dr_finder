package com.medpulse.drfinder;

import com.medpulse.drfinder.controller.AppointmentController;
import com.medpulse.drfinder.dto.appointment.AppointmentCreateRequest;
import com.medpulse.drfinder.dto.appointment.AppointmentRescheduleRequest;
import com.medpulse.drfinder.model.Appointment;
import com.medpulse.drfinder.model.AppointmentStatus;
import com.medpulse.drfinder.model.Role;
import com.medpulse.drfinder.repository.AppointmentRepository;
import com.medpulse.drfinder.security.JwtService;
import com.medpulse.drfinder.service.AppointmentService;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;

import java.time.LocalDate;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

class DrFinderApplicationTests {

    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    void jwtServiceGeneratesAndValidatesToken() {
        JwtService jwt = new JwtService("UnitTest-SecretKey-MustBeAtLeast32BytesLong-12345!", 60_000L);
        String token = jwt.generateToken("admin@medpulse.tn.gov.in", Role.ADMIN, 1L);

        assertTrue(jwt.isValid(token));
        assertEquals("admin@medpulse.tn.gov.in", jwt.extractEmail(token));
        assertEquals("ADMIN", jwt.extractRole(token));
    }

    @Test
    void jwtServiceRejectsBlankOrShortSecret() {
        assertThrows(IllegalStateException.class, () -> new JwtService("", 60_000L));
        assertThrows(IllegalStateException.class, () -> new JwtService("too-short-secret", 60_000L));
    }

    @Test
    void otpEndpointsDisabledWithoutSmsGateway() {
        AppointmentService svc = new AppointmentService(null);
        AppointmentController controller = new AppointmentController(svc);

        var otpRes = controller.requestRecoveryOtp(Map.of("patientPhone", "9876543210"));
        assertEquals(HttpStatus.NOT_IMPLEMENTED, otpRes.getStatusCode());
        assertFalse(otpRes.getBody().isSuccess());

        var lookupRes = controller.lookupByPhone(Map.of("patientPhone", "9876543210", "otpCode", "123456"));
        assertEquals(HttpStatus.NOT_IMPLEMENTED, lookupRes.getStatusCode());
        assertFalse(lookupRes.getBody().isSuccess());
    }

    @Test
    void createAppointmentAlwaysGeneratesServerSideId() {
        AppointmentRepository repo = Mockito.mock(AppointmentRepository.class);
        when(repo.findMaxTokenNumber(any(), any())).thenReturn(2);
        when(repo.save(any(Appointment.class))).thenAnswer(inv -> inv.getArgument(0));

        AppointmentService svc = new AppointmentService(repo);
        var req = new AppointmentCreateRequest(
                "D1001", "Dr. K. Raman", "Cardiology", "RGGGH", "Chennai",
                LocalDate.now().plusDays(1), "10:00 AM", "Alice", "9876543210", "Checkup"
        );
        Appointment created = svc.create(req, "ALICE@EXAMPLE.COM");

        assertNotNull(created.getId());
        assertTrue(created.getId().startsWith("APT-"));
        assertEquals(16, created.getId().length());
        assertEquals(3, created.getTokenNumber());
        assertEquals("alice@example.com", created.getPatientEmail());
    }

    @Test
    void rescheduleBlocksCrossPatientIdorAndTerminalStatuses() {
        AppointmentRepository repo = Mockito.mock(AppointmentRepository.class);
        Appointment existing = new Appointment();
        existing.setId("APT-OWNER1");
        existing.setDocCode("D1001");
        existing.setPatientEmail("owner@example.com");
        existing.setAppointmentDate(LocalDate.now().plusDays(1));
        existing.setTimeSlot("09:00 AM");
        existing.setStatus(AppointmentStatus.PENDING);

        when(repo.findById("APT-OWNER1")).thenReturn(Optional.of(existing));
        when(repo.findMaxTokenNumber(any(), any())).thenReturn(1);
        when(repo.save(any(Appointment.class))).thenAnswer(inv -> inv.getArgument(0));

        AppointmentService svc = new AppointmentService(repo);
        var req = new AppointmentRescheduleRequest(LocalDate.now().plusDays(3), "11:00 AM");

        // Cross-patient reschedule rejected
        assertThrows(AccessDeniedException.class,
                () -> svc.reschedule("APT-OWNER1", req, "attacker@example.com", false));

        // Owner reschedule allowed on PENDING
        Appointment updated = svc.reschedule("APT-OWNER1", req, "owner@example.com", false);
        assertEquals("11:00 AM", updated.getTimeSlot());
        assertEquals(2, updated.getTokenNumber());

        // Terminal status rejected even for staff
        existing.setStatus(AppointmentStatus.CANCELLED);
        assertThrows(IllegalArgumentException.class,
                () -> svc.reschedule("APT-OWNER1", req, "admin@medpulse.tn.gov.in", true));
    }

    @Test
    void pastAppointmentDatesFailValidation() {
        var createReq = new AppointmentCreateRequest(
                "D1001", "Dr. K. Raman", "Cardiology", "RGGGH", "Chennai",
                LocalDate.now().minusDays(1), "10:00 AM", "Alice", "9876543210", null
        );
        assertFalse(validator.validate(createReq).isEmpty());

        var rescheduleReq = new AppointmentRescheduleRequest(LocalDate.now().minusDays(2), "10:00 AM");
        assertFalse(validator.validate(rescheduleReq).isEmpty());
    }
}
