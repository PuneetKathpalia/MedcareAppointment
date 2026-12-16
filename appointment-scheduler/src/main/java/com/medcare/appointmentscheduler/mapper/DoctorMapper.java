package com.medcare.appointmentscheduler.mapper;

import com.medcare.appointmentscheduler.dto.DoctorRequestDTO;
import com.medcare.appointmentscheduler.dto.DoctorResponseDTO;
import com.medcare.appointmentscheduler.entity.Doctor;

import java.time.LocalDateTime;

public class DoctorMapper {

    public static Doctor toEntity(DoctorRequestDTO dto) {

        Doctor doctor = new Doctor();

        doctor.setFirstName(dto.getFirstName());
        doctor.setLastName(dto.getLastName());
        doctor.setEmail(dto.getEmail());
        doctor.setPhone(dto.getPhone());
        doctor.setSpecialization(dto.getSpecialization());
        doctor.setExperience(dto.getExperience());
        doctor.setWorkingStartTime(dto.getWorkingStartTime());
        doctor.setWorkingEndTime(dto.getWorkingEndTime());

        doctor.setCreatedAt(LocalDateTime.now());
        doctor.setUpdatedAt(LocalDateTime.now());

        return doctor;
    }
    public static void updateEntity(Doctor doctor, DoctorRequestDTO dto) {

        doctor.setFirstName(dto.getFirstName());
        doctor.setLastName(dto.getLastName());
        doctor.setEmail(dto.getEmail());
        doctor.setPhone(dto.getPhone());
        doctor.setSpecialization(dto.getSpecialization());
        doctor.setExperience(dto.getExperience());
        doctor.setWorkingStartTime(dto.getWorkingStartTime());
        doctor.setWorkingEndTime(dto.getWorkingEndTime());

        doctor.setUpdatedAt(LocalDateTime.now());
    }

    public static DoctorResponseDTO toResponseDTO(Doctor doctor) {

        return DoctorResponseDTO.builder()
                .id(doctor.getId())
                .firstName(doctor.getFirstName())
                .lastName(doctor.getLastName())
                .specialization(doctor.getSpecialization())
                .email(doctor.getEmail())
                .phone(doctor.getPhone())
                .experience(doctor.getExperience())
                .workingStartTime(doctor.getWorkingStartTime())
                .workingEndTime(doctor.getWorkingEndTime())
                .build();
    }
}