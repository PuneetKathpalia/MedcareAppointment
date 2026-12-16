package com.medcare.appointmentscheduler.entity;

import com.medcare.appointmentscheduler.enums.ReminderType;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

/**
 * A record of every email reminder this system has sent.

 * Before sending any reminder, we check this table to make sure we have
 * not already sent the same type of reminder for the same appointment.
 * That prevents patients and doctors from getting duplicate emails even
 * if the scheduled task runs multiple times inside the reminder window.
 *
 */
@Document(collection = "reminders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Reminder implements LongIdDocument {

    @Id
    private Long id;

    @DBRef
    private Appointment appointment;

    @Indexed
    private Long appointmentId;

    @Indexed
    private ReminderType reminderType;

    private String recipientEmail;

    private LocalDateTime sentAt;

    private LocalDateTime createdAt;

    public void setAppointment(Appointment appointment) {
        this.appointment = appointment;
        this.appointmentId = appointment == null ? null : appointment.getId();
    }
}
