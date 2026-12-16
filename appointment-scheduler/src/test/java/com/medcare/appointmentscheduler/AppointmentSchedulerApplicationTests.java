package com.medcare.appointmentscheduler;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {
		"spring.data.mongodb.uri=mongodb://localhost:27017/appointment_scheduler_test",
		"spring.data.mongodb.auto-index-creation=false",
		"jwt.secret=test-only-signing-key-for-context-loads"
})
class AppointmentSchedulerApplicationTests {

	@Test
	void contextLoads() {
	}

}
