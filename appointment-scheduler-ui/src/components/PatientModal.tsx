import { useState } from "react";
import toast from "react-hot-toast";
import { createPatient } from "../services/patientService";
import type { PatientRequest } from "../types/patientRequest";
import { getApiErrorMessage } from "../utils/apiError";

type Props = {
  closeModal: () => void;
  refreshPatients: () => void;
};

function PatientModal({ closeModal, refreshPatients }: Props) {
  const [saving, setSaving] = useState(false);
  const [patient, setPatient] = useState<PatientRequest>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    gender: "MALE",
    dateOfBirth: "",
    medicalHistory: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setPatient({ ...patient, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      setSaving(true);
      await createPatient(patient);
      await refreshPatients();
      closeModal();
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Unable to add patient."));
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    "border border-stone-200 dark:border-zinc-700 rounded-md px-3 py-2.5 w-full text-sm bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-stone-400 dark:focus:ring-zinc-600";

  const labelCls = "block text-sm font-medium text-stone-700 dark:text-zinc-300 mb-1.5";

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
      <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 w-full max-w-lg rounded-xl p-6">

        <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100 mb-5">Add Patient</h2>

        <div className="space-y-4">

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>First Name</label>
              <input type="text" name="firstName" placeholder="First Name" value={patient.firstName} onChange={handleChange} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Last Name</label>
              <input type="text" name="lastName" placeholder="Last Name" value={patient.lastName} onChange={handleChange} className={inputCls} />
            </div>
          </div>

          <div>
            <label className={labelCls}>Email</label>
            <input type="email" name="email" placeholder="Email" value={patient.email} onChange={handleChange} className={inputCls} />
          </div>

          <div>
            <label className={labelCls}>Phone</label>
            <input type="text" name="phone" placeholder="10-digit phone" value={patient.phone} onChange={handleChange} className={inputCls} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Date of Birth</label>
              <input type="date" name="dateOfBirth" value={patient.dateOfBirth} onChange={handleChange} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Gender</label>
              <select name="gender" value={patient.gender} onChange={handleChange} className={inputCls}>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelCls}>Medical History</label>
            <textarea
              name="medicalHistory"
              placeholder="Allergies, previous conditions, etc."
              value={patient.medicalHistory}
              onChange={handleChange}
              rows={3}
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
            {saving ? "Saving..." : "Save Patient"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default PatientModal;
