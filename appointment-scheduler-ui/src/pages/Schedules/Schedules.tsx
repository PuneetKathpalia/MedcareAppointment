import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { getSchedules, getSchedulesByDoctor, deleteSchedule } from "../../services/scheduleService";
import { getDoctors } from "../../services/doctorService";
import type { Schedule } from "../../types/schedule";
import type { Doctor } from "../../types/doctor";
import ScheduleModal from "../../components/ScheduleModal";
import EditScheduleModal from "../../components/EditScheduleModal";
import ScheduleBadge from "../../components/ScheduleBadge";
import { getApiErrorMessage } from "../../utils/apiError";

function Schedules() {
  const { role, email } = useAuth();

  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const [myDoctorId, setMyDoctorId] = useState<number | null>(null);

  useEffect(() => {
    if (role === "DOCTOR") {
      findMyDoctorAndLoadSchedules();
    } else {
      loadAllSchedules();
    }
  }, [role]);

  const findMyDoctorAndLoadSchedules = async () => {
    try {
      setLoading(true);
      const res = await getDoctors();
      const allDoctors: Doctor[] = res.data;
      const myDoctor = allDoctors.find(
        (d) => d.email.toLowerCase() === email?.toLowerCase()
      );
      if (myDoctor) {
        setMyDoctorId(myDoctor.id);
        const schedRes = await getSchedulesByDoctor(myDoctor.id);
        setSchedules(schedRes.data);
      } else {
        setSchedules([]);
        toast.error("No doctor profile found matching your account email.");
      }
    } catch {
      toast.error("Unable to load schedules");
    } finally {
      setLoading(false);
    }
  };

  const loadAllSchedules = async () => {
    try {
      setLoading(true);
      const res = await getSchedules();
      setSchedules(res.data);
    } catch {
      toast.error("Unable to load schedules");
    } finally {
      setLoading(false);
    }
  };

  const loadSchedules = () => {
    if (role === "DOCTOR") findMyDoctorAndLoadSchedules();
    else loadAllSchedules();
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteSchedule(id);
      setConfirmDeleteId(null);
      loadSchedules();
      toast.success("Schedule deleted successfully");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to delete schedule."));
    }
  };

  const filteredSchedules = schedules.filter((s) => {
    const st = search.toLowerCase();
    return (
      s.doctorName?.toLowerCase().includes(st) ||
      s.availableDate.includes(st)
    );
  });

  return (
    <div>

      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 dark:text-zinc-100">
            {role === "DOCTOR" ? "My Schedule" : "Doctor Schedules"}
          </h1>
          <p className="text-stone-500 dark:text-zinc-500 text-sm mt-1">
            {role === "DOCTOR"
              ? "Your scheduled availability slots"
              : role === "RECEPTIONIST"
              ? "View doctor availability"
              : "Manage doctor availability and working schedules"}
          </p>
        </div>
        {role !== "RECEPTIONIST" && (
          <button
            onClick={() => setShowModal(true)}
            className="bg-stone-900 hover:bg-stone-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white text-white text-sm font-medium px-4 py-2 rounded transition-colors shrink-0"
          >
            + Add Schedule
          </button>
        )}
      </div>

      <input
        type="text"
        placeholder="Search by doctor or date..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="border border-stone-200 dark:border-zinc-700 rounded-md px-3 py-2 text-sm bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-stone-400 dark:focus:ring-zinc-600 w-full max-w-sm mb-6"
      />

      <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-lg overflow-x-auto">
        <table className="w-full">
          <thead className="bg-stone-50 dark:bg-zinc-800 border-b border-stone-200 dark:border-zinc-700">
            <tr>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">ID</th>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Doctor</th>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Date</th>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Start</th>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">End</th>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Status</th>
              {role !== "RECEPTIONIST" && (
                <th className="px-4 py-3 text-right text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="text-center py-10 text-stone-400 dark:text-zinc-600 text-sm">
                  Loading schedules...
                </td>
              </tr>
            ) : filteredSchedules.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-10 text-stone-400 dark:text-zinc-600 text-sm">
                  {search ? "No schedules match your search." : "No schedules found."}
                </td>
              </tr>
            ) : (
              filteredSchedules.map((schedule, i) => (
                <tr
                  key={schedule.id}
                  className={`hover:bg-stone-50 dark:hover:bg-zinc-800/50 ${
                    i < filteredSchedules.length - 1 ? "border-b border-stone-100 dark:border-zinc-800" : ""
                  }`}
                >
                  <td className="px-4 py-3.5 text-sm text-stone-500 dark:text-zinc-500">{schedule.id}</td>
                  <td className="px-4 py-3.5 text-sm font-medium text-stone-900 dark:text-zinc-100">{schedule.doctorName}</td>
                  <td className="px-4 py-3.5 text-sm text-stone-600 dark:text-zinc-400">{schedule.availableDate}</td>
                  <td className="px-4 py-3.5 text-sm text-stone-600 dark:text-zinc-400">{schedule.startTime?.substring(0, 5)}</td>
                  <td className="px-4 py-3.5 text-sm text-stone-600 dark:text-zinc-400">{schedule.endTime?.substring(0, 5)}</td>
                  <td className="px-4 py-3.5">
                    <ScheduleBadge available={schedule.available} />
                  </td>
                  {role !== "RECEPTIONIST" && (
                  <td className="px-4 py-3.5 text-right">
                    <div className="flex justify-end items-center gap-2">
                      {confirmDeleteId === schedule.id ? (
                        <>
                          <span className="text-xs text-stone-500 dark:text-zinc-500">Delete?</span>
                          <button
                            onClick={() => handleDelete(schedule.id)}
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
                              setSelectedSchedule(schedule);
                              setShowEditModal(true);
                            }}
                            className="text-xs font-medium text-stone-600 dark:text-zinc-400 border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 px-3 py-1.5 rounded transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(schedule.id)}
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
        <ScheduleModal
          closeModal={() => setShowModal(false)}
          refreshSchedules={loadSchedules}
          preselectedDoctorId={role === "DOCTOR" ? myDoctorId : null}
        />
      )}

      {showEditModal && selectedSchedule && (
        <EditScheduleModal
          schedule={selectedSchedule}
          closeModal={() => {
            setShowEditModal(false);
            setSelectedSchedule(null);
          }}
          refreshSchedules={loadSchedules}
        />
      )}

    </div>
  );
}

export default Schedules;
