package com.medcare.appointmentscheduler.repository;

import com.medcare.appointmentscheduler.entity.Doctor;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface DoctorRepository extends MongoRepository<Doctor, Long> {

    boolean existsByEmail(String email);

    Optional<Doctor> findByEmail(String email);
}
