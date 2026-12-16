import api from "../api/axios";

export const getPatients = () =>
  api.get("/patients");

export const getPatient = (id: number) =>
  api.get(`/patients/${id}`);

export const createPatient = (data: any) =>
  api.post("/patients", data);

export const updatePatient = (id: number, data: any) =>
  api.put(`/patients/${id}`, data);

export const deletePatient = (id: number) =>
  api.delete(`/patients/${id}`);

export const getMyProfile = () =>
  api.get("/patients/me");

export const upsertMyProfile = (data: any) =>
  api.put("/patients/me", data);
