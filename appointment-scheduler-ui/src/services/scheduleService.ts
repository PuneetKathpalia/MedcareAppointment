import api from "../api/axios";
import type { BulkScheduleRequest, ScheduleRequest } from "../types/schedule";

export const getSchedules = () =>
  api.get("/schedules");

export const getSchedule = (id: number) =>
  api.get(`/schedules/${id}`);

export const getSchedulesByDoctor = (doctorId: number) =>
  api.get(`/schedules/doctor/${doctorId}`);

export const createSchedule = (data: ScheduleRequest) =>
  api.post("/schedules", data);

export const updateSchedule = (
  id: number,
  data: ScheduleRequest
) =>
  api.put(`/schedules/${id}`, data);

export const deleteSchedule = (id: number) =>
  api.delete(`/schedules/${id}`);

export const createBulkSchedules = (data: BulkScheduleRequest) =>
  api.post("/schedules/bulk", data);