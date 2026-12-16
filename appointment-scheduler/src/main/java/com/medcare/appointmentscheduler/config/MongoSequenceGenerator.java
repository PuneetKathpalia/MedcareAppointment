package com.medcare.appointmentscheduler.config;

import com.medcare.appointmentscheduler.entity.MongoSequence;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Component;

@Component
public class MongoSequenceGenerator {

    private final MongoTemplate mongoTemplate;

    public MongoSequenceGenerator(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    public Long nextId(String collection) {
        MongoSequence sequence = mongoTemplate.findAndModify(
                Query.query(Criteria.where("_id").is(collection + "_sequence")),
                new Update().inc("value", 1L),
                FindAndModifyOptions.options().upsert(true).returnNew(true),
                MongoSequence.class);

        if (sequence == null || sequence.getValue() == null) {
            throw new IllegalStateException("Could not allocate an ID for MongoDB collection " + collection);
        }

        return sequence.getValue();
    }
}
