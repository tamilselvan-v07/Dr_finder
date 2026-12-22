package com.medpulse.drfinder.controller;

import com.medpulse.drfinder.dto.ApiResponse;
import com.medpulse.drfinder.dto.facility.BloodStockUpdateRequest;
import com.medpulse.drfinder.model.BloodBankStock;
import com.medpulse.drfinder.model.Hospital;
import com.medpulse.drfinder.service.FacilityService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/facilities")
public class FacilityController {

    private final FacilityService facilityService;

    public FacilityController(FacilityService facilityService) {
        this.facilityService = facilityService;
    }

    @GetMapping("/hospitals")
    public ApiResponse<List<Hospital>> listHospitals(@RequestParam(required = false) String district) {
        return ApiResponse.ok(facilityService.getHospitals(district));
    }

    @GetMapping("/blood-banks")
    public ApiResponse<List<BloodBankStock>> listBloodBanks(
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String bloodGroup) {
        return ApiResponse.ok(facilityService.getBloodBanks(district, bloodGroup));
    }

    @PatchMapping("/blood-banks/{id}/units")
    public ApiResponse<BloodBankStock> updateBloodUnits(
            @PathVariable Long id,
            @Valid @RequestBody BloodStockUpdateRequest request) {
        return ApiResponse.ok(facilityService.updateBloodUnits(id, request.units()), "Blood stock updated.");
    }
}
