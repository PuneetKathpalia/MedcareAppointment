package com.medcare.appointmentscheduler.service;

import com.medcare.appointmentscheduler.dto.BulkScheduleRequestDTO;
import com.medcare.appointmentscheduler.dto.ScheduleRequestDTO;
import com.medcare.appointmentscheduler.dto.ScheduleResponseDTO;
import com.medcare.appointmentscheduler.entity.Appointment;
import com.medcare.appointmentscheduler.entity.Doctor;
import com.medcare.appointmentscheduler.entity.Schedule;
import com.medcare.appointmentscheduler.repository.AppointmentRepository;
import com.medcare.appointmentscheduler.repository.DoctorRepository;
import com.medcare.appointmentscheduler.repository.ScheduleRepository;
import com.medcare.appointmentscheduler.service.impl.ScheduleServiceImpl;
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
import java.util.concurrent.atomic.AtomicLong;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ScheduleServiceTest {

    @Mock ScheduleRepository scheduleRepository;
    @Mock DoctorRepository doctorRepository;
    @Mock AppointmentRepository appointmentRepository;

    @InjectMocks ScheduleServiceImpl service;

    private Doctor doctor;
    private final AtomicLong idCounter = new AtomicLong(1);

    @BeforeEach
    void setUp() {
        doctor = new Doctor();
        doctor.setId(1L);
        doctor.setFirstName("Raj");
        doctor.setLastName("Kumar");
        doctor.setEmail("raj@medcare.com");

        setSecurityContext("ROLE_ADMIN");
    }

    private void setSecurityContext(String role) {
        Authentication auth = mock(Authentication.class);
        GrantedAuthority authority = new SimpleGrantedAuthority(role);
        lenient().doReturn(List.of(authority)).when(auth).getAuthorities();
        SecurityContext ctx = mock(SecurityContext.class);
        lenient().when(ctx.getAuthentication()).thenReturn(auth);
        SecurityContextHolder.setContext(ctx);
    }

    // -------------------------------------------------------------------------
    // SINGLE SCHEDULE CREATION
    // -------------------------------------------------------------------------

    @Test
    void shouldCreateScheduleSuccessfully() {
        ScheduleRequestDTO req = buildScheduleRequest(LocalDate.now().plusDays(1),
                LocalTime.of(9, 0), LocalTime.of(17, 0));

        when(doctorRepository.findById(1L)).thenReturn(Optional.of(doctor));
        when(scheduleRepository.findByDoctorIdAndAvailableDate(any(), any())).thenReturn(List.of());

        Schedule saved = buildSchedule(LocalDate.now().plusDays(1));
        when(scheduleRepository.save(any())).thenReturn(saved);

        ScheduleResponseDTO result = service.createSchedule(req, "admin@medcare.com");

        assertThat(result).isNotNull();
        verify(scheduleRepository).save(any());
    }

    @Test
    void shouldRejectPastDateOnCreate() {
        ScheduleRequestDTO req = buildScheduleRequest(LocalDate.now().minusDays(1),
                LocalTime.of(9, 0), LocalTime.of(17, 0));

        assertThatThrownBy(() -> service.createSchedule(req, "admin@medcare.com"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("past");
    }

    @Test
    void shouldRejectInvalidTimeRange() {
        ScheduleRequestDTO req = buildScheduleRequest(LocalDate.now().plusDays(1),
                LocalTime.of(17, 0), LocalTime.of(9, 0));

        assertThatThrownBy(() -> service.createSchedule(req, "admin@medcare.com"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("End time must be after start time");
    }

    @Test
    void shouldRejectOverlappingSchedule() {
        ScheduleRequestDTO req = buildScheduleRequest(LocalDate.now().plusDays(1),
                LocalTime.of(9, 0), LocalTime.of(17, 0));

        when(doctorRepository.findById(1L)).thenReturn(Optional.of(doctor));

        // An existing schedule already covers 10:00-16:00 on the same day
        Schedule existing = buildSchedule(LocalDate.now().plusDays(1));
        existing.setStartTime(LocalTime.of(10, 0));
        existing.setEndTime(LocalTime.of(16, 0));

        when(scheduleRepository.findByDoctorIdAndAvailableDate(any(), any()))
                .thenReturn(List.of(existing));

        assertThatThrownBy(() -> service.createSchedule(req, "admin@medcare.com"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("already has a schedule");
    }

    // -------------------------------------------------------------------------
    // BULK SCHEDULE CREATION
    // -------------------------------------------------------------------------

    @Test
    void shouldCreateBulkSchedulesForValidRange() {
        LocalDate monday = LocalDate.now().plusDays(1);

        BulkScheduleRequestDTO req = new BulkScheduleRequestDTO(
                1L, monday, monday.plusDays(4),
                LocalTime.of(9, 0), LocalTime.of(17, 0),
                null); // null = all days

        when(doctorRepository.findById(1L)).thenReturn(Optional.of(doctor));
        when(scheduleRepository.findByDoctorIdAndAvailableDate(any(), any())).thenReturn(List.of());

        when(scheduleRepository.save(any())).thenAnswer(inv -> {
            Schedule s = inv.getArgument(0);
            s.setId(idCounter.getAndIncrement());
            return s;
        });

        List<ScheduleResponseDTO> result = service.createBulkSchedules(req, "admin@medcare.com");

        assertThat(result).hasSize(5); // Mon–Fri, 5 days
        verify(scheduleRepository, times(5)).save(any());
    }

    @Test
    void shouldRejectBulkRangeMoreThan7Days() {
        LocalDate start = LocalDate.now().plusDays(1);

        BulkScheduleRequestDTO req = new BulkScheduleRequestDTO(
                1L, start, start.plusDays(7), // 8 days inclusive — too many
                LocalTime.of(9, 0), LocalTime.of(17, 0),
                null);

        assertThatThrownBy(() -> service.createBulkSchedules(req, "admin@medcare.com"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("7 days");
    }

    @Test
    void shouldRejectBulkWithPastStartDate() {
        BulkScheduleRequestDTO req = new BulkScheduleRequestDTO(
                1L, LocalDate.now().minusDays(1), LocalDate.now().plusDays(1),
                LocalTime.of(9, 0), LocalTime.of(17, 0),
                null);

        assertThatThrownBy(() -> service.createBulkSchedules(req, "admin@medcare.com"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("past");
    }

    // -------------------------------------------------------------------------
    // SCHEDULE EDIT PROTECTION
    // -------------------------------------------------------------------------

    @Test
    void shouldRejectShorteningScheduleWithBookedAppointmentOutsideNewWindow() {
        Schedule existing = buildSchedule(LocalDate.now().plusDays(1));
        existing.setStartTime(LocalTime.of(9, 0));
        existing.setEndTime(LocalTime.of(17, 0));

        when(scheduleRepository.findById(5L)).thenReturn(Optional.of(existing));

        Appointment bookedAt8 = new Appointment();
        bookedAt8.setAppointmentTime(LocalTime.of(8, 30));

        when(appointmentRepository.findByScheduleIdAndStatus(5L, "BOOKED"))
                .thenReturn(List.of(bookedAt8));

        // Trying to shorten to 10:00-17:00 should fail because 08:30 is outside
        ScheduleRequestDTO req = buildScheduleRequest(LocalDate.now().plusDays(1),
                LocalTime.of(10, 0), LocalTime.of(17, 0));

        assertThatThrownBy(() -> service.updateSchedule(5L, req, "admin@medcare.com"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("booked appointment");
    }

    @Test
    void shouldAllowEditingScheduleWhenNoBookedAppointmentsFallOutside() {
        Schedule existing = buildSchedule(LocalDate.now().plusDays(1));
        existing.setStartTime(LocalTime.of(9, 0));
        existing.setEndTime(LocalTime.of(17, 0));

        when(scheduleRepository.findById(5L)).thenReturn(Optional.of(existing));

        // Booked appointment at 11:00 — safely inside the new 10:00-17:00 window
        Appointment bookedAt11 = new Appointment();
        bookedAt11.setAppointmentTime(LocalTime.of(11, 0));

        when(appointmentRepository.findByScheduleIdAndStatus(5L, "BOOKED"))
                .thenReturn(List.of(bookedAt11));

        when(doctorRepository.findById(1L)).thenReturn(Optional.of(doctor));
        when(scheduleRepository.findByDoctorIdAndAvailableDate(any(), any()))
                .thenReturn(List.of(existing)); // the same schedule
        when(scheduleRepository.save(any())).thenReturn(existing);

        ScheduleRequestDTO req = buildScheduleRequest(LocalDate.now().plusDays(1),
                LocalTime.of(10, 0), LocalTime.of(17, 0));

        ScheduleResponseDTO result = service.updateSchedule(5L, req, "admin@medcare.com");

        assertThat(result).isNotNull();
    }

    // -------------------------------------------------------------------------
    // SCHEDULE DELETION PROTECTION
    // -------------------------------------------------------------------------

    @Test
    void shouldRejectDeletingScheduleWithBookedAppointment() {
        Schedule existing = buildSchedule(LocalDate.now().plusDays(1));
        when(scheduleRepository.findById(5L)).thenReturn(Optional.of(existing));
        when(appointmentRepository.existsByScheduleIdAndStatus(5L, "BOOKED")).thenReturn(true);

        assertThatThrownBy(() -> service.deleteSchedule(5L, "admin@medcare.com"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("booked appointment");
    }

    @Test
    void shouldRejectDeletingScheduleWithOnlyCancelledAppointments() {
        // Even CANCELLED appointments prevent physical deletion because the DB
        // has a non-nullable FK: appointments.schedule_id → schedules.id
        Schedule existing = buildSchedule(LocalDate.now().plusDays(1));
        when(scheduleRepository.findById(5L)).thenReturn(Optional.of(existing));
        when(appointmentRepository.existsByScheduleIdAndStatus(5L, "BOOKED")).thenReturn(false);
        when(appointmentRepository.existsByScheduleId(5L)).thenReturn(true); // cancelled appointment exists

        assertThatThrownBy(() -> service.deleteSchedule(5L, "admin@medcare.com"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("appointment history");
    }

    @Test
    void shouldDeleteScheduleWithNoAppointments() {
        Schedule existing = buildSchedule(LocalDate.now().plusDays(1));
        when(scheduleRepository.findById(5L)).thenReturn(Optional.of(existing));
        when(appointmentRepository.existsByScheduleIdAndStatus(5L, "BOOKED")).thenReturn(false);
        when(appointmentRepository.existsByScheduleId(5L)).thenReturn(false); // no appointments at all

        service.deleteSchedule(5L, "admin@medcare.com");

        verify(scheduleRepository).deleteById(5L);
    }

    // -------------------------------------------------------------------------
    // HELPERS
    // -------------------------------------------------------------------------

    private ScheduleRequestDTO buildScheduleRequest(LocalDate date, LocalTime start, LocalTime end) {
        ScheduleRequestDTO req = new ScheduleRequestDTO();
        req.setDoctorId(1L);
        req.setAvailableDate(date);
        req.setStartTime(start);
        req.setEndTime(end);
        req.setAvailable(true);
        return req;
    }

    private Schedule buildSchedule(LocalDate date) {
        Schedule s = new Schedule();
        s.setId(5L);
        s.setDoctor(doctor);
        s.setAvailableDate(date);
        s.setStartTime(LocalTime.of(9, 0));
        s.setEndTime(LocalTime.of(17, 0));
        s.setAvailable(true);
        s.setCreatedAt(LocalDateTime.now());
        s.setUpdatedAt(LocalDateTime.now());
        return s;
    }
}
