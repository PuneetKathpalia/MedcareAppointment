import { useEffect, useState } from "react";
import DashboardCard from "../../components/DashboardCard";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { FaUser, FaUserMd, FaCalendarAlt, FaClipboardList } from "react-icons/fa";

import { getPatients } from "../../services/patientService";
import { getDoctors, getAvailableDoctorIds } from "../../services/doctorService";
import { getSchedules } from "../../services/scheduleService";
import {
  getAppointments,
  getMyPatientAppointments,
  getMyDoctorAppointments,
} from "../../services/appointmentService";

import type { Appointment } from "../../types/appointment";

function Dashboard() {
  const { role, email } = useAuth();

  const [patientCount, setPatientCount]         = useState<number | null>(null);
  const [doctorCount, setDoctorCount]           = useState<number | null>(null);
  const [scheduleCount, setScheduleCount]       = useState<number | null>(null);
  const [availableDoctorCount, setAvailableDoctorCount] = useState<number | null>(null);
  const [appointments, setAppointments]         = useState<Appointment[]>([]);
  const [loading, setLoading]                   = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      if (role === "ADMIN") {
        const [patients, doctors, schedules, appts] = await Promise.all([
          getPatients(),
          getDoctors(),
          getSchedules(),
          getAppointments(),
        ]);
        setPatientCount(patients.data.length);
        setDoctorCount(doctors.data.length);
        setScheduleCount(schedules.data.length);
        setAppointments(appts.data);
      } else if (role === "RECEPTIONIST") {
        const [patients, doctors, availIds, appts] = await Promise.all([
          getPatients(),
          getDoctors(),
          getAvailableDoctorIds(),
          getAppointments(),
        ]);
        setPatientCount(patients.data.length);
        setDoctorCount(doctors.data.length);
        setAvailableDoctorCount(availIds.data.length);
        setAppointments(appts.data);
      } else if (role === "PATIENT") {
        const appts = await getMyPatientAppointments();
        setAppointments(appts.data);
      } else if (role === "DOCTOR") {
        const appts = await getMyDoctorAppointments();
        setAppointments(appts.data);
      }
    } catch {
      // silent — loading spinner stops via finally
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split("T")[0];
  const todaysAppointments = appointments.filter((a) => a.appointmentDate === today);
  const upcoming = appointments.filter(
    (a) => a.status === "BOOKED" && a.appointmentDate >= today
  );

  const displayName = email
    ? email.split("@")[0].charAt(0).toUpperCase() + email.split("@")[0].slice(1)
    : "there";

  const recentAppointments = role === "RECEPTIONIST"
    ? todaysAppointments
    : [...appointments].reverse().slice(0, 5);

  return (
    <div>

      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-stone-900 dark:text-zinc-100">Dashboard</h1>
        <p className="text-stone-500 dark:text-zinc-500 text-sm mt-1">
          Welcome back, {displayName}
        </p>
      </div>

      {/* ADMIN stat grid */}
      {role === "ADMIN" && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <DashboardCard
            title="Patients"
            value={loading ? "—" : (patientCount ?? "—")}
            description="Registered patients"
            icon={<FaUser />}
            color="blue"
          />
          <DashboardCard
            title="Doctors"
            value={loading ? "—" : (doctorCount ?? "—")}
            description="Active doctors"
            icon={<FaUserMd />}
            color="teal"
          />
          <DashboardCard
            title="Schedules"
            value={loading ? "—" : (scheduleCount ?? "—")}
            description="Total schedules"
            icon={<FaCalendarAlt />}
            color="amber"
          />
          <DashboardCard
            title="Appointments"
            value={loading ? "—" : appointments.length}
            description="All appointments"
            icon={<FaClipboardList />}
            color="violet"
          />
        </div>
      )}

      {/* RECEPTIONIST stat grid */}
      {role === "RECEPTIONIST" && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <DashboardCard
            title="Today's Appointments"
            value={loading ? "—" : todaysAppointments.length}
            description="Scheduled for today"
            icon={<FaClipboardList />}
            color="violet"
          />
          <DashboardCard
            title="Upcoming"
            value={loading ? "—" : upcoming.length}
            description="Booked & future"
            icon={<FaCalendarAlt />}
            color="amber"
          />
          <DashboardCard
            title="Available Doctors"
            value={loading ? "—" : (availableDoctorCount ?? "—")}
            description="With open slots"
            icon={<FaUserMd />}
            color="teal"
          />
          <DashboardCard
            title="Patients"
            value={loading ? "—" : (patientCount ?? "—")}
            description="Registered patients"
            icon={<FaUser />}
            color="blue"
          />
        </div>
      )}

      {/* PATIENT stat grid */}
      {role === "PATIENT" && (
        <div className="grid grid-cols-2 gap-4 mb-8 max-w-xs">
          <DashboardCard
            title="My Appointments"
            value={loading ? "—" : appointments.length}
          />
          <DashboardCard
            title="Upcoming"
            value={loading ? "—" : upcoming.length}
            description="Booked & future"
          />
        </div>
      )}

      {/* DOCTOR stat grid */}
      {role === "DOCTOR" && (
        <div className="grid grid-cols-2 gap-4 mb-8 max-w-xs">
          <DashboardCard
            title="My Appointments"
            value={loading ? "—" : appointments.length}
          />
          <DashboardCard
            title="Upcoming"
            value={loading ? "—" : upcoming.length}
            description="Booked & future"
          />
        </div>
      )}

      {/* Recent / Today's appointments */}
      <div>
        <h2 className="text-sm font-semibold text-stone-900 dark:text-zinc-100 mb-3">
          {role === "RECEPTIONIST"
            ? "Today's Appointments"
            : role === "ADMIN"
            ? "Recent Appointments"
            : "My Recent Appointments"}
        </h2>

        <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-lg overflow-x-auto">
          {loading ? (
            <p className="text-stone-400 dark:text-zinc-600 text-sm text-center py-10">
              Loading...
            </p>
          ) : recentAppointments.length === 0 ? (
            <p className="text-stone-400 dark:text-zinc-600 text-sm text-center py-10">
              {role === "RECEPTIONIST" ? "No appointments today." : "No appointments yet."}
            </p>
          ) : (
            <table className="w-full">
              <thead className="bg-stone-50 dark:bg-zinc-800 border-b border-stone-200 dark:border-zinc-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Patient</th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Doctor</th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Date</th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Time</th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-wide font-medium text-stone-500 dark:text-zinc-500">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentAppointments.map((appt, i) => (
                  <tr
                    key={appt.id}
                    className={`hover:bg-stone-50 dark:hover:bg-zinc-800/50 ${
                      i < recentAppointments.length - 1
                        ? "border-b border-stone-100 dark:border-zinc-800"
                        : ""
                    }`}
                  >
                    <td className="px-4 py-3.5 text-sm text-stone-900 dark:text-zinc-100 font-medium">{appt.patientName}</td>
                    <td className="px-4 py-3.5 text-sm text-stone-600 dark:text-zinc-400">{appt.doctorName}</td>
                    <td className="px-4 py-3.5 text-sm text-stone-600 dark:text-zinc-400 whitespace-nowrap">{appt.appointmentDate}</td>
                    <td className="px-4 py-3.5 text-sm text-stone-600 dark:text-zinc-400 whitespace-nowrap">{appt.appointmentTime?.substring(0, 5)}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={appt.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

    </div>
  );
}

export default Dashboard;
