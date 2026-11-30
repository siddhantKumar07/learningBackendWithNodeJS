import React from "react";

const statusConfig = {
  "Planning": { text: "text-[#E8602E]", dot: "bg-[#E8602E]" },
  "In Development": { text: "text-[#F59E0B]", dot: "bg-[#F59E0B]" },
  "Completed": { text: "text-[#22C55E]", dot: "bg-[#22C55E]" },
  "On Hold": { text: "text-[#EF4444]", dot: "bg-[#EF4444]" },
};

const ProjectStatusBadge = ({ status, size = "sm" }) => {
  const config = statusConfig[status] || statusConfig["Planning"];
  const textSize = size === "sm" ? "text-[10px]" : "text-xs";
  const px = size === "sm" ? "px-2 py-0.5" : "px-2.5 py-1";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg border border-[#222634] bg-[#0A0C11]/90 ${config.text} ${textSize} ${px} font-bold font-mono shadow-sm`}>
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {status}
    </span>
  );
};

export default ProjectStatusBadge;
