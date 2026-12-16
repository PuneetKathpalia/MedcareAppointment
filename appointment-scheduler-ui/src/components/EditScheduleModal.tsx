import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import type { Schedule } from "../types/schedule";
import type { Doctor } from "../types/doctor";
import { updateSchedule } from "../services/scheduleService";
import { getDoctors } from "../services/doctorService";
import { getApiErrorMessage } from "../utils/apiError";

type Props = {
  schedule: Schedule;
  closeModal: () => void;
  refreshSchedules: () => void;
};

function EditScheduleModal({ schedule, closeModal, refreshSchedules }: Props) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    doctorId: schedule.doctorId,
    availableDate: schedule.availableDate,
    startTime: schedule.startTime?.substring(0, 5) || "",
    endTime: schedule.endTime?.substring(0, 5) || "",
    available: schedule.available,
  });

  useEffect(() => {
    getDoctors()
      .then((r) => setDoctors(r.data))
      .catch(() => { /* non-critical — doctor dropdown just stays empty */ });
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]:
        name === "doctorId"  ? Number(value)    :
        name === "available" ? value === "true" :
        value,
    });
  };

  const handleSubmit = async () => {
    if (formData.startTime >= formData.endTime) {
      toast.error("End time must be after start time");
      return;
    }
    try {
      setSaving(true);
      await updateSchedule(schedule.id, formData);
      await refreshSchedules();
      closeModal();
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Unable to update schedule."));
    } finally {
      setSaving(false);
    }
  };

  const today = new Date().toISOString().split("T")[0];

  const inputCls =
    "border border-stone-200 dark:border-zinc-700 rounded-md px-3 py-2.5 w-full text-sm bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-stone-400 dark:focus:ring-zinc-600";

  const labelCls = "block text-sm font-medium text-stone-700 dark:text-zinc-300 mb-1.5";

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
      <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 w-full max-w-xl rounded-xl p-6">

        <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100 mb-5">Edit Schedule</h2>

        <div className="space-y-4">

          <div>
            <label className={labelCls}>Doctor</label>
            <select name="doctorId" value={formData.doctorId} onChange={handleChange} className={inputCls}>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  Dr. {d.firstName} {d.lastName} - {d.specialization}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Available Date</label>
            <input type="date" name="availableDate" value={formData.availableDate} min={today} onChange={handleChange} className={inputCls} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Start Time</label>
              <input type="time" name="startTime" value={formData.startTime} onChange={handleChange} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>End Time</label>
              <input type="time" name="endTime" value={formData.endTime} onChange={handleChange} className={inputCls} />
            </div>
          </div>

          <div>
            <label className={labelCls}>Availability</label>
            <select name="available" value={String(formData.available)} onChange={handleChange} className={inputCls}>
              <option value="true">Available</option>
              <option value="false">Unavailable</option>
            </select>
          </div>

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
            onClick={handleSubmit}
            disabled={saving}
            className="bg-stone-900 hover:bg-stone-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white disabled:opacity-50 text-white font-medium px-5 py-2 rounded-md text-sm transition-colors"
          >
            {saving ? "Saving..." : "Update Schedule"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default EditScheduleModal;
