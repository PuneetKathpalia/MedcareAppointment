package com.medcare.appointmentscheduler.service.impl;

import com.medcare.appointmentscheduler.dto.MyProfileRequestDTO;
import com.medcare.appointmentscheduler.dto.PatientRequestDTO;
import com.medcare.appointmentscheduler.dto.PatientResponseDTO;
import com.medcare.appointmentscheduler.entity.Patient;
import com.medcare.appointmentscheduler.entity.User;
import com.medcare.appointmentscheduler.exception.PatientNotFoundException;
import com.medcare.appointmentscheduler.mapper.PatientMapper;
import com.medcare.appointmentscheduler.repository.AppointmentRepository;
import com.medcare.appointmentscheduler.repository.PatientRepository;
import com.medcare.appointmentscheduler.repository.UserRepository;
import com.medcare.appointmentscheduler.service.PatientService;

import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PatientServiceImpl implements PatientService {

    private final PatientRepository patientRepository;
    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;

    public PatientServiceImpl(
            PatientRepository patientRepository,
            UserRepository userRepository,
            AppointmentRepository appointmentRepository) {
        this.patientRepository = patientRepository;
        this.userRepository = userRepository;
        this.appointmentRepository = appointmentRepository;
    }

    @Override
    public PatientResponseDTO createPatient(PatientRequestDTO request) {
        Patient patient = PatientMapper.toEntity(request);
        return PatientMapper.toResponseDTO(patientRepository.save(patient));
    }

    @Override
    public PatientResponseDTO getPatientById(Long id) {
        return PatientMapper.toResponseDTO(getPatientOrThrow(id));
    }

    @Override
    public List<PatientResponseDTO> getAllPatients() {
        return patientRepository.findAll()
                .stream()
                .map(PatientMapper::toResponseDTO)
                .toList();
    }

    @Override
    public PatientResponseDTO updatePatient(Long id, PatientRequestDTO request) {
        Patient patient = getPatientOrThrow(id);
        PatientMapper.updateEntity(patient, request);
        return PatientMapper.toResponseDTO(patientRepository.save(patient));
    }

    @Override
    public void deletePatient(Long id) {
        getPatientOrThrow(id);

        if (appointmentRepository.existsByPatientId(id)) {
            throw new IllegalArgumentException(
                    "Patient cannot be deleted because appointment records are linked to this patient.");
        }

        patientRepository.deleteById(id);
    }

    @Override
    public PatientResponseDTO getMyProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));

        Patient patient = patientRepository.findByUserId(user.getId())
                .orElseThrow(() -> new PatientNotFoundException("Patient profile not found"));

        return PatientMapper.toResponseDTO(patient);
    }

    @Override
    public PatientResponseDTO createOrUpdateMyProfile(String email, MyProfileRequestDTO request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));

        // Use existing profile if it exists, otherwise create a new one
        Patient patient = patientRepository.findByUserId(user.getId())
                .orElseGet(Patient::new);

        patient.setUser(user);
        patient.setEmail(user.getEmail());  // email always comes from the login account
        patient.setFirstName(request.getFirstName());
        patient.setLastName(request.getLastName());
        patient.setPhone(request.getPhone());
        patient.setGender(request.getGender());
        patient.setDateOfBirth(request.getDateOfBirth());
        patient.setMedicalHistory(request.getMedicalHistory());

        if (patient.getId() == null) {
            patient.setCreatedAt(LocalDateTime.now());
        }
        patient.setUpdatedAt(LocalDateTime.now());

        return PatientMapper.toResponseDTO(patientRepository.save(patient));
    }

    private Patient getPatientOrThrow(Long id) {
        return patientRepository.findById(id)
                .orElseThrow(() -> new PatientNotFoundException("Patient with ID " + id + " not found"));
    }
}
