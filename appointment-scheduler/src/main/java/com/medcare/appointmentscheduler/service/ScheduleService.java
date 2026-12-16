package com.medcare.appointmentscheduler.service;

import com.medcare.appointmentscheduler.dto.BulkScheduleRequestDTO;
import com.medcare.appointmentscheduler.dto.ScheduleRequestDTO;
import com.medcare.appointmentscheduler.dto.ScheduleResponseDTO;

import java.util.List;

public interface ScheduleService {

    // callerEmail is used to verify that a DOCTOR can only create their own schedule
    ScheduleResponseDTO createSchedule(ScheduleRequestDTO request, String callerEmail);

    // Creates one schedule per qualifying day in the date range (max 7 days)
    List<ScheduleResponseDTO> createBulkSchedules(BulkScheduleRequestDTO request, String callerEmail);

    ScheduleResponseDTO getScheduleById(Long id);

    List<ScheduleResponseDTO> getAllSchedules();

    List<ScheduleResponseDTO> getSchedulesByDoctor(Long doctorId);

    // callerEmail is used to verify that a DOCTOR can only update their own schedule
    ScheduleResponseDTO updateSchedule(Long id, ScheduleRequestDTO request, String callerEmail);

    // callerEmail is used to verify that a DOCTOR can only delete their own schedule
    void deleteSchedule(Long id, String callerEmail);
}
