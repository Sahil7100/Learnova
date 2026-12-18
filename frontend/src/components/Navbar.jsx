import { Link, NavLink, useNavigate } from "react-router-dom";
import { BookOpen, LayoutDashboard, LogOut, ShieldCheck, User } from "lucide-react";
import { useAuth } from "../context/useAuth";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
      isActive
        ? "bg-teal-50 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/dashboard" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-slate-900 dark:text-white">
              Learnova
            </span>
            <span className="block text-[10px] font-semibold tracking-wider text-teal-700 uppercase dark:text-teal-400">
              A NEW WAY TO LEARN.
            </span>
          </div>
        </Link>

        {user && (
          <nav className="flex items-center gap-1 sm:gap-2">
            <NavLink to="/dashboard" className={linkClass}>
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">
                {user.role === "ADMIN" ? "Library" : "Dashboard"}
              </span>
            </NavLink>

            <NavLink to="/profile" className={linkClass}>
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Profile</span>
            </NavLink>

            {user.role === "ADMIN" && (
              <NavLink to="/admin" className={linkClass}>
                <ShieldCheck className="h-4 w-4" />
                <span className="hidden sm:inline">Admin</span>
              </NavLink>
            )}

            <div className="ml-2 hidden items-center gap-2 border-l border-slate-200 pl-3 dark:border-slate-700 md:flex">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {user.fullName}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide ${
                  user.role === "ADMIN"
                    ? "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300"
                    : "bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-300"
                }`}
              >
                {user.role}
              </span>
            </div>

            <ThemeToggle className="ml-1" />

            <button
              type="button"
              onClick={handleLogout}
              className="ml-1 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
