import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { register } from "../../services/authService";
import {
  FaUserMd,
  FaCalendarAlt,
  FaClipboardList,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";

const features = [
  { Icon: FaUserMd,        text: "Find the right doctor for your needs" },
  { Icon: FaCalendarAlt,   text: "Book available time slots instantly" },
  { Icon: FaClipboardList, text: "Manage all your appointments in one place" },
];

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const [showPassword, setShowPassword]     = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await register({ email: formData.email, password: formData.password });

      toast.success("Account created! Please log in.");
      navigate("/login");
    } catch (error: any) {
      setError(error.response?.data?.message || "Unable to register. Please try again.");
    } finally {
      setLoading(false);
    }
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
            Create your patient account to start booking and managing appointments with your doctors.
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
            <h2 className="text-xl font-bold text-stone-900 dark:text-zinc-100">Create your account</h2>
            <p className="text-stone-500 dark:text-zinc-500 text-sm mt-1">
              Register to book and manage your appointments
            </p>
          </div>

          {error && (
            <div className="mb-5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 text-red-600 dark:text-red-400 px-3 py-2.5 rounded-md text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label className="block text-sm font-medium text-stone-700 dark:text-zinc-300 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="patient@example.com"
                required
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
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  required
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

            <div>
              <label className="block text-sm font-medium text-stone-700 dark:text-zinc-300 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  required
                  className={`${inputCls} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((p) => !p)}
                  tabIndex={-1}
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 dark:text-zinc-600 hover:text-stone-600 dark:hover:text-zinc-400 transition-colors"
                >
                  {showConfirmPassword ? <FaEyeSlash className="text-sm" /> : <FaEye className="text-sm" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-stone-900 hover:bg-stone-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white disabled:opacity-50 text-white font-medium py-2.5 rounded-md text-sm transition-colors"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

          </form>

          <p className="text-center text-stone-500 dark:text-zinc-500 mt-5 text-sm">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-stone-900 dark:text-zinc-100 font-medium hover:underline underline-offset-2"
            >
              Sign in
            </Link>
          </p>

        </div>
      </div>

    </div>
  );
}

export default Register;
