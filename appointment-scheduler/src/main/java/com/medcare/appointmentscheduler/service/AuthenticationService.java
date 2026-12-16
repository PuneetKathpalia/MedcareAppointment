package com.medcare.appointmentscheduler.service;

import com.medcare.appointmentscheduler.auth.dto.AuthResponseDTO;
import com.medcare.appointmentscheduler.auth.dto.LoginRequestDTO;
import com.medcare.appointmentscheduler.auth.dto.RegisterRequestDTO;
import com.medcare.appointmentscheduler.dto.ReceptionistResponseDTO;

import java.util.List;

public interface AuthenticationService {

    AuthResponseDTO register(RegisterRequestDTO request);

    AuthResponseDTO login(LoginRequestDTO request);

    AuthResponseDTO createReceptionist(RegisterRequestDTO request);

    List<ReceptionistResponseDTO> getReceptionists();
}
