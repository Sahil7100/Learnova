import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bookmark,
  BookOpenCheck,
  CheckCircle2,
  Layers,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import Navbar from "../components/Navbar";
import MaterialCard from "../components/MaterialCard";
import { useAuth } from "../context/useAuth";
import { apiFetch } from "../lib/api";

export default function DashboardPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  const [materials, setMaterials] = useState([]);
  const [summary, setSummary] = useState({
    totalMaterials: 0,
    completedCount: 0,
    bookmarkedCount: 0,
    completionPercentage: 0,
    subjectBreakdown: [],
  });
  const [adminStats, setAdminStats] = useState({
    totalStudents: 0,
    totalMaterials: 0,
    totalCompletions: 0,
    materialsBySubject: [],
  });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [subject, setSubject] = useState("ALL");
  const [type, setType] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const buildMaterialsQuery = useCallback(() => {
    const params = new URLSearchParams({
      page: String(page),
      limit: "9",
    });
    if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
    if (subject !== "ALL") params.set("subject", subject);
    if (type !== "ALL") params.set("type", type);
    if (!isAdmin) {
      if (statusFilter === "COMPLETED") params.set("completed", "true");
      if (statusFilter === "INCOMPLETE") params.set("completed", "false");
      if (statusFilter === "BOOKMARKED") params.set("bookmarked", "true");
    }
    return params.toString();
  }, [debouncedSearch, isAdmin, page, statusFilter, subject, type]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        if (isAdmin) {
          const res = await apiFetch("/api/v1/users/admin/stats");
          if (active && res?.data) setAdminStats(res.data);
        } else {
          const res = await apiFetch("/api/v1/progress/me");
          if (active && res?.data) setSummary(res.data);
        }
      } catch {
        // Handled cleanly if stats or progress are empty
      }
    })();
    return () => {
      active = false;
    };
  }, [isAdmin]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const query = buildMaterialsQuery();
        const res = await apiFetch(`/api/v1/materials?${query}`);
        if (!active) return;
        setMaterials(res?.data?.materials || []);
        setPagination(res?.data?.pagination || { page: 1, totalPages: 1, total: 0 });
        setError("");
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [buildMaterialsQuery]);

  const handleToggleProgress = async (materialId, changes) => {
    setBusyId(materialId);
    try {
      const res = await apiFetch(`/api/v1/progress/${materialId}`, {
        method: "PATCH",
        body: changes,
      });
      const updated = res?.data?.progress;
      const nextSummary = res?.data?.summary;

      if (nextSummary) setSummary(nextSummary);
      setMaterials((prev) =>
        prev.map((m) =>
          m._id === materialId
            ? {
                ...m,
                isCompleted: updated?.completed ?? m.isCompleted,
                isBookmarked: updated?.bookmarked ?? m.isBookmarked,
                completedAt: updated?.completedAt ?? m.completedAt,
              }
            : m
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  };

  const subjectChips = isAdmin
    ? adminStats.materialsBySubject.map((item) => ({
        subject: item.subject,
        label: `${item.subject} (${item.count})`,
      }))
    : summary.subjectBreakdown.map((item) => ({
        subject: item.subject,
        label: `${item.subject} (${item.completed}/${item.total})`,
      }));

  const totalChipCount = isAdmin ? adminStats.totalMaterials : summary.totalMaterials;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {isAdmin ? (
          <section className="rounded-2xl bg-gradient-to-r from-slate-900 via-teal-900 to-teal-800 p-6 text-white shadow-lg sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  Admin Library Preview
                </p>
                <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
                  Welcome back, {user?.fullName}
                </h1>
                <p className="mt-1 text-sm text-teal-100">
                  Preview how published courses appear to students or jump to the console to publish and edit lessons.
                </p>
                <Link
                  to="/admin"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Open Admin Console
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur-xs">
                  <div className="flex items-center gap-1.5 text-xs text-teal-100">
                    <Users className="h-4 w-4" />
                    Students
                  </div>
                  <p className="mt-1 text-xl font-bold">{adminStats.totalStudents}</p>
                </div>
                <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur-xs">
                  <div className="flex items-center gap-1.5 text-xs text-teal-100">
                    <Layers className="h-4 w-4" />
                    Materials
                  </div>
                  <p className="mt-1 text-xl font-bold">{adminStats.totalMaterials}</p>
                </div>
                <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur-xs">
                  <div className="flex items-center gap-1.5 text-xs text-teal-100">
                    <BookOpenCheck className="h-4 w-4" />
                    Completions
                  </div>
                  <p className="mt-1 text-xl font-bold">{adminStats.totalCompletions}</p>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="rounded-2xl bg-gradient-to-r from-teal-800 to-teal-700 p-6 text-white shadow-lg sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-200">
                  Learning Progress
                </p>
                <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
                  Welcome back, {user?.fullName}
                </h1>
                <p className="mt-1 text-sm text-teal-100">
                  Track your lessons across subjects, bookmark key materials, and keep steady momentum.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur-xs">
                  <div className="flex items-center gap-1.5 text-xs text-teal-100">
                    <CheckCircle2 className="h-4 w-4" />
                    Completed
                  </div>
                  <p className="mt-1 text-xl font-bold">
                    {summary.completedCount}/{summary.totalMaterials}
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur-xs">
                  <div className="flex items-center gap-1.5 text-xs text-teal-100">
                    <Bookmark className="h-4 w-4" />
                    Saved
                  </div>
                  <p className="mt-1 text-xl font-bold">{summary.bookmarkedCount}</p>
                </div>
                <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur-xs">
                  <div className="flex items-center gap-1.5 text-xs text-teal-100">
                    <Layers className="h-4 w-4" />
                    Subjects
                  </div>
                  <p className="mt-1 text-xl font-bold">
                    {summary.subjectBreakdown?.length || 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-teal-100">
                <span>Overall Course Completion</span>
                <span>{summary.completionPercentage}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-teal-950/40">
                <div
                  className="h-full rounded-full bg-emerald-300 transition-all duration-300"
                  style={{ width: `${summary.completionPercentage}%` }}
                />
              </div>
            </div>
          </section>
        )}

        {subjectChips.length > 0 && (
          <section className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSubject("ALL");
                setPage(1);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                subject === "ALL"
                  ? "bg-teal-700 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              All Subjects ({totalChipCount})
            </button>
            {subjectChips.map((item) => (
              <button
                key={item.subject}
                type="button"
                onClick={() => {
                  setSubject(item.subject);
                  setPage(1);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  subject === item.subject
                    ? "bg-teal-700 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {item.label}
              </button>
            ))}
          </section>
        )}

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className={`grid grid-cols-1 gap-3 ${isAdmin ? "md:grid-cols-3" : "md:grid-cols-4"}`}>
            <div className="relative md:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search lessons by title, topic, or subject..."
                className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:ring-teal-900"
              />
            </div>

            <select
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="ALL">All Formats</option>
              <option value="VIDEO">Video Lessons</option>
              <option value="PDF">PDF / Study Notes</option>
            </select>

            {!isAdmin && (
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="ALL">All Progress</option>
                <option value="INCOMPLETE">Not Completed</option>
                <option value="COMPLETED">Completed</option>
                <option value="BOOKMARKED">Bookmarked</option>
              </select>
            )}
          </div>
        </section>

        {error && (
          <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
            {error}
          </div>
        )}

        <section className="mt-6">
          {loading ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                />
              ))}
            </div>
          ) : materials.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
              <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
                No learning materials match your filters
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Try clearing the search query or switching filters.
              </p>
              {(subject !== "ALL" || type !== "ALL" || statusFilter !== "ALL" || searchInput) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setSubject("ALL");
                    setType("ALL");
                    setStatusFilter("ALL");
                    setPage(1);
                  }}
                  className="mt-4 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {materials.map((mat) => (
                  <MaterialCard
                    key={mat._id}
                    material={mat}
                    isAdmin={isAdmin}
                    onToggleProgress={handleToggleProgress}
                    busyId={busyId}
                  />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    Previous
                  </button>
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}
