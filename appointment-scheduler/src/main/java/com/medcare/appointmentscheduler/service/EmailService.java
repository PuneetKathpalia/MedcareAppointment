package com.medcare.appointmentscheduler.service;

public interface EmailService {

    void sendEmail(String to, String subject, String body);
}