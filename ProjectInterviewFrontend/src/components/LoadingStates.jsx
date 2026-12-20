import { useEffect, useState } from "react";
import { CheckIcon } from "./Icons.jsx";

export const Spinner = ({ className = "w-4 h-4" }) => (
  <svg
    className={`animate-spin ${className}`}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="3.5"
    />
    <path
      className="opacity-90"
      fill="currentColor"
      d="M4 12a8 8 0 018-8v3.5A4.5 4.5 0 007.5 12H4z"
    />
  </svg>
);

export const AuthSplashLoader = ({ label = "Loading..." }) => (
  <div className="flex min-h-screen w-full flex-col items-center justify-center bg-zinc-950 px-4">
    <Spinner className="h-7 w-7 text-indigo-500" />
    <p className="mt-3 text-sm text-zinc-400">{label}</p>
  </div>
);

const GENERATION_STEPS = [
  {
    title: "Parsing resume PDF",
    detail: "Reading skills, projects, and experience from your file",
  },
  {
    title: "Comparing against job description",
    detail: "Evaluating match score and missing requirements",
  },
  {
    title: "Writing interview questions",
    detail: "Preparing role-specific technical and behavioral questions",
  },
  {
    title: "Creating preparation plan",
    detail: "Organizing your daily study schedule",
  },
];

const GeneratingReportOverlayContent = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const stepTimer = setInterval(() => {
      setActiveStep((prev) => (prev < GENERATION_STEPS.length - 1 ? prev + 1 : prev));
    }, 3200);

    const clockTimer = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);

    return () => {
      clearInterval(stepTimer);
      clearInterval(clockTimer);
    };
  }, []);

  const progress = Math.min(92, ((activeStep + 1) / GENERATION_STEPS.length) * 85 + 7);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Generating interview preparation report"
    >
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
        <div className="flex items-center gap-3">
          <Spinner className="h-5 w-5 text-indigo-400" />
          <div>
            <h2 className="text-base font-semibold text-white">
              Generating interview report
            </h2>
            <p className="text-xs text-zinc-400">
              {GENERATION_STEPS[activeStep].title} · {elapsed}s
            </p>
          </div>
        </div>

        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full rounded-full bg-indigo-500 transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <ul className="mt-5 space-y-2.5">
          {GENERATION_STEPS.map((step, index) => {
            const isCompleted = index < activeStep;
            const isCurrent = index === activeStep;
            return (
              <li
                key={step.title}
                className={`flex items-start gap-3 rounded-xl border p-3 transition ${
                  isCurrent
                    ? "border-indigo-500/40 bg-indigo-500/10"
                    : isCompleted
                    ? "border-zinc-800 bg-zinc-950/60"
                    : "border-zinc-800/60 bg-zinc-950/30 opacity-45"
                }`}
              >
                <div
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                    isCompleted
                      ? "bg-emerald-500/20 text-emerald-300"
                      : isCurrent
                      ? "bg-indigo-500/20 text-indigo-300"
                      : "bg-zinc-800 text-zinc-500"
                  }`}
                >
                  {isCompleted ? (
                    <CheckIcon className="h-3 w-3" />
                  ) : isCurrent ? (
                    <Spinner className="h-3 w-3" />
                  ) : (
                    index + 1
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-100">{step.title}</p>
                  <p className="text-xs text-zinc-400">{step.detail}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export const GeneratingReportOverlay = ({ isOpen }) => {
  if (!isOpen) return null;
  return <GeneratingReportOverlayContent />;
};

export const ReportsGridSkeleton = ({ count = 3 }) => (
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="rounded-xl border border-zinc-800 bg-zinc-900 p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="h-5 w-2/3 rounded skeleton-shimmer" />
          <div className="h-5 w-12 rounded skeleton-shimmer" />
        </div>
        <div className="mt-3 h-3.5 w-1/3 rounded skeleton-shimmer" />
        <div className="mt-5 flex gap-2">
          <div className="h-6 w-20 rounded skeleton-shimmer" />
          <div className="h-6 w-20 rounded skeleton-shimmer" />
        </div>
        <div className="mt-5 h-9 w-full rounded-lg skeleton-shimmer" />
      </div>
    ))}
  </div>
);

export const ReportPageSkeleton = () => (
  <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
    <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)_280px]">
      <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
        <div className="h-5 w-28 rounded skeleton-shimmer" />
        <div className="space-y-2 pt-2">
          <div className="h-9 w-full rounded-lg skeleton-shimmer" />
          <div className="h-9 w-full rounded-lg skeleton-shimmer" />
          <div className="h-9 w-full rounded-lg skeleton-shimmer" />
          <div className="h-9 w-full rounded-lg skeleton-shimmer" />
        </div>
        <div className="mt-4 h-10 w-full rounded-lg skeleton-shimmer" />
      </div>

      <div className="space-y-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="h-4 w-28 rounded skeleton-shimmer" />
              <div className="h-7 w-64 rounded skeleton-shimmer" />
              <div className="h-4 w-44 rounded skeleton-shimmer" />
            </div>
            <div className="h-16 w-24 rounded-lg skeleton-shimmer" />
          </div>
        </div>
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900 p-5"
          >
            <div className="h-4 w-16 rounded skeleton-shimmer" />
            <div className="h-5 w-5/6 rounded skeleton-shimmer" />
            <div className="h-4 w-full rounded skeleton-shimmer" />
            <div className="h-16 w-full rounded-lg skeleton-shimmer" />
          </div>
        ))}
      </div>

      <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
        <div className="h-5 w-24 rounded skeleton-shimmer" />
        <div className="space-y-2">
          <div className="h-9 w-full rounded-lg skeleton-shimmer" />
          <div className="h-9 w-full rounded-lg skeleton-shimmer" />
          <div className="h-9 w-full rounded-lg skeleton-shimmer" />
        </div>
      </div>
    </div>
  </div>
);
