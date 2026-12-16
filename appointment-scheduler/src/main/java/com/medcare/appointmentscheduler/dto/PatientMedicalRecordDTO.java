package com.medcare.appointmentscheduler.dto;

import lombok.*;

import java.time.LocalDate;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PatientMedicalRecordDTO {

    private Long patientId;

    private String bloodGroup;

    private List<String> allergies;

    private List<String> medicalConditions;

    private List<String> currentMedications;

    private LocalDate lastVisit;

    private String notes;

}
