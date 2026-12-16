package com.medcare.appointmentscheduler.config;

import com.medcare.appointmentscheduler.entity.User;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

class MongoLongIdCallbackTest {

    @Test
    void assignsIdToNewDocumentAndPreservesExistingId() {
        MongoSequenceGenerator sequenceGenerator = mock(MongoSequenceGenerator.class);
        MongoLongIdCallback callback = new MongoLongIdCallback(sequenceGenerator);
        User user = new User();
        when(sequenceGenerator.nextId("users")).thenReturn(17L);

        callback.onBeforeConvert(user, "users");

        assertThat(user.getId()).isEqualTo(17L);
        verify(sequenceGenerator).nextId("users");

        callback.onBeforeConvert(user, "users");

        assertThat(user.getId()).isEqualTo(17L);
        verifyNoMoreInteractions(sequenceGenerator);
    }
}
