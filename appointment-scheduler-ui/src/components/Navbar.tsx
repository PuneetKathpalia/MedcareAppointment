import { FaMoon, FaSun, FaUser } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

function Navbar() {
  const { email, role } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="bg-white dark:bg-zinc-900 border-b border-stone-200 dark:border-zinc-800 h-14 flex items-center justify-between px-6 shrink-0 transition-colors">

      <div className="flex items-center gap-2">
        <span className="font-semibold text-stone-900 dark:text-zinc-100 text-sm">MedCare</span>
        <span className="text-stone-300 dark:text-zinc-700 select-none">·</span>
        <span className="text-stone-500 dark:text-zinc-500 text-sm">Appointment Scheduler</span>
      </div>

      <div className="flex items-center gap-3">

        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="p-1.5 text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100 transition-colors rounded"
        >
          {theme === "dark" ? (
            <FaSun className="text-sm" />
          ) : (
            <FaMoon className="text-sm" />
          )}
        </button>

        <div className="w-px h-4 bg-stone-200 dark:bg-zinc-700" />

        <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-500 bg-stone-100 dark:bg-zinc-800 px-2.5 py-1 rounded">
          {role}
        </span>

        <div className="flex items-center gap-1.5">
          <FaUser className="text-xs text-stone-400 dark:text-zinc-600" />
          <span className="text-sm text-stone-600 dark:text-zinc-400 max-w-52 truncate">{email}</span>
        </div>

      </div>
    </header>
  );
}

export default Navbar;
