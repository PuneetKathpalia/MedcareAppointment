package com.medcare.appointmentscheduler.service;

import com.medcare.appointmentscheduler.entity.Appointment;

public interface NotificationService {

    /**
     * Sends a booking confirmation email to the patient immediately after
     * their appointment is successfully created.
     *
     * Called from AppointmentServiceImpl right after the appointment is saved.
     * Wrapped in a try/catch so an email failure does not affect the booking.
     */
    void sendBookingConfirmation(Appointment appointment);

    /**
     * Sends a reminder email to both the patient and the doctor
     * roughly 1 hour before the appointment.
     *
     * Called by the scheduled task (AppointmentReminderScheduler) every 5 minutes.
     * Internally checks the reminders table to avoid sending the same reminder twice.
     */
    void sendUpcomingReminders(Appointment appointment);

    void sendCompletionConfirmation(Appointment appointment);

    void sendCancellationNotification(Appointment appointment);

    void sendRescheduleConfirmation(Appointment appointment);
}
