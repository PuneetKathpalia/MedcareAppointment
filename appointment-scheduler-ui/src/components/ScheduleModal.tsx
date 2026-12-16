import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { createSchedule, createBulkSchedules } from "../services/scheduleService";
import { getDoctors } from "../services/doctorService";
import type { Doctor } from "../types/doctor";
import { getApiErrorMessage } from "../utils/apiError";

type Props = {
  closeModal: () => void;
  refreshSchedules: () => void;
  preselectedDoctorId?: number | null;
};

const DAY_LABELS: { value: number; label: string }[] = [
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
  { value: 7, label: "Sun" },
];

function ScheduleModal({ closeModal, refreshSchedules, preselectedDoctorId }: Props) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [saving, setSaving] = useState(false);
  const [mode, setMode] = useState<"single" | "bulk">("single");

  // Single-day form
  const [singleForm, setSingleForm] = useState({
    doctorId: preselectedDoctorId ?? 0,
    availableDate: "",
    startTime: "",
    endTime: "",
    available: true,
  });

  // Bulk form
  const [bulkForm, setBulkForm] = useState({
    doctorId: preselectedDoctorId ?? 0,
    startDate: "",
    endDate: "",
    startTime: "",
    endTime: "",
    selectedDays: [] as number[],
  });

  useEffect(() => {
    getDoctors()
      .then((r) => setDoctors(r.data))
      .catch(() => { /* non-critical — doctor dropdown just stays empty */ });
  }, []);

  const handleSingleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setSingleForm({
      ...singleForm,
      [name]:
        name === "doctorId"  ? Number(value)    :
        name === "available" ? value === "true" :
        value,
    });
  };

  const handleBulkChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setBulkForm({
      ...bulkForm,
      [name]: name === "doctorId" ? Number(value) : value,
    });
  };

  const toggleDay = (day: number) => {
    setBulkForm((prev) => ({
      ...prev,
      selectedDays: prev.selectedDays.includes(day)
        ? prev.selectedDays.filter((d) => d !== day)
        : [...prev.selectedDays, day],
    }));
  };

  const handleSingleSubmit = async () => {
    if (singleForm.doctorId === 0) { toast.error("Please select a doctor"); return; }
    if (!singleForm.availableDate || !singleForm.startTime || !singleForm.endTime) {
      toast.error("Please fill all schedule details"); return;
    }
    if (singleForm.startTime >= singleForm.endTime) {
      toast.error("End time must be after start time"); return;
    }
    try {
      setSaving(true);
      await createSchedule(singleForm);
      await refreshSchedules();
      closeModal();
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Unable to create schedule."));
    } finally {
      setSaving(false);
    }
  };

  const handleBulkSubmit = async () => {
    if (bulkForm.doctorId === 0) { toast.error("Please select a doctor"); return; }
    if (!bulkForm.startDate || !bulkForm.endDate || !bulkForm.startTime || !bulkForm.endTime) {
      toast.error("Please fill all schedule details"); return;
    }
    if (bulkForm.startTime >= bulkForm.endTime) {
      toast.error("End time must be after start time"); return;
    }
    if (bulkForm.startDate > bulkForm.endDate) {
      toast.error("End date must be on or after start date"); return;
    }
    try {
      setSaving(true);
      const result = await createBulkSchedules({
        ...bulkForm,
        selectedDays: bulkForm.selectedDays,
      });
      const count = Array.isArray(result.data) ? result.data.length : 0;
      await refreshSchedules();
      closeModal();
      toast.success(`${count} schedule${count !== 1 ? "s" : ""} created.`);
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Unable to create schedules."));
    } finally {
      setSaving(false);
    }
  };

  const today = new Date().toISOString().split("T")[0];
  const isPreselected = preselectedDoctorId != null;

  const inputCls =
    "border border-stone-200 dark:border-zinc-700 rounded-md px-3 py-2.5 w-full text-sm bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-stone-400 dark:focus:ring-zinc-600 disabled:bg-stone-50 dark:disabled:bg-zinc-900 disabled:text-stone-400 dark:disabled:text-zinc-600";
  const labelCls = "block text-sm font-medium text-stone-700 dark:text-zinc-300 mb-1.5";

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
      <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 w-full max-w-xl rounded-xl p-6">

        <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100 mb-4">Add Schedule</h2>

        {/* Mode toggle */}
        <div className="flex gap-2 mb-5">
          <button
            onClick={() => setMode("single")}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              mode === "single"
                ? "bg-stone-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-400 hover:bg-stone-50 dark:hover:bg-zinc-800"
            }`}
          >
            Single Day
          </button>
          <button
            onClick={() => setMode("bulk")}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              mode === "bulk"
                ? "bg-stone-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-400 hover:bg-stone-50 dark:hover:bg-zinc-800"
            }`}
          >
            Multiple Days (max 7)
          </button>
        </div>

        <div className="space-y-4">

          {/* Doctor picker — shared by both modes */}
          <div>
            <label className={labelCls}>Doctor</label>
            <select
              name="doctorId"
              value={mode === "single" ? singleForm.doctorId : bulkForm.doctorId}
              onChange={mode === "single" ? handleSingleChange : handleBulkChange}
              disabled={isPreselected}
              className={inputCls}
            >
              <option value={0}>Select Doctor</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  Dr. {d.firstName} {d.lastName} - {d.specialization}
                </option>
              ))}
            </select>
          </div>

          {mode === "single" ? (
            <>
              <div>
                <label className={labelCls}>Available Date</label>
                <input
                  type="date"
                  name="availableDate"
                  value={singleForm.availableDate}
                  min={today}
                  onChange={handleSingleChange}
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Start Time</label>
                  <input type="time" name="startTime" value={singleForm.startTime} onChange={handleSingleChange} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>End Time</label>
                  <input type="time" name="endTime" value={singleForm.endTime} onChange={handleSingleChange} className={inputCls} />
                </div>
              </div>

              <div>
                <label className={labelCls}>Availability</label>
                <select name="available" value={String(singleForm.available)} onChange={handleSingleChange} className={inputCls}>
                  <option value="true">Available</option>
                  <option value="false">Unavailable</option>
                </select>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Start Date</label>
                  <input
                    type="date"
                    name="startDate"
                    value={bulkForm.startDate}
                    min={today}
                    onChange={handleBulkChange}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>End Date</label>
                  <input
                    type="date"
                    name="endDate"
                    value={bulkForm.endDate}
                    min={bulkForm.startDate || today}
                    onChange={handleBulkChange}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Start Time</label>
                  <input type="time" name="startTime" value={bulkForm.startTime} onChange={handleBulkChange} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>End Time</label>
                  <input type="time" name="endTime" value={bulkForm.endTime} onChange={handleBulkChange} className={inputCls} />
                </div>
              </div>

              <div>
                <label className={labelCls}>Days of Week <span className="text-stone-400 dark:text-zinc-600 font-normal">(leave blank for all days)</span></label>
                <div className="flex gap-2 flex-wrap">
                  {DAY_LABELS.map((d) => (
                    <button
                      key={d.value}
                      type="button"
                      onClick={() => toggleDay(d.value)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                        bulkForm.selectedDays.includes(d.value)
                          ? "bg-stone-900 text-white dark:bg-zinc-100 dark:text-zinc-900 border-stone-900 dark:border-zinc-100"
                          : "border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-400 hover:bg-stone-50 dark:hover:bg-zinc-800"
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={closeModal}
            disabled={saving}
            className="border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-400 hover:bg-stone-50 dark:hover:bg-zinc-800 px-5 py-2 rounded-md text-sm transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={mode === "single" ? handleSingleSubmit : handleBulkSubmit}
            disabled={saving}
            className="bg-stone-900 hover:bg-stone-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white disabled:opacity-50 text-white font-medium px-5 py-2 rounded-md text-sm transition-colors"
          >
            {saving ? "Saving..." : mode === "single" ? "Add Schedule" : "Create Schedules"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default ScheduleModal;
