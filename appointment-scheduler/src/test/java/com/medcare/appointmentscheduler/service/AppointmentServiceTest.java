package com.medcare.appointmentscheduler.service;

import com.medcare.appointmentscheduler.dto.AppointmentRequestDTO;
import com.medcare.appointmentscheduler.dto.AppointmentStatusUpdateDTO;
import com.medcare.appointmentscheduler.entity.Appointment;
import com.medcare.appointmentscheduler.entity.Doctor;
import com.medcare.appointmentscheduler.entity.Patient;
import com.medcare.appointmentscheduler.entity.Schedule;
import com.medcare.appointmentscheduler.entity.User;
import com.medcare.appointmentscheduler.repository.AppointmentRepository;
import com.medcare.appointmentscheduler.repository.DoctorRepository;
import com.medcare.appointmentscheduler.repository.PatientRepository;
import com.medcare.appointmentscheduler.repository.ReminderRepository;
import com.medcare.appointmentscheduler.repository.ScheduleRepository;
import com.medcare.appointmentscheduler.repository.UserRepository;
import com.medcare.appointmentscheduler.service.impl.AppointmentServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AppointmentServiceTest {

    @Mock AppointmentRepository appointmentRepository;
    @Mock PatientRepository patientRepository;
    @Mock DoctorRepository doctorRepository;
    @Mock ScheduleRepository scheduleRepository;
    @Mock UserRepository userRepository;
    @Mock ReminderRepository reminderRepository;
    @Mock NotificationService notificationService;

    @InjectMocks AppointmentServiceImpl service;

    private Doctor doctor;
    private Patient patient;
    private Schedule schedule;

    @BeforeEach
    void setUp() {
        doctor = new Doctor();
        doctor.setId(1L);
        doctor.setFirstName("Raj");
        doctor.setLastName("Kumar");
        doctor.setEmail("raj@medcare.com");

        User patientUser = new User();
        patientUser.setId(10L);
        patientUser.setEmail("patient@test.com");

        patient = new Patient();
        patient.setId(2L);
        patient.setFirstName("Puneet");
        patient.setLastName("Kumar");
        patient.setEmail("patient@test.com");
        patient.setUser(patientUser);

        schedule = new Schedule();
        schedule.setId(5L);
        schedule.setDoctor(doctor);
        schedule.setAvailableDate(LocalDate.now().plusDays(1));
        schedule.setStartTime(LocalTime.of(9, 0));
        schedule.setEndTime(LocalTime.of(17, 0));
        schedule.setAvailable(true);
        schedule.setCreatedAt(LocalDateTime.now());
        schedule.setUpdatedAt(LocalDateTime.now());

        setSecurityContext("ROLE_ADMIN");
    }

    private void setSecurityContext(String role) {
        Authentication auth = mock(Authentication.class);
        GrantedAuthority authority = new SimpleGrantedAuthority(role);
        doReturn(List.of(authority)).when(auth).getAuthorities();
        SecurityContext ctx = mock(SecurityContext.class);
        when(ctx.getAuthentication()).thenReturn(auth);
        SecurityContextHolder.setContext(ctx);
    }

    // -------------------------------------------------------------------------
    // BOOKING TESTS
    // -------------------------------------------------------------------------

    @Test
    void shouldBookAppointmentSuccessfully() {
        AppointmentRequestDTO req = new AppointmentRequestDTO(
                2L, 1L, 5L,
                schedule.getAvailableDate(),
                LocalTime.of(10, 0),
                "BOOKED", "Headache");

        when(patientRepository.findById(2L)).thenReturn(Optional.of(patient));
        when(doctorRepository.findById(1L)).thenReturn(Optional.of(doctor));
        when(scheduleRepository.findById(5L)).thenReturn(Optional.of(schedule));
        when(appointmentRepository.existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatus(
                any(), any(), any(), any())).thenReturn(false);

        Appointment saved = buildAppointment("BOOKED", schedule.getAvailableDate(), LocalTime.of(10, 0));
        saved.setId(100L);
        when(appointmentRepository.save(any())).thenReturn(saved);

        var result = service.createAppointment(req, "admin@medcare.com");

        assertThat(result.getStatus()).isEqualTo("BOOKED");
        verify(appointmentRepository).save(any());
    }

    @Test
    void shouldRejectDoubleBooking() {
        AppointmentRequestDTO req = new AppointmentRequestDTO(
                2L, 1L, 5L,
                schedule.getAvailableDate(),
                LocalTime.of(10, 0),
                "BOOKED", "Headache");

        when(patientRepository.findById(2L)).thenReturn(Optional.of(patient));
        when(doctorRepository.findById(1L)).thenReturn(Optional.of(doctor));
        when(scheduleRepository.findById(5L)).thenReturn(Optional.of(schedule));
        when(appointmentRepository.existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatus(
                any(), any(), any(), any())).thenReturn(true);

        assertThatThrownBy(() -> service.createAppointment(req, "admin@medcare.com"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("already booked");
    }

    @Test
    void shouldRejectBookingOutsideScheduleHours() {
        AppointmentRequestDTO req = new AppointmentRequestDTO(
                2L, 1L, 5L,
                schedule.getAvailableDate(),
                LocalTime.of(8, 0),
                "BOOKED", "Headache");

        when(patientRepository.findById(2L)).thenReturn(Optional.of(patient));
        when(doctorRepository.findById(1L)).thenReturn(Optional.of(doctor));
        when(scheduleRepository.findById(5L)).thenReturn(Optional.of(schedule));

        assertThatThrownBy(() -> service.createAppointment(req, "admin@medcare.com"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("within doctor's schedule");
    }

    @Test
    void shouldAllowAnotherBookingInSameWorkingDay() {
        // Key test: booking 11:00 must succeed even though the schedule is still available=true
        AppointmentRequestDTO req = new AppointmentRequestDTO(
                2L, 1L, 5L,
                schedule.getAvailableDate(),
                LocalTime.of(11, 0),
                "BOOKED", "Fever");

        when(patientRepository.findById(2L)).thenReturn(Optional.of(patient));
        when(doctorRepository.findById(1L)).thenReturn(Optional.of(doctor));
        when(scheduleRepository.findById(5L)).thenReturn(Optional.of(schedule));
        when(appointmentRepository.existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatus(
                any(), any(), any(), any())).thenReturn(false);

        Appointment saved = buildAppointment("BOOKED", schedule.getAvailableDate(), LocalTime.of(11, 0));
        saved.setId(101L);
        when(appointmentRepository.save(any())).thenReturn(saved);

        // Schedule must still be available=true going into the booking
        assertThat(schedule.getAvailable()).isTrue();

        var result = service.createAppointment(req, "admin@medcare.com");
        assertThat(result.getStatus()).isEqualTo("BOOKED");

        // After booking, schedule.available must STILL be true — the whole-day bug is fixed
        assertThat(schedule.getAvailable()).isTrue();
    }

    // -------------------------------------------------------------------------
    // COMPLETION TESTS
    // -------------------------------------------------------------------------

    @Test
    void shouldAllowCompletingPastAppointment() {
        Appointment appt = buildAppointment("BOOKED", LocalDate.now().minusDays(1), LocalTime.of(10, 0));
        when(appointmentRepository.findById(1L)).thenReturn(Optional.of(appt));
        when(appointmentRepository.save(any())).thenReturn(appt);

        service.updateAppointment(1L, new AppointmentStatusUpdateDTO("COMPLETED", "Done"), "admin@medcare.com");

        assertThat(appt.getStatus()).isEqualTo("COMPLETED");
    }

    @Test
    void shouldRejectCompletingFutureAppointment() {
        Appointment appt = buildAppointment("BOOKED", LocalDate.now().plusDays(1), LocalTime.of(10, 0));
        when(appointmentRepository.findById(1L)).thenReturn(Optional.of(appt));

        assertThatThrownBy(() -> service.updateAppointment(1L,
                new AppointmentStatusUpdateDTO("COMPLETED", "Done"), "admin@medcare.com"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("future appointment");
    }

    @Test
    void shouldRejectCancelledToCompleted() {
        Appointment appt = buildAppointment("CANCELLED", LocalDate.now().minusDays(1), LocalTime.of(10, 0));
        when(appointmentRepository.findById(1L)).thenReturn(Optional.of(appt));

        assertThatThrownBy(() -> service.updateAppointment(1L,
                new AppointmentStatusUpdateDTO("COMPLETED", "Done"), "admin@medcare.com"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("cancelled");
    }

    @Test
    void shouldRejectCompletedToBooked() {
        Appointment appt = buildAppointment("COMPLETED", LocalDate.now().minusDays(1), LocalTime.of(10, 0));
        when(appointmentRepository.findById(1L)).thenReturn(Optional.of(appt));

        assertThatThrownBy(() -> service.updateAppointment(1L,
                new AppointmentStatusUpdateDTO("BOOKED", "Reopen"), "admin@medcare.com"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("completed");
    }

    // -------------------------------------------------------------------------
    // NOTIFICATION TESTS
    // -------------------------------------------------------------------------

    @Test
    void shouldSendCompletionEmailOnlyOnce() {
        Appointment appt = buildAppointment("BOOKED", LocalDate.now().minusDays(1), LocalTime.of(10, 0));
        when(appointmentRepository.findById(1L)).thenReturn(Optional.of(appt));
        when(appointmentRepository.save(any())).thenReturn(appt);

        service.updateAppointment(1L, new AppointmentStatusUpdateDTO("COMPLETED", "Done"), "admin@medcare.com");

        verify(notificationService, times(1)).sendCompletionConfirmation(any());
    }

    @Test
    void shouldNotFailBookingWhenEmailFails() {
        AppointmentRequestDTO req = new AppointmentRequestDTO(
                2L, 1L, 5L,
                schedule.getAvailableDate(),
                LocalTime.of(10, 0),
                "BOOKED", "Headache");

        when(patientRepository.findById(2L)).thenReturn(Optional.of(patient));
        when(doctorRepository.findById(1L)).thenReturn(Optional.of(doctor));
        when(scheduleRepository.findById(5L)).thenReturn(Optional.of(schedule));
        when(appointmentRepository.existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatus(
                any(), any(), any(), any())).thenReturn(false);

        Appointment saved = buildAppointment("BOOKED", schedule.getAvailableDate(), LocalTime.of(10, 0));
        saved.setId(100L);
        when(appointmentRepository.save(any())).thenReturn(saved);

        doThrow(new RuntimeException("SMTP failure"))
                .when(notificationService).sendBookingConfirmation(any());

        // Booking must succeed despite email failure
        var result = service.createAppointment(req, "admin@medcare.com");
        assertThat(result).isNotNull();
    }

    // -------------------------------------------------------------------------
    // HELPER
    // -------------------------------------------------------------------------

    private Appointment buildAppointment(String status, LocalDate date, LocalTime time) {
        Appointment appt = new Appointment();
        appt.setId(1L);
        appt.setPatient(patient);
        appt.setDoctor(doctor);
        appt.setSchedule(schedule);
        appt.setAppointmentDate(date);
        appt.setAppointmentTime(time);
        appt.setStatus(status);
        appt.setReason("Test reason");
        appt.setCreatedAt(LocalDateTime.now());
        appt.setUpdatedAt(LocalDateTime.now());
        return appt;
    }
}
