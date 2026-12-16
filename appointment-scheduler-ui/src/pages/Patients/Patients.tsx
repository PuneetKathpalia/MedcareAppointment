import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getPatients, deletePatient } from "../../services/patientService";
import type { Patient } from "../../types/patient";
import PatientModal from "../../components/PatientModal";
import EditPatientModal from "../../components/EditPatientModal";
import { getApiErrorMessage } from "../../utils/apiError";
import { useAuth } from "../../context/AuthContext";

function Patients() {
  const { role } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      setLoading(true);
      const response = await getPatients();
      setPatients(response.data);
    } catch {
      toast.error("Unable to load patients");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deletePatient(id);
      setConfirmDeleteId(null);
      await loadPatients();
      toast.success("Patient deleted successfully");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to delete patient."));
    }
  };

  const filteredPatients = patients.filter((p) =>
    `${p.firstName} ${p.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
    p.email.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.includes(search)
  );

  return (
    <div>

      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 dark:text-zinc-100">Patients</h1>
          <p className="text-stone-500 dark:text-zinc-500 text-sm mt-1">
            {role === "RECEPTIONIST" ? "Browse registered patients" : "Manage all registered patients"}
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-stone-900 hover:bg-stone-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white text-white text-sm font-medium px-4 py-2 rounded transition-colors shrink-0"
        >
          + Add Patient
        </button>
      </div>

      <input
        type="text"
        placeholder="Search by name, email or phone..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="border border-stone-200 dark:border-zinc-700 rounded-md px-3 py-2 text-sm bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-stone-400 dark:focus:ring-zinc-600 w-full max-w-md mb-6"
      />

      <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-lg overflow-x-auto">
        <table className="w-full">
          <thead className="bg-stone-50 dark:bg-zinc-800 border-b border-stone-200 dark:border-zinc-700">
            <tr>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">ID</th>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Name</th>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Email</th>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Phone</th>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Gender</th>
              {role !== "RECEPTIONIST" && (
                <th className="px-4 py-3 text-right text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={role !== "RECEPTIONIST" ? 6 : 5} className="text-center py-10 text-stone-400 dark:text-zinc-600 text-sm">
                  Loading patients...
                </td>
              </tr>
            ) : filteredPatients.length === 0 ? (
              <tr>
                <td colSpan={role !== "RECEPTIONIST" ? 6 : 5} className="text-center py-10 text-stone-400 dark:text-zinc-600 text-sm">
                  {search ? "No patients match your search." : "No patients found."}
                </td>
              </tr>
            ) : (
              filteredPatients.map((patient, i) => (
                <tr
                  key={patient.id}
                  className={`hover:bg-stone-50 dark:hover:bg-zinc-800/50 ${
                    i < filteredPatients.length - 1 ? "border-b border-stone-100 dark:border-zinc-800" : ""
                  }`}
                >
                  <td className="px-4 py-3.5 text-sm text-stone-500 dark:text-zinc-500">{patient.id}</td>
                  <td className="px-4 py-3.5 text-sm font-medium text-stone-900 dark:text-zinc-100">
                    {patient.firstName} {patient.lastName}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-stone-600 dark:text-zinc-400">{patient.email}</td>
                  <td className="px-4 py-3.5 text-sm text-stone-600 dark:text-zinc-400">{patient.phone}</td>
                  <td className="px-4 py-3.5 text-sm text-stone-600 dark:text-zinc-400">{patient.gender}</td>
                  {role !== "RECEPTIONIST" && (
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex justify-end items-center gap-2">
                        {confirmDeleteId === patient.id ? (
                          <>
                            <span className="text-xs text-stone-500 dark:text-zinc-500">Delete?</span>
                            <button
                              onClick={() => handleDelete(patient.id)}
                              className="text-xs font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/30 px-3 py-1.5 rounded transition-colors"
                            >
                              Yes
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-xs font-medium text-stone-600 dark:text-zinc-400 border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 px-3 py-1.5 rounded transition-colors"
                            >
                              No
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => {
                                setSelectedPatient(patient);
                                setShowEditModal(true);
                              }}
                              className="text-xs font-medium text-stone-600 dark:text-zinc-400 border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 px-3 py-1.5 rounded transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(patient.id)}
                              className="text-xs font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/30 px-3 py-1.5 rounded transition-colors"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <PatientModal closeModal={() => setShowModal(false)} refreshPatients={loadPatients} />
      )}

      {showEditModal && selectedPatient && (
        <EditPatientModal
          patient={selectedPatient}
          closeModal={() => {
            setShowEditModal(false);
            setSelectedPatient(null);
          }}
          refreshPatients={loadPatients}
        />
      )}

    </div>
  );
}

export default Patients;
