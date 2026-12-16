package com.medcare.appointmentscheduler.service;

import com.medcare.appointmentscheduler.dto.AppointmentRequestDTO;
import com.medcare.appointmentscheduler.dto.AppointmentResponseDTO;
import com.medcare.appointmentscheduler.dto.AppointmentStatusUpdateDTO;
import com.medcare.appointmentscheduler.dto.RescheduleRequestDTO;

import java.time.LocalDate;
import java.util.List;

public interface AppointmentService {

    // callerEmail enforces that a PATIENT can only book for themselves
    AppointmentResponseDTO createAppointment(AppointmentRequestDTO request, String callerEmail);

    AppointmentResponseDTO getAppointmentById(Long id);

    List<AppointmentResponseDTO> getAllAppointments();

    List<AppointmentResponseDTO> getMyPatientAppointments(String email);

    List<AppointmentResponseDTO> getMyDoctorAppointments(String email);

    // Updates only status and reason. callerEmail enforces that a DOCTOR can only edit their own appointment.
    AppointmentResponseDTO updateAppointment(Long id, AppointmentStatusUpdateDTO request, String callerEmail);

    // Changes status to CANCELLED and releases the schedule slot. callerEmail enforces patient ownership.
    AppointmentResponseDTO cancelAppointment(Long id, String callerEmail);

    // Moves an appointment to a new schedule slot. callerEmail enforces patient/doctor ownership.
    AppointmentResponseDTO rescheduleAppointment(Long id, RescheduleRequestDTO request, String callerEmail);

    void deleteAppointment(Long id);

    // Returns HH:mm strings for all BOOKED slots for a given doctor on a given date
    List<String> getBookedSlots(Long doctorId, LocalDate date);
}
