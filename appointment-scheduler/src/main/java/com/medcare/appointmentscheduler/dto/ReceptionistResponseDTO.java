package com.medcare.appointmentscheduler.dto;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReceptionistResponseDTO {

    private Long id;

    private String email;

    private LocalDateTime createdAt;

}
