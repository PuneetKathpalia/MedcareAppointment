import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { createReceptionist, getReceptionists } from "../../services/authService";
import { getApiErrorMessage } from "../../utils/apiError";

type Receptionist = {
  id: number;
  email: string;
  createdAt: string;
};

function Receptionists() {
  const [receptionists, setReceptionists] = useState<Receptionist[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadReceptionists();
  }, []);

  const loadReceptionists = async () => {
    try {
      setLoading(true);
      const response = await getReceptionists();
      setReceptionists(response.data);
    } catch {
      toast.error("Unable to load receptionists.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await createReceptionist(formData);
      toast.success("Receptionist account created successfully.");
      setFormData({ email: "", password: "" });
      setShowForm(false);
      loadReceptionists();
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Unable to create receptionist account."));
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    "border border-stone-200 dark:border-zinc-700 rounded-md px-3 py-2.5 w-full text-sm bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-stone-400 dark:focus:ring-zinc-600";

  const labelCls = "block text-sm font-medium text-stone-700 dark:text-zinc-300 mb-1.5";

  return (
    <div>

      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 dark:text-zinc-100">Receptionists</h1>
          <p className="text-stone-500 dark:text-zinc-500 text-sm mt-1">Manage receptionist accounts</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-stone-900 hover:bg-stone-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white text-white text-sm font-medium px-4 py-2 rounded transition-colors shrink-0"
        >
          + Add Receptionist
        </button>
      </div>

      {loading ? (
        <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-lg p-8 text-center text-stone-400 dark:text-zinc-600 text-sm">
          Loading receptionists...
        </div>
      ) : receptionists.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-lg p-8 text-center text-stone-400 dark:text-zinc-600 text-sm">
          No receptionists found. Use the button above to add one.
        </div>
      ) : (
        <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-100 dark:border-zinc-800">
                <th className="text-left px-5 py-3 text-stone-500 dark:text-zinc-500 font-medium">#</th>
                <th className="text-left px-5 py-3 text-stone-500 dark:text-zinc-500 font-medium">Email</th>
                <th className="text-left px-5 py-3 text-stone-500 dark:text-zinc-500 font-medium">Created</th>
              </tr>
            </thead>
            <tbody>
              {receptionists.map((r, index) => (
                <tr
                  key={r.id}
                  className="border-b border-stone-100 dark:border-zinc-800 last:border-0 hover:bg-stone-50 dark:hover:bg-zinc-800/50 transition-colors"
                >
                  <td className="px-5 py-3 text-stone-400 dark:text-zinc-600">{index + 1}</td>
                  <td className="px-5 py-3 text-stone-900 dark:text-zinc-100">{r.email}</td>
                  <td className="px-5 py-3 text-stone-500 dark:text-zinc-500">
                    {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
          <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 w-full max-w-md rounded-xl p-6">

            <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100 mb-5">
              Create Receptionist Account
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className={labelCls}>Email Address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="receptionist@hospital.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="Minimum 8 characters"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className={inputCls}
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setFormData({ email: "", password: "" });
                  }}
                  disabled={saving}
                  className="border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-400 hover:bg-stone-50 dark:hover:bg-zinc-800 px-5 py-2 rounded-md text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-stone-900 hover:bg-stone-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white disabled:opacity-50 text-white font-medium px-5 py-2 rounded-md text-sm transition-colors"
                >
                  {saving ? "Creating..." : "Create Account"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default Receptionists;
