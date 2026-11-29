import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  FolderKanban, Users, Clock, Bookmark, Plus, ArrowRight,
  ExternalLink, Settings, Edit, Trash2, XCircle,

  CheckCircle, AlertCircle, RefreshCw
} from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";
import { base_url } from "../utils/constants";
import ProjectStatusBadge from "../components/projects/ProjectStatusBadge";
import ProjectCard from "../components/projects/ProjectCard";
import ProjectEmptyState from "../components/projects/ProjectEmptyState";

const MyProjects = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "created";

  const [createdProjects, setCreatedProjects] = useState([]);
  const [joinedProjects, setJoinedProjects] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [savedProjects, setSavedProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchTabContent = async () => {
    setLoading(true);
    try {
      if (activeTab === "created") {
        const { data } = await axios.get(`${base_url}/projects/my`, { withCredentials: true });
        setCreatedProjects(data.projects || []);
      } else if (activeTab === "joined") {
        const { data } = await axios.get(`${base_url}/projects/joined`, { withCredentials: true });
        setJoinedProjects(data.projects || []);
      } else if (activeTab === "requests") {
        const { data } = await axios.get(`${base_url}/projects/my-requests`, { withCredentials: true });
        setMyRequests(data.requests || []);
      } else if (activeTab === "saved") {
        const { data } = await axios.get(`${base_url}/projects/bookmarked`, { withCredentials: true });
        setSavedProjects(data.projects || []);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load projects data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTabContent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const handleCancelRequest = async (projectId, requestId) => {
    if (!window.confirm("Are you sure you want to cancel this join request?")) return;
    setActionLoading(requestId);
    try {
      await axios.delete(`${base_url}/projects/${projectId}/requests/${requestId}`, {
        withCredentials: true,
      });
      toast.success("Request canceled");
      fetchTabContent();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to cancel request");
    } finally {
      setActionLoading(null);
    }
  };

  const handleLeaveProject = async (projectId, projectTitle) => {
    if (!window.confirm(`Are you sure you want to leave "${projectTitle}"?`)) return;
    setActionLoading(projectId);
    try {
      await axios.delete(`${base_url}/projects/${projectId}/leave`, {
        withCredentials: true,
      });
      toast.success("You have left the project team");
      fetchTabContent();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to leave project");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm("Are you sure you want to delete this project? This will remove all join requests.")) return;
    setActionLoading(projectId);
    try {
      await axios.delete(`${base_url}/projects/${projectId}`, { withCredentials: true });
      toast.success("Project deleted successfully");
      fetchTabContent();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete project");
    } finally {
      setActionLoading(null);
    }
  };

  const tabs = [
    { id: "created", label: "Created Projects", count: createdProjects.length },
    { id: "joined", label: "Joined Teams", count: joinedProjects.length },
    { id: "requests", label: "My Applications", count: myRequests.length },
    { id: "saved", label: "Saved Projects", count: savedProjects.length },
  ];

  return (
    <main className="h-full overflow-y-auto bg-[#080d1d] text-slate-100 pb-16">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/5 pb-6">
          <div>
            <h1 className="text-2xl font-black text-white sm:text-3xl">My Projects Hub</h1>
            <p className="text-xs text-slate-400 mt-1">
              Manage your created projects, teams you've joined, and submitted collaboration requests.
            </p>
          </div>

          <Link
            to="/projects/create"
            className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-primary to-secondary px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-primary/25 hover:opacity-95 transition self-start sm:self-auto"
          >
            <Plus size={16} /> Create New Project
          </Link>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSearchParams({ tab: tab.id })}
                className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition ${
                  isActive
                    ? "bg-gradient-to-r from-primary to-secondary text-white shadow-lg shadow-primary/20"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        ) : (
          <div>
            {/* TAB 1: CREATED PROJECTS */}
            {activeTab === "created" && (
              <div>
                {createdProjects.length === 0 ? (
                  <ProjectEmptyState variant="my" />
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {createdProjects.map((project) => {
                      const nonOwnerMembers = (project.members || []).filter(
                        (m) => String(m.user?._id || m.user) !== String(project.owner?._id || project.owner)
                      );
                      const memberCount = 1 + nonOwnerMembers.length;
                      return (
                        <div
                          key={project._id}
                          className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60 shadow-xl backdrop-blur-sm transition hover:border-white/20"
                        >
                          <div className="relative h-40 bg-slate-800">
                            {project.coverImage ? (
                              <img
                                src={project.coverImage}
                                alt={project.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-slate-800 text-slate-600 font-bold">
                                {project.category}
                              </div>
                            )}
                            <div className="absolute left-3 top-3">
                              <ProjectStatusBadge status={project.projectStatus} />
                            </div>

                            {project.pendingRequestCount > 0 && (
                              <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-red-500/90 px-2.5 py-1 text-[11px] font-black text-white shadow-lg animate-pulse">
                                <Users size={12} />
                                {project.pendingRequestCount} Request{project.pendingRequestCount > 1 ? "s" : ""}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-1 flex-col p-5 space-y-3">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                              {project.category}
                            </span>
                            <h3 className="text-base font-black text-white line-clamp-1">
                              {project.title}
                            </h3>
                            <p className="text-xs text-slate-400 line-clamp-2">
                              {project.description}
                            </p>

                            <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-white/5">
                              <span>
                                Team: <span className="font-bold text-white">{memberCount} / {project.teamSize}</span>
                              </span>
                              <span>
                                Open Roles:{" "}
                                <span className="font-bold text-primary">
                                  {(project.openRoles || []).reduce((sum, r) => sum + r.openings, 0)}
                                </span>
                              </span>
                            </div>

                            {/* Action Buttons */}
                            <div className="pt-2">
                              <Link
                                to={`/projects/${project._id}/workspace`}
                                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-primary to-secondary py-2 text-xs font-bold text-white shadow-md shadow-primary/20 hover:opacity-95 transition mb-2"
                              >
                                Team Workspace
                              </Link>
                            </div>
                            <div className="mt-auto grid grid-cols-4 gap-1.5">
                              <Link
                                to={`/projects/${project._id}`}
                                className="flex items-center justify-center rounded-xl bg-white/5 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/10 hover:text-white transition"
                              >
                                View
                              </Link>
                              <Link
                                to={`/projects/${project._id}/edit`}
                                className="flex items-center justify-center rounded-xl bg-white/5 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/10 hover:text-white transition"
                              >
                                Edit
                              </Link>
                              <Link
                                to={`/projects/${project._id}/manage`}
                                className="flex items-center justify-center rounded-xl bg-primary/20 py-1.5 text-xs font-bold text-primary hover:bg-primary/30 transition relative"
                              >
                                Manage
                                {project.pendingRequestCount > 0 && (
                                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                                    {project.pendingRequestCount}
                                  </span>
                                )}
                              </Link>
                              <button
                                onClick={() => handleDeleteProject(project._id)}
                                disabled={actionLoading === project._id}
                                className="flex items-center justify-center rounded-xl bg-red-500/10 py-1.5 text-xs font-bold text-red-400 hover:bg-red-500/20 transition"
                                title="Delete Project"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: JOINED PROJECTS */}
            {activeTab === "joined" && (
              <div>
                {joinedProjects.length === 0 ? (
                  <ProjectEmptyState variant="joined" />
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {joinedProjects.map((project) => {
                      const nonOwnerMembers = (project.members || []).filter(
                        (m) => String(m.user?._id || m.user) !== String(project.owner?._id || project.owner)
                      );
                      const memberCount = 1 + nonOwnerMembers.length;
                      return (
                        <div
                          key={project._id}
                          className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60 shadow-xl backdrop-blur-sm transition hover:border-white/20 p-5 space-y-4"
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <ProjectStatusBadge status={project.projectStatus} />
                              <h3 className="font-black text-white text-base mt-2">{project.title}</h3>
                              <p className="text-xs text-slate-400 mt-0.5 capitalize">
                                Lead: {project.owner?.firstName} {project.owner?.lastName}
                              </p>
                            </div>
                            <span className="rounded-full bg-green-500/15 border border-green-500/30 px-2.5 py-1 text-[11px] font-bold text-green-400">
                              Member
                            </span>
                          </div>

                          <p className="text-xs text-slate-400 line-clamp-3">
                            {project.description}
                          </p>

                          <div className="flex items-center gap-3 text-xs text-slate-400">
                            <span>Team: {memberCount} members</span>
                            {project.githubUrl && (
                              <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 hover:text-white transition"
                              >
                                 Repo
                                Repo
                              </a>
                            )}
                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 hover:text-white transition"
                              >
                                <ExternalLink size={13} /> Demo
                              </a>
                            )}
                          </div>

                          <div className="mt-auto flex items-center gap-2 pt-2 border-t border-white/5">
                            <Link
                              to={`/projects/${project._id}/workspace`}
                              className="flex-1 rounded-xl bg-gradient-to-r from-primary to-secondary py-2 text-center text-xs font-bold text-white shadow-md shadow-primary/20 hover:opacity-95 transition"
                            >
                              Workspace
                            </Link>
                            <Link
                              to={`/projects/${project._id}`}
                              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-center text-xs font-bold text-slate-300 hover:bg-white/10 hover:text-white transition"
                            >
                              Details
                            </Link>
                            <button
                              onClick={() => handleLeaveProject(project._id, project.title)}
                              disabled={actionLoading === project._id}
                              className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-400 hover:bg-red-500/20 transition disabled:opacity-50"
                            >
                              Leave
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: MY APPLICATIONS */}
            {activeTab === "requests" && (
              <div>
                {myRequests.length === 0 ? (
                  <ProjectEmptyState variant="requests" />
                ) : (
                  <div className="space-y-4 max-w-3xl mx-auto">
                    {myRequests.map((req) => (
                      <div
                        key={req._id}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-xl backdrop-blur-sm"
                      >
                        <div className="flex items-start gap-4">
                          <img
                            src={req.project?.coverImage || req.project?.owner?.photoUrl}
                            alt=""
                            className="h-12 w-12 rounded-2xl object-cover bg-slate-800"
                            onError={(e) => {
                              e.currentTarget.src =
                                "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                            }}
                          />
                          <div>
                            <div className="flex items-center gap-2.5">
                              <h3 className="font-bold text-white text-base">
                                {req.project?.title || "Project"}
                              </h3>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                                  req.status === "accepted"
                                    ? "bg-green-500/20 text-green-400"
                                    : req.status === "rejected"
                                    ? "bg-red-500/20 text-red-400"
                                    : req.status === "pending"
                                    ? "bg-yellow-500/20 text-yellow-400"
                                    : "bg-slate-700 text-slate-400"
                                }`}
                              >
                                {req.status}
                              </span>
                            </div>

                            <p className="text-xs text-slate-400 mt-1">
                              Applied for position:{" "}
                              <span className="font-bold text-primary">{req.requestedRole}</span> •{" "}
                              {new Date(req.createdAt).toLocaleDateString()}
                            </p>

                            <p className="text-xs text-slate-300 mt-2 italic bg-white/3 p-2.5 rounded-xl border border-white/5 line-clamp-2">
                              "{req.message}"
                            </p>
                          </div>
                        </div>

                        {/* Status Actions */}
                        <div className="flex items-center gap-2 self-start sm:self-auto">
                          {req.status === "pending" && (
                            <button
                              onClick={() => handleCancelRequest(req.project?._id, req._id)}
                              disabled={actionLoading === req._id}
                              className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-bold text-slate-400 hover:text-white transition disabled:opacity-50"
                            >
                              Cancel Request
                            </button>
                          )}

                          {req.project?._id && (
                            <Link
                              to={`/projects/${req.project._id}`}
                              className="rounded-xl bg-primary/20 px-4 py-2 text-xs font-bold text-primary hover:bg-primary/30 transition"
                            >
                              View Project
                            </Link>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: SAVED PROJECTS */}
            {activeTab === "saved" && (
              <div>
                {savedProjects.length === 0 ? (
                  <ProjectEmptyState variant="bookmarked" />
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {savedProjects.map((project) => (
                      <ProjectCard
                        key={project._id}
                        project={{ ...project, isBookmarked: true }}
                        onBookmark={async (id) => {
                          try {
                            await axios.post(`${base_url}/projects/${id}/bookmark`, {}, { withCredentials: true });
                            toast.success("Bookmark removed");
                            fetchTabContent();
                          } catch {
                            toast.error("Failed to update bookmark");
                          }
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
};

export default MyProjects;
