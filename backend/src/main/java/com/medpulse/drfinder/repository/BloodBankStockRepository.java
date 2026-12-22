package com.medpulse.drfinder.repository;

import com.medpulse.drfinder.model.BloodBankStock;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BloodBankStockRepository extends JpaRepository<BloodBankStock, Long> {
    List<BloodBankStock> findByDistrictIgnoreCaseOrderByBloodBankNameAsc(String district);
    List<BloodBankStock> findByBloodGroupIgnoreCaseOrderByUnitsDesc(String bloodGroup);
    List<BloodBankStock> findByDistrictIgnoreCaseAndBloodGroupIgnoreCaseOrderByUnitsDesc(String district, String bloodGroup);
}
