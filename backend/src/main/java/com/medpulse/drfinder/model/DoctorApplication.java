package com.medpulse.drfinder.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "doctor_applications")
public class DoctorApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "doctor_name", nullable = false)
    private String doctorName;

    @Column(nullable = false, length = 191)
    private String email;

    @Column(nullable = false, length = 50)
    private String phone;

    @Column(nullable = false, length = 100)
    private String district;

    @Column(name = "hpr_id", nullable = false, length = 50)
    private String hprId;

    @Column(name = "medical_council_no", nullable = false, length = 100)
    private String medicalCouncilNo;

    @Column(nullable = false, length = 100)
    private String qualification;

    @Column(nullable = false, length = 100)
    private String specialization;

    @Column(name = "employment_status", length = 100)
    private String employmentStatus = "Unemployed / Seeking Posting";

    @Column(name = "degree_cert_url")
    private String degreeCertUrl;

    @Column(name = "council_cert_url")
    private String councilCertUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ApplicationStatus status = ApplicationStatus.PENDING;

    @Column(name = "rejection_reason")
    private String rejectionReason;

    @Column(name = "assigned_hospital_id", length = 100)
    private String assignedHospitalId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public DoctorApplication() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getDoctorName() { return doctorName; }
    public void setDoctorName(String doctorName) { this.doctorName = doctorName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }
    public String getHprId() { return hprId; }
    public void setHprId(String hprId) { this.hprId = hprId; }
    public String getMedicalCouncilNo() { return medicalCouncilNo; }
    public void setMedicalCouncilNo(String medicalCouncilNo) { this.medicalCouncilNo = medicalCouncilNo; }
    public String getQualification() { return qualification; }
    public void setQualification(String qualification) { this.qualification = qualification; }
    public String getSpecialization() { return specialization; }
    public void setSpecialization(String specialization) { this.specialization = specialization; }
    public String getEmploymentStatus() { return employmentStatus; }
    public void setEmploymentStatus(String employmentStatus) { this.employmentStatus = employmentStatus; }
    public String getDegreeCertUrl() { return degreeCertUrl; }
    public void setDegreeCertUrl(String degreeCertUrl) { this.degreeCertUrl = degreeCertUrl; }
    public String getCouncilCertUrl() { return councilCertUrl; }
    public void setCouncilCertUrl(String councilCertUrl) { this.councilCertUrl = councilCertUrl; }
    public ApplicationStatus getStatus() { return status; }
    public void setStatus(ApplicationStatus status) { this.status = status; }
    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }
    public String getAssignedHospitalId() { return assignedHospitalId; }
    public void setAssignedHospitalId(String assignedHospitalId) { this.assignedHospitalId = assignedHospitalId; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
