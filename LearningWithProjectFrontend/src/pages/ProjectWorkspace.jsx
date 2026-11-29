import React, { useEffect, useState, useCallback } from "react";
import {
  useParams,
  useNavigate,
  useLocation,
  Link,
  Outlet,
} from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  CheckSquare,
  ListTodo,
  ArrowLeft,
  Menu,
  X,
  Code2,
  ExternalLink,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";
import { base_url } from "../utils/constants";
import { getSocket, subscribeToPresence } from "../utils/socketClient";
import { markChatRead } from "../utils/unreadMessageSlice";
import ProjectStatusBadge from "../components/projects/ProjectStatusBadge";

const ProjectWorkspace = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const dispatch = useDispatch();
  const currentUser = useSelector((store) => store.user);
  const unread = useSelector((store) => store.unread || {});
  const chatUnread = unread[`project_${projectId}`] || 0;

  const [project, setProject] = useState(null);
  const [stats, setStats] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [isMember, setIsMember] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [onlineUserIds, setOnlineUserIds] = useState([]);

  // Fetch workspace overview data
  const fetchOverview = useCallback(async () => {
    try {
      const { data } = await axios.get(
        `${base_url}/workspace/${projectId}/overview`,
        { withCredentials: true }
      );
      setProject(data.project);
      setStats(data.stats);
      setIsOwner(data.isOwner);
      setIsMember(data.isMember);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to load project workspace"
      );
      navigate(`/projects/${projectId}`);
    } finally {
      setLoading(false);
    }
  }, [projectId, navigate]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  // Join project socket room & track presence
  useEffect(() => {
    if (!currentUser?._id || !projectId) return;

    const socket = getSocket();
    if (socket) {
      socket.emit("project:join", { projectId, userId: currentUser._id });
    }

    const unsubscribe = subscribeToPresence((ids) => {
      setOnlineUserIds(ids || []);
    });

    return () => {
      if (socket) {
        socket.emit("project:leave", { projectId });
      }
      unsubscribe();
    };
  }, [currentUser?._id, projectId]);

  // Determine current active section
  const currentPath = location.pathname;
  const isOverview =
    currentPath === `/projects/${projectId}/workspace` ||
    currentPath === `/projects/${projectId}/workspace/overview`;
  const isTeam = currentPath.includes("/workspace/team");
  const isChat = currentPath.includes("/workspace/chat");
  const isTasks = currentPath.includes("/workspace/tasks");

  // Clear unread badge when viewing chat
  useEffect(() => {
    if (isChat && chatUnread > 0) {
      dispatch(markChatRead(`project_${projectId}`));
    }
  }, [isChat, chatUnread, projectId, dispatch]);

  const navItems = [
    {
      label: "Overview",
      icon: LayoutDashboard,
      to: `/projects/${projectId}/workspace`,
      active: isOverview,
    },
    {
      label: "Tasks Board",
      icon: CheckSquare,
      to: `/projects/${projectId}/workspace/tasks`,
      active: isTasks,
      badge: stats?.todoTasks + stats?.inProgressTasks || null,
    },
    {
      label: "Group Chat",
      icon: MessageSquare,
      to: `/projects/${projectId}/workspace/chat`,
      active: isChat,
      badge: chatUnread > 0 ? (chatUnread > 99 ? "99+" : chatUnread) : null,
      badgeColor: "bg-red-500 text-white font-bold",
    },
    {
      label: "Team Roster",
      icon: Users,
      to: `/projects/${projectId}/workspace/team`,
      active: isTeam,
      badge: project?.memberCount || null,
    },
  ];

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#070b18]">
        <div className="flex flex-col items-center gap-3">
          <span className="loading loading-spinner loading-lg text-primary" />
          <p className="text-xs font-semibold text-slate-400">Loading Workspace...</p>
        </div>
      </div>
    );
  }

  if (!project) return null;

  return (
    <div className="flex h-full w-full overflow-hidden bg-[#070b18] text-slate-100">
      {/* ─── WORKSPACE SIDEBAR (DESKTOP & MOBILE DRAWER) ────────────────── */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-white/8 bg-[#090f23] transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        {/* Workspace Brand / Project Header */}
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            {project.coverImage ? (
              <img
                src={project.coverImage}
                alt={project.title}
                className="h-10 w-10 shrink-0 rounded-2xl object-cover ring-1 ring-white/10"
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/30 to-secondary/30 text-primary border border-primary/20">
                <Code2 size={20} />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-sm font-black text-white" title={project.title}>
                {project.title}
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                Team Workspace
              </span>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-white/5 hover:text-white lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Workspace Navigation Links */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto p-4">
          <p className="px-3 text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">
            WORKSPACE NAVIGATION
          </p>

          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-bold transition ${
                  item.active
                    ? "bg-gradient-to-r from-primary to-secondary text-white shadow-lg shadow-primary/20"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={16} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== null && item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      item.badgeColor
                        ? item.badgeColor
                        : item.active
                          ? "bg-white/20 text-white"
                          : "bg-white/5 text-slate-400"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          <div className="pt-4 border-t border-white/5 my-3">
            <p className="px-3 text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">
              PERSONAL TOOLS
            </p>
            <Link
              to="/my-tasks"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-300 hover:bg-white/5 hover:text-white transition"
            >
              <ListTodo size={16} className="text-secondary" />
              <span>Global My Tasks</span>
            </Link>
          </div>
        </nav>

        {/* Workspace Footer Actions */}
        <div className="border-t border-white/8 p-4 space-y-2">
          <Link
            to={`/projects/${project._id}`}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 py-2.5 text-xs font-bold text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft size={14} /> Back to Project Details
          </Link>
        </div>
      </aside>

      {/* Backdrop for mobile sidebar */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* ─── WORKSPACE MAIN CONTENT ─────────────────────────────────────── */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Workspace Header Bar */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-white/8 bg-[#090f23]/80 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-white/10 p-2 text-slate-400 hover:bg-white/5 hover:text-white lg:hidden"
            >
              <Menu size={18} />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-black text-white sm:text-base">
                  {project.title}
                </h1>
                <ProjectStatusBadge status={project.projectStatus} />
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Category: <span className="text-slate-300">{project.category}</span>
              </p>
            </div>
          </div>

          {/* Quick Header Right: Team Avatars & Progress Indicator */}
          <div className="flex items-center gap-4">
            {/* Team Avatar Stack */}
            <div className="flex items-center -space-x-2">
              {/* Owner */}
              <div className="relative group" title={`Owner: ${project.owner?.firstName}`}>
                <img
                  src={project.owner?.photoUrl}
                  alt={project.owner?.firstName}
                  className="h-8 w-8 rounded-full object-cover ring-2 ring-primary/60"
                  onError={(e) => {
                    e.currentTarget.src =
                      "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                  }}
                />
                {onlineUserIds.includes(String(project.owner?._id || project.owner)) && (
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-[#090f23]" />
                )}
              </div>

              {/* Members */}
              {(project.members || []).slice(0, 4).map((member, idx) => {
                const mUser = member.user || {};
                const mId = String(mUser._id || mUser);
                const isOnline = onlineUserIds.includes(mId);
                return (
                  <div
                    key={idx}
                    className="relative group"
                    title={`${mUser.firstName || "Member"}: ${member.role || "Collaborator"}`}
                  >
                    <img
                      src={mUser.photoUrl}
                      alt={mUser.firstName}
                      className="h-8 w-8 rounded-full object-cover ring-2 ring-[#090f23]"
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                      }}
                    />
                    {isOnline && (
                      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-[#090f23]" />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Quick Completion Pill */}
            {stats && (
              <div className="hidden items-center gap-2 rounded-xl border border-white/8 bg-white/3 px-3 py-1.5 text-xs sm:flex">
                <span className="text-slate-400 font-medium">Tasks:</span>
                <span className="font-bold text-primary">
                  {stats.completedTasks}/{stats.totalTasks}
                </span>
                <span className="text-[10px] text-slate-500">
                  ({stats.progressPercentage}%)
                </span>
              </div>
            )}
          </div>
        </header>

        {/* Dynamic Nested Route Content */}
        <main className="min-h-0 flex-1 overflow-y-auto">
          <Outlet
            context={{
              project,
              stats,
              isOwner,
              isMember,
              refreshOverview: fetchOverview,
              onlineUserIds,
            }}
          />
        </main>
      </div>
    </div>
  );
};

export default ProjectWorkspace;
