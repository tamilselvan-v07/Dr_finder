package com.medpulse.drfinder.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "appointments")
public class Appointment {

    @Id
    @Column(length = 50)
    private String id;

    @Column(name = "token_number")
    private Integer tokenNumber;

    @Column(name = "doc_code", nullable = false, length = 20)
    private String docCode;

    @Column(name = "doctor_name", nullable = false)
    private String doctorName;

    @Column(nullable = false, length = 100)
    private String department;

    @Column(name = "hospital_name", nullable = false)
    private String hospitalName;

    @Column(nullable = false, length = 100)
    private String district;

    @Column(name = "appointment_date", nullable = false)
    private LocalDate appointmentDate;

    @Column(name = "time_slot", nullable = false, length = 50)
    private String timeSlot;

    @Column(name = "patient_name", nullable = false)
    private String patientName;

    @Column(name = "patient_phone", nullable = false, length = 50)
    private String patientPhone;

    @Column(name = "patient_email", length = 191)
    private String patientEmail;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AppointmentStatus status = AppointmentStatus.PENDING;

    @Column(name = "confirmed_at", length = 50)
    private String confirmedAt;

    @Column(name = "completed_at", length = 50)
    private String completedAt;

    @Column(name = "cancelled_at", length = 50)
    private String cancelledAt;

    @Column(name = "rescheduled_at", length = 50)
    private String rescheduledAt;

    @Column(name = "previous_appointment_date", length = 50)
    private String previousAppointmentDate;

    @Column(name = "previous_time_slot", length = 50)
    private String previousTimeSlot;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Appointment() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public Integer getTokenNumber() { return tokenNumber; }
    public void setTokenNumber(Integer tokenNumber) { this.tokenNumber = tokenNumber; }
    public String getDocCode() { return docCode; }
    public void setDocCode(String docCode) { this.docCode = docCode; }
    public String getDoctorName() { return doctorName; }
    public void setDoctorName(String doctorName) { this.doctorName = doctorName; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getHospitalName() { return hospitalName; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }
    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }
    public LocalDate getAppointmentDate() { return appointmentDate; }
    public void setAppointmentDate(LocalDate appointmentDate) { this.appointmentDate = appointmentDate; }
    public String getTimeSlot() { return timeSlot; }
    public void setTimeSlot(String timeSlot) { this.timeSlot = timeSlot; }
    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }
    public String getPatientPhone() { return patientPhone; }
    public void setPatientPhone(String patientPhone) { this.patientPhone = patientPhone; }
    public String getPatientEmail() { return patientEmail; }
    public void setPatientEmail(String patientEmail) { this.patientEmail = patientEmail; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public AppointmentStatus getStatus() { return status; }
    public void setStatus(AppointmentStatus status) { this.status = status; }
    public String getConfirmedAt() { return confirmedAt; }
    public void setConfirmedAt(String confirmedAt) { this.confirmedAt = confirmedAt; }
    public String getCompletedAt() { return completedAt; }
    public void setCompletedAt(String completedAt) { this.completedAt = completedAt; }
    public String getCancelledAt() { return cancelledAt; }
    public void setCancelledAt(String cancelledAt) { this.cancelledAt = cancelledAt; }
    public String getRescheduledAt() { return rescheduledAt; }
    public void setRescheduledAt(String rescheduledAt) { this.rescheduledAt = rescheduledAt; }
    public String getPreviousAppointmentDate() { return previousAppointmentDate; }
    public void setPreviousAppointmentDate(String previousAppointmentDate) { this.previousAppointmentDate = previousAppointmentDate; }
    public String getPreviousTimeSlot() { return previousTimeSlot; }
    public void setPreviousTimeSlot(String previousTimeSlot) { this.previousTimeSlot = previousTimeSlot; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
