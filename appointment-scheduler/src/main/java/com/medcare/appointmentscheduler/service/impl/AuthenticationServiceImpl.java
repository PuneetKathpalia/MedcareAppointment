package com.medcare.appointmentscheduler.service.impl;

import com.medcare.appointmentscheduler.auth.dto.AuthResponseDTO;
import com.medcare.appointmentscheduler.auth.dto.LoginRequestDTO;
import com.medcare.appointmentscheduler.auth.dto.RegisterRequestDTO;
import com.medcare.appointmentscheduler.dto.ReceptionistResponseDTO;
import com.medcare.appointmentscheduler.entity.User;
import com.medcare.appointmentscheduler.enums.Role;
import com.medcare.appointmentscheduler.repository.UserRepository;
import com.medcare.appointmentscheduler.service.AuthenticationService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.medcare.appointmentscheduler.util.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AuthenticationServiceImpl implements AuthenticationService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;


    public AuthenticationServiceImpl(UserRepository userRepository,
                                     PasswordEncoder passwordEncoder,
                                     JwtService jwtService,
                                     AuthenticationManager authenticationManager) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @Override
    public AuthResponseDTO register(RegisterRequestDTO request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already registered.");
        }

        User user = new User();

        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.PATIENT);
        user.setEnabled(true);
        user.setCreatedAt(LocalDateTime.now());

        userRepository.save(user);

        return AuthResponseDTO.builder()
                .message("Registration Successful")
                .role(user.getRole().name())
                .build();
    }

    @Override
    public AuthResponseDTO login(LoginRequestDTO request) {

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        String token = jwtService.generateToken(user.getEmail());

        return AuthResponseDTO.builder()
                .token(token)
                .message("Login Successful")
                .role(user.getRole().name())
                .build();
    }

    @Override
    public AuthResponseDTO createReceptionist(RegisterRequestDTO request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException(
                    "An account with email " + request.getEmail() + " already exists.");
        }

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.RECEPTIONIST);
        user.setEnabled(true);
        user.setCreatedAt(LocalDateTime.now());

        userRepository.save(user);

        return AuthResponseDTO.builder()
                .message("Receptionist account created successfully.")
                .role(user.getRole().name())
                .build();
    }

    @Override
    public List<ReceptionistResponseDTO> getReceptionists() {
        return userRepository.findAllByRole(Role.RECEPTIONIST)
                .stream()
                .map(u -> ReceptionistResponseDTO.builder()
                        .id(u.getId())
                        .email(u.getEmail())
                        .createdAt(u.getCreatedAt())
                        .build())
                .toList();
    }
}
