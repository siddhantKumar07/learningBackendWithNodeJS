import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  ListTodo,
  CheckSquare,
  Clock,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Search,
  ExternalLink,
  Calendar,
  FolderKanban,
  ArrowRight,
  User,
} from "lucide-react";
import toast from "react-hot-toast";
import { base_url } from "../utils/constants";
import { getSocket } from "../utils/socketClient";
import ProjectStatusBadge from "../components/projects/ProjectStatusBadge";

const PRIORITY_BADGES = {
  Low: "bg-slate-500/20 text-slate-300 border-slate-500/30",
  Medium: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  High: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  Urgent: "bg-red-500/20 text-red-400 border-red-500/30",
};

const STATUS_BADGES = {
  "To Do": "border-slate-500/30 text-slate-300 bg-slate-500/10",
  "In Progress": "border-blue-500/30 text-blue-400 bg-blue-500/10",
  "In Review": "border-amber-500/30 text-amber-400 bg-amber-500/10",
  Completed: "border-green-500/30 text-green-400 bg-green-500/10",
};

const MyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchMyTasks = async () => {
      try {
        const { data } = await axios.get(`${base_url}/tasks/my`, {
          withCredentials: true,
        });
        const uniqueTasks = [];
        const seen = new Set();
        (data.tasks || []).forEach((t) => {
          const id = String(t._id);
          if (!seen.has(id)) {
            seen.add(id);
            uniqueTasks.push(t);
          }
        });
        setTasks(uniqueTasks);
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to load your tasks");
      } finally {
        setLoading(false);
      }
    };

    fetchMyTasks();

    const socket = getSocket();
    if (!socket) return;

    const handleTaskAssigned = (data) => {
      const incoming = data?.task;
      if (!incoming?._id) {
        fetchMyTasks();
        return;
      }
      setTasks((prev) => {
        if (prev.some((t) => String(t._id) === String(incoming._id))) return prev;
        return [
          {
            ...incoming,
            project: incoming.project?._id
              ? incoming.project
              : { _id: incoming.project, title: data.projectTitle || "Project Workspace" },
          },
          ...prev,
        ];
      });
    };

    const handleTaskUpdated = (updatedTask) => {
      if (!updatedTask?._id) return;
      setTasks((prev) =>
        prev.map((t) => (String(t._id) === String(updatedTask._id) ? { ...t, ...updatedTask } : t))
      );
    };

    const handleTaskStatusUpdated = ({ taskId, status }) => {
      setTasks((prev) =>
        prev.map((t) => (String(t._id) === String(taskId) ? { ...t, status } : t))
      );
    };

    const handleTaskDeleted = ({ taskId }) => {
      setTasks((prev) => prev.filter((t) => String(t._id) !== String(taskId)));
    };

    socket.on("task:assigned", handleTaskAssigned);
    socket.on("task:updated", handleTaskUpdated);
    socket.on("task:status:updated", handleTaskStatusUpdated);
    socket.on("task:deleted", handleTaskDeleted);

    return () => {
      socket.off("task:assigned", handleTaskAssigned);
      socket.off("task:updated", handleTaskUpdated);
      socket.off("task:status:updated", handleTaskStatusUpdated);
      socket.off("task:deleted", handleTaskDeleted);
    };
  }, []);

  // Stats calculation
  const stats = useMemo(() => {
    const total = tasks.length;
    const todo = tasks.filter((t) => t.status === "To Do").length;
    const inProgress = tasks.filter((t) => t.status === "In Progress").length;
    const inReview = tasks.filter((t) => t.status === "In Review").length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    const overdue = tasks.filter(
      (t) =>
        t.dueDate &&
        new Date(t.dueDate) < new Date() &&
        t.status !== "Completed"
    ).length;

    return { total, todo, inProgress, inReview, completed, overdue };
  }, [tasks]);

  // Filtered tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // Tab filter
      if (activeTab === "Overdue") {
        const isOverdue =
          task.dueDate &&
          new Date(task.dueDate) < new Date() &&
          task.status !== "Completed";
        if (!isOverdue) return false;
      } else if (activeTab !== "All") {
        if (task.status !== activeTab) return false;
      }

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = task.title?.toLowerCase().includes(q);
        const matchesProject = task.project?.title?.toLowerCase().includes(q);
        const matchesTag = (task.tags || []).some((t) => t.toLowerCase().includes(q));
        if (!matchesTitle && !matchesProject && !matchesTag) return false;
      }

      return true;
    });
  }, [tasks, activeTab, searchQuery]);

  const tabs = [
    { id: "All", label: "All Tasks", count: stats.total },
    { id: "To Do", label: "To Do", count: stats.todo },
    { id: "In Progress", label: "In Progress", count: stats.inProgress },
    { id: "In Review", label: "In Review", count: stats.inReview },
    { id: "Completed", label: "Completed", count: stats.completed },
    { id: "Overdue", label: "Overdue", count: stats.overdue, alert: stats.overdue > 0 },
  ];

  return (
    <main className="h-full overflow-y-auto bg-[#0B0D10] text-[#E6EAF0] pb-16">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 space-y-8">
        {/* Top Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#2A313B] pb-6">
          <div>
            <div className="flex items-center gap-2">
              <ListTodo size={22} className="text-[#4F6BED]" />
              <h1 className="text-xl font-bold tracking-tight text-[#E6EAF0] sm:text-2xl">
                My Assigned Tasks
              </h1>
            </div>
            <p className="text-xs text-[#9AA4B2] mt-1">
              Consolidated view of all tasks assigned to you across every project you've joined.
            </p>
          </div>

          <Link
            to="/projects"
            className="flex items-center gap-2 rounded-lg border border-[#2A313B] bg-[#11151B] px-3.5 py-1.5 text-xs font-medium text-[#E6EAF0] hover:bg-[#1C222B] transition-colors self-start sm:self-auto"
          >
            <FolderKanban size={14} /> Explore Projects
          </Link>
        </div>

        {/* ─── METRIC CARDS ───────────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-[#2A313B] bg-[#161B22] p-4">
            <span className="text-xs font-medium text-[#9AA4B2]">Total Assigned</span>
            <p className="mt-1 text-2xl font-bold text-[#E6EAF0]">{stats.total}</p>
          </div>
          <div className="rounded-xl border border-[#2A313B] bg-[#161B22] p-4">
            <span className="text-xs font-medium text-[#4F6BED]">In Progress</span>
            <p className="mt-1 text-2xl font-bold text-[#4F6BED]">{stats.inProgress}</p>
          </div>
          <div className="rounded-xl border border-[#2A313B] bg-[#161B22] p-4">
            <span className="text-xs font-medium text-[#22A06B]">Completed</span>
            <p className="mt-1 text-2xl font-bold text-[#22A06B]">{stats.completed}</p>
          </div>
          <div className="rounded-xl border border-[#2A313B] bg-[#161B22] p-4">
            <span className="text-xs font-medium text-[#D9534D]">Overdue</span>
            <p className="mt-1 text-2xl font-bold text-[#D9534D]">{stats.overdue}</p>
          </div>
        </div>

        {/* ─── TABS & SEARCH BAR ──────────────────────────────────────── */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#2A313B] pb-4">
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-[#1C222B] text-[#E6EAF0] border border-[#2A313B]"
                      : "text-[#9AA4B2] hover:bg-[#161B22] hover:text-[#E6EAF0] border border-transparent"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isActive
                        ? "bg-[#2A313B] text-[#E6EAF0]"
                        : tab.alert
                        ? "bg-[#D9534D]/20 text-[#D9534D]"
                        : "bg-[#161B22] text-[#717C8A]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, project, or tag..."
              className="w-full sm:w-64 rounded-2xl border border-white/10 bg-slate-900/80 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        {/* ─── TASKS LIST ─────────────────────────────────────────────── */}
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="rounded-3xl border border-white/8 bg-slate-900/40 p-12 text-center">
            <CheckCircle2 size={36} className="mx-auto text-slate-500 mb-3" />
            <h3 className="text-base font-bold text-white">No tasks found</h3>
            <p className="mt-1 text-xs text-slate-400 max-w-sm mx-auto">
              {activeTab === "All"
                ? "You have no tasks assigned right now. Join projects or open workspaces to collaborate."
                : `No tasks currently in "${activeTab}" status.`}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTasks.map((task) => {
              const isOverdue =
                task.dueDate &&
                new Date(task.dueDate) < new Date() &&
                task.status !== "Completed";

              const proj = task.project || {};

              return (
                <div
                  key={task._id}
                  className="flex flex-col justify-between rounded-3xl border border-white/8 bg-slate-900/70 p-5 shadow-xl backdrop-blur-sm transition-all hover:border-white/20 hover:shadow-primary/5"
                >
                  <div className="space-y-3">
                    {/* Project Header Tag */}
                    <div className="flex items-center justify-between gap-2 border-b border-white/5 pb-2.5">
                      <div className="flex items-center gap-2 truncate">
                        <FolderKanban size={13} className="text-primary shrink-0" />
                        <span className="truncate text-xs font-bold text-white capitalize">
                          {proj.title || "Project Workspace"}
                        </span>
                      </div>
                      <span
                        className={`rounded-lg border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          PRIORITY_BADGES[task.priority]
                        }`}
                      >
                        {task.priority}
                      </span>
                    </div>

                    {/* Task Title */}
                    <h3 className="font-bold text-white text-sm line-clamp-2 leading-snug">
                      {task.title}
                    </h3>

                    {/* Description Preview */}
                    {task.description && (
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {task.description}
                      </p>
                    )}

                    {/* Status & Due Date Row */}
                    <div className="flex items-center justify-between text-xs pt-1">
                      <span
                        className={`rounded-lg border px-2.5 py-0.5 text-[10px] font-bold ${
                          STATUS_BADGES[task.status] || "bg-white/5 text-slate-300"
                        }`}
                      >
                        {task.status}
                      </span>

                      {task.dueDate && (
                        <span
                          className={`flex items-center gap-1 text-[11px] font-medium ${
                            isOverdue
                              ? "text-red-400 font-bold"
                              : "text-slate-400"
                          }`}
                        >
                          <Calendar size={12} />
                          {new Date(task.dueDate).toLocaleDateString([], {
                            month: "short",
                            day: "numeric",
                          })}
                          {isOverdue && " (Overdue)"}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Bottom: Assigned By & Open in Workspace Button */}
                  <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                      <span>By:</span>
                      <span className="font-semibold text-white capitalize">
                        {task.assignedBy?.firstName || "Lead"}
                      </span>
                    </div>

                    <Link
                      to={`/projects/${proj._id}/workspace/tasks?taskId=${task._id}`}
                      className="flex items-center gap-1.5 rounded-xl bg-primary/20 px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary/30 transition"
                    >
                      Workspace <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};

export default MyTasks;
