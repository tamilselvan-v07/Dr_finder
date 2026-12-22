package com.medpulse.drfinder.repository;

import com.medpulse.drfinder.model.Hospital;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HospitalRepository extends JpaRepository<Hospital, Long> {
    List<Hospital> findByDistrictIgnoreCaseOrderByHospitalNameAsc(String district);
    List<Hospital> findAllByOrderByDistrictAscHospitalNameAsc();
}
