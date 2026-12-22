package com.medpulse.drfinder.repository;

import com.medpulse.drfinder.model.ApplicationStatus;
import com.medpulse.drfinder.model.DoctorApplication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DoctorApplicationRepository extends JpaRepository<DoctorApplication, Long> {
    List<DoctorApplication> findByStatusOrderByCreatedAtDesc(ApplicationStatus status);
    List<DoctorApplication> findAllByOrderByCreatedAtDesc();
    long countByStatus(ApplicationStatus status);
}
