package com.medcare.appointmentscheduler.service.impl;

import com.medcare.appointmentscheduler.dto.DoctorRequestDTO;
import com.medcare.appointmentscheduler.dto.DoctorResponseDTO;
import com.medcare.appointmentscheduler.entity.Doctor;
import com.medcare.appointmentscheduler.entity.User;
import com.medcare.appointmentscheduler.enums.Role;
import com.medcare.appointmentscheduler.exception.DoctorNotFoundException;
import com.medcare.appointmentscheduler.mapper.DoctorMapper;
import com.medcare.appointmentscheduler.repository.AppointmentRepository;
import com.medcare.appointmentscheduler.repository.DoctorRepository;
import com.medcare.appointmentscheduler.repository.ScheduleRepository;
import com.medcare.appointmentscheduler.repository.UserRepository;
import com.medcare.appointmentscheduler.service.DoctorService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class DoctorServiceImpl implements DoctorService {

    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AppointmentRepository appointmentRepository;
    private final ScheduleRepository scheduleRepository;

    public DoctorServiceImpl(DoctorRepository doctorRepository,
                              UserRepository userRepository,
                              PasswordEncoder passwordEncoder,
                              AppointmentRepository appointmentRepository,
                              ScheduleRepository scheduleRepository) {
        this.doctorRepository = doctorRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.appointmentRepository = appointmentRepository;
        this.scheduleRepository = scheduleRepository;
    }

    @Override
    public DoctorResponseDTO createDoctor(DoctorRequestDTO request) {

        if (doctorRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException(
                    "A doctor with email " + request.getEmail() + " already exists.");
        }

        Doctor doctor = DoctorMapper.toEntity(request);
        Doctor savedDoctor = doctorRepository.save(doctor);

        // Automatically create a login account for this doctor if one does not exist.
        // The default password is "Doctor@123" — admin should inform the doctor.
        boolean accountCreated = false;
        if (!userRepository.existsByEmail(savedDoctor.getEmail())) {
            User doctorUser = new User();
            doctorUser.setEmail(savedDoctor.getEmail());
            doctorUser.setPassword(passwordEncoder.encode("Doctor@123"));
            doctorUser.setRole(Role.DOCTOR);
            doctorUser.setEnabled(true);
            doctorUser.setCreatedAt(LocalDateTime.now());
            userRepository.save(doctorUser);
            accountCreated = true;
        }

        DoctorResponseDTO response = DoctorMapper.toResponseDTO(savedDoctor);
        response.setAccountCreated(accountCreated);
        return response;
    }

    @Override
    public DoctorResponseDTO getDoctorById(Long id) {
        return DoctorMapper.toResponseDTO(getDoctorOrThrow(id));
    }

    @Override
    public List<DoctorResponseDTO> getAllDoctors() {
        return doctorRepository.findAll()
                .stream()
                .map(DoctorMapper::toResponseDTO)
                .toList();
    }

    @Override
    public DoctorResponseDTO updateDoctor(Long id, DoctorRequestDTO request) {
        Doctor doctor = getDoctorOrThrow(id);
        DoctorMapper.updateEntity(doctor, request);
        return DoctorMapper.toResponseDTO(doctorRepository.save(doctor));
    }

    @Override
    public void deleteDoctor(Long id) {
        Doctor doctor = getDoctorOrThrow(id);

        if (appointmentRepository.existsByDoctorId(id)) {
            throw new IllegalArgumentException(
                    "Doctor cannot be deleted because appointment records are linked to this doctor.");
        }

        doctorRepository.deleteById(id);

        // Remove the doctor's login account so they can no longer sign in after profile deletion.
        userRepository.findByEmail(doctor.getEmail())
                .ifPresent(userRepository::delete);
    }

    @Override
    public List<Long> getAvailableDoctorIds() {
        return scheduleRepository.findAvailableDoctorIds(LocalDate.now());
    }

    private Doctor getDoctorOrThrow(Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() -> new DoctorNotFoundException(
                        "Doctor with ID " + id + " not found"));
    }
}
