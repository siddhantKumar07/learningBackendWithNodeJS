import React from "react";

const statusConfig = {
  "Planning": { text: "text-[#4F6BED]", dot: "bg-[#4F6BED]" },
  "In Development": { text: "text-[#D9A441]", dot: "bg-[#D9A441]" },
  "Completed": { text: "text-[#22A06B]", dot: "bg-[#22A06B]" },
  "On Hold": { text: "text-[#D9534D]", dot: "bg-[#D9534D]" },
};

const ProjectStatusBadge = ({ status, size = "sm" }) => {
  const config = statusConfig[status] || statusConfig["Planning"];
  const textSize = size === "sm" ? "text-[10px]" : "text-xs";
  const px = size === "sm" ? "px-2 py-0.5" : "px-2.5 py-1";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border border-[#2A313B] bg-[#161B22]/90 ${config.text} ${textSize} ${px} font-medium`}>
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {status}
    </span>
  );
};

export default ProjectStatusBadge;
