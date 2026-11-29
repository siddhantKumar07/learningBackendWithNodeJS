import React from "react";

const ProjectSkeleton = () => (
  <div className="flex flex-col overflow-hidden rounded-2xl border border-white/8 bg-slate-900/60 animate-pulse">
    <div className="h-40 w-full bg-slate-800" />
    <div className="flex flex-col gap-3 p-4">
      <div className="h-3 w-20 rounded-full bg-slate-700" />
      <div className="h-5 w-3/4 rounded-full bg-slate-700" />
      <div className="space-y-1.5">
        <div className="h-3 w-full rounded-full bg-slate-800" />
        <div className="h-3 w-5/6 rounded-full bg-slate-800" />
        <div className="h-3 w-4/6 rounded-full bg-slate-800" />
      </div>
      <div className="flex gap-1.5">
        <div className="h-5 w-12 rounded-lg bg-slate-800" />
        <div className="h-5 w-16 rounded-lg bg-slate-800" />
        <div className="h-5 w-10 rounded-lg bg-slate-800" />
      </div>
      <div className="flex justify-between">
        <div className="h-4 w-24 rounded-full bg-slate-800" />
        <div className="h-4 w-12 rounded-full bg-slate-800" />
      </div>
      <div className="flex gap-2 pt-2">
        <div className="h-9 flex-1 rounded-xl bg-slate-800" />
        <div className="h-9 w-16 rounded-xl bg-slate-800" />
      </div>
    </div>
  </div>
);

export default ProjectSkeleton;
