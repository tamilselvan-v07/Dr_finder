package com.medpulse.drfinder.service;

import com.medpulse.drfinder.dto.auth.UserDto;
import com.medpulse.drfinder.dto.doctor.ReviewApplicationRequest;
import com.medpulse.drfinder.exception.ResourceNotFoundException;
import com.medpulse.drfinder.model.*;
import com.medpulse.drfinder.repository.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminService {

    private final DoctorApplicationRepository applicationRepository;
    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;
    private final HospitalRepository hospitalRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminService(
            DoctorApplicationRepository applicationRepository,
            DoctorRepository doctorRepository,
            UserRepository userRepository,
            AppointmentRepository appointmentRepository,
            HospitalRepository hospitalRepository,
            PasswordEncoder passwordEncoder) {
        this.applicationRepository = applicationRepository;
        this.doctorRepository = doctorRepository;
        this.userRepository = userRepository;
        this.appointmentRepository = appointmentRepository;
        this.hospitalRepository = hospitalRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<DoctorApplication> getApplications(ApplicationStatus status) {
        if (status != null) {
            return applicationRepository.findByStatusOrderByCreatedAtDesc(status);
        }
        return applicationRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public DoctorApplication reviewApplication(Long id, ReviewApplicationRequest req) {
        DoctorApplication app = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found: " + id));

        app.setStatus(req.status());
        if (req.status() == ApplicationStatus.VERIFIED) {
            app.setAssignedHospitalId(req.assignedHospitalId());
            String docCode = (req.docCode() != null && !req.docCode().isBlank())
                    ? req.docCode().trim().toUpperCase()
                    : "DOC_" + (200 + id);

            if (!doctorRepository.existsByDocCodeIgnoreCase(docCode)) {
                Doctor doc = new Doctor();
                doc.setDocCode(docCode);
                doc.setHprId(app.getHprId());
                doc.setDoctorName(app.getDoctorName());
                doc.setQualification(app.getQualification());
                doc.setDepartment(app.getSpecialization());
                doc.setHospitalName(req.assignedHospitalId() != null ? req.assignedHospitalId() : "Assigned Government Hospital");
                doc.setDistrict(app.getDistrict());
                doc.setCabin("OPD Desk");
                doc.setStatus(DoctorStatus.IN);
                doctorRepository.save(doc);
            }
        } else if (req.status() == ApplicationStatus.REJECTED) {
            app.setRejectionReason(req.rejectionReason());
        }

        return applicationRepository.save(app);
    }

    public List<UserDto> getUsers() {
        return userRepository.findAll().stream()
                .map(AuthService::toDto)
                .toList();
    }

    public Map<String, Object> getSummary() {
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalUsers", userRepository.count());
        summary.put("totalDoctors", doctorRepository.count());
        summary.put("totalHospitals", hospitalRepository.count());
        summary.put("pendingApplications", applicationRepository.countByStatus(ApplicationStatus.PENDING));
        summary.put("totalAppointments", appointmentRepository.count());
        summary.put("pendingAppointments", appointmentRepository.countByStatus(AppointmentStatus.PENDING));
        summary.put("confirmedAppointments", appointmentRepository.countByStatus(AppointmentStatus.CONFIRMED));
        return summary;
    }

    public UserDto createDoctorAccount(Map<String, String> payload) {
        String email = payload.getOrDefault("email", "").trim().toLowerCase();
        String password = payload.getOrDefault("password", "Doctor@123");
        if (email.isBlank() || userRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("Valid unique email is required.");
        }
        User user = new User();
        user.setFullName(payload.getOrDefault("doctorName", "Doctor").trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(Role.DOCTOR);
        user.setDistrict(payload.getOrDefault("district", "Chennai"));
        user.setLinkedDocCode(payload.get("docCode"));
        user.setActive(true);
        return AuthService.toDto(userRepository.save(user));
    }

    public void resetPassword(String identifier, String newPassword) {
        if (newPassword == null || newPassword.length() < 6) {
            throw new IllegalArgumentException("New password must be at least 6 characters.");
        }
        User user = userRepository.findByEmailIgnoreCase(identifier)
                .or(() -> userRepository.findByLinkedDocCodeIgnoreCase(identifier))
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + identifier));
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        user.setTokenVersion(user.getTokenVersion() + 1); // Immediately revoke all previously issued JWTs
        userRepository.save(user);
    }
}
