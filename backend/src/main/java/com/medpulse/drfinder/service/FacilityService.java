package com.medpulse.drfinder.service;

import com.medpulse.drfinder.exception.ResourceNotFoundException;
import com.medpulse.drfinder.model.BloodBankStock;
import com.medpulse.drfinder.model.Hospital;
import com.medpulse.drfinder.repository.BloodBankStockRepository;
import com.medpulse.drfinder.repository.HospitalRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
public class FacilityService {

    private final HospitalRepository hospitalRepository;
    private final BloodBankStockRepository bloodBankRepository;

    public FacilityService(HospitalRepository hospitalRepository, BloodBankStockRepository bloodBankRepository) {
        this.hospitalRepository = hospitalRepository;
        this.bloodBankRepository = bloodBankRepository;
    }

    public List<Hospital> getHospitals(String district) {
        if (district != null && !district.isBlank()) {
            return hospitalRepository.findByDistrictIgnoreCaseOrderByHospitalNameAsc(district.trim());
        }
        return hospitalRepository.findAllByOrderByDistrictAscHospitalNameAsc();
    }

    public List<BloodBankStock> getBloodBanks(String district, String bloodGroup) {
        boolean hasDistrict = district != null && !district.isBlank();
        boolean hasGroup = bloodGroup != null && !bloodGroup.isBlank();

        if (hasDistrict && hasGroup) {
            return bloodBankRepository.findByDistrictIgnoreCaseAndBloodGroupIgnoreCaseOrderByUnitsDesc(district.trim(), bloodGroup.trim());
        }
        if (hasDistrict) {
            return bloodBankRepository.findByDistrictIgnoreCaseOrderByBloodBankNameAsc(district.trim());
        }
        if (hasGroup) {
            return bloodBankRepository.findByBloodGroupIgnoreCaseOrderByUnitsDesc(bloodGroup.trim());
        }
        return bloodBankRepository.findAll();
    }

    public BloodBankStock updateBloodUnits(Long id, int units) {
        BloodBankStock stock = bloodBankRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Blood bank entry not found: " + id));
        stock.setUnits(units);
        stock.setLastUpdated(Instant.now());
        return bloodBankRepository.save(stock);
    }
}
