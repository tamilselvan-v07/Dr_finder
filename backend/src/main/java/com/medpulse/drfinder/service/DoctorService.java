package com.medpulse.drfinder.service;

import com.medpulse.drfinder.dto.doctor.DoctorApplicationRequest;
import com.medpulse.drfinder.dto.doctor.DoctorStatusUpdateRequest;
import com.medpulse.drfinder.exception.ResourceNotFoundException;
import com.medpulse.drfinder.model.ApplicationStatus;
import com.medpulse.drfinder.model.Doctor;
import com.medpulse.drfinder.model.DoctorApplication;
import com.medpulse.drfinder.model.DoctorStatus;
import com.medpulse.drfinder.model.User;
import com.medpulse.drfinder.repository.DoctorApplicationRepository;
import com.medpulse.drfinder.repository.DoctorRepository;
import com.medpulse.drfinder.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final DoctorApplicationRepository applicationRepository;
    private final UserRepository userRepository;

    public DoctorService(
            DoctorRepository doctorRepository,
            DoctorApplicationRepository applicationRepository,
            UserRepository userRepository) {
        this.doctorRepository = doctorRepository;
        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
    }

    public List<Doctor> findDoctors(String district, String department, DoctorStatus status) {
        return doctorRepository.findAll().stream()
                .filter(d -> district == null || district.isBlank() || d.getDistrict().equalsIgnoreCase(district))
                .filter(d -> department == null || department.isBlank() || d.getDepartment().equalsIgnoreCase(department))
                .filter(d -> status == null || d.getStatus() == status)
                .toList();
    }

    public Doctor findByDocCode(String docCode) {
        return doctorRepository.findByDocCodeIgnoreCase(docCode)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found: " + docCode));
    }

    public Doctor updateStatus(String docCode, DoctorStatusUpdateRequest req, String requesterEmail, boolean isDoctorOnly) {
        if (isDoctorOnly) {
            User user = userRepository.findByEmailIgnoreCase(requesterEmail)
                    .orElseThrow(() -> new AccessDeniedException("User not found."));
            if (user.getLinkedDocCode() == null || !user.getLinkedDocCode().equalsIgnoreCase(docCode)) {
                throw new AccessDeniedException("Doctors can only update their own OPD status.");
            }
        }
        Doctor doctor = findByDocCode(docCode);
        doctor.setStatus(req.status());
        if (req.note() != null) {
            doctor.setNote(req.note());
        }
        return doctorRepository.save(doctor);
    }

    public DoctorApplication submitApplication(DoctorApplicationRequest req) {
        DoctorApplication app = new DoctorApplication();
        app.setDoctorName(req.doctorName().trim());
        app.setEmail(req.email().trim().toLowerCase());
        app.setPhone(req.phone().trim());
        app.setDistrict(req.district().trim());
        app.setHprId(req.hprId().trim());
        app.setMedicalCouncilNo(req.medicalCouncilNo().trim());
        app.setQualification(req.qualification().trim());
        app.setSpecialization(req.specialization().trim());
        if (req.employmentStatus() != null && !req.employmentStatus().isBlank()) {
            app.setEmploymentStatus(req.employmentStatus().trim());
        }
        app.setStatus(ApplicationStatus.PENDING);
        return applicationRepository.save(app);
    }
}
