import { useState } from "react";
import toast from "react-hot-toast";
import type { Appointment } from "../types/appointment";
import { updateAppointment } from "../services/appointmentService";
import { getApiErrorMessage } from "../utils/apiError";

type Props = {
  appointment: Appointment;
  closeModal: () => void;
  refreshAppointments: () => void;
};

function EditAppointmentModal({ appointment, closeModal, refreshAppointments }: Props) {
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(appointment.status);
  const [reason, setReason] = useState(appointment.reason);

  const handleSubmit = async () => {
    if (!reason.trim()) {
      toast.error("Reason is required");
      return;
    }
    try {
      setSaving(true);
      await updateAppointment(appointment.id, { status, reason: reason.trim() });
      await refreshAppointments();
      closeModal();
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Unable to update appointment."));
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
      <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 w-full max-w-xl rounded-xl p-6">

        <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100 mb-1">Edit Appointment</h2>
        <p className="text-stone-500 dark:text-zinc-500 text-sm mb-5">Update appointment status and reason.</p>

        <div className="space-y-4">

          <div>
            <label className={labelCls}>Patient</label>
            <input value={appointment.patientName} disabled className={disabledCls} />
          </div>

          <div>
            <label className={labelCls}>Doctor</label>
            <input value={appointment.doctorName} disabled className={disabledCls} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Date</label>
              <input value={appointment.appointmentDate} disabled className={disabledCls} />
            </div>
            <div>
              <label className={labelCls}>Time</label>
              <input value={appointment.appointmentTime?.substring(0, 5)} disabled className={disabledCls} />
            </div>
          </div>

          <div>
            <label className={labelCls}>Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={inputCls}
            >
              <option value="BOOKED">BOOKED</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>

          <div>
            <label className={labelCls}>Reason</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              className={`${inputCls} resize-none`}
            />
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
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default EditAppointmentModal;
