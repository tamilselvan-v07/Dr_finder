package com.medpulse.drfinder.service;

import com.medpulse.drfinder.dto.appointment.AppointmentCreateRequest;
import com.medpulse.drfinder.dto.appointment.AppointmentRescheduleRequest;
import com.medpulse.drfinder.exception.ResourceNotFoundException;
import com.medpulse.drfinder.model.Appointment;
import com.medpulse.drfinder.model.AppointmentStatus;
import com.medpulse.drfinder.repository.AppointmentRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;

    public AppointmentService(AppointmentRepository appointmentRepository) {
        this.appointmentRepository = appointmentRepository;
    }

    @Transactional
    public Appointment create(AppointmentCreateRequest req, String patientEmail) {
        if (patientEmail == null || patientEmail.isBlank()) {
            throw new AccessDeniedException("Authenticated user required to book an appointment.");
        }
        Appointment apt = new Appointment();
        // Always generate ID server-side to prevent overwriting existing appointments
        String id = "APT-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();

        Integer maxToken = appointmentRepository.findMaxTokenNumber(req.docCode(), req.appointmentDate());
        int nextToken = (maxToken == null ? 0 : maxToken) + 1;

        apt.setId(id);
        apt.setTokenNumber(nextToken);
        apt.setDocCode(req.docCode().trim());
        apt.setDoctorName(req.doctorName().trim());
        apt.setDepartment(req.department().trim());
        apt.setHospitalName(req.hospitalName().trim());
        apt.setDistrict(req.district().trim());
        apt.setAppointmentDate(req.appointmentDate());
        apt.setTimeSlot(req.timeSlot().trim());
        apt.setPatientName(req.patientName().trim());
        apt.setPatientPhone(req.patientPhone().trim());
        apt.setPatientEmail(patientEmail.trim().toLowerCase());
        apt.setNotes(req.notes());
        apt.setStatus(AppointmentStatus.PENDING);

        return appointmentRepository.save(apt);
    }

    public List<Appointment> getMyAppointments(String email) {
        return appointmentRepository.findByPatientEmailIgnoreCaseOrderByCreatedAtDesc(email);
    }

    public List<Appointment> getByPhone(String phone) {
        return appointmentRepository.findByPatientPhoneOrderByCreatedAtDesc(phone.trim());
    }

    public List<Appointment> getQueue(String docCode, LocalDate date) {
        if (date != null) {
            return appointmentRepository.findByDocCodeIgnoreCaseAndAppointmentDateOrderByTokenNumberAsc(docCode, date);
        }
        return appointmentRepository.findByDocCodeIgnoreCaseOrderByAppointmentDateDescTokenNumberAsc(docCode);
    }

    @Transactional
    public Appointment updateStatus(String id, AppointmentStatus status) {
        Appointment apt = findById(id);
        apt.setStatus(status);
        String now = Instant.now().toString();
        switch (status) {
            case CONFIRMED -> apt.setConfirmedAt(now);
            case COMPLETED -> apt.setCompletedAt(now);
            case CANCELLED -> apt.setCancelledAt(now);
            default -> {}
        }
        return appointmentRepository.save(apt);
    }

    @Transactional
    public Appointment reschedule(String id, AppointmentRescheduleRequest req, String requesterEmail, boolean isStaff) {
        Appointment apt = findById(id);

        if (!isStaff) {
            if (requesterEmail == null || apt.getPatientEmail() == null
                    || !apt.getPatientEmail().equalsIgnoreCase(requesterEmail.trim())) {
                throw new AccessDeniedException("You can only reschedule your own appointments.");
            }
        }

        if (apt.getStatus() == AppointmentStatus.CANCELLED || apt.getStatus() == AppointmentStatus.COMPLETED) {
            throw new IllegalArgumentException(
                    "Cannot reschedule an appointment in " + apt.getStatus() + " status.");
        }

        apt.setPreviousAppointmentDate(apt.getAppointmentDate().toString());
        apt.setPreviousTimeSlot(apt.getTimeSlot());
        apt.setAppointmentDate(req.appointmentDate());
        apt.setTimeSlot(req.timeSlot().trim());
        apt.setRescheduledAt(Instant.now().toString());

        Integer maxToken = appointmentRepository.findMaxTokenNumber(apt.getDocCode(), req.appointmentDate());
        apt.setTokenNumber((maxToken == null ? 0 : maxToken) + 1);
        return appointmentRepository.save(apt);
    }

    public Appointment findById(String id) {
        return appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found: " + id));
    }
}
