package com.medcare.appointmentscheduler.service.impl;

import com.medcare.appointmentscheduler.dto.AppointmentRequestDTO;
import com.medcare.appointmentscheduler.dto.AppointmentResponseDTO;
import com.medcare.appointmentscheduler.dto.AppointmentStatusUpdateDTO;
import com.medcare.appointmentscheduler.dto.RescheduleRequestDTO;
import com.medcare.appointmentscheduler.entity.Appointment;
import com.medcare.appointmentscheduler.entity.Doctor;
import com.medcare.appointmentscheduler.entity.Patient;
import com.medcare.appointmentscheduler.entity.Schedule;
import com.medcare.appointmentscheduler.entity.User;
import com.medcare.appointmentscheduler.enums.ReminderType;
import com.medcare.appointmentscheduler.exception.AppointmentNotFoundException;
import com.medcare.appointmentscheduler.exception.DoctorNotFoundException;
import com.medcare.appointmentscheduler.exception.PatientNotFoundException;
import com.medcare.appointmentscheduler.exception.ScheduleNotFoundException;
import com.medcare.appointmentscheduler.mapper.AppointmentMapper;
import com.medcare.appointmentscheduler.repository.AppointmentRepository;
import com.medcare.appointmentscheduler.repository.DoctorRepository;
import com.medcare.appointmentscheduler.repository.PatientRepository;
import com.medcare.appointmentscheduler.repository.ReminderRepository;
import com.medcare.appointmentscheduler.repository.ScheduleRepository;
import com.medcare.appointmentscheduler.repository.UserRepository;
import com.medcare.appointmentscheduler.service.AppointmentService;
import com.medcare.appointmentscheduler.service.NotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
public class AppointmentServiceImpl implements AppointmentService {

    private static final Logger log = LoggerFactory.getLogger(AppointmentServiceImpl.class);

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final ScheduleRepository scheduleRepository;
    private final UserRepository userRepository;
    private final ReminderRepository reminderRepository;
    private final NotificationService notificationService;

    public AppointmentServiceImpl(AppointmentRepository appointmentRepository,
                                  PatientRepository patientRepository,
                                  DoctorRepository doctorRepository,
                                  ScheduleRepository scheduleRepository,
                                  UserRepository userRepository,
                                  ReminderRepository reminderRepository,
                                  NotificationService notificationService) {
        this.appointmentRepository = appointmentRepository;
        this.patientRepository     = patientRepository;
        this.doctorRepository      = doctorRepository;
        this.scheduleRepository    = scheduleRepository;
        this.userRepository        = userRepository;
        this.reminderRepository    = reminderRepository;
        this.notificationService   = notificationService;
    }

    // CREATE

    @Override
    public AppointmentResponseDTO createAppointment(AppointmentRequestDTO request, String callerEmail) {

        // If the caller is a PATIENT, they must book for themselves only
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isPatient = hasRole(auth, "ROLE_PATIENT");

        if (isPatient) {
            User caller = userRepository.findByEmail(callerEmail)
                    .orElseThrow(() -> new UsernameNotFoundException("User not found"));

            Patient myPatient = patientRepository.findByUserId(caller.getId())
                    .orElseThrow(() -> new PatientNotFoundException(
                            "Please complete your patient profile before booking."));

            if (!myPatient.getId().equals(request.getPatientId())) {
                throw new IllegalArgumentException("You can only book appointments for yourself.");
            }
        }

        Patient patient   = getPatientOrThrow(request.getPatientId());
        Doctor  doctor    = getDoctorOrThrow(request.getDoctorId());
        Schedule schedule = getScheduleOrThrow(request.getScheduleId());

        // Schedule must be marked available
        if (!schedule.getAvailable()) {
            throw new IllegalArgumentException("Selected schedule is not available.");
        }

        // Appointment time must fall within the schedule window
        if (request.getAppointmentTime().isBefore(schedule.getStartTime())
                || request.getAppointmentTime().isAfter(schedule.getEndTime())) {
            throw new IllegalArgumentException("Appointment time must be within doctor's schedule.");
        }

        // No double-booking: only BOOKED appointments block a slot — CANCELLED/COMPLETED do not
        boolean alreadyBooked =
                appointmentRepository.existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatus(
                        doctor.getId(),
                        request.getAppointmentDate(),
                        request.getAppointmentTime(),
                        "BOOKED");

        if (alreadyBooked) {
            throw new IllegalArgumentException("Doctor is already booked for this time.");
        }

        // Reject booking a time that has already passed today
        if (request.getAppointmentDate().equals(LocalDate.now())
                && request.getAppointmentTime().isBefore(LocalTime.now())) {
            throw new IllegalArgumentException("Cannot book an appointment at a time that has already passed today.");
        }

        // Appointment date must match the schedule date
        if (!request.getAppointmentDate().equals(schedule.getAvailableDate())) {
            throw new IllegalArgumentException("Appointment date must match schedule date.");
        }

        Appointment appointment = AppointmentMapper.toEntity(request);
        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setSchedule(schedule);

        Appointment saved = appointmentRepository.save(appointment);

        // Send booking confirmation email — wrapped in try/catch so a failed
        // email never prevents the booking from being saved.
        try {
            notificationService.sendBookingConfirmation(saved);
        } catch (Exception e) {
            log.error("Booking confirmed but confirmation email failed for appointment {}",
                    saved.getId(), e);
        }

        return AppointmentMapper.toResponseDTO(saved);
    }

    // READ

    @Override
    public AppointmentResponseDTO getAppointmentById(Long id) {
        return AppointmentMapper.toResponseDTO(getAppointmentOrThrow(id));
    }

    @Override
    public List<AppointmentResponseDTO> getAllAppointments() {
        return appointmentRepository.findAll()
                .stream()
                .map(AppointmentMapper::toResponseDTO)
                .toList();
    }

    @Override
    public List<AppointmentResponseDTO> getMyPatientAppointments(String email) {
        List<Appointment> appointments = userRepository.findByEmail(email)
                .flatMap(user -> patientRepository.findByUserId(user.getId()))
                .map(patient -> appointmentRepository.findByPatientId(patient.getId()))
                .orElseGet(List::of);
        return appointments
                .stream()
                .map(AppointmentMapper::toResponseDTO)
                .toList();
    }

    @Override
    public List<AppointmentResponseDTO> getMyDoctorAppointments(String email) {
        List<Appointment> appointments = doctorRepository.findByEmail(email)
                .map(doctor -> appointmentRepository.findByDoctorId(doctor.getId()))
                .orElseGet(List::of);
        return appointments
                .stream()
                .map(AppointmentMapper::toResponseDTO)
                .toList();
    }

    // UPDATE — status and reason only (rescheduling uses its own endpoint)

    @Override
    public AppointmentResponseDTO updateAppointment(Long id,
                                                    AppointmentStatusUpdateDTO request,
                                                    String callerEmail) {
        Appointment appointment = getAppointmentOrThrow(id);

        // A DOCTOR can only update appointments where they are the doctor
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (hasRole(auth, "ROLE_DOCTOR")
                && !appointment.getDoctor().getEmail().equalsIgnoreCase(callerEmail)) {
            throw new IllegalArgumentException(
                    "You are not allowed to modify another doctor's appointment.");
        }

        String currentStatus = appointment.getStatus();

        // Cannot change a cancelled appointment
        if ("CANCELLED".equals(currentStatus)) {
            throw new IllegalArgumentException("Cannot update a cancelled appointment.");
        }
        // Cannot change a completed appointment
        if ("COMPLETED".equals(currentStatus)) {
            throw new IllegalArgumentException("Cannot update a completed appointment.");
        }

        // Cannot mark a future appointment as completed
        if ("COMPLETED".equals(request.getStatus())) {
            LocalDateTime apptDateTime = LocalDateTime.of(
                    appointment.getAppointmentDate(), appointment.getAppointmentTime());
            if (apptDateTime.isAfter(LocalDateTime.now())) {
                throw new IllegalArgumentException(
                        "Cannot complete a future appointment. The appointment time has not arrived yet.");
            }
        }

        appointment.setStatus(request.getStatus());
        appointment.setReason(request.getReason());
        appointment.setUpdatedAt(LocalDateTime.now());

        Appointment saved = appointmentRepository.save(appointment);

        if ("COMPLETED".equals(request.getStatus())) {
            try {
                notificationService.sendCompletionConfirmation(saved);
            } catch (Exception e) {
                log.error("Completion email failed for appointment {}", saved.getId(), e);
            }
        }

        return AppointmentMapper.toResponseDTO(saved);
    }

    // CANCEL

    @Transactional
    @Override
    public AppointmentResponseDTO cancelAppointment(Long id, String callerEmail) {
        Appointment appointment = getAppointmentOrThrow(id);

        if ("CANCELLED".equals(appointment.getStatus())) {
            throw new IllegalArgumentException("This appointment is already cancelled.");
        }
        if ("COMPLETED".equals(appointment.getStatus())) {
            throw new IllegalArgumentException("Completed appointments cannot be cancelled.");
        }

        // A PATIENT can only cancel their own appointments
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (hasRole(auth, "ROLE_PATIENT")) {
            Patient myPatient = findPatientByEmail(callerEmail);
            if (!myPatient.getId().equals(appointment.getPatient().getId())) {
                throw new IllegalArgumentException("You can only cancel your own appointment.");
            }
        }

        // Cancel the appointment — do NOT delete it (history must be preserved)
        appointment.setStatus("CANCELLED");
        appointment.setUpdatedAt(LocalDateTime.now());

        Appointment saved = appointmentRepository.save(appointment);
        try {
            notificationService.sendCancellationNotification(saved);
        } catch (Exception e) {
            log.error("Cancellation email failed for appointment {}", saved.getId(), e);
        }
        return AppointmentMapper.toResponseDTO(saved);
    }

    // RESCHEDULE

    @Transactional
    @Override
    public AppointmentResponseDTO rescheduleAppointment(Long id,
                                                        RescheduleRequestDTO request,
                                                        String callerEmail) {
        Appointment appointment = getAppointmentOrThrow(id);

        // Only BOOKED appointments can be rescheduled
        if (!"BOOKED".equals(appointment.getStatus())) {
            throw new IllegalArgumentException(
                    "Only BOOKED appointments can be rescheduled. Current status: "
                            + appointment.getStatus());
        }

        // A PATIENT can only reschedule their own appointments
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (hasRole(auth, "ROLE_PATIENT")) {
            Patient myPatient = findPatientByEmail(callerEmail);
            if (!myPatient.getId().equals(appointment.getPatient().getId())) {
                throw new IllegalArgumentException("You can only reschedule your own appointment.");
            }
        }

        // Find the new schedule
        Schedule newSchedule = getScheduleOrThrow(request.getScheduleId());

        // New schedule must belong to the same doctor as the original appointment
        if (!newSchedule.getDoctor().getId().equals(appointment.getDoctor().getId())) {
            throw new IllegalArgumentException(
                    "The new schedule must belong to the same doctor.");
        }

        // New schedule must be available
        if (!newSchedule.getAvailable()) {
            throw new IllegalArgumentException("The selected schedule is no longer available.");
        }

        // Appointment time must fall within the new schedule window
        if (request.getAppointmentTime().isBefore(newSchedule.getStartTime())
                || request.getAppointmentTime().isAfter(newSchedule.getEndTime())) {
            throw new IllegalArgumentException(
                    "Appointment time must be within the doctor's schedule.");
        }

        // Appointment date must match the new schedule's date
        if (!request.getAppointmentDate().equals(newSchedule.getAvailableDate())) {
            throw new IllegalArgumentException(
                    "Appointment date must match the selected schedule date.");
        }

        // No double-booking: only BOOKED appointments block a slot, excluding this appointment
        boolean alreadyBooked = appointmentRepository
                .existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusAndIdNot(
                        appointment.getDoctor().getId(),
                        request.getAppointmentDate(),
                        request.getAppointmentTime(),
                        "BOOKED",
                        id);
        if (alreadyBooked) {
            throw new IllegalArgumentException("The selected time slot is already booked.");
        }

        // Step 1: Update the appointment with new schedule, date, time
        appointment.setSchedule(newSchedule);
        appointment.setAppointmentDate(request.getAppointmentDate());
        appointment.setAppointmentTime(request.getAppointmentTime());
        if (request.getReason() != null && !request.getReason().isBlank()) {
            appointment.setReason(request.getReason());
        }
        appointment.setUpdatedAt(LocalDateTime.now());
        Appointment saved = appointmentRepository.save(appointment);

        // Step 2: Clear old reminder records so the scheduler sends fresh
        // reminders for the new appointment time.
        reminderRepository.deleteByAppointmentIdAndReminderType(id, ReminderType.PATIENT_REMINDER);
        reminderRepository.deleteByAppointmentIdAndReminderType(id, ReminderType.DOCTOR_REMINDER);
        // Clear previous reschedule records so a new notification can be sent if this
        // appointment is rescheduled more than once.
        reminderRepository.deleteByAppointmentIdAndReminderType(id, ReminderType.APPOINTMENT_RESCHEDULED);
        reminderRepository.deleteByAppointmentIdAndReminderType(id, ReminderType.DOCTOR_RESCHEDULED);

        // Send reschedule confirmation to both patient and doctor
        try {
            notificationService.sendRescheduleConfirmation(saved);
        } catch (Exception e) {
            log.error("Reschedule email failed for appointment {}", saved.getId(), e);
        }

        return AppointmentMapper.toResponseDTO(saved);
    }

    // DELETE

    @Override
    public void deleteAppointment(Long id) {
        Appointment appointment = getAppointmentOrThrow(id);
        if ("BOOKED".equals(appointment.getStatus())) {
            throw new IllegalArgumentException(
                    "Cannot delete an active appointment. Cancel the appointment first.");
        }
        // Delete associated reminder records first to satisfy the FK constraint.
        // Reminder.appointment_id has a non-nullable FK — without this, the DB
        // rejects deletion of the parent appointment row.
        reminderRepository.deleteByAppointmentId(id);
        appointmentRepository.delete(appointment);
    }

    @Override
    public List<String> getBookedSlots(Long doctorId, LocalDate date) {
        return appointmentRepository.findByDoctorIdAndAppointmentDateAndStatus(doctorId, date, "BOOKED")
                .stream()
                .map(a -> a.getAppointmentTime().toString().substring(0, 5))
                .toList();
    }

    // PRIVATE HELPERS

    private boolean hasRole(Authentication auth, String role) {
        return auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals(role));
    }

    private Patient findPatientByEmail(String callerEmail) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        return patientRepository.findByUserId(caller.getId())
                .orElseThrow(() -> new PatientNotFoundException("Patient profile not found."));
    }

    private Appointment getAppointmentOrThrow(Long id) {
        return appointmentRepository.findById(id)
                .orElseThrow(() -> new AppointmentNotFoundException(
                        "Appointment with ID " + id + " not found"));
    }

    private Patient getPatientOrThrow(Long id) {
        return patientRepository.findById(id)
                .orElseThrow(() -> new PatientNotFoundException(
                        "Patient with ID " + id + " not found"));
    }

    private Doctor getDoctorOrThrow(Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() -> new DoctorNotFoundException(
                        "Doctor with ID " + id + " not found"));
    }

    private Schedule getScheduleOrThrow(Long id) {
        return scheduleRepository.findById(id)
                .orElseThrow(() -> new ScheduleNotFoundException(
                        "Schedule with ID " + id + " not found"));
    }
}
