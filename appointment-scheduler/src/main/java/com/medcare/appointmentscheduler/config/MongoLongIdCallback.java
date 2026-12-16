package com.medcare.appointmentscheduler.config;

import com.medcare.appointmentscheduler.entity.LongIdDocument;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.mongodb.core.mapping.event.BeforeConvertCallback;
import org.springframework.stereotype.Component;

@Component
public class MongoLongIdCallback implements BeforeConvertCallback<Object> {

    private final MongoSequenceGenerator sequenceGenerator;

    public MongoLongIdCallback(@Lazy MongoSequenceGenerator sequenceGenerator) {
        this.sequenceGenerator = sequenceGenerator;
    }

    @Override
    public Object onBeforeConvert(Object entity, String collection) {
        if (entity instanceof LongIdDocument document && document.getId() == null) {
            document.setId(sequenceGenerator.nextId(collection));
        }
        return entity;
    }
}
