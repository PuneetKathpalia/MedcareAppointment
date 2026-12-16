package com.medcare.appointmentscheduler.entity;

import com.medcare.appointmentscheduler.enums.Role;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User implements LongIdDocument {

    @Id
    private Long id;

    @Indexed(unique = true)
    private String email;

    private String password;

    private Role role;

    private Boolean enabled;

    private LocalDateTime createdAt;

}
