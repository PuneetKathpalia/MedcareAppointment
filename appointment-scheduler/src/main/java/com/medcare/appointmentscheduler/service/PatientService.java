package com.medcare.appointmentscheduler.service;

import com.medcare.appointmentscheduler.dto.MyProfileRequestDTO;
import com.medcare.appointmentscheduler.dto.PatientRequestDTO;
import com.medcare.appointmentscheduler.dto.PatientResponseDTO;

import java.util.List;

public interface PatientService {

    // ADMIN - Create patient
    PatientResponseDTO createPatient(PatientRequestDTO request);

    // ADMIN - Get patient by ID
    PatientResponseDTO getPatientById(Long id);

    // ADMIN - Get all patients
    List<PatientResponseDTO> getAllPatients();

    // ADMIN - Update patient
    PatientResponseDTO updatePatient(
            Long id,
            PatientRequestDTO request
    );

    // ADMIN - Delete patient
    void deletePatient(Long id);

    // PATIENT - Get own profile
    PatientResponseDTO getMyProfile(String email);

    // PATIENT - Create or update own profile
    PatientResponseDTO createOrUpdateMyProfile(
            String email,
            MyProfileRequestDTO request
    );
}