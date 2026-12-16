package com.medcare.appointmentscheduler.controller;

import com.medcare.appointmentscheduler.dto.AppointmentRequestDTO;
import com.medcare.appointmentscheduler.dto.AppointmentResponseDTO;
import com.medcare.appointmentscheduler.dto.AppointmentStatusUpdateDTO;
import com.medcare.appointmentscheduler.dto.RescheduleRequestDTO;
import com.medcare.appointmentscheduler.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    // ADMIN, PATIENT, or RECEPTIONIST can book appointments.
    // The service enforces that a PATIENT can only book for themselves.
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('ADMIN', 'PATIENT', 'RECEPTIONIST')")
    public AppointmentResponseDTO createAppointment(
            @Valid @RequestBody AppointmentRequestDTO request,
            Principal principal) {
        return appointmentService.createAppointment(request, principal.getName());
    }

    // Returns times (HH:mm) of BOOKED appointments for a doctor on a date.
    // Used by the booking/reschedule modals to filter out occupied slots.
    @GetMapping("/booked-slots")
    public List<String> getBookedSlots(
            @RequestParam Long doctorId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return appointmentService.getBookedSlots(doctorId, date);
    }

    // ADMIN and RECEPTIONIST see all appointments
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPTIONIST')")
    public List<AppointmentResponseDTO> getAllAppointments() {
        return appointmentService.getAllAppointments();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPTIONIST')")
    public AppointmentResponseDTO getAppointmentById(@PathVariable Long id) {
        return appointmentService.getAppointmentById(id);
    }

    // PATIENT sees only their own appointments
    @GetMapping("/mine")
    @PreAuthorize("hasRole('PATIENT')")
    public List<AppointmentResponseDTO> getMyPatientAppointments(Principal principal) {
        return appointmentService.getMyPatientAppointments(principal.getName());
    }

    // DOCTOR sees only appointments assigned to them
    @GetMapping("/my-patients")
    @PreAuthorize("hasRole('DOCTOR')")
    public List<AppointmentResponseDTO> getMyDoctorAppointments(Principal principal) {
        return appointmentService.getMyDoctorAppointments(principal.getName());
    }

    // Updates status and reason only. DOCTOR can only edit their own appointments.
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'RECEPTIONIST')")
    public AppointmentResponseDTO updateAppointment(
            @PathVariable Long id,
            @Valid @RequestBody AppointmentStatusUpdateDTO request,
            Principal principal) {
        return appointmentService.updateAppointment(id, request, principal.getName());
    }

    // PATIENT, ADMIN, and RECEPTIONIST can cancel an appointment.
    // The service verifies that a PATIENT can only cancel their own appointment.
    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN', 'PATIENT', 'RECEPTIONIST')")
    public AppointmentResponseDTO cancelAppointment(
            @PathVariable Long id,
            Principal principal) {
        return appointmentService.cancelAppointment(id, principal.getName());
    }

    // Reschedule to a new available slot. PATIENT can only reschedule their own appointment.
    @PutMapping("/{id}/reschedule")
    @PreAuthorize("hasAnyRole('ADMIN', 'PATIENT', 'RECEPTIONIST')")
    public AppointmentResponseDTO rescheduleAppointment(
            @PathVariable Long id,
            @Valid @RequestBody RescheduleRequestDTO request,
            Principal principal) {
        return appointmentService.rescheduleAppointment(id, request, principal.getName());
    }

    // Only ADMIN can permanently delete appointments
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteAppointment(@PathVariable Long id) {
        appointmentService.deleteAppointment(id);
    }
}
