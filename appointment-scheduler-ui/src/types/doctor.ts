export type Doctor = {
  id: number;
  firstName: string;
  lastName: string;
  specialization: string;
  email: string;
  phone: string;
  experience: number;
  workingStartTime: string;
  workingEndTime: string;
  accountCreated?: boolean;
};

export type DoctorRequest = {
  firstName: string;
  lastName: string;
  specialization: string;
  email: string;
  phone: string;
  experience: number;
  workingStartTime: string;
  workingEndTime: string;
};