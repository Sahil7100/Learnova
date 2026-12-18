import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, XCircle } from "lucide-react";
import ThemeToggle from "../components/ThemeToggle";
import { apiFetch } from "../lib/api";

export default function VerifyEmailPage() {
  const { token } = useParams();
  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState("Verifying your email address...");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiFetch(`/api/v1/auth/verify-email/${token}`);
        if (active) {
          setStatus("success");
          setMessage(res?.message || "Your email has been verified.");
        }
      } catch (err) {
        if (active) {
          setStatus("error");
          setMessage(err.message || "Verification link is invalid or expired.");
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 dark:bg-slate-950">
      <div className="relative w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-xl dark:border dark:border-slate-800 dark:bg-slate-900">
        <div className="absolute right-4 top-4">
          <ThemeToggle />
        </div>

        {status === "verifying" && (
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-teal-700 border-t-transparent dark:border-teal-400" />
        )}
        {status === "success" && (
          <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-emerald-600 dark:text-emerald-400" />
        )}
        {status === "error" && (
          <XCircle className="mx-auto mb-4 h-12 w-12 text-rose-600 dark:text-rose-400" />
        )}

        <h1 className="text-xl font-bold text-slate-900 dark:text-white">
          Email Verification
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{message}</p>

        <Link
          to="/login"
          className="mt-6 inline-block rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Continue to Login
        </Link>
      </div>
    </div>
  );
}
