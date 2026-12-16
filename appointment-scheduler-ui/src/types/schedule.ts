export type Schedule = {
  id: number;
  doctorId: number;
  doctorName: string;
  availableDate: string;
  startTime: string;
  endTime: string;
  available: boolean;
};

export type ScheduleRequest = {
  doctorId: number;
  availableDate: string;
  startTime: string;
  endTime: string;
  available: boolean;
};

export type BulkScheduleRequest = {
  doctorId: number;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  selectedDays: number[];
};