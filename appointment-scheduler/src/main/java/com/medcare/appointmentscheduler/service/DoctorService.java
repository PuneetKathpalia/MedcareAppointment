package com.medcare.appointmentscheduler.service;

import com.medcare.appointmentscheduler.dto.DoctorRequestDTO;
import com.medcare.appointmentscheduler.dto.DoctorResponseDTO;

import java.util.List;

public interface DoctorService {

    DoctorResponseDTO createDoctor(DoctorRequestDTO request);

    DoctorResponseDTO getDoctorById(Long id);

    List<DoctorResponseDTO> getAllDoctors();

    DoctorResponseDTO updateDoctor(Long id, DoctorRequestDTO request);

    void deleteDoctor(Long id);

    List<Long> getAvailableDoctorIds();
}
