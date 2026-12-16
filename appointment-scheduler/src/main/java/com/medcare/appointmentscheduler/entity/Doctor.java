package com.medcare.appointmentscheduler.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.time.LocalTime;

@Document(collection = "doctors")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Doctor implements LongIdDocument {

    @Id
    private Long id;

    private String firstName;

    private String lastName;

    @Indexed(unique = true)
    private String email;

    private String phone;

    private String specialization;

    private Integer experience;

    private LocalTime workingStartTime;

    private LocalTime workingEndTime;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}