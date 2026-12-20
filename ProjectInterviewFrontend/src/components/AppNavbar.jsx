import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { useAuth } from "../features/auth/hooks/useAuth.js";
import useInterview from "../features/interview/hooks/userInterview.js";
import {
  ChevronDownIcon,
  CloseIcon,
  FileTextIcon,
  FolderIcon,
  HomeIcon,
  LogOutIcon,
  MenuIcon,
} from "./Icons.jsx";
import { Spinner } from "./LoadingStates.jsx";

function getScoreBadgeClasses(score) {
  if (score >= 75) return "bg-emerald-500/10 text-emerald-300 border-emerald-500/25";
  if (score >= 50) return "bg-amber-500/10 text-amber-300 border-amber-500/25";
  return "bg-rose-500/10 text-rose-300 border-rose-500/25";
}

const AppNavbar = () => {
  const { user, handleLogout, submitting } = useAuth();
  const {
    reports,
    hasFetchedReports,
    loadingReports,
    fetchReports,
    resetInterviewState,
  } = useInterview();
  const navigate = useNavigate();
  const location = useLocation();

  const [openSwitcherPath, setOpenSwitcherPath] = useState(null);
  const [openMobilePath, setOpenMobilePath] = useState(null);
  const switcherRef = useRef(null);

  const switcherOpen = openSwitcherPath === location.pathname;
  const mobileMenuOpen = openMobilePath === location.pathname;

  useEffect(() => {
    if (!hasFetchedReports && !loadingReports) {
      fetchReports();
    }
  }, [hasFetchedReports, loadingReports, fetchReports]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (switcherRef.current && !switcherRef.current.contains(event.target)) {
        setOpenSwitcherPath(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const onLogout = async () => {
    await handleLogout();
    resetInterviewState();
    navigate("/login");
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
      isActive
        ? "bg-zinc-800 text-white"
        : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
    }`;

  const currentReportId = location.pathname.startsWith("/interview/")
    ? location.pathname.split("/interview/")[1]
    : null;

  const activeReport = reports.find((item) => item._id === currentReportId);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand & Nav */}
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="flex items-center gap-2 text-base font-semibold tracking-tight text-white focus:outline-none"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
              P
            </span>
            <span>prepAnalyze</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              <HomeIcon className="h-4 w-4" />
              <span>Studio</span>
            </NavLink>
            <NavLink to="/reports" className={navLinkClass}>
              <FolderIcon className="h-4 w-4" />
              <span>Reports</span>
              {reports.length > 0 && (
                <span className="rounded-md bg-zinc-800 px-1.5 py-0.5 text-xs text-zinc-300">
                  {reports.length}
                </span>
              )}
            </NavLink>
          </nav>
        </div>

        {/* Right Controls */}
        <div className="hidden items-center gap-3 md:flex">
          <div className="relative" ref={switcherRef}>
            <button
              type="button"
              onClick={() =>
                setOpenSwitcherPath((prev) =>
                  prev === location.pathname ? null : location.pathname
                )
              }
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800"
            >
              <FileTextIcon className="h-3.5 w-3.5 text-zinc-400" />
              <span className="max-w-[170px] truncate">
                {activeReport ? activeReport.title : "Switch Report"}
              </span>
              <ChevronDownIcon
                className={`h-3.5 w-3.5 text-zinc-400 transition-transform ${
                  switcherOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {switcherOpen && (
              <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 shadow-xl">
                <div className="flex items-center justify-between border-b border-zinc-800 px-3.5 py-2.5">
                  <span className="text-xs font-medium text-zinc-400">
                    Saved Reports ({reports.length})
                  </span>
                  <Link
                    to="/reports"
                    className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
                  >
                    View all
                  </Link>
                </div>
                <div className="max-h-72 overflow-y-auto p-1.5">
                  {loadingReports && reports.length === 0 ? (
                    <div className="flex items-center justify-center gap-2 py-6 text-xs text-zinc-400">
                      <Spinner className="h-4 w-4" /> Loading reports...
                    </div>
                  ) : reports.length === 0 ? (
                    <div className="px-3 py-6 text-center text-xs text-zinc-400">
                      No reports yet. Create one from Studio.
                    </div>
                  ) : (
                    reports.map((item) => {
                      const isCurrent = item._id === currentReportId;
                      return (
                        <button
                          key={item._id}
                          type="button"
                          onClick={() => navigate(`/interview/${item._id}`)}
                          className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition ${
                            isCurrent
                              ? "bg-zinc-800 text-white"
                              : "text-zinc-300 hover:bg-zinc-800/60"
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{item.title}</p>
                            <p className="mt-0.5 text-[11px] text-zinc-500">
                              {new Date(item.createdAt).toLocaleDateString(undefined, {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-medium ${getScoreBadgeClasses(
                              item.matchScore ?? 0
                            )}`}
                          >
                            {item.matchScore ?? 0}%
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
                <div className="border-t border-zinc-800 p-1.5">
                  <Link
                    to="/"
                    className="flex w-full items-center justify-center rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-indigo-500"
                  >
                    + New Report
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 border-l border-zinc-800 pl-3">
            <span className="text-xs font-medium capitalize text-zinc-300">
              {user?.username || "User"}
            </span>
            <button
              type="button"
              onClick={onLogout}
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800 hover:text-white disabled:opacity-50"
            >
              {submitting ? (
                <Spinner className="h-3.5 w-3.5" />
              ) : (
                <LogOutIcon className="h-3.5 w-3.5" />
              )}
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() =>
            setOpenMobilePath((prev) =>
              prev === location.pathname ? null : location.pathname
            )
          }
          className="inline-flex items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-300 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? (
            <CloseIcon className="h-5 w-5" />
          ) : (
            <MenuIcon className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-zinc-800 bg-zinc-950 px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            <NavLink to="/" end className={navLinkClass}>
              <HomeIcon className="h-4 w-4" />
              <span>Studio</span>
            </NavLink>
            <NavLink to="/reports" className={navLinkClass}>
              <FolderIcon className="h-4 w-4" />
              <span>Reports ({reports.length})</span>
            </NavLink>
          </div>

          {reports.length > 0 && (
            <div className="mt-3 border-t border-zinc-800 pt-3">
              <p className="mb-2 text-xs font-medium text-zinc-500">
                Recent Reports
              </p>
              <div className="max-h-40 space-y-1 overflow-y-auto">
                {reports.slice(0, 6).map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => navigate(`/interview/${item._id}`)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs ${
                      item._id === currentReportId
                        ? "bg-zinc-800 text-white"
                        : "bg-zinc-900 text-zinc-300"
                    }`}
                  >
                    <span className="truncate pr-2">{item.title}</span>
                    <span className="shrink-0 font-medium text-zinc-400">
                      {item.matchScore ?? 0}%
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-3 flex items-center justify-between border-t border-zinc-800 pt-3">
            <div>
              <p className="text-sm font-medium capitalize text-zinc-200">
                {user?.username}
              </p>
              <p className="text-xs text-zinc-500">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300"
            >
              <LogOutIcon className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default AppNavbar;
