import { NavLink, useNavigate } from "react-router-dom";
import {
  FaHome,
  FaUser,
  FaUserInjured,
  FaUserMd,
  FaCalendarAlt,
  FaClipboardList,
  FaSignOutAlt,
  FaUserCheck,
} from "react-icons/fa";

function Sidebar() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("email");
    navigate("/login");
  };

  const menuClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-md mx-2 text-sm transition-colors ${
      isActive
        ? "bg-stone-100 dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 font-medium"
        : "text-stone-500 dark:text-zinc-500 hover:bg-stone-50 dark:hover:bg-zinc-800/60 hover:text-stone-900 dark:hover:text-zinc-100"
    }`;

  return (
    <div className="w-64 min-h-screen bg-white dark:bg-zinc-900 border-r border-stone-200 dark:border-zinc-800 flex flex-col shrink-0 transition-colors">

      <div className="h-14 flex items-center px-5 border-b border-stone-200 dark:border-zinc-800">
        <span className="font-bold text-stone-900 dark:text-zinc-100 tracking-tight text-sm">MedCare</span>
        <span className="ml-2 text-xs text-stone-400 dark:text-zinc-600">Scheduler</span>
      </div>

      <nav className="flex-1 py-4 space-y-0.5">

        <NavLink to="/dashboard" end className={menuClass}>
          <FaHome className="text-xs shrink-0" />
          Dashboard
        </NavLink>


        {role === "ADMIN" && (
          <>
            <NavLink to="/dashboard/patients" className={menuClass}>
              <FaUserInjured className="text-xs shrink-0" />
              Patients
            </NavLink>
            <NavLink to="/dashboard/doctors" className={menuClass}>
              <FaUserMd className="text-xs shrink-0" />
              Doctors
            </NavLink>
            <NavLink to="/dashboard/schedules" className={menuClass}>
              <FaCalendarAlt className="text-xs shrink-0" />
              Schedules
            </NavLink>
            <NavLink to="/dashboard/appointments" className={menuClass}>
              <FaClipboardList className="text-xs shrink-0" />
              Appointments
            </NavLink>
            <NavLink to="/dashboard/receptionists" className={menuClass}>
              <FaUserCheck className="text-xs shrink-0" />
              Receptionists
            </NavLink>
          </>
        )}


        {role === "RECEPTIONIST" && (
          <>
            <NavLink to="/dashboard/patients" className={menuClass}>
              <FaUserInjured className="text-xs shrink-0" />
              Patients
            </NavLink>
            <NavLink to="/dashboard/doctors" className={menuClass}>
              <FaUserMd className="text-xs shrink-0" />
              Find a Doctor
            </NavLink>
            <NavLink to="/dashboard/schedules" className={menuClass}>
              <FaCalendarAlt className="text-xs shrink-0" />
              Doctor Schedules
            </NavLink>
            <NavLink to="/dashboard/appointments" className={menuClass}>
              <FaClipboardList className="text-xs shrink-0" />
              Appointments
            </NavLink>
          </>
        )}


        {role === "DOCTOR" && (
          <>
            <NavLink to="/dashboard/schedules" className={menuClass}>
              <FaCalendarAlt className="text-xs shrink-0" />
              My Schedule
            </NavLink>
            <NavLink to="/dashboard/appointments" className={menuClass}>
              <FaClipboardList className="text-xs shrink-0" />
              My Appointments
            </NavLink>
          </>
        )}

        {/* PATIENT */}
        {role === "PATIENT" && (
          <>
            <NavLink to="/dashboard/doctors" className={menuClass}>
              <FaUserMd className="text-xs shrink-0" />
              Find Doctors
            </NavLink>
            <NavLink to="/dashboard/appointments" className={menuClass}>
              <FaClipboardList className="text-xs shrink-0" />
              My Appointments
            </NavLink>
            <NavLink to="/dashboard/profile" className={menuClass}>
              <FaUser className="text-xs shrink-0" />
              My Profile
            </NavLink>
          </>
        )}

      </nav>

      <div className="border-t border-stone-200 dark:border-zinc-800 p-3">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm text-stone-500 dark:text-zinc-500 hover:text-stone-900 dark:hover:text-zinc-100 hover:bg-stone-50 dark:hover:bg-zinc-800 rounded-md transition-colors"
        >
          <FaSignOutAlt className="text-xs" />
          Sign out
        </button>
      </div>

    </div>
  );
}

export default Sidebar;
