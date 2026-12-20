import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import useInterview from "../hooks/userInterview.js";
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  CheckIcon,
  CodeIcon,
  CopyIcon,
  DownloadIcon,
  EyeIcon,
  EyeOffIcon,
  FileTextIcon,
  FolderIcon,
  MapIcon,
  MessageSquareIcon,
  SearchIcon,
} from "../../../components/Icons.jsx";
import { ReportPageSkeleton, Spinner } from "../../../components/LoadingStates.jsx";

function getScoreTheme(score = 0) {
  if (score >= 75) {
    return {
      text: "text-emerald-400",
      badge: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
      label: "Strong Match",
    };
  }
  if (score >= 50) {
    return {
      text: "text-amber-400",
      badge: "border-amber-500/25 bg-amber-500/10 text-amber-300",
      label: "Moderate Match",
    };
  }
  return {
    text: "text-rose-400",
    badge: "border-rose-500/25 bg-rose-500/10 text-rose-300",
    label: "Needs Preparation",
  };
}

function readLocalStorageMap(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const InterviewWorkspace = ({ interviewId }) => {
  const navigate = useNavigate();
  const {
    report,
    reports,
    hasFetchedReports,
    loadingReport,
    loadingReports,
    downloadingPdfId,
    error,
    clearError,
    fetchReportById,
    fetchReports,
    generatePdf,
  } = useInterview();

  const [activeTab, setActiveTab] = useState("technical");
  const [questionQuery, setQuestionQuery] = useState("");
  const [practiceMode, setPracticeMode] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState({});
  const [practicedMap, setPracticedMap] = useState(() =>
    readLocalStorageMap(`prep_practiced_${interviewId}`)
  );
  const [completedDaysMap, setCompletedDaysMap] = useState(() =>
    readLocalStorageMap(`prep_days_${interviewId}`)
  );
  const [severityFilter, setSeverityFilter] = useState("all");
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    if (interviewId) {
      fetchReportById(interviewId);
    }
  }, [interviewId, fetchReportById]);

  useEffect(() => {
    if (!hasFetchedReports && !loadingReports) {
      fetchReports();
    }
  }, [hasFetchedReports, loadingReports, fetchReports]);

  const togglePracticed = (key) => {
    setPracticedMap((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(`prep_practiced_${interviewId}`, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const toggleDayComplete = (dayKey) => {
    setCompletedDaysMap((prev) => {
      const next = { ...prev, [dayKey]: !prev[dayKey] };
      try {
        localStorage.setItem(`prep_days_${interviewId}`, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleCopy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Clipboard ignored
    }
  };

  const technicalQuestions = useMemo(
    () => report?.technicalQuestions ?? [],
    [report]
  );
  const behavioralQuestions = useMemo(
    () => report?.behavioralQuestions ?? [],
    [report]
  );
  const preparationPlan = useMemo(
    () => report?.preparationPlan ?? [],
    [report]
  );
  const skillGaps = useMemo(() => report?.skillGaps ?? [], [report]);

  const totalQuestions = technicalQuestions.length + behavioralQuestions.length;
  const practicedCount = Object.values(practicedMap).filter(Boolean).length;
  const completedDaysCount = Object.values(completedDaysMap).filter(Boolean).length;

  const filteredQuestions = useMemo(() => {
    const source =
      activeTab === "technical" ? technicalQuestions : behavioralQuestions;
    const q = questionQuery.trim().toLowerCase();
    if (!q) return source;
    return source.filter(
      (item) =>
        item.question?.toLowerCase().includes(q) ||
        item.intention?.toLowerCase().includes(q) ||
        item.answer?.toLowerCase().includes(q)
    );
  }, [activeTab, technicalQuestions, behavioralQuestions, questionQuery]);

  const filteredSkillGaps = useMemo(() => {
    if (severityFilter === "all") return skillGaps;
    return skillGaps.filter((gap) => gap.severity === severityFilter);
  }, [skillGaps, severityFilter]);

  const otherReports = useMemo(
    () => reports.filter((item) => item._id !== interviewId),
    [reports, interviewId]
  );

  if (loadingReport) {
    return <ReportPageSkeleton />;
  }

  if (!report) {
    return (
      <main className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
        <div className="w-full rounded-xl border border-zinc-800 bg-zinc-900 p-8">
          <AlertCircleIcon className="mx-auto mb-3 h-8 w-8 text-rose-400" />
          <h1 className="text-xl font-semibold text-white">
            Report not found
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            {error ||
              "This interview report could not be loaded or may have been deleted."}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/reports"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
            >
              <FolderIcon className="h-4 w-4" />
              <span>All Reports</span>
            </Link>
            <Link
              to="/"
              className="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
            >
              Create New Report
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const tabs = [
    {
      id: "technical",
      label: "Technical Q&A",
      count: technicalQuestions.length,
      icon: CodeIcon,
    },
    {
      id: "behavioral",
      label: "Behavioral Q&A",
      count: behavioralQuestions.length,
      icon: MessageSquareIcon,
    },
    {
      id: "roadmap",
      label: "Prep Roadmap",
      count: preparationPlan.length,
      icon: MapIcon,
    },
    {
      id: "context",
      label: "Role & Inputs",
      count: null,
      icon: FileTextIcon,
    },
  ];

  const isDownloadingPdf = downloadingPdfId === interviewId;
  const scoreTheme = getScoreTheme(report.matchScore ?? 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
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

      <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)_280px]">
        {/* Left Sidebar */}
        <aside className="flex flex-col gap-5">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
            <div className="mb-3 flex items-center justify-between">
              <Link
                to="/reports"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-white"
              >
                <ArrowLeftIcon className="h-3.5 w-3.5" />
                <span>All Reports</span>
              </Link>
              <Link
                to="/"
                className="text-xs font-medium text-indigo-400 transition hover:text-indigo-300"
              >
                + New
              </Link>
            </div>

            <nav className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:pb-0">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex shrink-0 cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                      isActive
                        ? "bg-zinc-800 text-white"
                        : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-zinc-400" />
                      <span>{tab.label}</span>
                    </span>
                    {tab.count !== null && (
                      <span className="rounded bg-zinc-950 px-1.5 py-0.5 text-[11px] text-zinc-400">
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => generatePdf(interviewId, report.title)}
              disabled={isDownloadingPdf}
              className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2.5 text-xs font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-65"
            >
              {isDownloadingPdf ? (
                <>
                  <Spinner className="h-4 w-4" />
                  <span>Generating PDF...</span>
                </>
              ) : (
                <>
                  <DownloadIcon className="h-4 w-4" />
                  <span>Download Resume PDF</span>
                </>
              )}
            </button>
          </div>

          {/* Switch Other Reports */}
          <div className="hidden rounded-xl border border-zinc-800 bg-zinc-900 p-4 lg:block">
            <div className="mb-2.5 flex items-center justify-between">
              <h2 className="text-xs font-medium text-zinc-400">
                Other Reports
              </h2>
              <span className="text-xs text-zinc-500">{otherReports.length}</span>
            </div>

            {otherReports.length === 0 ? (
              <p className="text-xs text-zinc-500">
                Your older reports will show here for quick switching.
              </p>
            ) : (
              <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
                {otherReports.map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => navigate(`/interview/${item._id}`)}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-transparent bg-zinc-950 px-2.5 py-2 text-left transition hover:border-zinc-700 hover:bg-zinc-800"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-zinc-200">
                        {item.title}
                      </p>
                      <p className="text-[10px] text-zinc-500">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] font-medium text-zinc-400">
                      {item.matchScore ?? 0}%
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 space-y-5">
          {/* Header Card */}
          <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                {report.createdAt && (
                  <p className="text-xs text-zinc-500">
                    Generated{" "}
                    {new Date(report.createdAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                )}

                <h1 className="mt-1 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                  {report.title}
                </h1>

                <div className="mt-3 flex flex-wrap gap-2 text-xs text-zinc-400">
                  <span className="rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1">
                    Practiced: <strong className="text-zinc-200">{practicedCount}/{totalQuestions}</strong>
                  </span>
                  <span className="rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1">
                    Roadmap: <strong className="text-zinc-200">{completedDaysCount}/{preparationPlan.length}</strong>
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3">
                <div>
                  <p className="text-[11px] text-zinc-500">Match Score</p>
                  <p className={`text-2xl font-semibold ${scoreTheme.text}`}>
                    {report.matchScore ?? 0}%
                  </p>
                </div>
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${scoreTheme.badge}`}
                >
                  {scoreTheme.label}
                </span>
              </div>
            </div>
          </section>

          {/* Technical / Behavioral Q&A */}
          {(activeTab === "technical" || activeTab === "behavioral") && (
            <section className="space-y-4">
              <div className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    value={questionQuery}
                    onChange={(e) => setQuestionQuery(e.target.value)}
                    placeholder={`Search ${activeTab} questions...`}
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setPracticeMode((prev) => !prev);
                    setRevealedKeys({});
                  }}
                  className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                    practiceMode
                      ? "border-indigo-500/40 bg-indigo-500/15 text-indigo-300"
                      : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700"
                  }`}
                >
                  {practiceMode ? (
                    <>
                      <EyeIcon className="h-4 w-4" />
                      <span>Practice Mode: ON</span>
                    </>
                  ) : (
                    <>
                      <EyeOffIcon className="h-4 w-4" />
                      <span>Hide Answers</span>
                    </>
                  )}
                </button>
              </div>

              {filteredQuestions.length === 0 ? (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-8 text-center text-sm text-zinc-400">
                  No questions match &ldquo;{questionQuery}&rdquo;.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredQuestions.map((item, index) => {
                    const qKey = `${activeTab}_${index}_${item.question.slice(0, 24)}`;
                    const isPracticed = Boolean(practicedMap[qKey]);
                    const isAnswerVisible = !practiceMode || Boolean(revealedKeys[qKey]);

                    return (
                      <article
                        key={qKey}
                        className={`rounded-xl border p-5 transition ${
                          isPracticed
                            ? "border-emerald-500/30 bg-zinc-900"
                            : "border-zinc-800 bg-zinc-900"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-indigo-400">
                            {activeTab === "technical" ? "Technical" : "Behavioral"} Q
                            {index + 1}
                          </span>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy(
                                  qKey,
                                  `Q: ${item.question}\n\nApproach: ${item.answer}`
                                )
                              }
                              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-300 hover:border-zinc-700 hover:text-white"
                            >
                              {copiedKey === qKey ? (
                                <>
                                  <CheckIcon className="h-3.5 w-3.5 text-emerald-400" />
                                  <span className="text-emerald-300">Copied</span>
                                </>
                              ) : (
                                <>
                                  <CopyIcon className="h-3.5 w-3.5" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => togglePracticed(qKey)}
                              className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                                isPracticed
                                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                                  : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700"
                              }`}
                            >
                              <CheckIcon className="h-3.5 w-3.5" />
                              <span>{isPracticed ? "Practiced" : "Mark Practiced"}</span>
                            </button>
                          </div>
                        </div>

                        <h2 className="mt-3 text-base font-semibold leading-relaxed text-white">
                          {item.question}
                        </h2>

                        <div className="mt-3 rounded-lg border border-zinc-800 bg-zinc-950 p-3.5">
                          <p className="text-xs font-medium text-zinc-400">
                            What they want to know
                          </p>
                          <p className="mt-1 text-sm leading-6 text-zinc-300">
                            {item.intention}
                          </p>
                        </div>

                        {isAnswerVisible ? (
                          <div className="mt-3 rounded-lg border border-zinc-800 bg-zinc-950 p-3.5">
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-medium text-zinc-400">
                                Suggested answer
                              </p>
                              {practiceMode && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setRevealedKeys((prev) => ({
                                      ...prev,
                                      [qKey]: false,
                                    }))
                                  }
                                  className="cursor-pointer text-xs text-zinc-400 hover:text-zinc-200"
                                >
                                  Hide
                                </button>
                              )}
                            </div>
                            <p className="mt-1.5 whitespace-pre-line text-sm leading-6 text-zinc-200">
                              {item.answer}
                            </p>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedKeys((prev) => ({ ...prev, [qKey]: true }))
                            }
                            className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-700 bg-zinc-950 py-2.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-500 hover:text-white"
                          >
                            <EyeIcon className="h-4 w-4" />
                            <span>Reveal suggested answer</span>
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Preparation Roadmap */}
          {activeTab === "roadmap" && (
            <section className="space-y-4">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-300">
                    Progress ({completedDaysCount} of {preparationPlan.length} completed)
                  </span>
                  <span className="font-semibold text-zinc-200">
                    {preparationPlan.length > 0
                      ? Math.round((completedDaysCount / preparationPlan.length) * 100)
                      : 0}
                    %
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                    style={{
                      width: `${
                        preparationPlan.length > 0
                          ? (completedDaysCount / preparationPlan.length) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>

              {preparationPlan.length === 0 ? (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-8 text-center text-sm text-zinc-400">
                  No preparation roadmap items found.
                </div>
              ) : (
                <div className="space-y-3">
                  {preparationPlan.map((item, idx) => {
                    const dayKey = `${item.day}_${idx}`;
                    const isDone = Boolean(completedDaysMap[dayKey]);

                    return (
                      <article
                        key={dayKey}
                        className={`flex flex-col gap-3 rounded-xl border p-4 transition sm:flex-row sm:items-start ${
                          isDone
                            ? "border-emerald-500/30 bg-zinc-900"
                            : "border-zinc-800 bg-zinc-900"
                        }`}
                      >
                        <div className="flex items-center justify-between sm:block">
                          <span className="inline-flex min-w-18 items-center justify-center rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs font-semibold text-indigo-400">
                            {item.day}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleDayComplete(dayKey)}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium sm:hidden ${
                              isDone
                                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                                : "border-zinc-800 bg-zinc-950 text-zinc-300"
                            }`}
                          >
                            <CheckIcon className="h-3.5 w-3.5" />
                            <span>{isDone ? "Done" : "Mark Done"}</span>
                          </button>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <h2 className="text-base font-semibold text-white">
                              {item.focus}
                            </h2>
                            <button
                              type="button"
                              onClick={() => toggleDayComplete(dayKey)}
                              className={`hidden shrink-0 cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition sm:inline-flex ${
                                isDone
                                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                                  : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700"
                              }`}
                            >
                              <CheckIcon className="h-3.5 w-3.5" />
                              <span>{isDone ? "Completed" : "Mark Done"}</span>
                            </button>
                          </div>
                          <p className="mt-1.5 whitespace-pre-line text-sm leading-6 text-zinc-300">
                            {item.plan}
                          </p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Role & Inputs */}
          {activeTab === "context" && (
            <section className="space-y-4">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
                <h2 className="text-sm font-semibold text-white">
                  Target Job Description
                </h2>
                <p className="mt-2.5 whitespace-pre-line text-sm leading-6 text-zinc-300">
                  {report.jobDescription || "Not available."}
                </p>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
                <h2 className="text-sm font-semibold text-white">
                  Your Self Description
                </h2>
                <p className="mt-2.5 whitespace-pre-line text-sm leading-6 text-zinc-300">
                  {report.selfDescription || "Not available."}
                </p>
              </div>

              {report.resume && (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
                  <h2 className="text-sm font-semibold text-white">
                    Extracted Resume Text
                  </h2>
                  <pre className="mt-2.5 max-h-96 overflow-y-auto whitespace-pre-wrap rounded-lg border border-zinc-800 bg-zinc-950 p-4 font-sans text-xs leading-6 text-zinc-400">
                    {report.resume}
                  </pre>
                </div>
              )}
            </section>
          )}
        </main>

        {/* Right Sidebar: Skill Gaps */}
        <aside className="space-y-4">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Skill Gaps</h2>
              <span className="rounded bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300">
                {skillGaps.length}
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              Skills to brush up on for this role.
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {["all", "high", "medium", "low"].map((sev) => (
                <button
                  key={sev}
                  type="button"
                  onClick={() => setSeverityFilter(sev)}
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition ${
                    severityFilter === sev
                      ? "bg-zinc-100 text-zinc-950"
                      : "bg-zinc-950 text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>

            <div className="mt-3.5 space-y-2">
              {filteredSkillGaps.length === 0 ? (
                <p className="rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-center text-xs text-zinc-500">
                  No skill gaps in this tier.
                </p>
              ) : (
                filteredSkillGaps.map((item, idx) => {
                  const badgeStyle =
                    item.severity === "high"
                      ? "border-rose-500/25 bg-rose-500/10 text-rose-200"
                      : item.severity === "medium"
                      ? "border-amber-500/25 bg-amber-500/10 text-amber-200"
                      : "border-emerald-500/25 bg-emerald-500/10 text-emerald-200";

                  return (
                    <div
                      key={`${item.skill}_${idx}`}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${badgeStyle}`}
                    >
                      <span className="font-medium">{item.skill}</span>
                      <span className="shrink-0 text-[10px] font-semibold uppercase opacity-80">
                        {item.severity}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            {activeTab !== "roadmap" && preparationPlan.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab("roadmap")}
                className="mt-4 w-full cursor-pointer rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-zinc-600 hover:text-white"
              >
                Open {preparationPlan.length}-Day Plan →
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

const Interview = () => {
  const { interviewId } = useParams();
  return <InterviewWorkspace key={interviewId} interviewId={interviewId} />;
};

export default Interview;
