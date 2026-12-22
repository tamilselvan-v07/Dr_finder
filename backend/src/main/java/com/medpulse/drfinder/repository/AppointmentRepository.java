package com.medpulse.drfinder.repository;

import com.medpulse.drfinder.model.Appointment;
import com.medpulse.drfinder.model.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, String> {
    List<Appointment> findByPatientEmailIgnoreCaseOrderByCreatedAtDesc(String patientEmail);
    List<Appointment> findByPatientPhoneOrderByCreatedAtDesc(String patientPhone);
    List<Appointment> findByDocCodeIgnoreCaseAndAppointmentDateOrderByTokenNumberAsc(String docCode, LocalDate appointmentDate);
    List<Appointment> findByDocCodeIgnoreCaseOrderByAppointmentDateDescTokenNumberAsc(String docCode);
    long countByStatus(AppointmentStatus status);

    @Query("SELECT COALESCE(MAX(a.tokenNumber), 0) FROM Appointment a WHERE UPPER(a.docCode) = UPPER(:docCode) AND a.appointmentDate = :date")
    Integer findMaxTokenNumber(@Param("docCode") String docCode, @Param("date") LocalDate date);
}
