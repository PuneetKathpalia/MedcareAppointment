package com.medcare.appointmentscheduler.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

/**
 * Used for the PUT /api/appointments/{id} endpoint.
 * Allows updating only the status and reason — date, time, and schedule
 * cannot be changed via this endpoint. Use the reschedule endpoint for that.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AppointmentStatusUpdateDTO {

    @NotBlank(message = "Status is required")
    private String status;

    @NotBlank(message = "Reason is required")
    private String reason;
}
