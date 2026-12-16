package com.medcare.appointmentscheduler.service.impl;

import com.medcare.appointmentscheduler.dto.PatientMedicalRecordDTO;
import com.medcare.appointmentscheduler.exception.PatientNotFoundException;
import com.medcare.appointmentscheduler.service.EhrService;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class MockEhrServiceImpl implements EhrService {

    // In production, replace this map with an HTTP call to the real EHR system.
    private static final Map<Long, PatientMedicalRecordDTO> RECORDS = new HashMap<>();

    static {
        RECORDS.put(1L, PatientMedicalRecordDTO.builder()
                .patientId(1L)
                .bloodGroup("B+")
                .allergies(List.of("Penicillin"))
                .medicalConditions(List.of("Diabetes", "Hypertension"))
                .currentMedications(List.of("Metformin 500mg"))
                .lastVisit(LocalDate.of(2026, 6, 20))
                .notes("Patient should avoid excessive sugar intake.")
                .build());

        RECORDS.put(2L, PatientMedicalRecordDTO.builder()
                .patientId(2L)
                .bloodGroup("A+")
                .allergies(List.of("Dust", "Pollen"))
                .medicalConditions(List.of("Asthma"))
                .currentMedications(List.of("Salbutamol inhaler"))
                .lastVisit(LocalDate.of(2026, 5, 15))
                .notes("Patient should carry inhaler at all times.")
                .build());

        RECORDS.put(3L, PatientMedicalRecordDTO.builder()
                .patientId(3L)
                .bloodGroup("O-")
                .allergies(List.of("None known"))
                .medicalConditions(List.of("Hypothyroidism"))
                .currentMedications(List.of("Levothyroxine 50mcg"))
                .lastVisit(LocalDate.of(2026, 4, 10))
                .notes("Thyroid levels stable. Annual monitoring recommended.")
                .build());

        RECORDS.put(4L, PatientMedicalRecordDTO.builder()
                .patientId(4L)
                .bloodGroup("AB+")
                .allergies(List.of("Aspirin", "Ibuprofen"))
                .medicalConditions(List.of("Chronic Migraine"))
                .currentMedications(List.of("Sumatriptan 50mg"))
                .lastVisit(LocalDate.of(2026, 3, 5))
                .notes("Avoid NSAID-based pain relief. Triggers: stress and bright light.")
                .build());

        RECORDS.put(5L, PatientMedicalRecordDTO.builder()
                .patientId(5L)
                .bloodGroup("O+")
                .allergies(List.of("Sulfonamides"))
                .medicalConditions(List.of("Anxiety Disorder"))
                .currentMedications(List.of("Sertraline 50mg"))
                .lastVisit(LocalDate.of(2026, 6, 1))
                .notes("Patient is responding well to current medication. Follow-up in 3 months.")
                .build());
    }

    @Override
    public PatientMedicalRecordDTO getPatientRecord(Long patientId) {
        PatientMedicalRecordDTO record = RECORDS.get(patientId);
        if (record == null) {
            throw new PatientNotFoundException(
                    "No EHR record found for patient ID " + patientId);
        }
        return record;
    }

}
