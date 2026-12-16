import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import type { Appointment } from "../types/appointment";
import type { Schedule } from "../types/schedule";
import { getSchedulesByDoctor } from "../services/scheduleService";
import { rescheduleAppointment, getBookedSlots } from "../services/appointmentService";
import { getApiErrorMessage } from "../utils/apiError";

type TimeSlot = {
  time: string;
  scheduleId: number;
};

type Props = {
  appointment: Appointment;
  closeModal: () => void;
  refreshAppointments: () => void;
};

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

function RescheduleAppointmentModal({ appointment, closeModal, refreshAppointments }: Props) {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loadingSchedules, setLoadingSchedules] = useState(true);
  const [saving, setSaving] = useState(false);

  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [reason, setReason] = useState<string>(appointment.reason);
  const [bookedSlots, setBookedSlots] = useState<Set<string>>(new Set());

  const availableDates = Array.from(new Set(schedules.map((s) => s.availableDate))).sort();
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
    const loadSchedules = async () => {
      try {
        const res = await getSchedulesByDoctor(appointment.doctorId);
        const today = new Date().toISOString().split("T")[0];
        const available = (res.data as Schedule[]).filter(
          (s) => s.available && s.availableDate >= today
        );
        setSchedules(available);
      } catch {
        toast.error("Unable to load available schedules.");
      } finally {
        setLoadingSchedules(false);
      }
    };
    loadSchedules();
  }, []);

  useEffect(() => {
    setSelectedSlot(null);
    setBookedSlots(new Set());

    if (selectedDate) {
      getBookedSlots(appointment.doctorId, selectedDate)
        .then((res) => setBookedSlots(new Set(res.data)))
        .catch(() => { });
    }
  }, [selectedDate]);

  const handleSubmit = async () => {
    if (!selectedDate || !selectedSlot) {
      toast.error("Please select an available date and time slot.");
      return;
    }
    try {
      setSaving(true);
      await rescheduleAppointment(appointment.id, {
        scheduleId: selectedSlot.scheduleId,
        appointmentDate: selectedDate,
        appointmentTime: selectedSlot.time,
        reason: reason.trim() || undefined,
      });
      toast.success("Appointment rescheduled successfully!");
      await refreshAppointments();
      closeModal();
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Unable to reschedule appointment."));
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    "border border-stone-200 dark:border-zinc-700 rounded-md px-3 py-2.5 w-full text-sm bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-stone-400 dark:focus:ring-zinc-600";

  const disabledCls =
    "border border-stone-100 dark:border-zinc-800 rounded-md px-3 py-2.5 w-full text-sm bg-stone-50 dark:bg-zinc-900 text-stone-400 dark:text-zinc-600";

  const labelCls = "block text-sm font-medium text-stone-700 dark:text-zinc-300 mb-1.5";

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
      <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 w-full max-w-2xl rounded-xl p-6 max-h-[90vh] overflow-y-auto">

        <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100 mb-1">
          Reschedule Appointment
        </h2>
        <p className="text-stone-500 dark:text-zinc-500 text-sm mb-5">
          Select a new available date and time for this appointment.
        </p>

        <div className="space-y-5">

          <div>
            <label className={labelCls}>Patient</label>
            <input value={appointment.patientName} disabled className={disabledCls} />
          </div>

          <div>
            <label className={labelCls}>Doctor</label>
            <input value={appointment.doctorName} disabled className={disabledCls} />
          </div>

          <div>
            <label className={labelCls}>
              Available Dates
              {loadingSchedules && (
                <span className="ml-2 text-stone-400 dark:text-zinc-600 font-normal text-xs">Loading...</span>
              )}
            </label>

            {!loadingSchedules && availableDates.length === 0 ? (
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-md p-3 text-amber-700 dark:text-amber-400 text-sm">
                No available schedule slots for this doctor right now.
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

          <div>
            <label className={labelCls}>Reason (optional update)</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              className={`${inputCls} resize-none`}
            />
          </div>

        </div>

        {selectedDate && selectedSlot && (
          <div className="mt-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50 rounded-md px-3 py-2.5 text-sm text-emerald-800 dark:text-emerald-400">
            <strong>New slot:</strong> {formatDate(selectedDate)} at {formatTime(selectedSlot.time)}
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
            disabled={saving || !selectedSlot}
            className="bg-stone-900 hover:bg-stone-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white disabled:opacity-40 text-white font-medium px-5 py-2 rounded-md text-sm transition-colors"
          >
            {saving ? "Rescheduling..." : "Confirm Reschedule"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default RescheduleAppointmentModal;
