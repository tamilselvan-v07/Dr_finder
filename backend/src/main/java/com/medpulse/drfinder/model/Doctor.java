package com.medpulse.drfinder.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalTime;

@Entity
@Table(name = "doctors")
public class Doctor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "doc_code", nullable = false, unique = true, length = 20)
    private String docCode;

    @Column(name = "hpr_id", nullable = false, length = 50)
    private String hprId;

    @Column(name = "doctor_name", nullable = false)
    private String doctorName;

    @Column(nullable = false, length = 100)
    private String qualification;

    @Column(nullable = false, length = 100)
    private String department;

    @Column(name = "hospital_name", nullable = false)
    private String hospitalName;

    @Column(nullable = false, length = 100)
    private String district;

    @Column(nullable = false, length = 100)
    private String cabin;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private DoctorStatus status = DoctorStatus.IN;

    @Column(columnDefinition = "TEXT")
    private String note;

    @Column(precision = 10, scale = 8)
    private BigDecimal lat;

    @Column(precision = 11, scale = 8)
    private BigDecimal lon;

    @Column(name = "opd_start_time")
    private LocalTime opdStartTime;

    @Column(name = "opd_end_time")
    private LocalTime opdEndTime;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Doctor() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getDocCode() { return docCode; }
    public void setDocCode(String docCode) { this.docCode = docCode; }
    public String getHprId() { return hprId; }
    public void setHprId(String hprId) { this.hprId = hprId; }
    public String getDoctorName() { return doctorName; }
    public void setDoctorName(String doctorName) { this.doctorName = doctorName; }
    public String getQualification() { return qualification; }
    public void setQualification(String qualification) { this.qualification = qualification; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getHospitalName() { return hospitalName; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }
    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }
    public String getCabin() { return cabin; }
    public void setCabin(String cabin) { this.cabin = cabin; }
    public DoctorStatus getStatus() { return status; }
    public void setStatus(DoctorStatus status) { this.status = status; }
    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
    public BigDecimal getLat() { return lat; }
    public void setLat(BigDecimal lat) { this.lat = lat; }
    public BigDecimal getLon() { return lon; }
    public void setLon(BigDecimal lon) { this.lon = lon; }
    public LocalTime getOpdStartTime() { return opdStartTime; }
    public void setOpdStartTime(LocalTime opdStartTime) { this.opdStartTime = opdStartTime; }
    public LocalTime getOpdEndTime() { return opdEndTime; }
    public void setOpdEndTime(LocalTime opdEndTime) { this.opdEndTime = opdEndTime; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
