import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileText,
  PlayCircle,
  Settings2,
} from "lucide-react";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/useAuth";
import { apiFetch, getYouTubeEmbedUrl } from "../lib/api";

export default function MaterialDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  const [material, setMaterial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const res = await apiFetch(`/api/v1/materials/${id}`);
        if (active) setMaterial(res?.data || null);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  const handleToggle = async (changes) => {
    if (!material) return;
    setUpdating(true);
    try {
      const res = await apiFetch(`/api/v1/progress/${material._id}`, {
        method: "PATCH",
        body: changes,
      });
      const updated = res?.data?.progress;
      setMaterial((prev) => ({
        ...prev,
        isCompleted: updated?.completed ?? prev.isCompleted,
        isBookmarked: updated?.bookmarked ?? prev.isBookmarked,
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const embedUrl = getYouTubeEmbedUrl(material?.url);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline dark:text-teal-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {isAdmin ? "Library" : "Dashboard"}
        </Link>

        {loading ? (
          <div className="mt-6 h-80 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
        ) : error ? (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
            {error}
          </div>
        ) : (
          material && (
            <div className="mt-6 space-y-6">
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {material.subject}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                        material.type === "VIDEO"
                          ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300"
                          : "bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300"
                      }`}
                    >
                      {material.type === "VIDEO" ? (
                        <PlayCircle className="h-3.5 w-3.5" />
                      ) : (
                        <FileText className="h-3.5 w-3.5" />
                      )}
                      {material.type}
                    </span>
                  </div>

                  {isAdmin ? (
                    <Link
                      to="/admin"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <Settings2 className="h-4 w-4" />
                      Manage in Admin Console
                    </Link>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={updating}
                        onClick={() => handleToggle({ bookmarked: !material.isBookmarked })}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                          material.isBookmarked
                            ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        }`}
                      >
                        <Bookmark
                          className={`h-4 w-4 ${material.isBookmarked ? "fill-current" : ""}`}
                        />
                        {material.isBookmarked ? "Bookmarked" : "Bookmark"}
                      </button>

                      <button
                        type="button"
                        disabled={updating}
                        onClick={() => handleToggle({ completed: !material.isCompleted })}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                          material.isCompleted
                            ? "bg-emerald-600 text-white hover:bg-emerald-700"
                            : "bg-teal-700 text-white hover:bg-teal-800"
                        }`}
                      >
                        {material.isCompleted ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <Circle className="h-4 w-4" />
                        )}
                        {material.isCompleted ? "Completed" : "Mark as Completed"}
                      </button>
                    </div>
                  )}
                </div>

                <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
                  {material.title}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {material.description || "No description provided."}
                </p>

                {material.uploadedBy?.fullName && (
                  <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                    Uploaded by{" "}
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {material.uploadedBy.fullName}
                    </span>
                  </p>
                )}
              </section>

              {embedUrl ? (
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-black shadow-sm dark:border-slate-800">
                  <div className="aspect-video w-full">
                    <iframe
                      src={embedUrl}
                      title={material.title}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </section>
              ) : (
                <section className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
                  <FileText className="h-12 w-12 text-teal-700 dark:text-teal-400" />
                  <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
                    External Learning Resource
                  </h2>
                  <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">
                    Open the study guide or document in a new tab to review it.
                  </p>
                  <a
                    href={material.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
                  >
                    Open Resource
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </section>
              )}

              <div className="flex justify-end">
                <a
                  href={material.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-400"
                >
                  Open original URL in new tab
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          )
        )}
      </main>
    </div>
  );
}
