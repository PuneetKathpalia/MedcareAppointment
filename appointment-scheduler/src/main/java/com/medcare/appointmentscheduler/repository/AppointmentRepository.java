package com.medcare.appointmentscheduler.repository;

import com.medcare.appointmentscheduler.entity.Appointment;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface AppointmentRepository extends MongoRepository<Appointment, Long> {

    // Only counts BOOKED appointments — CANCELLED/COMPLETED must not block a slot
    boolean existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatus(
            Long doctorId,
            LocalDate appointmentDate,
            LocalTime appointmentTime,
            String status
    );

    // Reschedule conflict check: only BOOKED, excluding the appointment being moved
    boolean existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusAndIdNot(
            Long doctorId,
            LocalDate appointmentDate,
            LocalTime appointmentTime,
            String status,
            Long excludeId
    );

    // Returns all appointments for a doctor on a given date with a specific status
    List<Appointment> findByDoctorIdAndAppointmentDateAndStatus(
            Long doctorId,
            LocalDate appointmentDate,
            String status
    );

    boolean existsByDoctorId(Long doctorId);

    List<Appointment> findByScheduleIdAndStatus(Long scheduleId, String status);

    boolean existsByScheduleIdAndStatus(Long scheduleId, String status);

    boolean existsByPatientId(Long patientId);

    boolean existsByScheduleId(Long scheduleId);

    List<Appointment> findByPatientId(Long patientId);

    List<Appointment> findByDoctorId(Long doctorId);

    List<Appointment> findByAppointmentDateAndStatusAndAppointmentTimeBetween(
            LocalDate appointmentDate,
            String status,
            LocalTime windowStart,
            LocalTime windowEnd
    );
}
