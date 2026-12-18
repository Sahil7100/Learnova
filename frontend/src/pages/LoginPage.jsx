import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { BookOpen, KeyRound, Mail } from "lucide-react";
import ThemeToggle from "../components/ThemeToggle";
import { useAuth } from "../context/useAuth";
import { apiFetch } from "../lib/api";

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showResend, setShowResend] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setShowResend(false);
    setSubmitting(true);
    try {
      await login({ email, password });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
      if (err.status === 403 && err.message.toLowerCase().includes("verify")) {
        setShowResend(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    setError("");
    setInfo("");
    try {
      const res = await apiFetch("/api/v1/auth/resend-email-verification", {
        method: "POST",
        body: { email },
      });
      setInfo(res?.message || "Verification link sent if your account exists.");
      setShowResend(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const fillDemoAccount = (role) => {
    setError("");
    setInfo("");
    if (role === "ADMIN") {
      setEmail("admin@learnova.com");
      setPassword("Admin@1234");
    } else {
      setEmail("student@learnova.com");
      setPassword("Student@1234");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-teal-900 via-teal-800 to-slate-900 px-4 py-10 dark:from-slate-950 dark:via-slate-900 dark:to-teal-950">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl dark:border dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-700 text-white">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Learnova
              </h1>
              <p className="text-[11px] font-semibold tracking-wider text-teal-700 uppercase dark:text-teal-400">
                A NEW WAY TO LEARN.
              </p>
            </div>
          </div>
          <ThemeToggle />
        </div>

        <div className="mb-5 rounded-xl border border-teal-100 bg-teal-50/70 p-3 dark:border-teal-900 dark:bg-teal-950/40">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-teal-900 dark:text-teal-300">
            Quick Demo Accounts
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => fillDemoAccount("STUDENT")}
              className="flex-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-teal-800 shadow-xs ring-1 ring-teal-200 transition hover:bg-teal-100 dark:bg-slate-800 dark:text-teal-300 dark:ring-teal-800 dark:hover:bg-slate-700"
            >
              Student Demo
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount("ADMIN")}
              className="flex-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 shadow-xs ring-1 ring-amber-200 transition hover:bg-amber-50 dark:bg-slate-800 dark:text-amber-300 dark:ring-amber-800 dark:hover:bg-slate-700"
            >
              Admin Demo
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
            <p>{error}</p>
            {showResend && email && (
              <button
                type="button"
                onClick={handleResendVerification}
                className="mt-2 font-semibold underline hover:text-rose-900 dark:hover:text-rose-200"
              >
                Resend verification email
              </button>
            )}
          </div>
        )}

        {info && (
          <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
            {info}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Email address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:ring-teal-900"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:ring-teal-900"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-teal-700 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
          New here?{" "}
          <Link
            to="/register"
            className="font-semibold text-teal-700 hover:underline dark:text-teal-400"
          >
            Create a student account
          </Link>
        </p>
      </div>
    </div>
  );
}
