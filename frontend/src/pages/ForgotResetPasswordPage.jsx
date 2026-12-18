import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import ThemeToggle from "../components/ThemeToggle";
import { apiFetch } from "../lib/api";

export default function ForgotResetPasswordPage() {
  const { token } = useParams();
  const isResetMode = Boolean(token);

  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);
    try {
      if (isResetMode) {
        const res = await apiFetch(`/api/v1/auth/reset-password/${token}`, {
          method: "POST",
          body: { newPassword },
        });
        setMessage(res?.message || "Password reset successfully.");
      } else {
        const res = await apiFetch("/api/v1/auth/forgot-password", {
          method: "POST",
          body: { email },
        });
        setMessage(res?.message || "Password reset link sent to your email.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-teal-900 via-teal-800 to-slate-900 px-4 dark:from-slate-950 dark:via-slate-900 dark:to-teal-950">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl dark:border dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-teal-700 uppercase dark:text-teal-400">
              Learnova · A NEW WAY TO LEARN.
            </p>
            <h1 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
              {isResetMode ? "Set New Password" : "Reset Your Password"}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {isResetMode
                ? "Choose a new password with 8+ characters, 1 letter, and 1 number."
                : "Enter your account email and we will send you a reset link."}
            </p>
          </div>
          <ThemeToggle />
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
            {error}
          </div>
        )}
        {message && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {isResetMode ? (
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                New Password
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:ring-teal-900"
              />
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:ring-teal-900"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-teal-700 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
          >
            {submitting
              ? "Submitting..."
              : isResetMode
              ? "Update Password"
              : "Send Reset Email"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm">
          <Link
            to="/login"
            className="font-semibold text-teal-700 hover:underline dark:text-teal-400"
          >
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
