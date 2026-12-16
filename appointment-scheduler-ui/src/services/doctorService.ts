import api from "../api/axios";

export const getDoctors = () => api.get("/doctors");

export const getDoctor = (id: number) =>
  api.get(`/doctors/${id}`);

export const createDoctor = (data: any) =>
  api.post("/doctors", data);

export const updateDoctor = (id: number, data: any) =>
  api.put(`/doctors/${id}`, data);

export const deleteDoctor = (id: number) =>
  api.delete(`/doctors/${id}`);

export const getAvailableDoctorIds = () =>
  api.get<number[]>("/doctors/available");