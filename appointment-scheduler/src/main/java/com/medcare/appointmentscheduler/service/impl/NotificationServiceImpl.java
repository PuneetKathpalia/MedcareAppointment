package com.medcare.appointmentscheduler.service.impl;

import com.medcare.appointmentscheduler.entity.Appointment;
import com.medcare.appointmentscheduler.entity.Reminder;
import com.medcare.appointmentscheduler.enums.ReminderType;
import com.medcare.appointmentscheduler.repository.ReminderRepository;
import com.medcare.appointmentscheduler.service.EmailService;
import com.medcare.appointmentscheduler.service.NotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Service
public class NotificationServiceImpl implements NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationServiceImpl.class);

    private final EmailService emailService;
    private final ReminderRepository reminderRepository;

    public NotificationServiceImpl(EmailService emailService, ReminderRepository reminderRepository) {
        this.emailService = emailService;
        this.reminderRepository = reminderRepository;
    }

    // BOOKING CONFIRMATION — patient gets "Appointment Confirmed", doctor gets "New Appointment Booked"

    @Override
    public void sendBookingConfirmation(Appointment appointment) {
        sendPatientBookingConfirmation(appointment);
        sendDoctorBookingNotification(appointment);
    }

    private void sendPatientBookingConfirmation(Appointment appointment) {
        if (alreadySent(appointment.getId(), ReminderType.BOOKING_CONFIRMATION)) {
            log.info("Booking confirmation already sent for appointment {}. Skipping.", appointment.getId());
            return;
        }

        String patientFirstName = appointment.getPatient().getFirstName();
        String doctorName       = "Dr. " + fullName(appointment.getDoctor().getFirstName(), appointment.getDoctor().getLastName());
        String specialization   = appointment.getDoctor().getSpecialization() != null
                ? appointment.getDoctor().getSpecialization() : "General";
        String date = formatDate(appointment);
        String time = formatTime(appointment);

        String subject = "Appointment Confirmed";
        String body = """
                Hello %s,

                Your appointment has been confirmed.

                Doctor:
                %s

                Specialization:
                %s

                Date:
                %s

                Time:
                %s

                Thank you for choosing MedCare.
                """.formatted(patientFirstName, doctorName, specialization, date, time);

        String patientEmail = appointment.getPatient().getEmail();
        log.info("Sending booking confirmation to patient for appointment {}.", appointment.getId());
        trySendAndRecord(appointment, ReminderType.BOOKING_CONFIRMATION, patientEmail, subject, body);
    }

    private void sendDoctorBookingNotification(Appointment appointment) {
        if (alreadySent(appointment.getId(), ReminderType.DOCTOR_BOOKING_NOTIFICATION)) {
            return;
        }

        String doctorFirstName = appointment.getDoctor().getFirstName();
        String patientName     = fullName(appointment.getPatient().getFirstName(), appointment.getPatient().getLastName());
        String date = formatDate(appointment);
        String time = formatTime(appointment);

        String subject = "New Appointment Booked";
        String body = """
                Hello Dr. %s,

                A new appointment has been booked.

                Patient:
                %s

                Date:
                %s

                Time:
                %s

                Please be available.
                """.formatted(doctorFirstName, patientName, date, time);

        String doctorEmail = appointment.getDoctor().getEmail();
        log.info("Sending booking notification to doctor for appointment {}.", appointment.getId());
        trySendAndRecord(appointment, ReminderType.DOCTOR_BOOKING_NOTIFICATION, doctorEmail, subject, body);
    }

    // RESCHEDULE CONFIRMATION — patient gets updated details, doctor gets updated schedule

    @Override
    public void sendRescheduleConfirmation(Appointment appointment) {
        sendPatientRescheduleConfirmation(appointment);
        sendDoctorRescheduleNotification(appointment);
    }

    private void sendPatientRescheduleConfirmation(Appointment appointment) {
        if (alreadySent(appointment.getId(), ReminderType.APPOINTMENT_RESCHEDULED)) {
            return;
        }

        String patientFirstName = appointment.getPatient().getFirstName();
        String doctorName       = "Dr. " + fullName(appointment.getDoctor().getFirstName(), appointment.getDoctor().getLastName());
        String date = formatDate(appointment);
        String time = formatTime(appointment);

        String subject = "Appointment Rescheduled";
        String body = """
                Hello %s,

                Your appointment has been rescheduled.

                Doctor:
                %s

                New Date:
                %s

                New Time:
                %s

                Thank you for choosing MedCare.
                """.formatted(patientFirstName, doctorName, date, time);

        String patientEmail = appointment.getPatient().getEmail();
        log.info("Sending reschedule confirmation to patient for appointment {}.", appointment.getId());
        trySendAndRecord(appointment, ReminderType.APPOINTMENT_RESCHEDULED, patientEmail, subject, body);
    }

    private void sendDoctorRescheduleNotification(Appointment appointment) {
        if (alreadySent(appointment.getId(), ReminderType.DOCTOR_RESCHEDULED)) {
            return;
        }

        String doctorFirstName = appointment.getDoctor().getFirstName();
        String patientName     = fullName(appointment.getPatient().getFirstName(), appointment.getPatient().getLastName());
        String date = formatDate(appointment);
        String time = formatTime(appointment);

        String subject = "Appointment Rescheduled";
        String body = """
                Hello Dr. %s,

                An appointment has been rescheduled.

                Patient:
                %s

                New Date:
                %s

                New Time:
                %s

                Please update your schedule accordingly.
                """.formatted(doctorFirstName, patientName, date, time);

        String doctorEmail = appointment.getDoctor().getEmail();
        log.info("Sending reschedule notification to doctor for appointment {}.", appointment.getId());
        trySendAndRecord(appointment, ReminderType.DOCTOR_RESCHEDULED, doctorEmail, subject, body);
    }

    // UPCOMING REMINDERS — sent to patient and doctor approximately 1 hour before appointment

    @Override
    public void sendUpcomingReminders(Appointment appointment) {

        String patientName = fullName(appointment.getPatient().getFirstName(), appointment.getPatient().getLastName());
        String doctorName  = "Dr. " + fullName(appointment.getDoctor().getFirstName(), appointment.getDoctor().getLastName());
        String date = formatDate(appointment);
        String time = formatTime(appointment);

        sendPatientReminder(appointment, patientName, doctorName, date, time);
        sendDoctorReminder(appointment, patientName, doctorName, date, time);
    }

    private void sendPatientReminder(Appointment appointment,
                                     String patientName, String doctorName,
                                     String date, String time) {

        if (alreadySent(appointment.getId(), ReminderType.PATIENT_REMINDER)) {
            return;
        }

        String subject = "Reminder: Your appointment is in 1 hour";

        String body = """
                Dear %s,

                This is a friendly reminder that you have an upcoming appointment in approximately 1 hour.

                  Doctor:    %s
                  Date:      %s
                  Time:      %s

                Please arrive 10 minutes before your scheduled time.

                Regards,
                MedCare
                """.formatted(patientName, doctorName, date, time);

        String patientEmail = appointment.getPatient().getEmail();
        log.info("Sending 1-hour reminder to patient for appointment {}.", appointment.getId());
        trySendAndRecord(appointment, ReminderType.PATIENT_REMINDER, patientEmail, subject, body);
    }

    private void sendDoctorReminder(Appointment appointment,
                                    String patientName, String doctorName,
                                    String date, String time) {

        if (alreadySent(appointment.getId(), ReminderType.DOCTOR_REMINDER)) {
            return;
        }

        String subject = "Reminder: Upcoming patient appointment in 1 hour";

        String body = """
                Dear %s,

                This is a reminder that you have a patient appointment in approximately 1 hour.

                  Patient:   %s
                  Date:      %s
                  Time:      %s

                Regards,
                MedCare
                """.formatted(doctorName, patientName, date, time);

        String doctorEmail = appointment.getDoctor().getEmail();
        log.info("Sending 1-hour reminder to doctor for appointment {}.", appointment.getId());
        trySendAndRecord(appointment, ReminderType.DOCTOR_REMINDER, doctorEmail, subject, body);
    }

    // COMPLETION CONFIRMATION — sent to patient when status changes to COMPLETED

    @Override
    public void sendCompletionConfirmation(Appointment appointment) {
        if (alreadySent(appointment.getId(), ReminderType.APPOINTMENT_COMPLETED)) {
            log.info("Completion email already sent for appointment {}. Skipping.", appointment.getId());
            return;
        }

        String patientFirstName = appointment.getPatient().getFirstName();
        String doctorName       = "Dr. " + fullName(appointment.getDoctor().getFirstName(), appointment.getDoctor().getLastName());
        String date = formatDate(appointment);
        String time = formatTime(appointment);

        String subject = "Your MedCare appointment has been completed";
        String body = """
                Dear %s,

                Your appointment with %s on %s at %s has been marked as completed.

                Thank you for choosing MedCare. We hope you are feeling well.

                Regards,
                MedCare
                """.formatted(patientFirstName, doctorName, date, time);

        trySendAndRecord(appointment, ReminderType.APPOINTMENT_COMPLETED,
                appointment.getPatient().getEmail(), subject, body);
    }

    // CANCELLATION NOTIFICATION — patient and doctor both receive a cancellation email

    @Override
    public void sendCancellationNotification(Appointment appointment) {
        sendPatientCancellationEmail(appointment);
        sendDoctorCancellationEmail(appointment);
    }

    private void sendPatientCancellationEmail(Appointment appointment) {
        if (alreadySent(appointment.getId(), ReminderType.APPOINTMENT_CANCELLED)) {
            log.info("Cancellation email already sent for appointment {}. Skipping.", appointment.getId());
            return;
        }

        String patientFirstName = appointment.getPatient().getFirstName();
        String doctorName       = "Dr. " + fullName(appointment.getDoctor().getFirstName(), appointment.getDoctor().getLastName());
        String date = formatDate(appointment);
        String time = formatTime(appointment);

        String subject = "Appointment Cancelled";
        String body = """
                Hello %s,

                Your appointment with %s on %s at %s has been cancelled.

                If you need to book a new appointment, please visit MedCare.

                Regards,
                MedCare
                """.formatted(patientFirstName, doctorName, date, time);

        String patientEmail = appointment.getPatient().getEmail();
        log.info("Sending cancellation email to patient for appointment {}.", appointment.getId());
        trySendAndRecord(appointment, ReminderType.APPOINTMENT_CANCELLED, patientEmail, subject, body);
    }

    private void sendDoctorCancellationEmail(Appointment appointment) {
        if (alreadySent(appointment.getId(), ReminderType.DOCTOR_CANCELLATION)) {
            return;
        }

        String doctorFirstName = appointment.getDoctor().getFirstName();
        String patientName     = fullName(appointment.getPatient().getFirstName(), appointment.getPatient().getLastName());
        String date = formatDate(appointment);
        String time = formatTime(appointment);

        String subject = "Appointment Cancelled";
        String body = """
                Hello Dr. %s,

                An appointment has been cancelled.

                Patient:
                %s

                Date:
                %s

                Time:
                %s

                Regards,
                MedCare
                """.formatted(doctorFirstName, patientName, date, time);

        String doctorEmail = appointment.getDoctor().getEmail();
        log.info("Sending cancellation notification to doctor for appointment {}.", appointment.getId());
        trySendAndRecord(appointment, ReminderType.DOCTOR_CANCELLATION, doctorEmail, subject, body);
    }

    // HELPERS

    private void trySendAndRecord(Appointment appointment,
                                   ReminderType type,
                                   String recipientEmail,
                                   String subject,
                                   String body) {

        if (recipientEmail == null || recipientEmail.isBlank()) {
            log.warn("Email address missing for appointment {} | type={}. Skipping.", appointment.getId(), type);
            return;
        }

        try {
            emailService.sendEmail(recipientEmail, subject, body);
            saveRecord(appointment, type, recipientEmail);
            log.info("Email sent | type={} | to={} | appointment={}", type, recipientEmail, appointment.getId());
        } catch (Exception e) {
            log.error("Email failed | type={} | to={} | appointment={}",
                    type, recipientEmail, appointment.getId(), e);
        }
    }

    private void saveRecord(Appointment appointment, ReminderType type, String recipientEmail) {
        Reminder reminder = Reminder.builder()
                .appointment(appointment)
                .reminderType(type)
                .recipientEmail(recipientEmail)
                .sentAt(LocalDateTime.now())
                .createdAt(LocalDateTime.now())
                .build();
        reminder.setAppointment(appointment);
        reminderRepository.save(reminder);
    }

    private boolean alreadySent(Long appointmentId, ReminderType type) {
        return reminderRepository.existsByAppointmentIdAndReminderType(appointmentId, type);
    }

    private String fullName(String firstName, String lastName) {
        return firstName + " " + lastName;
    }

    private String formatDate(Appointment appointment) {
        return appointment.getAppointmentDate()
                .format(DateTimeFormatter.ofPattern("d MMMM yyyy", Locale.ENGLISH));
    }

    private String formatTime(Appointment appointment) {
        return appointment.getAppointmentTime()
                .format(DateTimeFormatter.ofPattern("h:mm a", Locale.ENGLISH));
    }
}
