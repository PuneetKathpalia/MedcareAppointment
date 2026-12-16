package com.medcare.appointmentscheduler.repository;

import com.medcare.appointmentscheduler.entity.Patient;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface PatientRepository extends MongoRepository<Patient, Long> {

    Optional<Patient> findByUserId(Long userId);
}
