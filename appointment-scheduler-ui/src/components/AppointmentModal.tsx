import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

import { createAppointment, getBookedSlots } from "../services/appointmentService";
import { getMyProfile, getPatients } from "../services/patientService";
import { getDoctors } from "../services/doctorService";
import { getSchedulesByDoctor } from "../services/scheduleService";
import { getApiErrorMessage } from "../utils/apiError";

import type { Patient } from "../types/patient";
import type { Doctor } from "../types/doctor";
import type { Schedule } from "../types/schedule";

type TimeSlot = {
  time: string;
  scheduleId: number;
};

type Props = {
  closeModal: () => void;
  refreshAppointments: () => void;
  preselectedDoctorId?: number;
};

// Generates 30-minute time slots between startTime and endTime (exclusive of endTime).
function generateTimeSlots(startTime: string, endTime: string): string[] {
  const slots: string[] = [];
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);

  let current = sh * 60 + sm;
  const end = eh * 60 + em;

  while (current < end) {
    const h = Math.floor(current / 60);
    const m = current % 60;
    slots.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    current += 30;
  }

  return slots;
}

function formatDate(dateStr: string): string {
  const [y, mo, d] = dateStr.split("-").map(Number);
  return new Date(y, mo - 1, d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const displayH = h % 12 || 12;
  return `${displayH}:${String(m).padStart(2, "0")} ${ampm}`;
}

function AppointmentModal({ closeModal, refreshAppointments, preselectedDoctorId }: Props) {
  const { role } = useAuth();
  const isPatient = role === "PATIENT";

  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);

  const [loadingSchedules, setLoadingSchedules] = useState(false);
  const [saving, setSaving] = useState(false);
  const [profileMissing, setProfileMissing] = useState(false);
  const [bookedSlots, setBookedSlots] = useState<Set<string>>(new Set());

  const [myPatientId, setMyPatientId] = useState<number>(0);
  const [selectedPatientId, setSelectedPatientId] = useState<number>(0);
  const [selectedDoctorId, setSelectedDoctorId] = useState<number>(preselectedDoctorId ?? 0);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [reason, setReason] = useState<string>("");
  const [status, setStatus] = useState<string>("BOOKED");

  const availableDates = Array.from(new Set(schedules.map((s) => s.availableDate))).sort();
  const selectedDoctor = doctors.find((d) => d.id === selectedDoctorId);
  const schedulesForDate = schedules.filter((s) => s.availableDate === selectedDate);
  const timeSlots: TimeSlot[] = schedulesForDate
    .flatMap((schedule) =>
      generateTimeSlots(
        schedule.startTime.substring(0, 5),
        schedule.endTime.substring(0, 5)
      ).map((time) => ({ time, scheduleId: schedule.id }))
    )
    .filter((slot) => !bookedSlots.has(slot.time))
    .sort((a, b) => a.time.localeCompare(b.time));

  useEffect(() => {
    const init = async () => {
      try {
        const doctorRes = await getDoctors();
        setDoctors(doctorRes.data);

        if (isPatient) {
          try {
            const profileRes = await getMyProfile();
            setMyPatientId(profileRes.data.id);
          } catch {
            setProfileMissing(true);
          }
        } else {
          // ADMIN and RECEPTIONIST both need the patient list
          const patientRes = await getPatients();
          setPatients(patientRes.data);
        }
      } catch {
        // silent — no toast, modal just shows empty lists
      }
    };
    init();
  }, []);

  useEffect(() => {
    setSelectedDate("");
    setSelectedSlot(null);
    setSchedules([]);

    if (selectedDoctorId !== 0) {
      loadDoctorSchedules(selectedDoctorId);
    }
  }, [selectedDoctorId]);

  useEffect(() => {
    setSelectedSlot(null);
    setBookedSlots(new Set());

    if (selectedDate && selectedDoctorId !== 0) {
      getBookedSlots(selectedDoctorId, selectedDate)
        .then((res) => setBookedSlots(new Set(res.data)))
        .catch(() => { /* non-critical — backend still validates */ });
    }
  }, [selectedDate, selectedDoctorId]);

  const loadDoctorSchedules = async (doctorId: number) => {
    try {
      setLoadingSchedules(true);
      const res = await getSchedulesByDoctor(doctorId);

      const today = new Date().toISOString().split("T")[0];
      const available = (res.data as Schedule[]).filter(
        (s) => s.available && s.availableDate >= today
      );

      setSchedules(available);
    } catch {
      toast.error("Unable to load schedules for this doctor.");
      setSchedules([]);
    } finally {
      setLoadingSchedules(false);
    }
  };

  const handleSubmit = async () => {
    if (profileMissing) {
      toast.error("Complete your patient profile before booking.");
      closeModal();
      return;
    }

    const effectivePatientId = isPatient ? myPatientId : selectedPatientId;

    if (effectivePatientId === 0) { toast.error("Please select a patient."); return; }
    if (selectedDoctorId === 0)   { toast.error("Please select a doctor."); return; }
    if (!selectedDate)             { toast.error("Please select an available date."); return; }
    if (!selectedSlot)             { toast.error("Please select a time slot."); return; }
    if (!reason.trim())            { toast.error("Please enter the reason for this appointment."); return; }

    try {
      setSaving(true);
      await createAppointment({
        patientId: effectivePatientId,
        doctorId: selectedDoctorId,
        scheduleId: selectedSlot.scheduleId,
        appointmentDate: selectedDate,
        appointmentTime: selectedSlot.time,
        status: status,
        reason: reason.trim(),
      });

      toast.success("Appointment booked successfully!");
      await refreshAppointments();
      closeModal();
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Unable to book appointment."));
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    "border border-stone-200 dark:border-zinc-700 rounded-md px-3 py-2.5 w-full text-sm bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-stone-400 dark:focus:ring-zinc-600";

  const labelCls = "block text-sm font-medium text-stone-700 dark:text-zinc-300 mb-1.5";

  // Profile missing guard
  if (profileMissing) {
    return (
      <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
        <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 w-full max-w-md rounded-xl p-6">
          <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100 mb-3">
            Profile Required
          </h2>
          <p className="text-stone-600 dark:text-zinc-400 text-sm mb-5">
            You must complete your patient profile before booking an appointment.
            Go to <strong className="text-stone-900 dark:text-zinc-100">My Profile</strong> in the sidebar.
          </p>
          <button
            onClick={closeModal}
            className="w-full bg-stone-900 hover:bg-stone-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white text-white font-medium py-2.5 rounded-md text-sm transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
      <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 w-full max-w-2xl rounded-xl p-6 max-h-[90vh] overflow-y-auto">

        <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100 mb-1">
          {isPatient ? "Book Appointment" : "Book Appointment for Patient"}
        </h2>
        <p className="text-stone-500 dark:text-zinc-500 text-sm mb-5">
          {isPatient
            ? "Select an available date and time slot with your doctor."
            : "Select a patient, doctor, and available time slot."}
        </p>

        <div className="space-y-5">

          {/* ADMIN / RECEPTIONIST: patient selector */}
          {!isPatient && (
            <div>
              <label className={labelCls}>Patient</label>
              <select
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(Number(e.target.value))}
                className={inputCls}
              >
                <option value={0}>Select Patient</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.firstName} {p.lastName}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Doctor */}
          <div>
            <label className={labelCls}>Doctor</label>

            {preselectedDoctorId && isPatient ? (
              <div className="bg-stone-50 dark:bg-zinc-800 border border-stone-200 dark:border-zinc-700 rounded-md p-3">
                {selectedDoctor ? (
                  <>
                    <p className="text-sm font-medium text-stone-900 dark:text-zinc-100">
                      Dr. {selectedDoctor.firstName} {selectedDoctor.lastName}
                    </p>
                    <p className="text-xs text-stone-500 dark:text-zinc-500 mt-0.5">
                      {selectedDoctor.specialization} · {selectedDoctor.experience} years experience
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-stone-400 dark:text-zinc-600">Loading doctor...</p>
                )}
              </div>
            ) : (
              <select
                value={selectedDoctorId}
                onChange={(e) => setSelectedDoctorId(Number(e.target.value))}
                className={inputCls}
              >
                <option value={0}>Select Doctor</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    Dr. {d.firstName} {d.lastName} — {d.specialization}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Available dates */}
          {selectedDoctorId !== 0 && (
            <div>
              <label className={labelCls}>
                Available Dates
                {loadingSchedules && (
                  <span className="ml-2 text-stone-400 dark:text-zinc-600 font-normal text-xs">Loading...</span>
                )}
              </label>

              {!loadingSchedules && availableDates.length === 0 ? (
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-md p-3 text-amber-700 dark:text-amber-400 text-sm">
                  No available schedules for this doctor. Please choose another doctor or check back later.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {availableDates.map((date) => (
                    <button
                      key={date}
                      type="button"
                      onClick={() => setSelectedDate(date)}
                      className={`px-3 py-1.5 rounded-md text-sm font-medium border transition-colors ${
                        selectedDate === date
                          ? "bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-stone-900 dark:border-zinc-100"
                          : "bg-white dark:bg-zinc-800 text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-700 hover:border-stone-400 dark:hover:border-zinc-500"
                      }`}
                    >
                      {formatDate(date)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Time slots */}
          {selectedDate && (
            <div>
              <label className={labelCls}>
                Time Slots
                {schedulesForDate.length > 0 && (
                  <span className="ml-2 text-stone-400 dark:text-zinc-600 font-normal text-xs">
                    ({schedulesForDate[0].startTime.substring(0, 5)} – {schedulesForDate[0].endTime.substring(0, 5)})
                  </span>
                )}
              </label>

              {timeSlots.length === 0 ? (
                <p className="text-stone-400 dark:text-zinc-600 text-sm">No time slots available for this date.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot.time}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`px-3 py-1.5 rounded-md text-sm font-medium border transition-colors ${
                        selectedSlot?.time === slot.time
                          ? "bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-stone-900 dark:border-zinc-100"
                          : "bg-white dark:bg-zinc-800 text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-700 hover:border-stone-400 dark:hover:border-zinc-500"
                      }`}
                    >
                      {formatTime(slot.time)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ADMIN / RECEPTIONIST: status selector */}
          {!isPatient && (
            <div>
              <label className={labelCls}>Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}>
                <option value="BOOKED">BOOKED</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
          )}

          {/* Reason */}
          <div>
            <label className={labelCls}>Reason for Appointment</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe your symptoms or reason for this visit..."
              rows={3}
              className={`${inputCls} resize-none`}
            />
          </div>

        </div>

        {/* Booking summary */}
        {selectedDate && selectedSlot && (
          <div className="mt-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50 rounded-md px-3 py-2.5 text-sm text-emerald-800 dark:text-emerald-400">
            <strong>Selected:</strong> {formatDate(selectedDate)} at {formatTime(selectedSlot.time)}
            {selectedDoctor && (
              <> with Dr. {selectedDoctor.firstName} {selectedDoctor.lastName}</>
            )}
          </div>
        )}

        <div className="flex justify-end gap-3 mt-5">
          <button
            onClick={closeModal}
            disabled={saving}
            className="border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-400 hover:bg-stone-50 dark:hover:bg-zinc-800 px-5 py-2 rounded-md text-sm transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving || !selectedSlot || !reason.trim()}
            className="bg-stone-900 hover:bg-stone-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white disabled:opacity-40 text-white font-medium px-5 py-2 rounded-md text-sm transition-colors"
          >
            {saving ? "Booking..." : "Book Appointment"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default AppointmentModal;
