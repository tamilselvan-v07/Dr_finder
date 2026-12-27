package com.medpulse.drfinder.controller;

import com.medpulse.drfinder.dto.ApiResponse;
import com.medpulse.drfinder.dto.facility.BloodStockUpdateRequest;
import com.medpulse.drfinder.model.BloodBankStock;
import com.medpulse.drfinder.model.Hospital;
import com.medpulse.drfinder.service.FacilityService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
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
    public ResponseEntity<ApiResponse<List<Hospital>>> listHospitals(
            @RequestParam(required = false) String district,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int size) {
        List<Hospital> all = facilityService.getHospitals(district);
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 200);
        long offset = (long) safePage * safeSize;
        int from = (int) Math.min(offset, all.size());
        int to = (int) Math.min(from + (long) safeSize, all.size());
        return ResponseEntity.ok()
                .header("X-Total-Count", String.valueOf(all.size()))
                .header("X-Page", String.valueOf(safePage))
                .header("X-Page-Size", String.valueOf(safeSize))
                .body(ApiResponse.ok(all.subList(from, to)));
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
