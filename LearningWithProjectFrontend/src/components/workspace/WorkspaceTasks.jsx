import React, { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import {
  Plus,
  Search,
  Filter,
  CheckSquare,
  Clock,
  AlertCircle,
  CheckCircle2,
  Calendar,
  MessageSquare,
  Trash2,
  Edit,
  X,
  ChevronRight,
  ChevronLeft,
  User,
  Tag,
  AlertTriangle,
  Send,
} from "lucide-react";
import toast from "react-hot-toast";
import { base_url } from "../../utils/constants";
import { getSocket } from "../../utils/socketClient";

const COLUMNS = [
  { id: "To Do", label: "To Do", color: "border-slate-500/30 text-slate-300 bg-slate-500/10" },
  { id: "In Progress", label: "In Progress", color: "border-blue-500/30 text-blue-400 bg-blue-500/10" },
  { id: "In Review", label: "In Review", color: "border-amber-500/30 text-amber-400 bg-amber-500/10" },
  { id: "Completed", label: "Completed", color: "border-green-500/30 text-green-400 bg-green-500/10" },
];

const PRIORITY_BADGES = {
  Low: "bg-slate-500/20 text-slate-300 border-slate-500/30",
  Medium: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  High: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  Urgent: "bg-red-500/20 text-red-400 border-red-500/30",
};

const WorkspaceTasks = () => {
  const { project, isOwner, refreshOverview } = useOutletContext();
  const currentUser = useSelector((store) => store.user);
  const [searchParams] = useSearchParams();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [assigneeFilter, setAssigneeFilter] = useState("All");

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [newCommentText, setNewCommentText] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const isCreatingRef = useRef(false);

  // Create task form state
  const [createForm, setCreateForm] = useState({
    title: "",
    description: "",
    assignedTo: "",
    priority: "Medium",
    status: "To Do",
    dueDate: "",
    tagInput: "",
    tags: [],
  });

  // All eligible assignees: owner + accepted members
  const teamAssignees = useMemo(() => {
    if (!project) return [];
    const ownerId = String(project.owner?._id || project.owner);
    const ownerName = `${project.owner?.firstName || "Project"} ${project.owner?.lastName || "Owner"} (Owner)`;

    const members = (project.members || [])
      .filter((m) => String(m.user?._id || m.user) !== ownerId)
      .map((m) => {
        const u = m.user || {};
        return {
          id: String(u._id || u),
          name: `${u.firstName || "Member"} ${u.lastName || ""} (${m.role || "Member"})`,
          photoUrl: u.photoUrl,
        };
      });

    return [
      { id: ownerId, name: ownerName, photoUrl: project.owner?.photoUrl },
      ...members,
    ];
  }, [project]);

  // Fetch project tasks
  const fetchTasks = useCallback(async () => {
    try {
      const { data } = await axios.get(
        `${base_url}/workspace/${project._id}/tasks`,
        { withCredentials: true }
      );
      setTasks(data.tasks || []);

      // If URL has taskId param, open that task
      const urlTaskId = searchParams.get("taskId");
      if (urlTaskId) {
        const target = (data.tasks || []).find((t) => t._id === urlTaskId);
        if (target) {
          setSelectedTask(target);
          setShowDetailModal(true);
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, [project._id, searchParams]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Real-time Socket listeners for task updates
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !project._id) return;

    const handleTaskCreated = (newTask) => {
      if (!newTask?._id) return;
      setTasks((prev) => {
        if (prev.some((t) => String(t._id) === String(newTask._id))) return prev;
        return [newTask, ...prev];
      });
      refreshOverview && refreshOverview();
    };

    const handleTaskUpdated = (updatedTask) => {
      setTasks((prev) =>
        prev.map((t) => (t._id === updatedTask._id ? updatedTask : t))
      );
      setSelectedTask((prev) => (prev?._id === updatedTask._id ? updatedTask : prev));
      refreshOverview && refreshOverview();
    };

    const handleTaskStatusUpdated = ({ taskId, status }) => {
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? { ...t, status } : t))
      );
      setSelectedTask((prev) =>
        prev?._id === taskId ? { ...prev, status } : prev
      );
      refreshOverview && refreshOverview();
    };

    const handleTaskDeleted = ({ taskId }) => {
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
      if (selectedTask?._id === taskId) {
        setShowDetailModal(false);
        setSelectedTask(null);
      }
      refreshOverview && refreshOverview();
    };

    const handleCommentNew = ({ taskId, comment }) => {
      setTasks((prev) =>
        prev.map((t) =>
          t._id === taskId
            ? { ...t, comments: [...(t.comments || []), comment] }
            : t
        )
      );
      setSelectedTask((prev) =>
        prev?._id === taskId
          ? { ...prev, comments: [...(prev.comments || []), comment] }
          : prev
      );
    };

    socket.on("task:created", handleTaskCreated);
    socket.on("task:updated", handleTaskUpdated);
    socket.on("task:status:updated", handleTaskStatusUpdated);
    socket.on("task:deleted", handleTaskDeleted);
    socket.on("task:comment:new", handleCommentNew);

    return () => {
      socket.off("task:created", handleTaskCreated);
      socket.off("task:updated", handleTaskUpdated);
      socket.off("task:status:updated", handleTaskStatusUpdated);
      socket.off("task:deleted", handleTaskDeleted);
      socket.off("task:comment:new", handleCommentNew);
    };
  }, [project._id, selectedTask?._id, refreshOverview]);

  // Filtered tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (priorityFilter !== "All" && task.priority !== priorityFilter) return false;

      if (assigneeFilter === "MyTasks") {
        if (String(task.assignedTo?._id || task.assignedTo) !== String(currentUser?._id))
          return false;
      } else if (assigneeFilter !== "All") {
        if (String(task.assignedTo?._id || task.assignedTo) !== assigneeFilter)
          return false;
      }

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = task.title?.toLowerCase().includes(query);
        const matchesDesc = task.description?.toLowerCase().includes(query);
        const matchesTag = (task.tags || []).some((t) =>
          t.toLowerCase().includes(query)
        );
        if (!matchesTitle && !matchesDesc && !matchesTag) return false;
      }

      return true;
    });
  }, [tasks, priorityFilter, assigneeFilter, searchQuery, currentUser?._id]);

  // Fast quick-shift task status
  const handleShiftStatus = async (task, newStatus) => {
    try {
      await axios.patch(
        `${base_url}/workspace/${project._id}/tasks/${task._id}/status`,
        { status: newStatus },
        { withCredentials: true }
      );
      toast.success(`Task moved to ${newStatus}`);
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  // Create Task Submit
  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (isCreatingRef.current) return;
    if (!createForm.title.trim()) {
      toast.error("Please enter a task title");
      return;
    }

    isCreatingRef.current = true;
    setIsCreating(true);
    try {
      const payload = {
        title: createForm.title.trim(),
        description: createForm.description.trim(),
        assignedTo: createForm.assignedTo || null,
        priority: createForm.priority,
        status: createForm.status,
        dueDate: createForm.dueDate || null,
        tags: createForm.tags,
      };

      const { data } = await axios.post(
        `${base_url}/workspace/${project._id}/tasks`,
        payload,
        { withCredentials: true }
      );

      if (data?.task?._id) {
        setTasks((prev) => {
          if (prev.some((t) => String(t._id) === String(data.task._id))) return prev;
          return [data.task, ...prev];
        });
      }
      refreshOverview && refreshOverview();

      toast.success("Task created successfully!");
      setShowCreateModal(false);
      setCreateForm({
        title: "",
        description: "",
        assignedTo: "",
        priority: "Medium",
        status: "To Do",
        dueDate: "",
        tagInput: "",
        tags: [],
      });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create task");
    } finally {
      isCreatingRef.current = false;
      setIsCreating(false);
    }
  };

  // Delete Task
  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await axios.delete(
        `${base_url}/workspace/${project._id}/tasks/${taskId}`,
        { withCredentials: true }
      );
      toast.success("Task deleted");
      setShowDetailModal(false);
      setSelectedTask(null);
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete task");
    }
  };

  // Add Comment
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newCommentText.trim() || !selectedTask) return;

    setIsSubmittingComment(true);
    try {
      const { data } = await axios.post(
        `${base_url}/workspace/${project._id}/tasks/${selectedTask._id}/comments`,
        { text: newCommentText.trim() },
        { withCredentials: true }
      );
      setSelectedTask((prev) => ({
        ...prev,
        comments: [...(prev.comments || []), data.comment],
      }));
      setNewCommentText("");
      toast.success("Comment added");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add comment");
    } finally {
      setIsSubmittingComment(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#0B0D10] p-4 sm:p-6 text-[#E6EAF0]">
      {/* ─── CONTROLS BAR: SEARCH, FILTERS & CREATE BUTTON ─────────────── */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#2A313B] pb-4 shrink-0">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="relative">
            <Search
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#717C8A]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks or tags..."
              className="w-48 sm:w-60 rounded-lg border border-[#2A313B] bg-[#11151B] py-1.5 pl-8 pr-3 text-xs text-[#E6EAF0] placeholder-[#717C8A] focus:border-[#4F6BED] focus:outline-none transition-colors"
            />
          </div>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-lg border border-[#2A313B] bg-[#11151B] px-2.5 py-1.5 text-xs text-[#E6EAF0] focus:border-[#4F6BED] focus:outline-none"
          >
            <option value="All" className="bg-[#161B22]">All Priorities</option>
            <option value="Low" className="bg-[#161B22]">Low</option>
            <option value="Medium" className="bg-[#161B22]">Medium</option>
            <option value="High" className="bg-[#161B22]">High</option>
            <option value="Urgent" className="bg-[#161B22]">Urgent</option>
          </select>

          {/* Assignee Filter */}
          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="rounded-lg border border-[#2A313B] bg-[#11151B] px-2.5 py-1.5 text-xs text-[#E6EAF0] focus:border-[#4F6BED] focus:outline-none"
          >
            <option value="All" className="bg-[#161B22]">All Assignees</option>
            <option value="MyTasks" className="bg-[#161B22]">Assigned to Me</option>
            {teamAssignees.map((a) => (
              <option key={a.id} value={a.id} className="bg-[#161B22]">
                {a.name}
              </option>
            ))}
          </select>
        </div>

        {/* Create Task Button */}
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 rounded-lg bg-[#4F6BED] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#405BD0] shrink-0 self-start sm:self-auto"
        >
          <Plus size={15} /> Create Task
        </button>
      </div>

      {/* ─── KANBAN BOARD COLUMNS ──────────────────────────────────────── */}
      <div className="grid flex-1 grid-cols-1 gap-4 overflow-x-auto pb-4 sm:grid-cols-2 lg:grid-cols-4 min-h-0">
        {COLUMNS.map((col) => {
          const colTasks = filteredTasks.filter((t) => t.status === col.id);

          return (
            <div
              key={col.id}
              className="flex flex-col rounded-xl border border-[#2A313B] bg-[#11151B] overflow-hidden min-h-[30rem]"
            >
              {/* Column Header */}
              <div
                className={`flex items-center justify-between border-b border-[#2A313B] px-3.5 py-2.5 ${col.color}`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    {col.label}
                  </span>
                  <span className="rounded bg-[#161B22] border border-[#2A313B] px-1.5 py-0.2 text-[10px] font-medium text-[#9AA4B2]">
                    {colTasks.length}
                  </span>
                </div>

                <button
                  onClick={() => {
                    setCreateForm((prev) => ({ ...prev, status: col.id }));
                    setShowCreateModal(true);
                  }}
                  className="rounded-lg p-1 hover:bg-white/10 text-slate-400 hover:text-white transition"
                  title={`Add task to ${col.label}`}
                >
                  <Plus size={14} />
                </button>
              </div>

              {/* Tasks List */}
              <div className="flex-1 space-y-3 overflow-y-auto p-3">
                {colTasks.length === 0 ? (
                  <div className="flex h-32 items-center justify-center rounded-2xl border border-dashed border-white/5 text-center text-xs text-slate-500 italic">
                    No {col.label.toLowerCase()} tasks
                  </div>
                ) : (
                  colTasks.map((task) => {
                    const isOverdue =
                      task.dueDate &&
                      new Date(task.dueDate) < new Date() &&
                      task.status !== "Completed";

                    return (
                      <div
                        key={task._id}
                        onClick={() => {
                          setSelectedTask(task);
                          setShowDetailModal(true);
                        }}
                        className="group relative cursor-pointer rounded-lg border border-[#2A313B] bg-[#161B22] p-3.5 transition-colors hover:border-[#4F6BED]/40"
                      >
                        {/* Priority Badge & Due Date */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span
                            className={`rounded-lg border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                              PRIORITY_BADGES[task.priority] || "bg-white/5 text-slate-300"
                            }`}
                          >
                            {task.priority}
                          </span>

                          {task.dueDate && (
                            <span
                              className={`flex items-center gap-1 text-[10px] font-semibold ${
                                isOverdue
                                  ? "text-red-400 font-bold"
                                  : "text-slate-400"
                              }`}
                            >
                              <Calendar size={11} />
                              {new Date(task.dueDate).toLocaleDateString([], {
                                month: "short",
                                day: "numeric",
                              })}
                              {isOverdue && " (Overdue)"}
                            </span>
                          )}
                        </div>

                        {/* Title */}
                        <h4 className="text-xs font-bold leading-snug text-white line-clamp-2 mb-1.5">
                          {task.title}
                        </h4>

                        {/* Description Preview */}
                        {task.description && (
                          <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed mb-3">
                            {task.description}
                          </p>
                        )}

                        {/* Tags */}
                        {task.tags?.length > 0 && (
                          <div className="mb-3 flex flex-wrap gap-1">
                            {task.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-md bg-white/5 px-1.5 py-0.5 text-[9px] font-medium text-slate-400"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Card Bottom: Assignee & Quick Status Shift */}
                        <div className="flex items-center justify-between pt-2 border-t border-white/5">
                          {/* Assignee Avatar */}
                          <div className="flex items-center gap-1.5">
                            {task.assignedTo ? (
                              <>
                                <img
                                  src={task.assignedTo.photoUrl}
                                  alt={task.assignedTo.firstName}
                                  className="h-5 w-5 rounded-full object-cover ring-1 ring-white/10"
                                  onError={(e) => {
                                    e.currentTarget.src =
                                      "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                                  }}
                                />
                                <span className="text-[10px] text-slate-300 capitalize font-medium">
                                  {task.assignedTo.firstName}
                                </span>
                              </>
                            ) : (
                              <span className="flex items-center gap-1 text-[10px] text-slate-500 italic">
                                <User size={11} /> Unassigned
                              </span>
                            )}
                          </div>

                          {/* Comments count & Shift controls */}
                          <div className="flex items-center gap-2">
                            {task.comments?.length > 0 && (
                              <span className="flex items-center gap-1 text-[10px] text-slate-400">
                                <MessageSquare size={11} />
                                {task.comments.length}
                              </span>
                            )}

                            {/* Shift Arrow Controls */}
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="flex items-center gap-1 opacity-80 group-hover:opacity-100"
                            >
                              {col.id !== "To Do" && (
                                <button
                                  onClick={() => {
                                    const prevStatus =
                                      col.id === "Completed"
                                        ? "In Review"
                                        : col.id === "In Review"
                                        ? "In Progress"
                                        : "To Do";
                                    handleShiftStatus(task, prevStatus);
                                  }}
                                  className="rounded p-0.5 text-slate-400 hover:bg-white/10 hover:text-white"
                                  title="Move Left"
                                >
                                  <ChevronLeft size={13} />
                                </button>
                              )}

                              {col.id !== "Completed" && (
                                <button
                                  onClick={() => {
                                    const nextStatus =
                                      col.id === "To Do"
                                        ? "In Progress"
                                        : col.id === "In Progress"
                                        ? "In Review"
                                        : "Completed";
                                    handleShiftStatus(task, nextStatus);
                                  }}
                                  className="rounded p-0.5 text-slate-400 hover:bg-white/10 hover:text-white"
                                  title="Move Right"
                                >
                                  <ChevronRight size={13} />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ─── CREATE TASK MODAL ────────────────────────────────────────── */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-xl border border-[#2A313B] bg-[#161B22] p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#2A313B]">
              <h3 className="text-base font-semibold text-[#E6EAF0]">Create New Task</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-[#717C8A] hover:text-[#E6EAF0]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Task Title <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={createForm.title}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, title: e.target.value })
                  }
                  placeholder="e.g. Implement user authentication middleware"
                  className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={createForm.description}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, description: e.target.value })
                  }
                  placeholder="Explain requirements, acceptance criteria, or context..."
                  className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-2 text-xs text-white placeholder-slate-500 focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Assign To
                  </label>
                  <select
                    value={createForm.assignedTo}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, assignedTo: e.target.value })
                    }
                    className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white focus:border-primary focus:outline-none"
                  >
                    <option value="">Unassigned</option>
                    {teamAssignees.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Priority
                  </label>
                  <select
                    value={createForm.priority}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, priority: e.target.value })
                    }
                    className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white focus:border-primary focus:outline-none"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Initial Status
                  </label>
                  <select
                    value={createForm.status}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, status: e.target.value })
                    }
                    className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white focus:border-primary focus:outline-none"
                  >
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="In Review">In Review</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={createForm.dueDate}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, dueDate: e.target.value })
                    }
                    className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              {/* Tags Input */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Tags (Press Enter or Add)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={createForm.tagInput}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, tagInput: e.target.value })
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const val = createForm.tagInput.trim().replace(/^#/, "");
                        if (val && !createForm.tags.includes(val)) {
                          setCreateForm({
                            ...createForm,
                            tags: [...createForm.tags, val],
                            tagInput: "",
                          });
                        }
                      }
                    }}
                    placeholder="e.g. backend, auth, api"
                    className="flex-1 rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-2 text-xs text-white placeholder-slate-500 focus:border-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = createForm.tagInput.trim().replace(/^#/, "");
                      if (val && !createForm.tags.includes(val)) {
                        setCreateForm({
                          ...createForm,
                          tags: [...createForm.tags, val],
                          tagInput: "",
                        });
                      }
                    }}
                    className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-bold text-slate-300 hover:bg-white/10"
                  >
                    Add
                  </button>
                </div>

                {createForm.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {createForm.tags.map((t) => (
                      <span
                        key={t}
                        className="flex items-center gap-1 rounded-lg bg-primary/10 border border-primary/20 px-2 py-0.5 text-[11px] font-semibold text-primary"
                      >
                        #{t}
                        <button
                          type="button"
                          onClick={() =>
                            setCreateForm({
                              ...createForm,
                              tags: createForm.tags.filter((tag) => tag !== t),
                            })
                          }
                          className="hover:text-red-400"
                        >
                          <X size={11} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-white/8">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-2xl px-4 py-2 text-xs font-bold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="rounded-lg bg-[#4F6BED] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#405BD0] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isCreating ? "Creating..." : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── TASK DETAIL MODAL WITH COMMENTS ──────────────────────────── */}
      {showDetailModal && selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="flex h-[90vh] max-h-[46rem] w-full max-w-2xl flex-col rounded-xl border border-[#2A313B] bg-[#161B22] shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#2A313B] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <span
                  className={`rounded-lg border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${
                    PRIORITY_BADGES[selectedTask.priority]
                  }`}
                >
                  {selectedTask.priority}
                </span>
                <span className="text-xs font-bold text-slate-400">
                  Status:{" "}
                  <span className="text-white font-black">
                    {selectedTask.status}
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                {isOwner && (
                  <button
                    onClick={() => handleDeleteTask(selectedTask._id)}
                    className="rounded-xl border border-red-500/20 bg-red-500/10 p-2 text-red-400 hover:bg-red-500/20 transition"
                    title="Delete Task"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="rounded-xl p-2 text-slate-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Title & Description */}
              <div>
                <h2 className="text-xl font-black text-white leading-snug">
                  {selectedTask.title}
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {selectedTask.description || "No description provided."}
                </p>
              </div>

              {/* Status Selector Pills */}
              <div className="rounded-2xl border border-white/8 bg-white/3 p-4 space-y-2">
                <span className="text-xs font-bold text-slate-400">Move Status:</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {COLUMNS.map((col) => (
                    <button
                      key={col.id}
                      onClick={() => handleShiftStatus(selectedTask, col.id)}
                      className={`rounded-xl border py-2 text-xs font-bold transition ${
                        selectedTask.status === col.id
                          ? "border-primary bg-primary/20 text-primary shadow-lg"
                          : "border-white/5 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {col.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {/* Assignee */}
                <div className="rounded-2xl border border-white/5 bg-slate-900/50 p-3.5 space-y-1">
                  <span className="text-slate-400 font-medium">Assigned To:</span>
                  <div className="flex items-center gap-2 pt-1">
                    {selectedTask.assignedTo ? (
                      <>
                        <img
                          src={selectedTask.assignedTo.photoUrl}
                          alt=""
                          className="h-6 w-6 rounded-full object-cover ring-1 ring-white/10"
                          onError={(e) => {
                            e.currentTarget.src =
                              "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                          }}
                        />
                        <span className="font-bold text-white capitalize">
                          {selectedTask.assignedTo.firstName}{" "}
                          {selectedTask.assignedTo.lastName}
                        </span>
                      </>
                    ) : (
                      <span className="text-slate-500 italic">Unassigned</span>
                    )}
                  </div>
                </div>

                {/* Due Date */}
                <div className="rounded-2xl border border-white/5 bg-slate-900/50 p-3.5 space-y-1">
                  <span className="text-slate-400 font-medium">Due Date:</span>
                  <div className="flex items-center gap-1.5 pt-1 text-white font-semibold">
                    <Calendar size={14} className="text-primary" />
                    <span>
                      {selectedTask.dueDate
                        ? new Date(selectedTask.dueDate).toLocaleDateString([], {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })
                        : "No due date set"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Tags */}
              {selectedTask.tags?.length > 0 && (
                <div>
                  <span className="text-xs font-bold text-slate-400 block mb-1.5">
                    Tags:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedTask.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg bg-white/5 border border-white/10 px-2.5 py-0.5 text-xs font-medium text-slate-300"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* ─── COMMENTS SECTION ─────────────────────────────────── */}
              <div className="border-t border-white/8 pt-5 space-y-4">
                <div className="flex items-center gap-2">
                  <MessageSquare size={16} className="text-primary" />
                  <h3 className="text-sm font-black text-white">
                    Task Discussion ({selectedTask.comments?.length || 0})
                  </h3>
                </div>

                {/* Comments List */}
                <div className="space-y-3">
                  {!selectedTask.comments || selectedTask.comments.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">
                      No comments yet. Start the conversation about this task below.
                    </p>
                  ) : (
                    selectedTask.comments.map((c, i) => {
                      const cSender = c.sender || {};
                      return (
                        <div
                          key={c._id || i}
                          className="flex items-start gap-3 rounded-2xl border border-white/5 bg-white/3 p-3.5"
                        >
                          <img
                            src={cSender.photoUrl}
                            alt=""
                            className="h-7 w-7 rounded-full object-cover ring-1 ring-white/10 shrink-0"
                            onError={(e) => {
                              e.currentTarget.src =
                                "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                            }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-xs font-bold text-white capitalize">
                                {cSender.firstName} {cSender.lastName}
                              </span>
                              <span className="text-[10px] text-slate-500">
                                {new Date(c.createdAt).toLocaleDateString([], {
                                  month: "short",
                                  day: "numeric",
                                })}{" "}
                                at{" "}
                                {new Date(c.createdAt).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                              {c.text}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Add Comment Input */}
                <form onSubmit={handleAddComment} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    placeholder="Write a comment or status update..."
                    className="flex-1 rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isSubmittingComment || !newCommentText.trim()}
                    className="flex items-center justify-center rounded-lg bg-[#4F6BED] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#405BD0] disabled:opacity-40"
                  >
                    {isSubmittingComment ? (
                      <span className="loading loading-spinner loading-xs" />
                    ) : (
                      <Send size={14} />
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkspaceTasks;
