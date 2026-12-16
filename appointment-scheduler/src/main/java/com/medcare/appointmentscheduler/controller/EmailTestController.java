package com.medcare.appointmentscheduler.controller;

import com.medcare.appointmentscheduler.service.EmailService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * A simple endpoint that lets an ADMIN verify that Gmail SMTP is working.
 *
 * Restricted to ADMIN only — this endpoint should never be publicly accessible
 * because it can send emails to any address.
 */
@RestController
@RequestMapping("/api/test-email")
public class EmailTestController {

    private final EmailService emailService;

    public EmailTestController(EmailService emailService) {
        this.emailService = emailService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> sendTestEmail(@RequestParam String email) {

        emailService.sendEmail(
                email,
                "MedCare – SMTP Test",
                """
                Hello,

                This is a test email from the MedCare Appointment Scheduler.

                Your Gmail SMTP configuration is working correctly.

                Regards,
                MedCare Clinics
                """
        );

        return ResponseEntity.ok("Test email sent to " + email);
    }
}