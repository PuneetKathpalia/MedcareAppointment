package com.medcare.appointmentscheduler.service;

import com.medcare.appointmentscheduler.dto.PatientMedicalRecordDTO;

public interface EhrService {

    // Retrieve a patient's medical record from the EHR system.
    // In production this would call an external EHR REST API.
    PatientMedicalRecordDTO getPatientRecord(Long patientId);

}
