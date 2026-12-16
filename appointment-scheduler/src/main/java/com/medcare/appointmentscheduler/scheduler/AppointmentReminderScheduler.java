package com.medcare.appointmentscheduler.scheduler;

import com.medcare.appointmentscheduler.entity.Appointment;
import com.medcare.appointmentscheduler.repository.AppointmentRepository;
import com.medcare.appointmentscheduler.service.NotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

/**
 * Runs every 5 minutes to find appointments that are coming up in roughly 1 hour
 * and sends reminder emails to both the patient and the doctor.
 *
 * HOW THE WINDOW WORKS
 * --------------------
 * Suppose an appointment is booked for 10:00 AM.
 *
 * This scheduler uses a 10-minute reminder window:
 *   "find appointments where appointmentTime is between now+55min and now+65min"
 *
 * So if the scheduler runs at 9:00 AM:
 *   windowStart = 9:55 AM, windowEnd = 10:05 AM
 *   10:00 AM falls within that window → reminder is queued
 *
 * If it runs again at 9:05 AM:
 *   windowStart = 10:00 AM, windowEnd = 10:10 AM
 *   10:00 AM is still in the window → but NotificationServiceImpl checks the
 *   reminders table first, sees the email was already sent, and skips it.
 *
 * Result: each patient and doctor receives exactly one reminder,
 * sent approximately 1 hour before their appointment.
 */
@Component
public class AppointmentReminderScheduler {

    private static final Logger log = LoggerFactory.getLogger(AppointmentReminderScheduler.class);

    private final AppointmentRepository appointmentRepository;
    private final NotificationService notificationService;

    public AppointmentReminderScheduler(AppointmentRepository appointmentRepository,
                                         NotificationService notificationService) {
        this.appointmentRepository = appointmentRepository;
        this.notificationService   = notificationService;
    }

    @Scheduled(fixedRate = 5 * 60 * 1000)
    public void sendUpcomingAppointmentReminders() {

        LocalDate today       = LocalDate.now();
        LocalTime windowStart = LocalTime.now().plusMinutes(55);
        LocalTime windowEnd   = LocalTime.now().plusMinutes(65);

        List<Appointment> upcoming = appointmentRepository
                .findByAppointmentDateAndStatusAndAppointmentTimeBetween(
                        today, "BOOKED", windowStart, windowEnd);

        if (upcoming.isEmpty()) {
            return; // Nothing coming up — nothing to do
        }

        log.info("Reminder scheduler: found {} appointment(s) in the 1-hour window.", upcoming.size());

        for (Appointment appointment : upcoming) {
            try {
                notificationService.sendUpcomingReminders(appointment);
            } catch (Exception e) {
                // One failure should never stop the loop — log it and move on
                log.error("Reminder scheduler: error for appointment {}", appointment.getId(), e);
            }
        }
    }
}
