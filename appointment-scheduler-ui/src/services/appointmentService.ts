import api from "../api/axios";
import type {
  Appointment,
  AppointmentRequest,
  AppointmentStatusUpdate,
  RescheduleRequest,
} from "../types/appointment";

export const getAppointments = () =>
  api.get<Appointment[]>("/appointments");

export const getMyPatientAppointments = () =>
  api.get<Appointment[]>("/appointments/mine");

export const getMyDoctorAppointments = () =>
  api.get<Appointment[]>("/appointments/my-patients");

export const getAppointment = (id: number) =>
  api.get<Appointment>(`/appointments/${id}`);

export const createAppointment = (data: AppointmentRequest) =>
  api.post<Appointment>("/appointments", data);

export const updateAppointment = (id: number, data: AppointmentStatusUpdate) =>
  api.put<Appointment>(`/appointments/${id}`, data);

export const cancelAppointment = (id: number) =>
  api.put<Appointment>(`/appointments/${id}/cancel`);

export const rescheduleAppointment = (id: number, data: RescheduleRequest) =>
  api.put<Appointment>(`/appointments/${id}/reschedule`, data);

export const deleteAppointment = (id: number) =>
  api.delete(`/appointments/${id}`);

export const getBookedSlots = (doctorId: number, date: string) =>
  api.get<string[]>("/appointments/booked-slots", { params: { doctorId, date } });
