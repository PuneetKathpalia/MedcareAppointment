import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { getDoctors, deleteDoctor, getAvailableDoctorIds } from "../../services/doctorService";
import type { Doctor } from "../../types/doctor";
import DoctorModal from "../../components/DoctorModal";
import EditDoctorModal from "../../components/EditDoctorModal";
import AppointmentModal from "../../components/AppointmentModal";
import { FaUserMd } from "react-icons/fa";
import { getApiErrorMessage } from "../../utils/apiError";

function Doctors() {
  const { role } = useAuth();

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [availableDoctorIds, setAvailableDoctorIds] = useState<number[]>([]);
  const [showOnlyAvailable, setShowOnlyAvailable] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  // PATIENT / RECEPTIONIST booking modal
  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null);
  const [showBookModal, setShowBookModal] = useState(false);

  useEffect(() => {
    loadDoctors();
    if (role === "PATIENT" || role === "RECEPTIONIST") {
      loadAvailableDoctorIds();
    }
  }, []);

  const loadDoctors = async () => {
    try {
      setLoading(true);
      const response = await getDoctors();
      setDoctors(response.data);
    } catch {
      toast.error("Unable to load doctors");
    } finally {
      setLoading(false);
    }
  };

  const loadAvailableDoctorIds = async () => {
    try {
      const res = await getAvailableDoctorIds();
      setAvailableDoctorIds(res.data);
    } catch {
      // non-fatal — filter just won't work
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteDoctor(id);
      setConfirmDeleteId(null);
      await loadDoctors();
      toast.success("Doctor deleted successfully");
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Unable to delete doctor."));
    }
  };

  const filteredDoctors = doctors.filter((doctor) => {
    const s = search.toLowerCase();
    const matchesSearch =
      `${doctor.firstName} ${doctor.lastName}`.toLowerCase().includes(s) ||
      doctor.email.toLowerCase().includes(s) ||
      doctor.phone.includes(search) ||
      doctor.specialization.toLowerCase().includes(s);

    const matchesAvailable =
      !showOnlyAvailable || availableDoctorIds.includes(doctor.id);

    return matchesSearch && matchesAvailable;
  });

  return (
    <div>

      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 dark:text-zinc-100">
            {role === "PATIENT" || role === "RECEPTIONIST" ? "Find a Doctor" : "Doctors"}
          </h1>
          <p className="text-stone-500 dark:text-zinc-500 text-sm mt-1">
            {role === "PATIENT" || role === "RECEPTIONIST"
              ? "Browse available doctors and book an appointment"
              : "Manage all registered doctors"}
          </p>
        </div>
        {role === "ADMIN" && (
          <button
            onClick={() => setShowModal(true)}
            className="bg-stone-900 hover:bg-stone-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white text-white text-sm font-medium px-4 py-2 rounded transition-colors shrink-0"
          >
            + Add Doctor
          </button>
        )}
      </div>

      {/* Search + Available Doctors toggle */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <input
          type="text"
          placeholder="Search by name, specialization or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-stone-200 dark:border-zinc-700 rounded-md px-3 py-2 text-sm bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-stone-400 dark:focus:ring-zinc-600 flex-1 min-w-48 max-w-md"
        />
        {(role === "PATIENT" || role === "RECEPTIONIST") && (
          <label className="flex items-center gap-2 cursor-pointer select-none shrink-0">
            <div
              onClick={() => setShowOnlyAvailable((v) => !v)}
              className={`relative w-9 h-5 rounded-full transition-colors ${
                showOnlyAvailable
                  ? "bg-emerald-600 dark:bg-emerald-500"
                  : "bg-stone-200 dark:bg-zinc-700"
              }`}
            >
              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                showOnlyAvailable ? "translate-x-4" : "translate-x-0.5"
              }`} />
            </div>
            <span className="text-sm text-stone-600 dark:text-zinc-400">Available Doctors</span>
          </label>
        )}
      </div>

      {(role === "PATIENT" || role === "RECEPTIONIST") && (
        <>
          {loading ? (
            <div className="text-center py-16 text-stone-400 dark:text-zinc-600 text-sm">
              Loading doctors...
            </div>
          ) : filteredDoctors.length === 0 ? (
            <div className="text-center py-16 text-stone-400 dark:text-zinc-600 text-sm">
              {showOnlyAvailable
                ? "No available doctors found. Try removing the availability filter."
                : search
                ? "No doctors match your search."
                : "No doctors registered yet."}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDoctors.map((doctor) => (
                <div
                  key={doctor.id}
                  className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-lg p-5 flex flex-col gap-4"
                >
                  {/* Avatar + name */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-stone-100 dark:bg-zinc-800 flex items-center justify-center text-stone-400 dark:text-zinc-600 shrink-0">
                      <FaUserMd className="text-sm" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-stone-900 dark:text-zinc-100 text-sm leading-tight truncate">
                        Dr. {doctor.firstName} {doctor.lastName}
                      </h3>
                      <span className="text-xs bg-stone-100 dark:bg-zinc-800 text-stone-600 dark:text-zinc-400 px-2 py-0.5 rounded font-medium inline-block mt-0.5">
                        {doctor.specialization}
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="text-xs text-stone-500 dark:text-zinc-500 space-y-1">
                    <p>{doctor.email}</p>
                    <p>{doctor.phone}</p>
                    <p>{doctor.experience} yrs experience</p>
                  </div>

                  {/* Book button */}
                  <button
                    onClick={() => {
                      setBookingDoctor(doctor);
                      setShowBookModal(true);
                    }}
                    className="mt-auto bg-stone-900 hover:bg-stone-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white text-white text-sm font-medium py-2 rounded transition-colors"
                  >
                    Book Appointment
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ADMIN: table */}
      {role === "ADMIN" && (
        <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-lg overflow-x-auto">
          <table className="w-full">
            <thead className="bg-stone-50 dark:bg-zinc-800 border-b border-stone-200 dark:border-zinc-700">
              <tr>
                <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">ID</th>
                <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Name</th>
                <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Specialization</th>
                <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Email</th>
                <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Phone</th>
                <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Exp.</th>
                <th className="px-4 py-3 text-right text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-stone-400 dark:text-zinc-600 text-sm">
                    Loading doctors...
                  </td>
                </tr>
              ) : filteredDoctors.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-stone-400 dark:text-zinc-600 text-sm">
                    {search ? "No doctors match your search." : "No doctors found."}
                  </td>
                </tr>
              ) : (
                filteredDoctors.map((doctor, i) => (
                  <tr
                    key={doctor.id}
                    className={`hover:bg-stone-50 dark:hover:bg-zinc-800/50 ${
                      i < filteredDoctors.length - 1 ? "border-b border-stone-100 dark:border-zinc-800" : ""
                    }`}
                  >
                    <td className="px-4 py-3.5 text-sm text-stone-500 dark:text-zinc-500">{doctor.id}</td>
                    <td className="px-4 py-3.5 text-sm font-medium text-stone-900 dark:text-zinc-100">
                      Dr. {doctor.firstName} {doctor.lastName}
                    </td>
                    <td className="px-4 py-3.5 text-sm text-stone-600 dark:text-zinc-400">{doctor.specialization}</td>
                    <td className="px-4 py-3.5 text-sm text-stone-600 dark:text-zinc-400">{doctor.email}</td>
                    <td className="px-4 py-3.5 text-sm text-stone-600 dark:text-zinc-400">{doctor.phone}</td>
                    <td className="px-4 py-3.5 text-sm text-stone-600 dark:text-zinc-400">{doctor.experience} yrs</td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex justify-end items-center gap-2">
                        {confirmDeleteId === doctor.id ? (
                          <>
                            <span className="text-xs text-stone-500 dark:text-zinc-500">Delete?</span>
                            <button
                              onClick={() => handleDelete(doctor.id)}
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
                                setSelectedDoctor(doctor);
                                setShowEditModal(true);
                              }}
                              className="text-xs font-medium text-stone-600 dark:text-zinc-400 border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 px-3 py-1.5 rounded transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(doctor.id)}
                              className="text-xs font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/30 px-3 py-1.5 rounded transition-colors"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {role === "DOCTOR" && (
        <>
          {loading ? (
            <div className="text-center py-16 text-stone-400 dark:text-zinc-600 text-sm">
              Loading doctors...
            </div>
          ) : filteredDoctors.length === 0 ? (
            <div className="text-center py-16 text-stone-400 dark:text-zinc-600 text-sm">
              No doctors found.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDoctors.map((doctor) => (
                <div
                  key={doctor.id}
                  className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-lg p-5 flex flex-col gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-stone-100 dark:bg-zinc-800 flex items-center justify-center text-stone-400 dark:text-zinc-600 shrink-0">
                      <FaUserMd className="text-sm" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-stone-900 dark:text-zinc-100 text-sm truncate">
                        Dr. {doctor.firstName} {doctor.lastName}
                      </h3>
                      <span className="text-xs bg-stone-100 dark:bg-zinc-800 text-stone-600 dark:text-zinc-400 px-2 py-0.5 rounded font-medium inline-block mt-0.5">
                        {doctor.specialization}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-stone-500 dark:text-zinc-500 space-y-0.5">
                    <p>{doctor.email}</p>
                    <p>{doctor.experience} yrs experience</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Modals */}
      {showModal && (
        <DoctorModal closeModal={() => setShowModal(false)} refreshDoctors={loadDoctors} />
      )}

      {showEditModal && selectedDoctor && (
        <EditDoctorModal
          doctor={selectedDoctor}
          closeModal={() => {
            setShowEditModal(false);
            setSelectedDoctor(null);
          }}
          refreshDoctors={loadDoctors}
        />
      )}

      {showBookModal && bookingDoctor && (
        <AppointmentModal
          closeModal={() => {
            setShowBookModal(false);
            setBookingDoctor(null);
          }}
          refreshAppointments={() => {}}
          preselectedDoctorId={bookingDoctor.id}
        />
      )}

    </div>
  );
}

export default Doctors;
