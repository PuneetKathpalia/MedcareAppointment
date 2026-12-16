import api from "../api/axios";

export const login = (data: {
  email: string;
  password: string;
}) => {
  return api.post("/auth/login", data);
};

export const register = (data: any) => {
  return api.post("/auth/register", data);
};

export const createReceptionist = (data: { email: string; password: string }) =>
  api.post("/auth/create-receptionist", data);

export const getReceptionists = () => api.get("/auth/receptionists");