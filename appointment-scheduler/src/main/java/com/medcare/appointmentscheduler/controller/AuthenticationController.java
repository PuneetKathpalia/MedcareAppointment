package com.medcare.appointmentscheduler.controller;

import com.medcare.appointmentscheduler.auth.dto.AuthResponseDTO;
import com.medcare.appointmentscheduler.auth.dto.LoginRequestDTO;
import com.medcare.appointmentscheduler.auth.dto.RegisterRequestDTO;
import com.medcare.appointmentscheduler.dto.ReceptionistResponseDTO;
import com.medcare.appointmentscheduler.service.AuthenticationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
public class AuthenticationController {

    private final AuthenticationService authenticationService;

    public AuthenticationController(AuthenticationService authenticationService) {
        this.authenticationService = authenticationService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponseDTO register(
            @Valid @RequestBody RegisterRequestDTO request) {

        return authenticationService.register(request);
    }

    @PostMapping("/login")
    public AuthResponseDTO login(
            @Valid @RequestBody LoginRequestDTO request) {

        return authenticationService.login(request);
    }

    // Admin-only endpoint to create a receptionist account
    @PostMapping("/create-receptionist")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public AuthResponseDTO createReceptionist(
            @Valid @RequestBody RegisterRequestDTO request) {

        return authenticationService.createReceptionist(request);
    }

    // Admin-only endpoint to list all receptionist accounts
    @GetMapping("/receptionists")
    @PreAuthorize("hasRole('ADMIN')")
    public List<ReceptionistResponseDTO> getReceptionists() {
        return authenticationService.getReceptionists();
    }
}
