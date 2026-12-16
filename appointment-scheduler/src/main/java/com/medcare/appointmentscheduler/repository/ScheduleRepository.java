package com.medcare.appointmentscheduler.repository;

import com.medcare.appointmentscheduler.entity.Schedule;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.time.LocalDate;
import java.util.List;

public interface ScheduleRepository extends MongoRepository<Schedule, Long> {

    List<Schedule> findByDoctorId(Long doctorId);

    List<Schedule> findByDoctorIdAndAvailableDate(
            Long doctorId,
            LocalDate availableDate
    );

    @Query(value = "{ 'available': true, 'availableDate': { '$gte': ?0 } }",
            fields = "{ 'doctorId': 1, '_id': 0 }")
    List<Schedule> findAvailableSchedulesOnOrAfter(LocalDate today);

    default List<Long> findAvailableDoctorIds(LocalDate today) {
        return findAvailableSchedulesOnOrAfter(today).stream()
                .map(Schedule::getDoctorId)
                .filter(java.util.Objects::nonNull)
                .distinct()
                .toList();
    }
}
