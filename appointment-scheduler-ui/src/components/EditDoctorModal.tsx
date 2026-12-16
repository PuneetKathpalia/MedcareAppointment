import { useState } from "react";
import toast from "react-hot-toast";
import type { Doctor } from "../types/doctor";
import { updateDoctor } from "../services/doctorService";
import { getApiErrorMessage } from "../utils/apiError";

type Props = {
  doctor: Doctor;
  closeModal: () => void;
  refreshDoctors: () => void;
};

function EditDoctorModal({ doctor, closeModal, refreshDoctors }: Props) {
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    firstName: doctor.firstName,
    lastName: doctor.lastName,
    email: doctor.email,
    phone: doctor.phone,
    specialization: doctor.specialization,
    experience: doctor.experience,
    workingStartTime: doctor.workingStartTime?.substring(0, 5) || "",
    workingEndTime: doctor.workingEndTime?.substring(0, 5) || "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: name === "experience" ? Number(value) : value });
  };

  const handleSubmit = async () => {
    try {
      setSaving(true);
      await updateDoctor(doctor.id, formData);
      await refreshDoctors();
      closeModal();
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Unable to update doctor."));
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    "border border-stone-200 dark:border-zinc-700 rounded-md px-3 py-2.5 w-full text-sm bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-stone-400 dark:focus:ring-zinc-600";

  const labelCls = "block text-sm font-medium text-stone-700 dark:text-zinc-300 mb-1.5";

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
      <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 w-full max-w-2xl rounded-xl p-6 max-h-[90vh] overflow-y-auto">

        <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100 mb-5">Edit Doctor</h2>

        <div className="grid grid-cols-2 gap-4">

          <div>
            <label className={labelCls}>First Name</label>
            <input name="firstName" value={formData.firstName} onChange={handleChange} className={inputCls} />
          </div>

          <div>
            <label className={labelCls}>Last Name</label>
            <input name="lastName" value={formData.lastName} onChange={handleChange} className={inputCls} />
          </div>

          <div>
            <label className={labelCls}>Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} className={inputCls} />
          </div>

          <div>
            <label className={labelCls}>Phone</label>
            <input name="phone" value={formData.phone} onChange={handleChange} maxLength={10} className={inputCls} />
          </div>

          <div>
            <label className={labelCls}>Specialization</label>
            <input name="specialization" value={formData.specialization} onChange={handleChange} className={inputCls} />
          </div>

          <div>
            <label className={labelCls}>Experience (years)</label>
            <input type="number" name="experience" value={formData.experience} onChange={handleChange} min={0} className={inputCls} />
          </div>

          <div>
            <label className={labelCls}>Working Start Time</label>
            <input type="time" name="workingStartTime" value={formData.workingStartTime} onChange={handleChange} className={inputCls} />
          </div>

          <div>
            <label className={labelCls}>Working End Time</label>
            <input type="time" name="workingEndTime" value={formData.workingEndTime} onChange={handleChange} className={inputCls} />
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
            {saving ? "Saving..." : "Update Doctor"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default EditDoctorModal;
