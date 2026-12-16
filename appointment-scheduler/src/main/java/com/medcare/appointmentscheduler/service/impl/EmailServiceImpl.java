package com.medcare.appointmentscheduler.service.impl;

import com.medcare.appointmentscheduler.service.EmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailServiceImpl implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailServiceImpl.class);

    private final JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String fromEmail;

    public EmailServiceImpl(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Override
    public void sendEmail(String to, String subject, String body) {

        try {

            log.info("========== EMAIL DEBUG ==========");
            log.info("From    : {}", fromEmail);
            log.info("To      : {}", to);
            log.info("Subject : {}", subject);

            SimpleMailMessage message = new SimpleMailMessage();

            message.setFrom(fromEmail);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);

            mailSender.send(message);

            log.info("EMAIL SENT SUCCESSFULLY");
            log.info("=================================");

        } catch (Exception e) {

            log.error("EMAIL SENDING FAILED");
            log.error("Reason: {}", e.getMessage(), e);

        }
    }
}