import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";

import {
  getAppointments,
  getMyPatientAppointments,
  getMyDoctorAppointments,
  cancelAppointment,
  deleteAppointment,
  updateAppointment,
} from "../../services/appointmentService";

import type { Appointment } from "../../types/appointment";

import AppointmentModal from "../../components/AppointmentModal";
import EditAppointmentModal from "../../components/EditAppointmentModal";
import RescheduleAppointmentModal from "../../components/RescheduleAppointmentModal";
import StatusBadge from "../../components/StatusBadge";
import { getApiErrorMessage } from "../../utils/apiError";

function Appointments() {
  const { role } = useAuth();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<number | null>(null);
  const [confirmCompleteId, setConfirmCompleteId] = useState<number | null>(null);

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      let response;
      if (role === "PATIENT")                   response = await getMyPatientAppointments();
      else if (role === "DOCTOR")               response = await getMyDoctorAppointments();
      else           response = await getAppointments();
      setAppointments(response.data);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: number) => {
    try {
      await cancelAppointment(id);
      setConfirmCancelId(null);
      await loadAppointments();
      toast.success("Appointment cancelled successfully.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to cancel appointment."));
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteAppointment(id);
      setConfirmDeleteId(null);
      await loadAppointments();
      toast.success("Appointment deleted successfully.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to delete appointment."));
    }
  };

  const openReschedule = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setShowRescheduleModal(true);
  };

  const openEdit = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setShowEditModal(true);
  };

  const handleComplete = async (appointment: Appointment) => {
    try {
      await updateAppointment(appointment.id, { status: "COMPLETED", reason: appointment.reason });
      setConfirmCompleteId(null);
      await loadAppointments();
      toast.success("Appointment marked as completed.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to complete appointment."));
    }
  };

  const canComplete = (appt: Appointment) => {
    if (appt.status !== "BOOKED") return false;
    const apptDateTime = new Date(`${appt.appointmentDate}T${appt.appointmentTime}`);
    return apptDateTime <= new Date();
  };

  const filteredAppointments = appointments.filter((a) => {
    const s = search.toLowerCase().trim();
    return (
      a.patientName?.toLowerCase().includes(s) ||
      a.doctorName?.toLowerCase().includes(s) ||
      a.status?.toLowerCase().includes(s) ||
      a.reason?.toLowerCase().includes(s) ||
      a.appointmentDate?.includes(s)
    );
  });

  const pageTitle =
    role === "ADMIN"         ? "All Appointments"
    : role === "RECEPTIONIST" ? "All Appointments"
    : role === "DOCTOR"      ? "My Patients' Appointments"
    : "My Appointments";

  const pageSubtitle =
    role === "ADMIN"         ? "Manage all patient appointments"
    : role === "RECEPTIONIST" ? "View and manage appointments"
    : role === "DOCTOR"      ? "Appointments scheduled with you"
    : "Your upcoming and past appointments";

  return (
    <div>

      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 dark:text-zinc-100">{pageTitle}</h1>
          <p className="text-stone-500 dark:text-zinc-500 text-sm mt-1">{pageSubtitle}</p>
        </div>
        {(role === "ADMIN" || role === "PATIENT" || role === "RECEPTIONIST") && (
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-stone-900 hover:bg-stone-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white text-white text-sm font-medium px-4 py-2 rounded transition-colors shrink-0"
          >
            + Book Appointment
          </button>
        )}
      </div>

      <input
        type="text"
        placeholder="Search by patient, doctor, status, reason or date..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="border border-stone-200 dark:border-zinc-700 rounded-md px-3 py-2 text-sm bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-stone-400 dark:focus:ring-zinc-600 w-full max-w-xl mb-6"
      />

      <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-lg overflow-x-auto">
        <table className="w-full">
          <thead className="bg-stone-50 dark:bg-zinc-800 border-b border-stone-200 dark:border-zinc-700">
            <tr>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">ID</th>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Patient</th>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Doctor</th>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Date</th>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Time</th>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Status</th>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Reason</th>
              <th className="px-4 py-3 text-right text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="text-center py-10 text-stone-400 dark:text-zinc-600 text-sm">
                  Loading appointments...
                </td>
              </tr>
            ) : filteredAppointments.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-10 text-stone-400 dark:text-zinc-600 text-sm">
                  {search ? "No appointments match your search." : "No appointments found."}
                </td>
              </tr>
            ) : (
              filteredAppointments.map((appointment, i) => (
                <tr
                  key={appointment.id}
                  className={`hover:bg-stone-50 dark:hover:bg-zinc-800/50 ${
                    i < filteredAppointments.length - 1 ? "border-b border-stone-100 dark:border-zinc-800" : ""
                  }`}
                >
                  <td className="px-4 py-3.5 text-sm text-stone-500 dark:text-zinc-500">{appointment.id}</td>
                  <td className="px-4 py-3.5 text-sm font-medium text-stone-900 dark:text-zinc-100">{appointment.patientName}</td>
                  <td className="px-4 py-3.5 text-sm text-stone-600 dark:text-zinc-400">{appointment.doctorName}</td>
                  <td className="px-4 py-3.5 text-sm text-stone-600 dark:text-zinc-400 whitespace-nowrap">{appointment.appointmentDate}</td>
                  <td className="px-4 py-3.5 text-sm text-stone-600 dark:text-zinc-400 whitespace-nowrap">
                    {appointment.appointmentTime?.substring(0, 5)}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={appointment.status} />
                  </td>
                  <td className="px-4 py-3.5 text-sm text-stone-600 dark:text-zinc-400 max-w-xs truncate">{appointment.reason}</td>

                  <td className="px-4 py-3.5 text-right">
                    <div className="flex justify-end items-center gap-2 flex-wrap">

                      {role === "PATIENT" && appointment.status === "BOOKED" && (
                        <>
                          <button
                            onClick={() => openReschedule(appointment)}
                            className="text-xs font-medium text-stone-600 dark:text-zinc-400 border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 px-3 py-1.5 rounded transition-colors"
                          >
                            Reschedule
                          </button>

                          {confirmCancelId === appointment.id ? (
                            <>
                              <span className="text-xs text-stone-500 dark:text-zinc-500">Cancel?</span>
                              <button
                                onClick={() => handleCancel(appointment.id)}
                                className="text-xs font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/30 px-3 py-1.5 rounded transition-colors"
                              >
                                Yes
                              </button>
                              <button
                                onClick={() => setConfirmCancelId(null)}
                                className="text-xs font-medium text-stone-600 dark:text-zinc-400 border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 px-3 py-1.5 rounded transition-colors"
                              >
                                No
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => setConfirmCancelId(appointment.id)}
                              className="text-xs font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/30 px-3 py-1.5 rounded transition-colors"
                            >
                              Cancel
                            </button>
                          )}
                        </>
                      )}

                      {role !== "PATIENT" && (
                        <>
                          {appointment.status === "BOOKED" && (
                          <button
                            onClick={() => openEdit(appointment)}
                            className="text-xs font-medium text-stone-600 dark:text-zinc-400 border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 px-3 py-1.5 rounded transition-colors"
                          >
                            Edit
                          </button>
                          )}

                          {(role === "ADMIN" || role === "RECEPTIONIST") && appointment.status === "BOOKED" && (
                            <button
                              onClick={() => openReschedule(appointment)}
                              className="text-xs font-medium text-stone-600 dark:text-zinc-400 border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 px-3 py-1.5 rounded transition-colors"
                            >
                              Reschedule
                            </button>
                          )}

                          {canComplete(appointment) && (
                            confirmCompleteId === appointment.id ? (
                              <>
                                <span className="text-xs text-stone-500 dark:text-zinc-500">Complete?</span>
                                <button
                                  onClick={() => handleComplete(appointment)}
                                  className="text-xs font-medium text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 px-3 py-1.5 rounded transition-colors"
                                >
                                  Yes
                                </button>
                                <button
                                  onClick={() => setConfirmCompleteId(null)}
                                  className="text-xs font-medium text-stone-600 dark:text-zinc-400 border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 px-3 py-1.5 rounded transition-colors"
                                >
                                  No
                                </button>
                              </>
                            ) : (
                              <button
                                onClick={() => setConfirmCompleteId(appointment.id)}
                                className="text-xs font-medium text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 px-3 py-1.5 rounded transition-colors"
                              >
                                Complete
                              </button>
                            )
                          )}

                          {role === "ADMIN" && (
                            <>
                              {confirmDeleteId === appointment.id ? (
                                <>
                                  <span className="text-xs text-stone-500 dark:text-zinc-500">Delete?</span>
                                  <button
                                    onClick={() => handleDelete(appointment.id)}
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
                                <button
                                  onClick={() => setConfirmDeleteId(appointment.id)}
                                  className="text-xs font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/30 px-3 py-1.5 rounded transition-colors"
                                >
                                  Delete
                                </button>
                              )}
                            </>
                          )}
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

      {showAddModal && (
        <AppointmentModal
          closeModal={() => setShowAddModal(false)}
          refreshAppointments={loadAppointments}
        />
      )}

      {showEditModal && selectedAppointment && (
        <EditAppointmentModal
          appointment={selectedAppointment}
          closeModal={() => {
            setShowEditModal(false);
            setSelectedAppointment(null);
          }}
          refreshAppointments={loadAppointments}
        />
      )}

      {showRescheduleModal && selectedAppointment && (
        <RescheduleAppointmentModal
          appointment={selectedAppointment}
          closeModal={() => {
            setShowRescheduleModal(false);
            setSelectedAppointment(null);
          }}
          refreshAppointments={loadAppointments}
        />
      )}

    </div>
  );
}

export default Appointments;
