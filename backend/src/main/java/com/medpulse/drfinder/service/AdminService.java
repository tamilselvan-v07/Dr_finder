package com.medpulse.drfinder.service;

import com.medpulse.drfinder.dto.admin.CreateDoctorAccountRequest;
import com.medpulse.drfinder.dto.auth.UserDto;
import com.medpulse.drfinder.dto.doctor.ReviewApplicationRequest;
import com.medpulse.drfinder.exception.ResourceNotFoundException;
import com.medpulse.drfinder.model.*;
import com.medpulse.drfinder.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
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

    public Page<UserDto> getUsersPage(int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 200);
        return userRepository.findAll(PageRequest.of(safePage, safeSize, Sort.by("id").ascending()))
                .map(AuthService::toDto);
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

    @Transactional
    public UserDto createDoctorAccount(CreateDoctorAccountRequest req) {
        String email = req.email().trim().toLowerCase();
        String docCode = req.docCode().trim().toUpperCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("An account with this email already exists.");
        }

        User user = new User();
        user.setFullName(req.doctorName().trim());
        user.setEmail(email);
        user.setPhone(req.phone());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(Role.DOCTOR);
        user.setDistrict(req.district().trim());
        user.setLinkedDocCode(docCode);
        user.setActive(true);
        User savedUser = userRepository.save(user);

        if (!doctorRepository.existsByDocCodeIgnoreCase(docCode)) {
            Doctor doc = new Doctor();
            doc.setDocCode(docCode);
            doc.setHprId(req.hprId() != null && !req.hprId().isBlank() ? req.hprId().trim() : "HPR_PENDING");
            doc.setDoctorName(req.doctorName().trim());
            doc.setQualification(req.qualification() != null && !req.qualification().isBlank() ? req.qualification().trim() : "MBBS");
            doc.setDepartment(req.department().trim());
            doc.setHospitalName(req.hospitalName().trim());
            doc.setDistrict(req.district().trim());
            doc.setCabin(req.cabin() != null && !req.cabin().isBlank() ? req.cabin().trim() : "OPD Desk");
            doc.setStatus(DoctorStatus.IN);
            doctorRepository.save(doc);
        }

        return AuthService.toDto(savedUser);
    }

    public Role parseRoleSegment(String rolePath) {
        if (rolePath == null) throw new IllegalArgumentException("Role segment is required.");
        return switch (rolePath.trim().toLowerCase()) {
            case "doctors", "doctor" -> Role.DOCTOR;
            case "nurses", "nurse" -> Role.NURSE;
            case "admins", "admin" -> Role.ADMIN;
            case "patients", "patient" -> Role.PATIENT;
            default -> throw new IllegalArgumentException("Invalid role segment: " + rolePath);
        };
    }

    public void resetPassword(String rolePath, String identifier, String newPassword) {
        Role expectedRole = parseRoleSegment(rolePath);
        if (newPassword == null || newPassword.length() < 8) {
            throw new IllegalArgumentException("New password must be at least 8 characters.");
        }
        User user = userRepository.findByEmailIgnoreCase(identifier)
                .or(() -> userRepository.findByLinkedDocCodeIgnoreCase(identifier))
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + identifier));

        if (user.getRole() != expectedRole) {
            throw new IllegalArgumentException(
                    "Account role mismatch: " + identifier + " is " + user.getRole() + ", not " + expectedRole + ".");
        }

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        user.setTokenVersion(user.getTokenVersion() + 1); // Immediately revoke all previously issued JWTs
        userRepository.save(user);
    }
}
