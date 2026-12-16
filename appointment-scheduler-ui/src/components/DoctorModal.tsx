import { useState } from "react";
import toast from "react-hot-toast";
import { createDoctor } from "../services/doctorService";
import { getApiErrorMessage } from "../utils/apiError";

type Props = {
  closeModal: () => void;
  refreshDoctors: () => void;
};

function DoctorModal({ closeModal, refreshDoctors }: Props) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    specialization: "",
    experience: 0,
    workingStartTime: "09:00",
    workingEndTime: "17:00",
  });

  const [saving, setSaving] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: name === "experience" ? Number(value) : value });
  };

  const handleSubmit = async () => {
    try {
      setSaving(true);
      const response = await createDoctor(formData);
      await refreshDoctors();

      if (response.data?.accountCreated) {
        toast.success(
          `Doctor added! Login account created — Email: ${formData.email} / Password: Doctor@123`,
          { duration: 8000 }
        );
      }

      closeModal();
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Unable to create doctor."));
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    "border border-stone-200 dark:border-zinc-700 rounded-md px-3 py-2.5 w-full text-sm bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-stone-400 dark:focus:ring-zinc-600";

  const labelCls = "block text-sm font-medium text-stone-700 dark:text-zinc-300 mb-1.5";

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
      <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 w-full max-w-2xl rounded-xl p-6 max-h-[90vh] overflow-y-auto">

        <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100 mb-1">Add Doctor</h2>
        <p className="text-stone-500 dark:text-zinc-500 text-sm mb-5">
          A login account will be automatically created. Default password: <strong className="text-stone-700 dark:text-zinc-300">Doctor@123</strong>
        </p>

        <div className="grid grid-cols-2 gap-4">

          <div>
            <label className={labelCls}>First Name</label>
            <input name="firstName" placeholder="First Name" value={formData.firstName} onChange={handleChange} className={inputCls} />
          </div>

          <div>
            <label className={labelCls}>Last Name</label>
            <input name="lastName" placeholder="Last Name" value={formData.lastName} onChange={handleChange} className={inputCls} />
          </div>

          <div>
            <label className={labelCls}>Email</label>
            <input type="email" name="email" placeholder="doctor@hospital.com" value={formData.email} onChange={handleChange} className={inputCls} />
          </div>

          <div>
            <label className={labelCls}>Phone</label>
            <input name="phone" placeholder="10-digit phone" value={formData.phone} onChange={handleChange} maxLength={10} className={inputCls} />
          </div>

          <div>
            <label className={labelCls}>Specialization</label>
            <input name="specialization" placeholder="e.g. Cardiology" value={formData.specialization} onChange={handleChange} className={inputCls} />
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
            {saving ? "Saving..." : "Add Doctor"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default DoctorModal;
