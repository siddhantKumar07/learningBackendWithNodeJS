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
  PanelLeft,
} from "lucide-react";
import toast from "react-hot-toast";
import { base_url } from "../utils/constants";
import { getSocket, subscribeToPresence } from "../utils/socketClient.js";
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
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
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

    const onProjectUpdated = (data) => {
      if (String(data?.project?._id) === String(projectId)) {
        const updated = data.project;
        setProject((prev) =>
          prev
            ? {
                ...prev,
                ...updated,
                memberCount:
                  updated.memberCount ??
                  1 +
                    (updated.members || []).filter(
                      (m) =>
                        String(m.user?._id || m.user) !==
                        String(updated.owner?._id || updated.owner)
                    ).length,
              }
            : updated
        );
      }
    };

    const onMemberRemoved = (data) => {
      if (String(data?.projectId || data?.project?._id) === String(projectId)) {
        navigate(`/projects/${projectId}`);
      }
    };

    if (socket) {
      socket.on("project:updated", onProjectUpdated);
      socket.on("project:memberRemoved", onMemberRemoved);
    }

    const unsubscribe = subscribeToPresence((ids) => {
      setOnlineUserIds(ids || []);
    });

    return () => {
      if (socket) {
        socket.emit("project:leave", { projectId });
        socket.off("project:updated", onProjectUpdated);
        socket.off("project:memberRemoved", onMemberRemoved);
      }
      unsubscribe();
    };
  }, [currentUser?._id, projectId, navigate]);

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
      <div className="flex h-screen items-center justify-center bg-[#0B0D10]">
        <div className="flex flex-col items-center gap-3">
          <span className="loading loading-spinner loading-lg text-[#4F6BED]" />
          <p className="text-xs font-medium text-[#9AA4B2]">Loading Workspace...</p>
        </div>
      </div>
    );
  }

  if (!project) return null;

  return (
    <div className="flex h-full w-full overflow-hidden bg-[#0B0D10] text-[#E6EAF0]">
      {/* ─── WORKSPACE SIDEBAR (DESKTOP & MOBILE DRAWER) ────────────────── */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[#2A313B] bg-[#11151B] transition-all duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        } ${desktopCollapsed ? "lg:w-16 px-2 py-3" : "w-64 px-3 py-3"}`}
      >
        {/* Workspace Brand / Project Header */}
        <div
          className={`flex items-center border-b border-[#2A313B] pb-3 mb-2 ${
            desktopCollapsed ? "justify-center" : "justify-between px-2"
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            {project.coverImage ? (
              <img
                src={project.coverImage}
                alt={project.title}
                className="h-9 w-9 shrink-0 rounded-lg object-cover ring-1 ring-[#2A313B]"
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#161B22] text-[#4F6BED] border border-[#2A313B]">
                <Code2 size={16} />
              </div>
            )}
            {!desktopCollapsed && (
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-xs font-semibold text-[#E6EAF0]" title={project.title}>
                  {project.title}
                </h2>
                <span className="text-[10px] font-medium uppercase tracking-wider text-[#4F6BED]">
                  Workspace
                </span>
              </div>
            )}
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-[#717C8A] hover:bg-[#1C222B] hover:text-[#E6EAF0] lg:hidden"
          >
            <X size={16} />
          </button>
        </div>

        {/* Workspace Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {!desktopCollapsed && (
            <p className="px-2 text-[10px] font-semibold uppercase tracking-widest text-[#717C8A] mb-1">
              NAVIGATION
            </p>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                title={item.label}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center rounded-lg text-xs font-medium transition-colors ${
                  desktopCollapsed
                    ? "justify-center p-2.5 my-1"
                    : "justify-between px-3 py-2"
                } ${
                  item.active
                    ? "bg-[#1C222B] text-[#E6EAF0] border border-[#2A313B]"
                    : "text-[#9AA4B2] hover:bg-[#161B22] hover:text-[#E6EAF0] border border-transparent"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon size={16} />
                  {!desktopCollapsed && <span>{item.label}</span>}
                </div>
                {!desktopCollapsed && item.badge !== null && item.badge !== undefined && (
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
                {desktopCollapsed && item.badge !== null && item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[#4F6BED]" />
                )}
              </Link>
            );
          })}

          <div className="pt-3 border-t border-[#2A313B] my-2">
            {!desktopCollapsed && (
              <p className="px-2 text-[10px] font-semibold uppercase tracking-widest text-[#717C8A] mb-1">
                PERSONAL
              </p>
            )}
            <Link
              to="/my-tasks"
              title="Global My Tasks"
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center rounded-lg text-xs font-medium text-[#9AA4B2] hover:bg-[#161B22] hover:text-[#E6EAF0] transition-colors ${
                desktopCollapsed ? "justify-center p-2.5" : "gap-2.5 px-3 py-2"
              }`}
            >
              <ListTodo size={16} className="text-[#4F6BED]" />
              {!desktopCollapsed && <span>Global My Tasks</span>}
            </Link>
          </div>
        </nav>

        {/* Workspace Footer Actions */}
        <div className="border-t border-[#2A313B] pt-2">
          <Link
            to={`/projects/${project._id}`}
            title="Back to Project Details"
            className={`flex items-center rounded-lg border border-[#2A313B] bg-[#161B22] text-xs font-medium text-[#E6EAF0] transition-colors hover:bg-[#1C222B] ${
              desktopCollapsed ? "justify-center p-2.5" : "justify-center gap-2 py-2 w-full"
            }`}
          >
            <ArrowLeft size={14} />
            {!desktopCollapsed && <span>Back to Details</span>}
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
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#2A313B] bg-[#0B0D10]/95 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-[#2A313B] bg-[#11151B] p-2 text-[#9AA4B2] hover:bg-[#1C222B] hover:text-[#E6EAF0] lg:hidden"
            >
              <Menu size={16} />
            </button>

            <button
              onClick={() => setDesktopCollapsed((v) => !v)}
              className="hidden rounded-lg border border-[#2A313B] bg-[#11151B] p-2 text-[#9AA4B2] hover:bg-[#1C222B] hover:text-[#E6EAF0] lg:flex transition-colors"
              title={desktopCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <PanelLeft size={16} />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-semibold text-[#E6EAF0] sm:text-base">
                  {project.title}
                </h1>
                <ProjectStatusBadge status={project.projectStatus} />
              </div>
              <p className="text-[11px] text-[#9AA4B2] hidden sm:block">
                Category: <span className="text-[#E6EAF0]">{project.category}</span>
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
                  className="h-7 w-7 rounded-full object-cover ring-2 ring-[#4F6BED]"
                  onError={(e) => {
                    e.currentTarget.src =
                      "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                  }}
                />
                {onlineUserIds.includes(String(project.owner?._id || project.owner)) && (
                  <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-[#22A06B] ring-2 ring-[#0B0D10]" />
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
                      className="h-7 w-7 rounded-full object-cover ring-2 ring-[#2A313B]"
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                      }}
                    />
                    {isOnline && (
                      <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-[#22A06B] ring-2 ring-[#0B0D10]" />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Quick Completion Pill */}
            {stats && (
              <div className="hidden items-center gap-2 rounded-lg border border-[#2A313B] bg-[#11151B] px-3 py-1.5 text-xs sm:flex">
                <span className="text-[#9AA4B2] font-medium">Tasks:</span>
                <span className="font-semibold text-[#4F6BED]">
                  {stats.completedTasks}/{stats.totalTasks}
                </span>
                <span className="text-[10px] text-[#717C8A]">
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
