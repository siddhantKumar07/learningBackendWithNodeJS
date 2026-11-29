import React from "react";
import { useOutletContext, Link } from "react-router-dom";
import {
  CheckSquare,
  Clock,
  AlertCircle,
  CheckCircle2,
  Users,
  MessageSquare,
  ArrowRight,
  Plus,
  ExternalLink,
  Code2,
  Wrench,
  Sparkles,
} from "lucide-react";
import ProjectStatusBadge from "../projects/ProjectStatusBadge";

const WorkspaceOverview = () => {
  const { project, stats, onlineUserIds } = useOutletContext();

  const totalTasks = stats?.totalTasks || 0;
  const completedTasks = stats?.completedTasks || 0;
  const inProgressTasks = stats?.inProgressTasks || 0;
  const inReviewTasks = stats?.inReviewTasks || 0;
  const progressRate = stats?.progressPercentage || 0;

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-4 sm:p-8">
      {/* ─── TOP WELCOME & STATS BANNER ───────────────────────────────── */}
      <div className="relative overflow-hidden rounded-xl border border-[#2A313B] bg-[#161B22] p-5 sm:p-6 shadow-md">
        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-[#4F6BED]" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4F6BED]">
                WORKSPACE DASHBOARD
              </span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#E6EAF0] sm:text-2xl">
              {project.title}
            </h1>
            <p className="text-xs text-[#9AA4B2] line-clamp-2 leading-relaxed">
              {project.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to={`/projects/${project._id}/workspace/tasks`}
              className="flex items-center gap-2 rounded-lg bg-[#4F6BED] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#405BD0]"
            >
              <Plus size={15} /> Manage Tasks
            </Link>
            <Link
              to={`/projects/${project._id}/workspace/chat`}
              className="flex items-center gap-2 rounded-lg border border-[#2A313B] bg-[#11151B] px-3.5 py-2 text-xs font-medium text-[#E6EAF0] transition-colors hover:bg-[#1C222B]"
            >
              <MessageSquare size={15} /> Open Chat
            </Link>
          </div>
        </div>

        {/* Real Task Progress Bar */}
        <div className="relative z-10 mt-5 pt-5 border-t border-[#2A313B] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#9AA4B2]">Project Development Progress</span>
            <span className="text-[#4F6BED] font-semibold">
              {completedTasks} of {totalTasks} Tasks Completed ({progressRate}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#11151B] border border-[#2A313B]">
            <div
              className="h-full rounded-full bg-[#4F6BED] transition-all duration-500"
              style={{ width: `${Math.min(progressRate, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* ─── METRIC CARDS ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-[#2A313B] bg-[#161B22] p-4">
          <div className="flex items-center justify-between text-[#9AA4B2]">
            <span className="text-xs font-medium">Total Tasks</span>
            <CheckSquare size={16} className="text-[#4F6BED]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#E6EAF0]">{totalTasks}</p>
          <span className="text-[11px] text-[#717C8A]">All planned work</span>
        </div>

        <div className="rounded-xl border border-[#2A313B] bg-[#161B22] p-4">
          <div className="flex items-center justify-between text-[#9AA4B2]">
            <span className="text-xs font-medium">In Progress</span>
            <Clock size={16} className="text-[#4F6BED]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#4F6BED]">{inProgressTasks}</p>
          <span className="text-[11px] text-[#717C8A]">Currently active</span>
        </div>

        <div className="rounded-xl border border-[#2A313B] bg-[#161B22] p-4">
          <div className="flex items-center justify-between text-[#9AA4B2]">
            <span className="text-xs font-medium">In Review</span>
            <AlertCircle size={16} className="text-[#D9A441]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#D9A441]">{inReviewTasks}</p>
          <span className="text-[11px] text-[#717C8A]">Awaiting checks</span>
        </div>

        <div className="rounded-xl border border-[#2A313B] bg-[#161B22] p-4">
          <div className="flex items-center justify-between text-[#9AA4B2]">
            <span className="text-xs font-medium">Completed</span>
            <CheckCircle2 size={16} className="text-[#22A06B]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#22A06B]">{completedTasks}</p>
          <span className="text-[11px] text-[#717C8A]">Successfully closed</span>
        </div>
      </div>

      {/* ─── TWO COLUMN GRID: TEAM ROSTER PREVIEW & TECH STACK ─────────── */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left 2 Cols: Team Roster Overview */}
        <div className="lg:col-span-2 rounded-xl border border-[#2A313B] bg-[#161B22] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-[#4F6BED]" />
              <h2 className="text-sm font-semibold text-[#E6EAF0]">Project Team</h2>
              <span className="rounded border border-[#4F6BED]/30 bg-[#4F6BED]/10 px-2 py-0.5 text-xs font-medium text-[#4F6BED]">
                {project.memberCount} / {project.teamSize}
              </span>
            </div>
            <Link
              to={`/projects/${project._id}/workspace/team`}
              className="flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              View Full Team <ArrowRight size={13} />
            </Link>
          </div>

          <div className="space-y-2.5">
            {/* Owner Row */}
            <div className="flex items-center justify-between rounded-lg border border-[#4F6BED]/30 bg-[#4F6BED]/10 p-3">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={project.owner?.photoUrl}
                    alt={project.owner?.firstName}
                    className="h-9 w-9 rounded-full object-cover ring-2 ring-[#4F6BED]"
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                    }}
                  />
                  {onlineUserIds.includes(String(project.owner?._id || project.owner)) && (
                    <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-[#22A06B] ring-2 ring-[#161B22]" />
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-[#E6EAF0] capitalize">
                    {project.owner?.firstName} {project.owner?.lastName}
                  </h4>
                  <span className="text-[10px] font-medium text-[#4F6BED] uppercase tracking-wider">
                    Project Lead / Owner
                  </span>
                </div>
              </div>
              <span className="text-[11px] text-[#9AA4B2] font-medium">Owner</span>
            </div>

            {/* Accepted Members */}
            {(project.members || [])
              .filter(
                (member) =>
                  String(member.user?._id || member.user) !==
                  String(project.owner?._id || project.owner),
              )
              .map((member, idx) => {
              const mUser = member.user || {};
              const isOnline = onlineUserIds.includes(String(mUser._id || mUser));
              return (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-lg border border-[#2A313B] bg-[#11151B] p-3 hover:bg-[#1C222B] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img
                        src={mUser.photoUrl}
                        alt={mUser.firstName}
                        className="h-9 w-9 rounded-full object-cover ring-1 ring-[#2A313B]"
                        onError={(e) => {
                          e.currentTarget.src =
                            "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                        }}
                      />
                      {isOnline && (
                        <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-[#22A06B] ring-2 ring-[#161B22]" />
                      )}
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-[#E6EAF0] capitalize">
                        {mUser.firstName ? `${mUser.firstName} ${mUser.lastName || ""}` : "Collaborator"}
                      </h4>
                      <p className="text-[10px] text-[#9AA4B2]">
                        {member.role || "Team Member"}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-medium ${
                      isOnline ? "text-[#22A06B]" : "text-[#717C8A]"
                    }`}
                  >
                    {isOnline ? "Online" : "Offline"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 1 Col: Tech Stack, Tools & Links */}
        <div className="space-y-5">
          {/* Tech Stack Card */}
          <div className="rounded-xl border border-[#2A313B] bg-[#161B22] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Code2 size={16} className="text-[#4F6BED]" />
              <h3 className="text-sm font-semibold text-[#E6EAF0]">Tech Stack</h3>
            </div>
            {project.techStack?.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded border border-[#2A313B] bg-[#11151B] px-2 py-0.5 text-xs font-medium text-[#E6EAF0]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#717C8A] italic">No tech stack specified</p>
            )}

            {project.tools?.length > 0 && (
              <div className="pt-3 border-t border-[#2A313B] space-y-2">
                <div className="flex items-center gap-2">
                  <Wrench size={14} className="text-[#9AA4B2]" />
                  <span className="text-xs font-medium text-[#9AA4B2]">Tools & Services</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {project.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded border border-[#4F6BED]/30 bg-[#4F6BED]/10 px-2 py-0.5 text-xs font-medium text-[#4F6BED]"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Links Card */}
          <div className="rounded-xl border border-[#2A313B] bg-[#161B22] p-5 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9AA4B2]">
              Project Resources
            </h3>
            <div className="space-y-2">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-[#2A313B] bg-[#11151B] p-2 text-xs text-[#E6EAF0] hover:bg-[#1C222B] transition-colors"
                >
                  <span className="font-medium">GitHub Repository</span>
                  <ExternalLink size={13} className="text-[#717C8A]" />
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-[#2A313B] bg-[#11151B] p-2 text-xs text-[#E6EAF0] hover:bg-[#1C222B] transition-colors"
                >
                  <span className="font-medium">Live Application</span>
                  <ExternalLink size={13} className="text-[#717C8A]" />
                </a>
              )}
              {project.figmaUrl && (
                <a
                  href={project.figmaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-[#2A313B] bg-[#11151B] p-2 text-xs text-[#E6EAF0] hover:bg-[#1C222B] transition-colors"
                >
                  <span className="font-medium">Figma Designs</span>
                  <ExternalLink size={13} className="text-[#717C8A]" />
                </a>
              )}
              {!project.githubUrl && !project.liveUrl && !project.figmaUrl && (
                <p className="text-xs text-[#717C8A] italic">No project links provided</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkspaceOverview;
