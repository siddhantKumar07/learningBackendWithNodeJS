import React from "react";

const statusConfig = {
  "Planning": { bg: "bg-blue-500/15", text: "text-blue-400", border: "border-blue-500/30", dot: "bg-blue-400" },
  "In Development": { bg: "bg-yellow-500/15", text: "text-yellow-400", border: "border-yellow-500/30", dot: "bg-yellow-400" },
  "Completed": { bg: "bg-green-500/15", text: "text-green-400", border: "border-green-500/30", dot: "bg-green-400" },
  "On Hold": { bg: "bg-red-500/15", text: "text-red-400", border: "border-red-500/30", dot: "bg-red-400" },
};

const ProjectStatusBadge = ({ status, size = "sm" }) => {
  const config = statusConfig[status] || statusConfig["Planning"];
  const textSize = size === "sm" ? "text-[11px]" : "text-xs";
  const px = size === "sm" ? "px-2 py-0.5" : "px-3 py-1";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border ${config.bg} ${config.border} ${config.text} ${textSize} ${px} font-semibold`}>
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {status}
    </span>
  );
};

export default ProjectStatusBadge;
