export interface Appointment {
  id: number;
  patientId: number;
  patientName: string;
  doctorId: number;
  doctorName: string;
  scheduleId: number;
  appointmentDate: string;
  appointmentTime: string;
  status: string;
  reason: string;
}

export interface AppointmentRequest {
  patientId: number;
  doctorId: number;
  scheduleId: number;
  appointmentDate: string;
  appointmentTime: string;
  status: string;
  reason: string;
}

export interface AppointmentStatusUpdate {
  status: string;
  reason: string;
}

export interface RescheduleRequest {
  scheduleId: number;
  appointmentDate: string;
  appointmentTime: string;
  reason?: string;
}