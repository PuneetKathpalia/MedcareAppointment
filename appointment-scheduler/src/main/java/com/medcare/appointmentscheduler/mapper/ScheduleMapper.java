package com.medcare.appointmentscheduler.mapper;

import com.medcare.appointmentscheduler.dto.ScheduleRequestDTO;
import com.medcare.appointmentscheduler.dto.ScheduleResponseDTO;
import com.medcare.appointmentscheduler.entity.Schedule;

import java.time.LocalDateTime;

public class ScheduleMapper {

    public static Schedule toEntity(ScheduleRequestDTO dto) {

        Schedule schedule = new Schedule();

        schedule.setAvailableDate(dto.getAvailableDate());
        schedule.setStartTime(dto.getStartTime());
        schedule.setEndTime(dto.getEndTime());
        schedule.setAvailable(dto.getAvailable());

        schedule.setCreatedAt(LocalDateTime.now());
        schedule.setUpdatedAt(LocalDateTime.now());

        return schedule;
    }

    public static void updateEntity(
            Schedule schedule,
            ScheduleRequestDTO dto) {

        schedule.setAvailableDate(dto.getAvailableDate());
        schedule.setStartTime(dto.getStartTime());
        schedule.setEndTime(dto.getEndTime());
        schedule.setAvailable(dto.getAvailable());

        schedule.setUpdatedAt(LocalDateTime.now());
    }

    public static ScheduleResponseDTO toResponseDTO(Schedule schedule){

        return ScheduleResponseDTO.builder()
                .id(schedule.getId())
                .doctorId(schedule.getDoctor().getId())
                .doctorName(schedule.getDoctor().getFirstName()+" "+schedule.getDoctor().getLastName())
                .availableDate(schedule.getAvailableDate())
                .startTime(schedule.getStartTime())
                .endTime(schedule.getEndTime())
                .available(schedule.getAvailable())
                .build();

    }

}