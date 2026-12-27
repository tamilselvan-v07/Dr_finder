package com.medpulse.drfinder;

import com.medpulse.drfinder.config.CorsConfig;
import com.medpulse.drfinder.controller.AppointmentController;
import com.medpulse.drfinder.controller.DoctorController;
import com.medpulse.drfinder.controller.FacilityController;
import com.medpulse.drfinder.controller.TelemedicineController;
import com.medpulse.drfinder.dto.admin.CreateDoctorAccountRequest;
import com.medpulse.drfinder.dto.admin.ResetPasswordRequest;
import com.medpulse.drfinder.dto.appointment.AppointmentCreateRequest;
import com.medpulse.drfinder.dto.appointment.AppointmentRescheduleRequest;
import com.medpulse.drfinder.dto.doctor.DoctorStatusUpdateRequest;
import com.medpulse.drfinder.exception.GlobalExceptionHandler;
import com.medpulse.drfinder.model.Appointment;
import com.medpulse.drfinder.model.AppointmentStatus;
import com.medpulse.drfinder.model.Doctor;
import com.medpulse.drfinder.model.DoctorStatus;
import com.medpulse.drfinder.model.Role;
import com.medpulse.drfinder.model.User;
import com.medpulse.drfinder.repository.AppointmentRepository;
import com.medpulse.drfinder.repository.BloodBankStockRepository;
import com.medpulse.drfinder.repository.DoctorApplicationRepository;
import com.medpulse.drfinder.repository.DoctorRepository;
import com.medpulse.drfinder.repository.HospitalRepository;
import com.medpulse.drfinder.repository.UserRepository;
import com.medpulse.drfinder.security.JwtService;
import com.medpulse.drfinder.service.AdminService;
import com.medpulse.drfinder.service.AppointmentService;
import com.medpulse.drfinder.service.AuthService;
import com.medpulse.drfinder.service.DoctorService;
import com.medpulse.drfinder.service.FacilityService;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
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

    @Test
    void jwtServiceTracksTokenVersionForRevocation() {
        JwtService jwt = new JwtService("UnitTest-SecretKey-MustBeAtLeast32BytesLong-12345!", 60_000L);
        String token = jwt.generateToken("user@example.com", Role.PATIENT, 7L, 3);
        assertEquals(3, jwt.extractTokenVersion(token));
    }

    @Test
    void authServiceLogoutIncrementsTokenVersion() {
        UserRepository userRepo = Mockito.mock(UserRepository.class);
        User user = new User();
        user.setEmail("doc@example.com");
        user.setTokenVersion(1);
        when(userRepo.findByEmailIgnoreCase("doc@example.com")).thenReturn(Optional.of(user));
        when(userRepo.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        JwtService jwt = new JwtService("UnitTest-SecretKey-MustBeAtLeast32BytesLong-12345!", 60_000L);
        AuthService authService = new AuthService(userRepo, new BCryptPasswordEncoder(), jwt);
        authService.revokeTokens("doc@example.com");

        assertEquals(2, user.getTokenVersion());
    }

    @Test
    void doctorCannotUpdateAnotherDoctorsStatusOrQueue() {
        UserRepository userRepo = Mockito.mock(UserRepository.class);
        DoctorRepository docRepo = Mockito.mock(DoctorRepository.class);
        DoctorApplicationRepository appRepo = Mockito.mock(DoctorApplicationRepository.class);
        AppointmentRepository aptRepo = Mockito.mock(AppointmentRepository.class);

        User doc1 = new User();
        doc1.setEmail("doc1@medpulse.tn.gov.in");
        doc1.setRole(Role.DOCTOR);
        doc1.setLinkedDocCode("D1001");
        when(userRepo.findByEmailIgnoreCase("doc1@medpulse.tn.gov.in")).thenReturn(Optional.of(doc1));

        DoctorService docService = new DoctorService(docRepo, appRepo, userRepo);
        var statusReq = new DoctorStatusUpdateRequest(DoctorStatus.OFF, "away");
        assertThrows(AccessDeniedException.class,
                () -> docService.updateStatus("D1002", statusReq, "doc1@medpulse.tn.gov.in", true));

        AppointmentService aptService = new AppointmentService(aptRepo, userRepo);
        assertThrows(AccessDeniedException.class,
                () -> aptService.getQueue("D1002", LocalDate.now(), "doc1@medpulse.tn.gov.in", true));
    }

    @Test
    void appointmentStatusBlocksChangesFromTerminalState() {
        AppointmentRepository aptRepo = Mockito.mock(AppointmentRepository.class);
        Appointment completed = new Appointment();
        completed.setId("APT-DONE1");
        completed.setDocCode("D1001");
        completed.setStatus(AppointmentStatus.COMPLETED);
        when(aptRepo.findById("APT-DONE1")).thenReturn(Optional.of(completed));

        AppointmentService svc = new AppointmentService(aptRepo, null);
        assertThrows(IllegalArgumentException.class,
                () -> svc.updateStatus("APT-DONE1", AppointmentStatus.PENDING, "admin@medpulse.tn.gov.in", false));
    }

    @Test
    void globalExceptionHandlerMapsConflictTo409() {
        GlobalExceptionHandler handler = new GlobalExceptionHandler();
        var res = handler.handleConflict(new DataIntegrityViolationException("duplicate key"));
        assertEquals(HttpStatus.CONFLICT, res.getStatusCode());
        assertEquals("CONFLICT", res.getBody().getError());
    }

    @Test
    void adminDtosRejectWeakPasswords() {
        var weakReset = new ResetPasswordRequest("short");
        assertFalse(validator.validate(weakReset).isEmpty());

        var weakDoc = new CreateDoctorAccountRequest(
                "D2001", "Dr. New", "new@medpulse.tn.gov.in", "12345",
                "Cardiology", "RGGGH", "Chennai", "MD", "HPR_999", "Cabin 2", "9876543210");
        assertFalse(validator.validate(weakDoc).isEmpty());
    }

    @Test
    void adminResetPasswordEnforcesRoleMatchAndRevokesTokens() {
        UserRepository userRepo = Mockito.mock(UserRepository.class);
        DoctorRepository docRepo = Mockito.mock(DoctorRepository.class);
        DoctorApplicationRepository appRepo = Mockito.mock(DoctorApplicationRepository.class);
        AppointmentRepository aptRepo = Mockito.mock(AppointmentRepository.class);
        HospitalRepository hospRepo = Mockito.mock(HospitalRepository.class);

        User adminUser = new User();
        adminUser.setEmail("admin@medpulse.tn.gov.in");
        adminUser.setRole(Role.ADMIN);
        adminUser.setTokenVersion(1);
        when(userRepo.findByEmailIgnoreCase("admin@medpulse.tn.gov.in")).thenReturn(Optional.of(adminUser));
        when(userRepo.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        AdminService svc = new AdminService(appRepo, docRepo, userRepo, aptRepo, hospRepo, new BCryptPasswordEncoder());

        // Mismatched {role} segment rejected
        assertThrows(IllegalArgumentException.class,
                () -> svc.resetPassword("nurses", "admin@medpulse.tn.gov.in", "NewStrong@123"));

        // Matching role succeeds and increments tokenVersion
        svc.resetPassword("admins", "admin@medpulse.tn.gov.in", "NewStrong@123");
        assertEquals(2, adminUser.getTokenVersion());
    }

    @Test
    void adminCreateDoctorAccountCreatesUserAndDoctorRow() {
        UserRepository userRepo = Mockito.mock(UserRepository.class);
        DoctorRepository docRepo = Mockito.mock(DoctorRepository.class);
        DoctorApplicationRepository appRepo = Mockito.mock(DoctorApplicationRepository.class);
        AppointmentRepository aptRepo = Mockito.mock(AppointmentRepository.class);
        HospitalRepository hospRepo = Mockito.mock(HospitalRepository.class);

        when(userRepo.existsByEmailIgnoreCase("newdoc@medpulse.tn.gov.in")).thenReturn(false);
        when(userRepo.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
        when(docRepo.existsByDocCodeIgnoreCase("D2001")).thenReturn(false);
        when(docRepo.save(any(Doctor.class))).thenAnswer(inv -> inv.getArgument(0));

        AdminService svc = new AdminService(appRepo, docRepo, userRepo, aptRepo, hospRepo, new BCryptPasswordEncoder());
        var req = new CreateDoctorAccountRequest(
                "d2001", "Dr. Priya", "newdoc@medpulse.tn.gov.in", "StrongPass@123",
                "Pediatrics", "Coimbatore GH", "Coimbatore", "MD Pediatrics", "HPR_2001", "Cabin 5", "9876543210");

        var dto = svc.createDoctorAccount(req);
        assertEquals("doctor", dto.role());
        assertEquals("D2001", dto.linkedDocCode());
        Mockito.verify(docRepo).save(any(Doctor.class));
    }

    @Test
    void paginationPreventsIntegerOverflowOnLargePageNumbers() {
        DoctorRepository doctorRepo = Mockito.mock(DoctorRepository.class);
        DoctorApplicationRepository appRepo = Mockito.mock(DoctorApplicationRepository.class);
        UserRepository userRepo = Mockito.mock(UserRepository.class);
        when(doctorRepo.findAll()).thenReturn(List.of());
        DoctorService doctorService = new DoctorService(doctorRepo, appRepo, userRepo);
        DoctorController doctorController = new DoctorController(doctorService);

        var docRes = doctorController.listDoctors(null, null, null, 20_000_000, 200);
        assertEquals(HttpStatus.OK, docRes.getStatusCode());
        assertTrue(docRes.getBody().getData().isEmpty());
        assertEquals("0", docRes.getHeaders().getFirst("X-Total-Count"));

        var docMaxRes = doctorController.listDoctors(null, null, null, Integer.MAX_VALUE, 200);
        assertEquals(HttpStatus.OK, docMaxRes.getStatusCode());
        assertTrue(docMaxRes.getBody().getData().isEmpty());

        HospitalRepository hospitalRepo = Mockito.mock(HospitalRepository.class);
        BloodBankStockRepository bloodBankRepo = Mockito.mock(BloodBankStockRepository.class);
        when(hospitalRepo.findAllByOrderByDistrictAscHospitalNameAsc()).thenReturn(List.of());
        FacilityService facilityService = new FacilityService(hospitalRepo, bloodBankRepo);
        FacilityController facilityController = new FacilityController(facilityService);

        var hospRes = facilityController.listHospitals(null, 20_000_000, 200);
        assertEquals(HttpStatus.OK, hospRes.getStatusCode());
        assertTrue(hospRes.getBody().getData().isEmpty());
        assertEquals("0", hospRes.getHeaders().getFirst("X-Total-Count"));
    }

    @Test
    void telemedicinePrescriptionRejectsNullAndBlankAppointmentId() {
        TelemedicineController controller = new TelemedicineController();

        assertThrows(IllegalArgumentException.class, () -> controller.createPrescription(null, null));
        assertThrows(IllegalArgumentException.class, () -> controller.createPrescription(Map.of(), null));

        Map<String, Object> nullIdPayload = new HashMap<>();
        nullIdPayload.put("appointmentId", null);
        assertThrows(IllegalArgumentException.class, () -> controller.createPrescription(nullIdPayload, null));

        var res = controller.createPrescription(Map.of("appointmentId", "APT-123"), null);
        assertEquals(HttpStatus.NOT_IMPLEMENTED, res.getStatusCode());
        assertEquals("PRESCRIPTION_STORAGE_NOT_CONFIGURED", res.getBody().getError());
    }

    @Test
    void corsConfigExposesPaginationHeadersAndStripsUnsafeOrigins() {
        CorsConfig corsConfig = new CorsConfig();
        ReflectionTestUtils.setField(corsConfig, "allowedOriginPatterns", "https://dr-finder-tn.netlify.app, *, null");
        var source = corsConfig.corsConfigurationSource();
        var req = new MockHttpServletRequest("GET", "/api/v1/doctors");
        var cfg = source.getCorsConfiguration(req);

        assertNotNull(cfg);
        assertEquals(List.of("https://dr-finder-tn.netlify.app"), cfg.getAllowedOriginPatterns());
        assertTrue(cfg.getExposedHeaders().containsAll(List.of("X-Total-Count", "X-Page", "X-Page-Size")));
    }
}
