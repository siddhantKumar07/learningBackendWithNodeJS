import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import useInterview from "../hooks/userInterview.js";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CloseIcon,
  DownloadIcon,
  FileTextIcon,
  FolderIcon,
  UploadCloudIcon,
} from "../../../components/Icons.jsx";
import {
  GeneratingReportOverlay,
  ReportsGridSkeleton,
  Spinner,
} from "../../../components/LoadingStates.jsx";

function getScoreBadge(score = 0) {
  if (score >= 75) {
    return "border-emerald-500/25 bg-emerald-500/10 text-emerald-300";
  }
  if (score >= 50) {
    return "border-amber-500/25 bg-amber-500/10 text-amber-300";
  }
  return "border-rose-500/25 bg-rose-500/10 text-rose-300";
}

function formatFileSize(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const Home = () => {
  const navigate = useNavigate();
  const {
    reports,
    hasFetchedReports,
    loadingReports,
    generating,
    downloadingPdfId,
    error,
    clearError,
    fetchReports,
    generateReport,
    generatePdf,
  } = useInterview();

  const [resume, setResume] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [selfDescription, setSelfDescription] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!hasFetchedReports && !loadingReports) {
      fetchReports();
    }
  }, [hasFetchedReports, loadingReports, fetchReports]);

  const handleFileSelect = (file) => {
    setFormError("");
    clearError();
    if (!file) return;
    if (
      file.type &&
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setFormError("Please upload a PDF resume file (max 5 MB).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError("Resume file size must be under 5 MB.");
      return;
    }
    setResume(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const droppedFile = event.dataTransfer.files?.[0];
    handleFileSelect(droppedFile);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    clearError();

    if (!resume) {
      setFormError("Please upload your resume PDF before generating a report.");
      return;
    }
    if (!jobDescription.trim()) {
      setFormError("Please paste the target job description.");
      return;
    }
    if (!selfDescription.trim()) {
      setFormError("Please add a short summary about yourself.");
      return;
    }

    try {
      const createdReport = await generateReport({
        resume,
        selfDescription: selfDescription.trim(),
        jobDescription: jobDescription.trim(),
      });

      setResume(null);
      setJobDescription("");
      setSelfDescription("");

      if (createdReport?._id) {
        navigate(`/interview/${createdReport._id}`);
      }
    } catch (err) {
      setFormError(err.message || "Failed to generate interview report.");
    }
  };

  const displayError = formError || error;
  const recentReports = reports.slice(0, 6);

  return (
    <>
      <GeneratingReportOverlay isOpen={generating} />

      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          {/* Header */}
          <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Build your interview plan
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-zinc-400">
                Upload your resume and paste the job description to generate tailored interview questions, skill gaps, and a study plan.
              </p>
            </div>

            {reports.length > 0 && (
              <Link
                to="/reports"
                className="inline-flex items-center gap-2 self-start rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800 sm:self-auto"
              >
                <FolderIcon className="h-4 w-4 text-zinc-400" />
                <span>All Reports ({reports.length})</span>
              </Link>
            )}
          </header>

          {displayError && (
            <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-200">
              <div className="flex items-start gap-2.5">
                <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{displayError}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFormError("");
                  clearError();
                }}
                className="cursor-pointer rounded p-1 text-rose-300 hover:bg-rose-500/20"
                aria-label="Dismiss error"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Form */}
          <form
            className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]"
            onSubmit={handleSubmit}
          >
            {/* Target Role */}
            <section className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-white">
                  1. Target Role
                </h2>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Paste the job description you&apos;re preparing for.
                </p>
              </div>

              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="jobDescription"
                  className="text-xs font-medium text-zinc-300"
                >
                  Job description
                </label>
                <span className="text-xs text-zinc-500">
                  {jobDescription.length} chars
                </span>
              </div>

              <textarea
                required
                name="jobDescription"
                id="jobDescription"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste role responsibilities, required skills, and qualifications..."
                className="min-h-[320px] w-full flex-1 resize-none rounded-lg border border-zinc-800 bg-zinc-950 p-3.5 text-sm leading-6 text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-indigo-500"
              />
            </section>

            {/* Your Background */}
            <section className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-white">
                  2. Your Background
                </h2>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Upload your resume PDF and add a short introduction.
                </p>
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`rounded-lg border border-dashed p-4 transition ${
                  isDragging
                    ? "border-indigo-400 bg-indigo-500/10"
                    : resume
                    ? "border-emerald-500/40 bg-emerald-500/5"
                    : "border-zinc-700 bg-zinc-950 hover:border-zinc-500"
                }`}
              >
                <label
                  htmlFor="resume"
                  className="flex cursor-pointer items-center justify-between gap-3"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-zinc-300">
                      {resume ? (
                        <FileTextIcon className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <UploadCloudIcon className="h-4 w-4" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-zinc-100">
                        {resume ? resume.name : "Upload resume PDF"}
                      </span>
                      <span className="mt-0.5 block text-xs text-zinc-500">
                        {resume
                          ? `${formatFileSize(resume.size)} · Ready`
                          : "Drag & drop or browse · max 5 MB"}
                      </span>
                    </span>
                  </span>
                  <span className="shrink-0 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-300">
                    {resume ? "Change" : "Browse"}
                  </span>
                </label>

                <input
                  type="file"
                  id="resume"
                  name="resume"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(event) => handleFileSelect(event.target.files?.[0] ?? null)}
                />

                {resume && (
                  <button
                    type="button"
                    onClick={() => setResume(null)}
                    className="mt-2.5 inline-flex cursor-pointer items-center gap-1 text-xs text-zinc-400 hover:text-rose-300"
                  >
                    <CloseIcon className="h-3.5 w-3.5" />
                    Remove file
                  </button>
                )}
              </div>

              <div className="mb-1.5 mt-5 flex items-center justify-between">
                <label
                  htmlFor="selfDescription"
                  className="text-xs font-medium text-zinc-300"
                >
                  About yourself
                </label>
                <span className="text-xs text-zinc-500">
                  {selfDescription.length} chars
                </span>
              </div>

              <textarea
                required
                name="selfDescription"
                id="selfDescription"
                value={selfDescription}
                onChange={(e) => setSelfDescription(e.target.value)}
                placeholder="Mention your experience, key projects, and topics you want to focus on..."
                className="min-h-[165px] w-full flex-1 resize-none rounded-lg border border-zinc-800 bg-zinc-950 p-3.5 text-sm leading-6 text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-indigo-500"
              />

              <button
                className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                type="submit"
                disabled={generating}
              >
                {generating ? (
                  <>
                    <Spinner className="h-4 w-4" />
                    <span>Generating report...</span>
                  </>
                ) : (
                  <>
                    <span>Generate interview report</span>
                    <ArrowRightIcon className="h-4 w-4" />
                  </>
                )}
              </button>
            </section>
          </form>

          {/* Recent Reports */}
          <section className="mt-12">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Recent Reports
                </h2>
                <p className="text-xs text-zinc-400">
                  Open any older report or download its tailored resume PDF.
                </p>
              </div>
              {reports.length > 0 && (
                <Link
                  to="/reports"
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300"
                >
                  <span>View all ({reports.length})</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>

            {loadingReports && reports.length === 0 ? (
              <ReportsGridSkeleton count={3} />
            ) : recentReports.length === 0 ? (
              <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/50 p-8 text-center">
                <p className="text-sm font-medium text-zinc-300">
                  No reports generated yet
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Submit the form above to generate your first interview report.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {recentReports.map((item) => {
                  const techCount = item.technicalQuestions?.length ?? 0;
                  const behCount = item.behavioralQuestions?.length ?? 0;
                  const gapCount = item.skillGaps?.length ?? 0;
                  const isDownloading = downloadingPdfId === item._id;

                  return (
                    <article
                      key={item._id}
                      className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900 p-4 transition hover:border-zinc-700"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="line-clamp-2 text-sm font-semibold text-zinc-100">
                            {item.title}
                          </h3>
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

                        {(techCount + behCount > 0 || gapCount > 0) && (
                          <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-zinc-400">
                            {techCount + behCount > 0 && (
                              <span className="rounded bg-zinc-800 px-2 py-0.5">
                                {techCount + behCount} Questions
                              </span>
                            )}
                            {gapCount > 0 && (
                              <span className="rounded bg-zinc-800 px-2 py-0.5">
                                {gapCount} Skill Gaps
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="mt-4 flex items-center gap-2 border-t border-zinc-800 pt-3">
                        <button
                          type="button"
                          onClick={() => navigate(`/interview/${item._id}`)}
                          className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-600"
                        >
                          <span>Open Report</span>
                          <ArrowRightIcon className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => generatePdf(item._id, item.title)}
                          disabled={isDownloading}
                          title="Download tailored resume PDF"
                          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isDownloading ? (
                            <Spinner className="h-3.5 w-3.5" />
                          ) : (
                            <DownloadIcon className="h-3.5 w-3.5" />
                          )}
                          <span>PDF</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
};

export default Home;
