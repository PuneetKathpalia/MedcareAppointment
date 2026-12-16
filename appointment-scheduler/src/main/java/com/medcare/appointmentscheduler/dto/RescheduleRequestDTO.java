package com.medcare.appointmentscheduler.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Used for the PUT /api/appointments/{id}/reschedule endpoint.
 * The patient and doctor stay the same — only the schedule slot changes.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RescheduleRequestDTO {

    @NotNull(message = "New schedule ID is required")
    private Long scheduleId;

    @NotNull(message = "New appointment date is required")
    @FutureOrPresent(message = "Appointment date cannot be in the past")
    private LocalDate appointmentDate;

    @NotNull(message = "New appointment time is required")
    private LocalTime appointmentTime;

    private String reason;
}
