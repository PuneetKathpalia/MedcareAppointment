import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getMyProfile, upsertMyProfile } from "../../services/patientService";

const emptyForm = {
  firstName: "",
  lastName: "",
  phone: "",
  gender: "MALE",
  dateOfBirth: "",
  medicalHistory: "",
};

function PatientProfile() {
  const [formData, setFormData] = useState(emptyForm);
  const [profileExists, setProfileExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await getMyProfile();
      const data = response.data;
      setFormData({
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        phone: data.phone || "",
        gender: data.gender || "MALE",
        dateOfBirth: data.dateOfBirth || "",
        medicalHistory: data.medicalHistory || "",
      });
      setProfileExists(true);
    } catch (error: any) {
      if (error.response?.status === 404) {
        setProfileExists(false);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await upsertMyProfile(formData);
      setProfileExists(true);
      toast.success(profileExists ? "Profile updated successfully." : "Profile created successfully.");
      await loadProfile();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to save profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-10 text-stone-400 dark:text-zinc-600 text-sm">Loading profile...</div>
    );
  }

  const inputCls =
    "border border-stone-200 dark:border-zinc-700 rounded-md px-3 py-2.5 w-full text-sm bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-stone-400 dark:focus:ring-zinc-600";

  return (
    <div>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-stone-900 dark:text-zinc-100">My Profile</h1>
        <p className="text-stone-500 dark:text-zinc-500 text-sm mt-1">
          Manage your personal and medical information
        </p>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-lg p-6 max-w-2xl">

        {!profileExists && (
          <div className="bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50 px-4 py-3 rounded-md mb-6 text-sm">
            Complete your patient profile before booking an appointment.
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-5">

          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-zinc-300 mb-1.5">First Name</label>
            <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required className={inputCls} />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-zinc-300 mb-1.5">Last Name</label>
            <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required className={inputCls} />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-zinc-300 mb-1.5">Phone</label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              maxLength={10}
              required
              placeholder="10-digit number"
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-zinc-300 mb-1.5">Gender</label>
            <select name="gender" value={formData.gender} onChange={handleChange} required className={inputCls}>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-zinc-300 mb-1.5">Date of Birth</label>
            <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} required className={inputCls} />
          </div>

          <div className="col-span-2">
            <label className="block text-sm font-medium text-stone-700 dark:text-zinc-300 mb-1.5">Medical History</label>
            <textarea
              name="medicalHistory"
              value={formData.medicalHistory}
              onChange={handleChange}
              rows={4}
              placeholder="Allergies, previous conditions, or other relevant information"
              className={`${inputCls} resize-none`}
            />
          </div>

          <div className="col-span-2 flex justify-end pt-1">
            <button
              type="submit"
              disabled={saving}
              className="bg-stone-900 hover:bg-stone-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white disabled:opacity-50 text-white font-medium px-5 py-2.5 rounded-md text-sm transition-colors"
            >
              {saving ? "Saving..." : profileExists ? "Update Profile" : "Complete Profile"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default PatientProfile;
