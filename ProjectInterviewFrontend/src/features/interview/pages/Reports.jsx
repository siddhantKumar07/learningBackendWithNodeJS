import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import useInterview from "../hooks/userInterview.js";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  DownloadIcon,
  FileTextIcon,
  SearchIcon,
  TrashIcon,
} from "../../../components/Icons.jsx";
import { ReportsGridSkeleton, Spinner } from "../../../components/LoadingStates.jsx";

function getScoreBadge(score = 0) {
  if (score >= 75) {
    return "border-emerald-500/25 bg-emerald-500/10 text-emerald-300";
  }
  if (score >= 50) {
    return "border-amber-500/25 bg-amber-500/10 text-amber-300";
  }
  return "border-rose-500/25 bg-rose-500/10 text-rose-300";
}

const Reports = () => {
  const navigate = useNavigate();
  const {
    reports,
    hasFetchedReports,
    loadingReports,
    downloadingPdfId,
    deletingId,
    error,
    clearError,
    fetchReports,
    generatePdf,
    deleteReport,
  } = useInterview();

  const [query, setQuery] = useState("");
  const [scoreFilter, setScoreFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    if (!hasFetchedReports && !loadingReports) {
      fetchReports();
    }
  }, [hasFetchedReports, loadingReports, fetchReports]);

  const filteredReports = useMemo(() => {
    const q = query.trim().toLowerCase();

    return [...reports]
      .filter((item) => {
        const matchesQuery =
          !q ||
          item.title?.toLowerCase().includes(q) ||
          item.skillGaps?.some((gap) => gap.skill?.toLowerCase().includes(q));

        const score = item.matchScore ?? 0;
        const matchesScore =
          scoreFilter === "all" ||
          (scoreFilter === "strong" && score >= 75) ||
          (scoreFilter === "moderate" && score >= 50 && score < 75) ||
          (scoreFilter === "low" && score < 50);

        return matchesQuery && matchesScore;
      })
      .sort((a, b) => {
        if (sortBy === "oldest") {
          return new Date(a.createdAt) - new Date(b.createdAt);
        }
        if (sortBy === "score_high") {
          return (b.matchScore ?? 0) - (a.matchScore ?? 0);
        }
        if (sortBy === "score_low") {
          return (a.matchScore ?? 0) - (b.matchScore ?? 0);
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
  }, [reports, query, scoreFilter, sortBy]);

  const handleDelete = async (id) => {
    const deleted = await deleteReport(id);
    if (deleted) {
      setConfirmDeleteId(null);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            All Reports
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Browse, search, or manage your saved interview reports.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
        >
          <span>+ New Report</span>
        </Link>
      </header>

      {error && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-200">
          <div className="flex items-center gap-2">
            <AlertCircleIcon className="h-4 w-4 text-rose-400" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={clearError}
            className="cursor-pointer text-xs font-medium text-rose-300 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by job title or skill..."
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: "All" },
            { id: "strong", label: "75%+" },
            { id: "moderate", label: "50-74%" },
            { id: "low", label: "<50%" },
          ].map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => setScoreFilter(filter.id)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                scoreFilter === filter.id
                  ? "bg-zinc-100 text-zinc-950"
                  : "bg-zinc-950 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
              }`}
            >
              {filter.label}
            </button>
          ))}

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort reports"
            className="cursor-pointer rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-200 outline-none focus:border-indigo-500"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="score_high">Highest match</option>
            <option value="score_low">Lowest match</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      {loadingReports && reports.length === 0 ? (
        <ReportsGridSkeleton count={6} />
      ) : reports.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/50 p-10 text-center">
          <FileTextIcon className="mx-auto mb-3 h-8 w-8 text-zinc-500" />
          <h2 className="text-base font-semibold text-white">
            No interview reports yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-zinc-400">
            Create your first report from Studio to see it listed here.
          </p>
          <Link
            to="/"
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-500"
          >
            <span>Go to Studio</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-8 text-center">
          <p className="text-sm text-zinc-300">
            No reports match your search or filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setScoreFilter("all");
            }}
            className="mt-2 cursor-pointer text-xs font-medium text-indigo-400 hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredReports.map((item) => {
            const techCount = item.technicalQuestions?.length ?? 0;
            const behCount = item.behavioralQuestions?.length ?? 0;
            const planDays = item.preparationPlan?.length ?? 0;
            const topGaps = item.skillGaps?.slice(0, 3) ?? [];
            const isDownloading = downloadingPdfId === item._id;
            const isDeleting = deletingId === item._id;
            const isConfirming = confirmDeleteId === item._id;

            return (
              <article
                key={item._id}
                className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900 p-4 transition hover:border-zinc-700"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="line-clamp-2 text-sm font-semibold text-white">
                      {item.title}
                    </h2>
                    <span
                      className={`shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium ${getScoreBadge(
                        item.matchScore ?? 0
                      )}`}
                    >
                      {item.matchScore ?? 0}%
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-zinc-500">
                    {new Date(item.createdAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-zinc-400">
                    <span className="rounded bg-zinc-800 px-2 py-0.5">
                      {techCount} Tech Qs
                    </span>
                    <span className="rounded bg-zinc-800 px-2 py-0.5">
                      {behCount} Behavioral Qs
                    </span>
                    {planDays > 0 && (
                      <span className="rounded bg-zinc-800 px-2 py-0.5">
                        {planDays}-Day Plan
                      </span>
                    )}
                  </div>

                  {topGaps.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {topGaps.map((gap) => (
                        <span
                          key={gap.skill}
                          className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-[11px] text-zinc-400"
                        >
                          {gap.skill}
                        </span>
                      ))}
                      {item.skillGaps.length > 3 && (
                        <span className="px-1 py-0.5 text-[11px] text-zinc-500">
                          +{item.skillGaps.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-4 border-t border-zinc-800 pt-3">
                  {isConfirming ? (
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-2">
                      <span className="text-xs text-rose-200">
                        Delete report?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="cursor-pointer rounded px-2 py-1 text-xs text-zinc-300 hover:bg-zinc-800"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item._id)}
                          disabled={isDeleting}
                          className="inline-flex cursor-pointer items-center gap-1 rounded bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-500 disabled:opacity-60"
                        >
                          {isDeleting && <Spinner className="h-3 w-3" />}
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/interview/${item._id}`)}
                        className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-600"
                      >
                        <span>Open</span>
                        <ArrowRightIcon className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => generatePdf(item._id, item.title)}
                        disabled={isDownloading}
                        title="Download tailored resume PDF"
                        className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-600 hover:text-white disabled:opacity-60"
                      >
                        {isDownloading ? (
                          <Spinner className="h-3.5 w-3.5" />
                        ) : (
                          <DownloadIcon className="h-3.5 w-3.5" />
                        )}
                        <span>PDF</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item._id)}
                        title="Delete report"
                        className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 p-1.5 text-zinc-400 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
                        aria-label={`Delete ${item.title}`}
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
};

export default Reports;
