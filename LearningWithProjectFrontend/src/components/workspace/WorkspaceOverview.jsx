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
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/90 via-[#0d1430] to-[#070b18] p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2.5">
              <span className="flex h-2.5 w-2.5 rounded-full bg-primary animate-pulse" />
              <span className="text-xs font-black uppercase tracking-widest text-primary">
                WORKSPACE DASHBOARD
              </span>
            </div>
            <h1 className="text-2xl font-black text-white sm:text-3xl">
              {project.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 leading-relaxed">
              {project.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/projects/${project._id}/workspace/tasks`}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-primary to-secondary px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-primary/25 hover:opacity-95 transition"
            >
              <Plus size={16} /> Manage Tasks
            </Link>
            <Link
              to={`/projects/${project._id}/workspace/chat`}
              className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-white/10 hover:text-white transition"
            >
              <MessageSquare size={16} /> Open Chat
            </Link>
          </div>
        </div>

        {/* Real Task Progress Bar */}
        <div className="relative z-10 mt-6 pt-6 border-t border-white/8 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-300">Project Development Progress</span>
            <span className="text-primary font-black">
              {completedTasks} of {totalTasks} Tasks Completed ({progressRate}%)
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800/80 p-0.5 border border-white/5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary via-secondary to-accent transition-all duration-700"
              style={{ width: `${Math.min(progressRate, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* ─── METRIC CARDS ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-3xl border border-white/8 bg-slate-900/50 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold">Total Tasks</span>
            <CheckSquare size={18} className="text-primary" />
          </div>
          <p className="mt-2 text-2xl font-black text-white">{totalTasks}</p>
          <span className="text-[11px] text-slate-500">All planned work</span>
        </div>

        <div className="rounded-3xl border border-white/8 bg-slate-900/50 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold">In Progress</span>
            <Clock size={18} className="text-blue-400" />
          </div>
          <p className="mt-2 text-2xl font-black text-blue-400">{inProgressTasks}</p>
          <span className="text-[11px] text-slate-500">Currently active</span>
        </div>

        <div className="rounded-3xl border border-white/8 bg-slate-900/50 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold">In Review</span>
            <AlertCircle size={18} className="text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-black text-amber-400">{inReviewTasks}</p>
          <span className="text-[11px] text-slate-500">Awaiting checks</span>
        </div>

        <div className="rounded-3xl border border-white/8 bg-slate-900/50 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold">Completed</span>
            <CheckCircle2 size={18} className="text-green-400" />
          </div>
          <p className="mt-2 text-2xl font-black text-green-400">{completedTasks}</p>
          <span className="text-[11px] text-slate-500">Successfully closed</span>
        </div>
      </div>

      {/* ─── TWO COLUMN GRID: TEAM ROSTER PREVIEW & TECH STACK ─────────── */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left 2 Cols: Team Roster Overview */}
        <div className="lg:col-span-2 rounded-3xl border border-white/8 bg-slate-900/50 p-6 backdrop-blur-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users size={18} className="text-primary" />
              <h2 className="text-base font-black text-white">Project Team</h2>
              <span className="rounded-full bg-primary/20 px-2.5 py-0.5 text-xs font-bold text-primary">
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

          <div className="space-y-3">
            {/* Owner Row */}
            <div className="flex items-center justify-between rounded-2xl border border-primary/20 bg-primary/5 p-3.5">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={project.owner?.photoUrl}
                    alt={project.owner?.firstName}
                    className="h-10 w-10 rounded-full object-cover ring-2 ring-primary/40"
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                    }}
                  />
                  {onlineUserIds.includes(String(project.owner?._id || project.owner)) && (
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-[#070b18]" />
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white capitalize">
                    {project.owner?.firstName} {project.owner?.lastName}
                  </h4>
                  <span className="text-[10px] font-bold text-primary uppercase tracking-wider">
                    Project Lead / Owner
                  </span>
                </div>
              </div>
              <span className="text-[11px] text-slate-400 font-medium">Owner</span>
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
                  className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/3 p-3.5 hover:bg-white/5 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img
                        src={mUser.photoUrl}
                        alt={mUser.firstName}
                        className="h-10 w-10 rounded-full object-cover ring-1 ring-white/10"
                        onError={(e) => {
                          e.currentTarget.src =
                            "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                        }}
                      />
                      {isOnline && (
                        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-[#070b18]" />
                      )}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white capitalize">
                        {mUser.firstName ? `${mUser.firstName} ${mUser.lastName || ""}` : "Collaborator"}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-medium">
                        {member.role || "Team Member"}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-bold ${
                      isOnline ? "text-green-400" : "text-slate-500"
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
        <div className="space-y-6">
          {/* Tech Stack Card */}
          <div className="rounded-3xl border border-white/8 bg-slate-900/50 p-6 backdrop-blur-sm space-y-4">
            <div className="flex items-center gap-2">
              <Code2 size={16} className="text-primary" />
              <h3 className="text-sm font-black text-white">Tech Stack</h3>
            </div>
            {project.techStack?.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-xl bg-white/5 border border-white/10 px-2.5 py-1 text-xs font-semibold text-slate-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">No tech stack specified</p>
            )}

            {project.tools?.length > 0 && (
              <div className="pt-3 border-t border-white/5 space-y-2">
                <div className="flex items-center gap-2">
                  <Wrench size={14} className="text-secondary" />
                  <span className="text-xs font-bold text-slate-300">Tools & Services</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {project.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-xl bg-primary/10 border border-primary/20 px-2.5 py-1 text-xs font-semibold text-primary"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Links Card */}
          <div className="rounded-3xl border border-white/8 bg-slate-900/50 p-6 backdrop-blur-sm space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Project Resources
            </h3>
            <div className="space-y-2">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-white/3 p-2.5 text-xs text-slate-200 hover:bg-white/10 hover:text-white transition"
                >
                  <span className="font-semibold">GitHub Repository</span>
                  <ExternalLink size={13} className="text-slate-400" />
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-white/3 p-2.5 text-xs text-slate-200 hover:bg-white/10 hover:text-white transition"
                >
                  <span className="font-semibold">Live Application</span>
                  <ExternalLink size={13} className="text-slate-400" />
                </a>
              )}
              {project.figmaUrl && (
                <a
                  href={project.figmaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-white/3 p-2.5 text-xs text-slate-200 hover:bg-white/10 hover:text-white transition"
                >
                  <span className="font-semibold">Figma Designs</span>
                  <ExternalLink size={13} className="text-slate-400" />
                </a>
              )}
              {!project.githubUrl && !project.liveUrl && !project.figmaUrl && (
                <p className="text-xs text-slate-500 italic">No project links provided</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkspaceOverview;
