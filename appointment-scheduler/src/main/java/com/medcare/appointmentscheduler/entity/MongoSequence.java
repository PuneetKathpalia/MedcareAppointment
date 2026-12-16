package com.medcare.appointmentscheduler.entity;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "mongo_sequences")
@Getter
@Setter
@NoArgsConstructor
public class MongoSequence {

    @Id
    private String id;

    private Long value;
}
