package com.medcare.appointmentscheduler.controller;

import com.medcare.appointmentscheduler.dto.PatientMedicalRecordDTO;
import com.medcare.appointmentscheduler.service.EhrService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ehr")
public class EhrController {

    private final EhrService ehrService;

    public EhrController(EhrService ehrService) {
        this.ehrService = ehrService;
    }

    @GetMapping("/patient/{patientId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR')")
    public PatientMedicalRecordDTO getPatientRecord(@PathVariable Long patientId) {
        return ehrService.getPatientRecord(patientId);
    }

}
