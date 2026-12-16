package com.medcare.appointmentscheduler.controller;

import com.medcare.appointmentscheduler.dto.BulkScheduleRequestDTO;
import com.medcare.appointmentscheduler.dto.ScheduleRequestDTO;
import com.medcare.appointmentscheduler.dto.ScheduleResponseDTO;
import com.medcare.appointmentscheduler.service.ScheduleService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/schedules")
public class ScheduleController {

    private final ScheduleService scheduleService;

    public ScheduleController(ScheduleService scheduleService) {
        this.scheduleService = scheduleService;
    }

    // Any authenticated user can read schedules (needed for appointment booking)
    @GetMapping
    public List<ScheduleResponseDTO> getAllSchedules() {
        return scheduleService.getAllSchedules();
    }

    @GetMapping("/{id}")
    public ScheduleResponseDTO getScheduleById(@PathVariable Long id) {
        return scheduleService.getScheduleById(id);
    }

    @GetMapping("/doctor/{doctorId}")
    public List<ScheduleResponseDTO> getSchedulesByDoctor(@PathVariable Long doctorId) {
        return scheduleService.getSchedulesByDoctor(doctorId);
    }

    // Only ADMIN and DOCTOR can create schedules.
    // The service verifies that a DOCTOR can only create their own schedule.
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR')")
    public ScheduleResponseDTO createSchedule(
            @Valid @RequestBody ScheduleRequestDTO request,
            Principal principal) {
        return scheduleService.createSchedule(request, principal.getName());
    }

    // Creates one schedule per qualifying day in the date range (max 7 days).
    @PostMapping("/bulk")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR')")
    public List<ScheduleResponseDTO> createBulkSchedules(
            @Valid @RequestBody BulkScheduleRequestDTO request,
            Principal principal) {
        return scheduleService.createBulkSchedules(request, principal.getName());
    }

    // The service checks that a DOCTOR can only update their own schedule
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR')")
    public ScheduleResponseDTO updateSchedule(
            @PathVariable Long id,
            @Valid @RequestBody ScheduleRequestDTO request,
            Principal principal) {
        return scheduleService.updateSchedule(id, request, principal.getName());
    }

    // The service checks that a DOCTOR can only delete their own schedule
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR')")
    public void deleteSchedule(@PathVariable Long id, Principal principal) {
        scheduleService.deleteSchedule(id, principal.getName());
    }
}
