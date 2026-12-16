package com.medcare.appointmentscheduler.repository;

import com.medcare.appointmentscheduler.entity.Reminder;
import com.medcare.appointmentscheduler.enums.ReminderType;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ReminderRepository extends MongoRepository<Reminder, Long> {
    boolean existsByAppointmentIdAndReminderType(Long appointmentId, ReminderType reminderType);
    void deleteByAppointmentIdAndReminderType(Long appointmentId, ReminderType reminderType);
    void deleteByAppointmentId(Long appointmentId);
}
