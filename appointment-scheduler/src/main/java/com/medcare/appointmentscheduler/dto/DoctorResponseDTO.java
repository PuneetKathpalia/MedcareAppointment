package com.medcare.appointmentscheduler.dto;

import lombok.*;

import java.time.LocalTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DoctorResponseDTO {

    private Long id;

    // True only when createDoctor() also created a new User login account
    private boolean accountCreated;

    private String firstName;

    private String lastName;

    private String specialization;

    private String email;

    private String phone;

    private Integer experience;

    private LocalTime workingStartTime;

    private LocalTime workingEndTime;
}