import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { login } from "../../services/authService";
import {
  FaUserMd,
  FaCalendarAlt,
  FaClipboardList,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";

const features = [
  { Icon: FaUserMd,       text: "Find the right doctor for your needs" },
  { Icon: FaCalendarAlt,  text: "Book available time slots instantly" },
  { Icon: FaClipboardList, text: "Manage all your appointments in one place" },
];

function Login() {
  const navigate = useNavigate();

  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      toast.error("Please enter your email and password.");
      return;
    }
    try {
      setLoading(true);
      const response = await login({ email, password });
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("role", response.data.role);
      localStorage.setItem("email", email);
      navigate("/dashboard");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleLogin();
  };

  const inputCls =
    "w-full border border-stone-200 dark:border-zinc-700 rounded-md px-3 py-2.5 text-sm bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-stone-400 dark:focus:ring-zinc-600";

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-stone-50 dark:bg-zinc-950 transition-colors">

      {/* ── LEFT: info panel ── */}
      <div className="
        bg-stone-100 dark:bg-zinc-900
        border-b md:border-b-0 md:border-r border-stone-200 dark:border-zinc-800
        flex flex-col justify-center
        px-8 py-10
        md:w-5/12 lg:w-2/5
        md:sticky md:top-0 md:h-screen
        md:px-12 lg:px-16
      ">
        <div className="max-w-xs">

          <p className="text-xs font-semibold uppercase tracking-widest text-stone-400 dark:text-zinc-600 mb-6">
            MedCare
          </p>

          <h1 className="text-2xl md:text-3xl font-bold text-stone-900 dark:text-zinc-100 leading-snug mb-4">
            Healthcare appointments,<br className="hidden sm:block" />
            made simpler.
          </h1>

          <p className="text-sm text-stone-500 dark:text-zinc-500 leading-relaxed mb-8">
            Manage schedules, book appointments, and keep your care organized in one place.
          </p>

          <ul className="space-y-3">
            {features.map(({ Icon, text }, i) => (
              <li key={i} className="flex items-center gap-3">
                <div className="w-7 h-7 rounded bg-white dark:bg-zinc-800 border border-stone-200 dark:border-zinc-700 flex items-center justify-center shrink-0">
                  <Icon className="text-xs text-stone-500 dark:text-zinc-400" />
                </div>
                <span className="text-sm text-stone-600 dark:text-zinc-400">{text}</span>
              </li>
            ))}
          </ul>

        </div>
      </div>

      {/* ── RIGHT: form ── */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">

          <div className="mb-8">
            <h2 className="text-xl font-bold text-stone-900 dark:text-zinc-100">Welcome back</h2>
            <p className="text-stone-500 dark:text-zinc-500 text-sm mt-1">Sign in to your account to continue</p>
          </div>

          <div className="space-y-4">

            <div>
              <label className="block text-sm font-medium text-stone-700 dark:text-zinc-300 mb-1.5">
                Email
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={handleKeyDown}
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 dark:text-zinc-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className={`${inputCls} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 dark:text-zinc-600 hover:text-stone-600 dark:hover:text-zinc-400 transition-colors"
                >
                  {showPassword ? <FaEyeSlash className="text-sm" /> : <FaEye className="text-sm" />}
                </button>
              </div>
            </div>

          </div>

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full mt-6 bg-stone-900 hover:bg-stone-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white disabled:opacity-50 text-white font-medium py-2.5 rounded-md text-sm transition-colors"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

          <p className="text-center text-stone-500 dark:text-zinc-500 mt-5 text-sm">
            New to MedCare?{" "}
            <Link
              to="/register"
              className="text-stone-900 dark:text-zinc-100 font-medium hover:underline underline-offset-2"
            >
              Create a patient account
            </Link>
          </p>

        </div>
      </div>

    </div>
  );
}

export default Login;
