import { Link } from "react-router-dom";
import {
  Bookmark,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileText,
  PlayCircle,
  Settings2,
} from "lucide-react";

export default function MaterialCard({ material, isAdmin, onToggleProgress, busyId }) {
  const isVideo = material.type === "VIDEO";
  const isBusy = busyId === material._id;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-700">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {material.subject}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                isVideo
                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300"
                  : "bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300"
              }`}
            >
              {isVideo ? (
                <PlayCircle className="h-3.5 w-3.5" />
              ) : (
                <FileText className="h-3.5 w-3.5" />
              )}
              {material.type}
            </span>
          </div>

          {!isAdmin && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() =>
                onToggleProgress(material._id, { bookmarked: !material.isBookmarked })
              }
              className={`rounded-lg p-1.5 transition ${
                material.isBookmarked
                  ? "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400"
                  : "text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-300"
              }`}
              title={material.isBookmarked ? "Remove bookmark" : "Bookmark lesson"}
            >
              <Bookmark
                className={`h-4 w-4 ${material.isBookmarked ? "fill-current" : ""}`}
              />
            </button>
          )}
        </div>

        <Link
          to={`/materials/${material._id}`}
          className="block text-base font-bold leading-snug text-slate-900 transition hover:text-teal-700 dark:text-white dark:hover:text-teal-400"
        >
          {material.title}
        </Link>

        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {material.description || "No description provided for this lesson."}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
        {isAdmin ? (
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Manage in Admin
          </Link>
        ) : (
          <button
            type="button"
            disabled={isBusy}
            onClick={() =>
              onToggleProgress(material._id, { completed: !material.isCompleted })
            }
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              material.isCompleted
                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/70 dark:text-emerald-300 dark:hover:bg-emerald-900/70"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            {material.isCompleted ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <Circle className="h-4 w-4" />
            )}
            {material.isCompleted ? "Completed" : "Mark Complete"}
          </button>
        )}

        <Link
          to={`/materials/${material._id}`}
          className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-teal-800"
        >
          {isAdmin ? "Preview" : "Open Lesson"}
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
