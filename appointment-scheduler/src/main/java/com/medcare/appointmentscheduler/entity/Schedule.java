package com.medcare.appointmentscheduler.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Document(collection = "schedules")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Schedule implements LongIdDocument {

    @Id
    private Long id;

    @DBRef
    private Doctor doctor;

    @Indexed
    private Long doctorId;

    @Indexed
    private LocalDate availableDate;

    private LocalTime startTime;

    private LocalTime endTime;

    private Boolean available;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public void setDoctor(Doctor doctor) {
        this.doctor = doctor;
        this.doctorId = doctor == null ? null : doctor.getId();
    }
}