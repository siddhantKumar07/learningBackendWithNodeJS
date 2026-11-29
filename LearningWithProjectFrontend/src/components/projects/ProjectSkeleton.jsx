import React from "react";

const ProjectSkeleton = () => (
  <div className="flex flex-col overflow-hidden rounded-xl border border-[#2A313B] bg-[#161B22] animate-pulse">
    <div className="h-40 w-full bg-[#11151B]" />
    <div className="flex flex-col gap-3 p-4">
      <div className="h-3 w-20 rounded bg-[#2A313B]" />
      <div className="h-5 w-3/4 rounded bg-[#2A313B]" />
      <div className="space-y-1.5">
        <div className="h-3 w-full rounded bg-[#1C222B]" />
        <div className="h-3 w-5/6 rounded bg-[#1C222B]" />
        <div className="h-3 w-4/6 rounded bg-[#1C222B]" />
      </div>
      <div className="flex gap-1.5">
        <div className="h-5 w-12 rounded bg-[#1C222B]" />
        <div className="h-5 w-16 rounded bg-[#1C222B]" />
        <div className="h-5 w-10 rounded bg-[#1C222B]" />
      </div>
      <div className="flex justify-between">
        <div className="h-4 w-24 rounded bg-[#1C222B]" />
        <div className="h-4 w-12 rounded bg-[#1C222B]" />
      </div>
      <div className="flex gap-2 pt-2">
        <div className="h-8 flex-1 rounded-lg bg-[#1C222B]" />
        <div className="h-8 w-16 rounded-lg bg-[#1C222B]" />
      </div>
    </div>
  </div>
);

export default ProjectSkeleton;
