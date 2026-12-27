package com.medpulse.drfinder.config;

import com.medpulse.drfinder.model.Role;
import com.medpulse.drfinder.model.User;
import com.medpulse.drfinder.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final boolean seedEnabled;

    public DataInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.seed.enabled:false}") boolean seedEnabled) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.seedEnabled = seedEnabled;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!seedEnabled || userRepository.count() > 0) {
            return;
        }

        seedUser("System Administrator", "admin@medpulse.tn.gov.in", "Admin@123", "+91 44 2530 5001", Role.ADMIN, "Chennai", null);
        seedUser("Dr. K. Raman", "doctor@medpulse.tn.gov.in", "Doctor@123", "+91 98400 10001", Role.DOCTOR, "Chennai", "D1001");
        seedUser("Sister Priya M", "nurse@medpulse.tn.gov.in", "Nurse@123", "+91 98400 10002", Role.NURSE, "Chennai", null);
        seedUser("Demo Patient", "patient@example.com", "Patient@123", "+91 98400 10003", Role.PATIENT, "Chennai", null);

        log.warn("APP_SEED_ENABLED=true — Seeded default dev users into `users` table (admin, doctor, nurse, patient). Disable before production.");
    }

    private void seedUser(String name, String email, String rawPassword, String phone, Role role, String district, String docCode) {
        User u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode(rawPassword));
        u.setPhone(phone);
        u.setRole(role);
        u.setDistrict(district);
        u.setLinkedDocCode(docCode);
        u.setActive(true);
        userRepository.save(u);
    }
}
