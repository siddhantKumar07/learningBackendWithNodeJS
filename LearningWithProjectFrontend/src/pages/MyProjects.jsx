import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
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
import {
  setMyProjects,
  setJoinedProjects,
  setMyRequests,
  setSavedProjects,
  removeProjectFromMy,
  updateProjectInFeed,
  invalidateProjectCache,
} from "../utils/projectSlice";

const MyProjects = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "created";

  const dispatch = useDispatch();
  const {
    myProjects: createdProjects,
    joinedProjects,
    myRequests,
    savedProjects,
    myProjectsLoaded,
    joinedProjectsLoaded,
    myRequestsLoaded,
    savedProjectsLoaded,
  } = useSelector((state) => state.projects);

  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchTabContent = async (force = false) => {
    // If already loaded in Redux and not forcing a refresh, skip network call!
    if (!force) {
      if (activeTab === "created" && myProjectsLoaded) return;
      if (activeTab === "joined" && joinedProjectsLoaded) return;
      if (activeTab === "requests" && myRequestsLoaded) return;
      if (activeTab === "saved" && savedProjectsLoaded) return;
    }

    setLoading(true);
    try {
      if (activeTab === "created") {
        const { data } = await axios.get(`${base_url}/projects/my`, { withCredentials: true });
        dispatch(setMyProjects(data.projects || []));
      } else if (activeTab === "joined") {
        const { data } = await axios.get(`${base_url}/projects/joined`, { withCredentials: true });
        dispatch(setJoinedProjects(data.projects || []));
      } else if (activeTab === "requests") {
        const { data } = await axios.get(`${base_url}/projects/my-requests`, { withCredentials: true });
        dispatch(setMyRequests(data.requests || []));
      } else if (activeTab === "saved") {
        const { data } = await axios.get(`${base_url}/projects/bookmarked`, { withCredentials: true });
        dispatch(setSavedProjects(data.projects || []));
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
  }, [
    activeTab,
    myProjectsLoaded,
    joinedProjectsLoaded,
    myRequestsLoaded,
    savedProjectsLoaded,
  ]);

  const handleCancelRequest = async (projectId, requestId) => {
    if (!window.confirm("Are you sure you want to cancel this join request?")) return;
    setActionLoading(requestId);
    try {
      await axios.delete(`${base_url}/projects/${projectId}/requests/${requestId}`, {
        withCredentials: true,
      });
      toast.success("Request canceled");
      dispatch(setMyRequests(myRequests.filter((r) => r._id !== requestId)));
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
      const { data } = await axios.delete(`${base_url}/projects/${projectId}/leave`, {
        withCredentials: true,
      });
      toast.success("You have left the project team");
      dispatch(setJoinedProjects(joinedProjects.filter((p) => p._id !== projectId)));
      if (data?.project) {
        dispatch(updateProjectInFeed(data.project));
      }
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
      dispatch(removeProjectFromMy(projectId));
      dispatch(invalidateProjectCache());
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
    <main className="h-full overflow-y-auto bg-[#0B0D10] text-[#E6EAF0] pb-16">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#2A313B] pb-6">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#E6EAF0] sm:text-2xl">My Projects Hub</h1>
            <p className="text-xs text-[#9AA4B2] mt-1">
              Manage your created projects, teams you've joined, and submitted collaboration requests.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={() => fetchTabContent(true)}
              title="Refresh project list"
              className="flex items-center gap-1.5 rounded-lg border border-[#2A313B] bg-[#161B22] px-3 py-2 text-xs font-medium text-[#9AA4B2] hover:text-[#E6EAF0] hover:bg-[#1C222B] transition-colors"
            >
              <RefreshCw size={13} className={loading ? "animate-spin text-[#4F6BED]" : ""} />
              <span>Refresh</span>
            </button>
            <Link
              to="/projects/create"
              className="flex items-center gap-2 rounded-lg bg-[#4F6BED] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#405BD0]"
            >
              <Plus size={15} /> Create New Project
            </Link>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#2A313B] pb-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSearchParams({ tab: tab.id })}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-[#1C222B] text-[#E6EAF0] border border-[#2A313B]"
                    : "text-[#9AA4B2] hover:bg-[#161B22] hover:text-[#E6EAF0] border border-transparent"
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
            <span className="loading loading-spinner loading-lg text-[#4F6BED]" />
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
                          className="flex flex-col overflow-hidden rounded-xl border border-[#2A313B] bg-[#161B22] transition-colors hover:border-[#4F6BED]/40"
                        >
                          <div className="relative h-40 bg-[#11151B]">
                            {project.coverImage ? (
                              <img
                                src={project.coverImage}
                                alt={project.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-[#11151B] text-[#717C8A] font-semibold text-xs">
                                {project.category}
                              </div>
                            )}
                            <div className="absolute left-3 top-3">
                              <ProjectStatusBadge status={project.projectStatus} />
                            </div>

                            {project.pendingRequestCount > 0 && (
                              <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-[#D9534D] px-2.5 py-1 text-[11px] font-semibold text-white shadow">
                                <Users size={12} />
                                {project.pendingRequestCount} Request{project.pendingRequestCount > 1 ? "s" : ""}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-1 flex-col p-4 space-y-3">
                            <span className="text-[11px] font-medium uppercase tracking-wider text-[#4F6BED]">
                              {project.category}
                            </span>
                            <h3 className="text-sm font-semibold text-[#E6EAF0] line-clamp-1">
                              {project.title}
                            </h3>
                            <p className="text-xs text-[#9AA4B2] line-clamp-2">
                              {project.description}
                            </p>

                            <div className="flex items-center justify-between text-xs text-[#9AA4B2] pt-2 border-t border-[#2A313B]">
                              <span>
                                Team: <span className="font-semibold text-[#E6EAF0]">{memberCount} / {project.teamSize}</span>
                              </span>
                              <span>
                                Open Roles:{" "}
                                <span className="font-semibold text-[#4F6BED]">
                                  {(project.openRoles || []).reduce((sum, r) => sum + r.openings, 0)}
                                </span>
                              </span>
                            </div>

                            {/* Action Buttons */}
                            <div className="pt-2">
                              <Link
                                to={`/projects/${project._id}/workspace`}
                                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#4F6BED] py-2 text-xs font-medium text-white transition-colors hover:bg-[#405BD0] mb-2"
                              >
                                Team Workspace
                              </Link>
                            </div>
                            <div className="mt-auto grid grid-cols-4 gap-1.5">
                              <Link
                                to={`/projects/${project._id}`}
                                className="flex items-center justify-center rounded-lg border border-[#2A313B] bg-[#11151B] py-1.5 text-xs font-medium text-[#E6EAF0] hover:bg-[#1C222B] transition-colors"
                              >
                                View
                              </Link>
                              <Link
                                to={`/projects/${project._id}/edit`}
                                className="flex items-center justify-center rounded-lg border border-[#2A313B] bg-[#11151B] py-1.5 text-xs font-medium text-[#E6EAF0] hover:bg-[#1C222B] transition-colors"
                              >
                                Edit
                              </Link>
                              <Link
                                to={`/projects/${project._id}/manage`}
                                className="flex items-center justify-center rounded-lg border border-[#4F6BED]/30 bg-[#4F6BED]/10 py-1.5 text-xs font-medium text-[#4F6BED] hover:bg-[#4F6BED]/20 transition-colors relative"
                              >
                                Manage
                                {project.pendingRequestCount > 0 && (
                                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#D9534D] text-[9px] font-bold text-white">
                                    {project.pendingRequestCount}
                                  </span>
                                )}
                              </Link>
                              <button
                                onClick={() => handleDeleteProject(project._id)}
                                disabled={actionLoading === project._id}
                                className="flex items-center justify-center rounded-lg border border-[#D9534D]/30 bg-[#D9534D]/10 py-1.5 text-xs font-medium text-[#D9534D] hover:bg-[#D9534D]/20 transition-colors"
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
                          className="flex flex-col overflow-hidden rounded-xl border border-[#2A313B] bg-[#161B22] transition-colors hover:border-[#4F6BED]/40 p-4 space-y-3"
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <ProjectStatusBadge status={project.projectStatus} />
                              <h3 className="font-semibold text-[#E6EAF0] text-sm mt-2">{project.title}</h3>
                              <p className="text-xs text-[#9AA4B2] mt-0.5 capitalize">
                                Lead: {project.owner?.firstName} {project.owner?.lastName}
                              </p>
                            </div>
                            <span className="rounded border border-[#22A06B]/30 bg-[#22A06B]/15 px-2 py-0.5 text-[10px] font-medium text-[#22A06B]">
                              Member
                            </span>
                          </div>

                          <p className="text-xs text-[#9AA4B2] line-clamp-3">
                            {project.description}
                          </p>

                          <div className="flex items-center gap-3 text-xs text-[#9AA4B2]">
                            <span>Team: {memberCount} members</span>
                            {project.githubUrl && (
                              <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 hover:text-[#E6EAF0] transition-colors"
                              >
                                Repo
                              </a>
                            )}
                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 hover:text-[#E6EAF0] transition-colors"
                              >
                                <ExternalLink size={13} /> Demo
                              </a>
                            )}
                          </div>

                          <div className="mt-auto flex items-center gap-2 pt-2 border-t border-[#2A313B]">
                            <Link
                              to={`/projects/${project._id}/workspace`}
                              className="flex-1 rounded-lg bg-[#4F6BED] py-1.5 text-center text-xs font-medium text-white transition-colors hover:bg-[#405BD0]"
                            >
                              Workspace
                            </Link>
                            <Link
                              to={`/projects/${project._id}`}
                              className="rounded-lg border border-[#2A313B] bg-[#11151B] px-3 py-1.5 text-center text-xs font-medium text-[#E6EAF0] hover:bg-[#1C222B] transition-colors"
                            >
                              Details
                            </Link>
                            <button
                              onClick={() => handleLeaveProject(project._id, project.title)}
                              disabled={actionLoading === project._id}
                              className="rounded-lg border border-[#D9534D]/30 bg-[#D9534D]/10 px-3 py-1.5 text-xs font-medium text-[#D9534D] hover:bg-[#D9534D]/20 transition-colors disabled:opacity-50"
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
                  <div className="space-y-3 max-w-3xl mx-auto">
                    {myRequests.map((req) => (
                      <div
                        key={req._id}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-[#2A313B] bg-[#161B22] p-4"
                      >
                        <div className="flex items-start gap-3.5">
                          <img
                            src={req.project?.coverImage || req.project?.owner?.photoUrl}
                            alt=""
                            className="h-11 w-11 rounded-lg object-cover bg-[#11151B] border border-[#2A313B]"
                            onError={(e) => {
                              e.currentTarget.src =
                                "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                            }}
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-[#E6EAF0] text-sm">
                                {req.project?.title || "Project"}
                              </h3>
                              <span
                                className={`rounded px-2 py-0.5 text-[10px] font-medium uppercase border ${
                                  req.status === "accepted"
                                    ? "bg-[#22A06B]/15 border-[#22A06B]/30 text-[#22A06B]"
                                    : req.status === "rejected"
                                    ? "bg-[#D9534D]/15 border-[#D9534D]/30 text-[#D9534D]"
                                    : req.status === "pending"
                                    ? "bg-[#D9A441]/15 border-[#D9A441]/30 text-[#D9A441]"
                                    : "bg-[#1C222B] border-[#2A313B] text-[#9AA4B2]"
                                }`}
                              >
                                {req.status}
                              </span>
                            </div>

                            <p className="text-xs text-[#9AA4B2] mt-1">
                              Applied for:{" "}
                              <span className="font-medium text-[#4F6BED]">{req.requestedRole}</span> •{" "}
                              {new Date(req.createdAt).toLocaleDateString()}
                            </p>

                            <p className="text-xs text-[#9AA4B2] mt-2 italic bg-[#11151B] p-2.5 rounded-lg border border-[#2A313B] line-clamp-2">
                              "{req.message}"
                            </p>
                          </div>
                        </div>

                        {/* Status Actions */}
                        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                          {req.status === "pending" && (
                            <button
                              onClick={() => handleCancelRequest(req.project?._id, req._id)}
                              disabled={actionLoading === req._id}
                              className="rounded-lg border border-[#2A313B] bg-[#11151B] px-3 py-1.5 text-xs font-medium text-[#9AA4B2] hover:bg-[#1C222B] hover:text-[#E6EAF0] transition-colors disabled:opacity-50"
                            >
                              Cancel Request
                            </button>
                          )}

                          {req.project?._id && (
                            <Link
                              to={`/projects/${req.project._id}`}
                              className="rounded-lg border border-[#4F6BED]/30 bg-[#4F6BED]/10 px-3.5 py-1.5 text-xs font-medium text-[#4F6BED] hover:bg-[#4F6BED]/20 transition-colors"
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
