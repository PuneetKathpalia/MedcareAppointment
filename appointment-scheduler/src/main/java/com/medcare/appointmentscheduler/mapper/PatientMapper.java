package com.medcare.appointmentscheduler.mapper;

import com.medcare.appointmentscheduler.dto.PatientRequestDTO;
import com.medcare.appointmentscheduler.dto.PatientResponseDTO;
import com.medcare.appointmentscheduler.entity.Patient;

import java.time.LocalDateTime;

public class PatientMapper {

    public static Patient toEntity(PatientRequestDTO dto) {

        Patient patient = new Patient();

        patient.setFirstName(dto.getFirstName());
        patient.setLastName(dto.getLastName());
        patient.setEmail(dto.getEmail());
        patient.setPhone(dto.getPhone());
        patient.setGender(dto.getGender());
        patient.setDateOfBirth(dto.getDateOfBirth());
        patient.setMedicalHistory(dto.getMedicalHistory());

        patient.setCreatedAt(LocalDateTime.now());
        patient.setUpdatedAt(LocalDateTime.now());

        return patient;
    }

    public static void updateEntity(Patient patient, PatientRequestDTO dto) {

        patient.setFirstName(dto.getFirstName());
        patient.setLastName(dto.getLastName());
        patient.setEmail(dto.getEmail());
        patient.setPhone(dto.getPhone());
        patient.setGender(dto.getGender());
        patient.setDateOfBirth(dto.getDateOfBirth());
        patient.setMedicalHistory(dto.getMedicalHistory());

        patient.setUpdatedAt(LocalDateTime.now());

    }

    public static PatientResponseDTO toResponseDTO(Patient patient) {

        return PatientResponseDTO.builder()
                .id(patient.getId())
                .firstName(patient.getFirstName())
                .lastName(patient.getLastName())
                .email(patient.getEmail())
                .phone(patient.getPhone())
                .gender(patient.getGender())
                .dateOfBirth(patient.getDateOfBirth())
                .medicalHistory(patient.getMedicalHistory())
                .build();
    }
}