package com.medcare.appointmentscheduler.repository;

import com.medcare.appointmentscheduler.entity.User;
import com.medcare.appointmentscheduler.enums.Role;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends MongoRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    List<User> findAllByRole(Role role);

}