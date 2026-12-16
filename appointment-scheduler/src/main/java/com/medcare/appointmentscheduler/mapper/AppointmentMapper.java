package com.medcare.appointmentscheduler.mapper;

import com.medcare.appointmentscheduler.dto.AppointmentRequestDTO;
import com.medcare.appointmentscheduler.dto.AppointmentResponseDTO;
import com.medcare.appointmentscheduler.entity.Appointment;
import com.medcare.appointmentscheduler.entity.Doctor;
import com.medcare.appointmentscheduler.entity.Patient;
import com.medcare.appointmentscheduler.entity.Schedule;

import java.time.LocalDateTime;

public class AppointmentMapper {

    public static Appointment toEntity(AppointmentRequestDTO dto) {

        Appointment appointment = new Appointment();

        appointment.setAppointmentDate(dto.getAppointmentDate());
        appointment.setAppointmentTime(dto.getAppointmentTime());
        appointment.setStatus(dto.getStatus());
        appointment.setReason(dto.getReason());

        appointment.setCreatedAt(LocalDateTime.now());
        appointment.setUpdatedAt(LocalDateTime.now());

        return appointment;
    }
    public static AppointmentResponseDTO toResponseDTO(Appointment appointment) {

        return AppointmentResponseDTO.builder()
                .id(appointment.getId())

                .patientId(appointment.getPatient().getId())
                .patientName(
                        appointment.getPatient().getFirstName() + " " +
                                appointment.getPatient().getLastName())

                .doctorId(appointment.getDoctor().getId())
                .doctorName(
                        appointment.getDoctor().getFirstName() + " " +
                                appointment.getDoctor().getLastName())

                .scheduleId(appointment.getSchedule().getId())

                .appointmentDate(appointment.getAppointmentDate())
                .appointmentTime(appointment.getAppointmentTime())

                .status(appointment.getStatus())
                .reason(appointment.getReason())

                .build();
    }
}