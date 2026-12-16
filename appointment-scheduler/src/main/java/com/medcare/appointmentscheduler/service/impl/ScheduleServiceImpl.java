package com.medcare.appointmentscheduler.service.impl;

import com.medcare.appointmentscheduler.dto.BulkScheduleRequestDTO;
import com.medcare.appointmentscheduler.dto.ScheduleRequestDTO;
import com.medcare.appointmentscheduler.dto.ScheduleResponseDTO;
import com.medcare.appointmentscheduler.entity.Appointment;
import com.medcare.appointmentscheduler.entity.Doctor;
import com.medcare.appointmentscheduler.entity.Schedule;
import com.medcare.appointmentscheduler.exception.DoctorNotFoundException;
import com.medcare.appointmentscheduler.exception.ScheduleNotFoundException;
import com.medcare.appointmentscheduler.mapper.ScheduleMapper;
import com.medcare.appointmentscheduler.repository.AppointmentRepository;
import com.medcare.appointmentscheduler.repository.DoctorRepository;
import com.medcare.appointmentscheduler.repository.ScheduleRepository;
import com.medcare.appointmentscheduler.service.ScheduleService;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class ScheduleServiceImpl implements ScheduleService {

    private final ScheduleRepository scheduleRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;

    public ScheduleServiceImpl(ScheduleRepository scheduleRepository,
                               DoctorRepository doctorRepository,
                               AppointmentRepository appointmentRepository) {
        this.scheduleRepository = scheduleRepository;
        this.doctorRepository = doctorRepository;
        this.appointmentRepository = appointmentRepository;
    }

    @Override
    public ScheduleResponseDTO createSchedule(ScheduleRequestDTO request, String callerEmail) {

        if (!request.getEndTime().isAfter(request.getStartTime())) {
            throw new IllegalArgumentException("End time must be after start time.");
        }

        // Reject past dates (cannot create a schedule in the past)
        if (request.getAvailableDate().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Cannot create a schedule in the past.");
        }

        // A DOCTOR can only create schedules for themselves
        if (isCallerADoctor()) {
            verifyDoctorCreatesForSelf(request.getDoctorId(), callerEmail);
        }

        Doctor doctor = getDoctorOrThrow(request.getDoctorId());

        List<Schedule> existing =
                scheduleRepository.findByDoctorIdAndAvailableDate(
                        doctor.getId(), request.getAvailableDate());

        for (Schedule s : existing) {
            if (request.getStartTime().isBefore(s.getEndTime())
                    && request.getEndTime().isAfter(s.getStartTime())) {
                throw new IllegalArgumentException(
                        "Doctor already has a schedule during this time.");
            }
        }

        Schedule schedule = ScheduleMapper.toEntity(request);
        schedule.setDoctor(doctor);

        return ScheduleMapper.toResponseDTO(scheduleRepository.save(schedule));
    }

    @Override
    public List<ScheduleResponseDTO> createBulkSchedules(BulkScheduleRequestDTO request, String callerEmail) {

        if (!request.getEndTime().isAfter(request.getStartTime())) {
            throw new IllegalArgumentException("End time must be after start time.");
        }

        if (request.getEndDate().isBefore(request.getStartDate())) {
            throw new IllegalArgumentException("End date cannot be before start date.");
        }

        // daysBetween=6 means 7 days inclusive (Mon to Sun); 7 means 8 days = too many
        long daysBetween = ChronoUnit.DAYS.between(request.getStartDate(), request.getEndDate());
        if (daysBetween > 6) {
            throw new IllegalArgumentException("Schedule range cannot be more than 7 days.");
        }

        if (request.getStartDate().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Cannot create schedules in the past.");
        }

        // A DOCTOR can only create schedules for themselves
        if (isCallerADoctor()) {
            verifyDoctorCreatesForSelf(request.getDoctorId(), callerEmail);
        }

        Doctor doctor = getDoctorOrThrow(request.getDoctorId());

        // If selectedDays is null or empty, include all days
        Set<Integer> allowedDays = (request.getSelectedDays() == null || request.getSelectedDays().isEmpty())
                ? null
                : new HashSet<>(request.getSelectedDays());

        List<ScheduleResponseDTO> created = new ArrayList<>();
        LocalDate current = request.getStartDate();

        while (!current.isAfter(request.getEndDate())) {

            // Skip days not in the selected-days filter
            if (allowedDays != null && !allowedDays.contains(current.getDayOfWeek().getValue())) {
                current = current.plusDays(1);
                continue;
            }

            // Skip dates where an overlapping schedule already exists (don't fail the whole batch)
            List<Schedule> existing = scheduleRepository.findByDoctorIdAndAvailableDate(
                    doctor.getId(), current);
            boolean hasOverlap = existing.stream().anyMatch(s ->
                    request.getStartTime().isBefore(s.getEndTime())
                            && request.getEndTime().isAfter(s.getStartTime()));

            if (hasOverlap) {
                current = current.plusDays(1);
                continue;
            }

            Schedule schedule = new Schedule();
            schedule.setDoctor(doctor);
            schedule.setAvailableDate(current);
            schedule.setStartTime(request.getStartTime());
            schedule.setEndTime(request.getEndTime());
            schedule.setAvailable(true);
            schedule.setCreatedAt(LocalDateTime.now());
            schedule.setUpdatedAt(LocalDateTime.now());

            created.add(ScheduleMapper.toResponseDTO(scheduleRepository.save(schedule)));
            current = current.plusDays(1);
        }

        if (created.isEmpty()) {
            throw new IllegalArgumentException(
                    "No schedules were created. All selected dates either already have overlapping schedules or none matched the selected days.");
        }

        return created;
    }

    @Override
    public ScheduleResponseDTO getScheduleById(Long id) {
        return ScheduleMapper.toResponseDTO(getScheduleOrThrow(id));
    }

    @Override
    public List<ScheduleResponseDTO> getAllSchedules() {
        return scheduleRepository.findAll()
                .stream()
                .map(ScheduleMapper::toResponseDTO)
                .toList();
    }

    @Override
    public List<ScheduleResponseDTO> getSchedulesByDoctor(Long doctorId) {
        return scheduleRepository.findByDoctorId(doctorId)
                .stream()
                .map(ScheduleMapper::toResponseDTO)
                .toList();
    }

    @Override
    public ScheduleResponseDTO updateSchedule(Long id, ScheduleRequestDTO request, String callerEmail) {

        Schedule schedule = getScheduleOrThrow(id);

        // A DOCTOR can only update their own schedules
        if (isCallerADoctor() && !schedule.getDoctor().getEmail().equalsIgnoreCase(callerEmail)) {
            throw new IllegalArgumentException(
                    "You are not allowed to modify another doctor's schedule.");
        }

        if (!request.getEndTime().isAfter(request.getStartTime())) {
            throw new IllegalArgumentException("End time must be after start time.");
        }

        // Check that no BOOKED appointment falls outside the new time window
        List<Appointment> bookedAppointments =
                appointmentRepository.findByScheduleIdAndStatus(schedule.getId(), "BOOKED");
        for (Appointment booked : bookedAppointments) {
            LocalTime apptTime = booked.getAppointmentTime();
            if (apptTime.isBefore(request.getStartTime()) || !apptTime.isBefore(request.getEndTime())) {
                throw new IllegalArgumentException(
                        "Cannot update this schedule because a booked appointment at "
                        + apptTime.toString().substring(0, 5)
                        + " would fall outside the new working hours.");
            }
        }

        Doctor doctor = getDoctorOrThrow(request.getDoctorId());

        List<Schedule> existing =
                scheduleRepository.findByDoctorIdAndAvailableDate(
                        doctor.getId(), request.getAvailableDate());

        for (Schedule s : existing) {
            if (s.getId().equals(id)) continue; // skip the one being updated

            if (request.getStartTime().isBefore(s.getEndTime())
                    && request.getEndTime().isAfter(s.getStartTime())) {
                throw new IllegalArgumentException(
                        "Doctor already has a schedule during this time.");
            }
        }

        ScheduleMapper.updateEntity(schedule, request);
        schedule.setDoctor(doctor);

        return ScheduleMapper.toResponseDTO(scheduleRepository.save(schedule));
    }

    @Override
    public void deleteSchedule(Long id, String callerEmail) {

        Schedule schedule = getScheduleOrThrow(id);

        // A DOCTOR can only delete their own schedules
        if (isCallerADoctor() && !schedule.getDoctor().getEmail().equalsIgnoreCase(callerEmail)) {
            throw new IllegalArgumentException(
                    "You are not allowed to delete another doctor's schedule.");
        }

        // Block deletion if BOOKED appointments exist
        if (appointmentRepository.existsByScheduleIdAndStatus(id, "BOOKED")) {
            throw new IllegalArgumentException(
                    "Cannot delete this schedule because a booked appointment exists. Please cancel or complete it first.");
        }

        // Block deletion if CANCELLED or COMPLETED appointments exist.
        // The appointments table has a non-nullable foreign key to schedules, so MySQL will
        // reject a physical delete of any schedule that has appointment history.
        // Direct the user to deactivate via Edit → set Unavailable instead.
        if (appointmentRepository.existsByScheduleId(id)) {
            throw new IllegalArgumentException(
                    "Cannot delete this schedule because appointment history is associated with it. Use the Edit button to set it as Unavailable instead.");
        }

        scheduleRepository.deleteById(id);
    }

    private Schedule getScheduleOrThrow(Long id) {
        return scheduleRepository.findById(id)
                .orElseThrow(() -> new ScheduleNotFoundException(
                        "Schedule with ID " + id + " not found"));
    }

    private Doctor getDoctorOrThrow(Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() -> new DoctorNotFoundException(
                        "Doctor with ID " + id + " not found"));
    }

    // Returns true if the currently logged-in user has the DOCTOR role
    private boolean isCallerADoctor() {
        return SecurityContextHolder.getContext().getAuthentication()
                .getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_DOCTOR"));
    }

    // A DOCTOR can only create schedules for themselves — not for another doctor
    private void verifyDoctorCreatesForSelf(Long requestedDoctorId, String callerEmail) {
        Doctor myDoctor = doctorRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new IllegalArgumentException("Doctor profile not found."));
        if (!myDoctor.getId().equals(requestedDoctorId)) {
            throw new IllegalArgumentException("You can only create schedules for yourself.");
        }
    }
}
