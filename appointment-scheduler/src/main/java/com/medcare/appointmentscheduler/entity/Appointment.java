package com.medcare.appointmentscheduler.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Document(collection = "appointments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Appointment implements LongIdDocument {

    @Id
    private Long id;

    @DBRef
    private Patient patient;

    @Indexed
    private Long patientId;

    @DBRef
    private Doctor doctor;

    @Indexed
    private Long doctorId;

    @DBRef
    private Schedule schedule;

    @Indexed
    private Long scheduleId;

    private LocalDate appointmentDate;

    private LocalTime appointmentTime;

    @Indexed
    private String status;

    private String reason;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public void setPatient(Patient patient) {
        this.patient = patient;
        this.patientId = patient == null ? null : patient.getId();
    }

    public void setDoctor(Doctor doctor) {
        this.doctor = doctor;
        this.doctorId = doctor == null ? null : doctor.getId();
    }

    public void setSchedule(Schedule schedule) {
        this.schedule = schedule;
        this.scheduleId = schedule == null ? null : schedule.getId();
    }
}