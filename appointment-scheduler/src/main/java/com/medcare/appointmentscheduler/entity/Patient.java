package com.medcare.appointmentscheduler.entity;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalDateTime;


@Document(collection = "patients")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Patient implements LongIdDocument {

    @Id
    private Long id;

    @DBRef
    private User user;

    @Indexed
    private Long userId;

    private String firstName;

    private String lastName;

    private String email;

    private String phone;

    private String gender;

    private LocalDate dateOfBirth;

    private String medicalHistory;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public void setUser(User user) {
        this.user = user;
        this.userId = user == null ? null : user.getId();
    }
}