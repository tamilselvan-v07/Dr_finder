package com.medpulse.drfinder.repository;

import com.medpulse.drfinder.model.Doctor;
import com.medpulse.drfinder.model.DoctorStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    Optional<Doctor> findByDocCodeIgnoreCase(String docCode);
    boolean existsByDocCodeIgnoreCase(String docCode);
    List<Doctor> findByDistrictIgnoreCase(String district);
    List<Doctor> findByDepartmentIgnoreCase(String department);
    List<Doctor> findByStatus(DoctorStatus status);
}
