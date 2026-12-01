import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,  ExternalLink, Users, Bookmark, BookmarkCheck,
  Edit, Trash2, Settings, Code2, Wrench, Share2, Calendar,
  CheckCircle, Clock, XCircle, UserPlus, ChevronRight, Sparkles,
  Layers, LogOut
} from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";
import { base_url } from "../utils/constants";
import { getSocket } from "../utils/socketClient";
import { setCurrentProject, updateProjectInFeed } from "../utils/projectSlice";
import ProjectStatusBadge from "../components/projects/ProjectStatusBadge";
import JoinRequestModal from "../components/projects/JoinRequestModal";

const TechTag = ({ label }) => (
  <span className="rounded-xl bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 border border-white/10 hover:border-primary/40 transition">
    {label}
  </span>
);

const SectionCard = ({ title, icon: Icon, children }) => (
  <div className="rounded-xl border border-[#2A313B] bg-[#161B22] p-5">
    <div className="mb-4 flex items-center gap-2">
      {Icon && <Icon size={15} className="text-[#4F6BED]" />}
      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9AA4B2]">{title}</h3>
    </div>
    {children}
  </div>
);

const ProjectDetails = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const currentUser = useSelector((s) => s.user);

  const [project, setProject] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [isMember, setIsMember] = useState(false);
  const [requestStatus, setRequestStatus] = useState("none");
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchProject = async () => {
    try {
      const { data } = await axios.get(`${base_url}/projects/${projectId}`, {
        withCredentials: true,
      });
      setProject(data.project);
      setIsOwner(data.isOwner);
      setIsMember(data.isMember);
      setRequestStatus(data.requestStatus);
      setIsBookmarked(data.isBookmarked);
      dispatch(setCurrentProject(data.project));
    } catch (err) {
      toast.error(err.response?.data?.message || "Project not found");
      navigate("/projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProject();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  // Listen for live project membership & status updates via Socket.IO
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onProjectUpdated = (data) => {
      if (String(data?.project?._id) === String(projectId)) {
        setProject(data.project);
        dispatch(setCurrentProject(data.project));
        if (currentUser?._id) {
          const ownerId = String(data.project.owner?._id || data.project.owner);
          const uid = String(currentUser._id);
          const nowMember =
            ownerId === uid ||
            (data.project.members || []).some(
              (m) => String(m.user?._id || m.user) === uid
            );
          setIsMember(nowMember);
          if (nowMember) setRequestStatus("accepted");
        }
      }
    };

    const onRequestAccepted = (data) => {
      if (String(data?.projectId || data?.project?._id) === String(projectId)) {
        setIsMember(true);
        setRequestStatus("accepted");
        if (data.project) {
          setProject(data.project);
          dispatch(setCurrentProject(data.project));
        } else {
          fetchProject();
        }
      }
    };

    const onRequestRejected = (data) => {
      if (String(data?.projectId) === String(projectId)) {
        setRequestStatus("rejected");
      }
    };

    const onMemberRemoved = (data) => {
      if (String(data?.projectId || data?.project?._id) === String(projectId)) {
        setIsMember(false);
        setRequestStatus("none");
        if (data.project) {
          setProject(data.project);
          dispatch(setCurrentProject(data.project));
        } else {
          fetchProject();
        }
      }
    };

    socket.on("project:updated", onProjectUpdated);
    socket.on("project:requestAccepted", onRequestAccepted);
    socket.on("project:requestRejected", onRequestRejected);
    socket.on("project:memberRemoved", onMemberRemoved);

    return () => {
      socket.off("project:updated", onProjectUpdated);
      socket.off("project:requestAccepted", onRequestAccepted);
      socket.off("project:requestRejected", onRequestRejected);
      socket.off("project:memberRemoved", onMemberRemoved);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, currentUser?._id]);

  const handleBookmark = async () => {
    setBookmarkLoading(true);
    try {
      const { data } = await axios.post(
        `${base_url}/projects/${projectId}/bookmark`,
        {},
        { withCredentials: true }
      );
      setIsBookmarked(data.bookmarked);
      toast.success(data.message);
    } catch {
      toast.error("Failed to update bookmark");
    } finally {
      setBookmarkLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this project? This will remove all join requests and cannot be undone.")) return;
    setDeleting(true);
    try {
      await axios.delete(`${base_url}/projects/${projectId}`, { withCredentials: true });
      toast.success("Project deleted successfully");
      navigate("/my-projects");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete project");
    } finally {
      setDeleting(false);
    }
  };

  const handleLeave = async () => {
    if (!window.confirm("Are you sure you want to leave this project team?")) return;
    try {
      const { data } = await axios.delete(`${base_url}/projects/${projectId}/leave`, { withCredentials: true });
      toast.success("You have left the project team");
      if (data?.project) {
        dispatch(updateProjectInFeed(data.project));
      }
      fetchProject();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to leave project");
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Project URL copied to clipboard!");
    } catch {
      toast.error("Could not copy URL");
    }
  };

  if (loading) {
    return (
      <main className="flex h-full items-center justify-center bg-[#0B0D10]">
        <span className="loading loading-spinner loading-lg text-[#4F6BED]" />
      </main>
    );
  }

  if (!project) return null;

  const nonOwnerMembers = (project.members || []).filter(
    (m) => String(m.user?._id || m.user) !== String(project.owner?._id || project.owner)
  );
  const memberCount = 1 + nonOwnerMembers.length;
  const availableRoles = (project.openRoles || []).filter((r) => r.openings > 0);

  const renderJoinButton = () => {
    if (isOwner) {
      return (
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/projects/${projectId}/workspace`}
            className="flex items-center gap-2 rounded-lg bg-[#4F6BED] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#405BD0]"
          >
            <Sparkles size={14} /> Open Team Workspace
          </Link>
          <Link
            to={`/projects/${projectId}/manage`}
            className="flex items-center gap-2 rounded-lg border border-[#2A313B] bg-[#11151B] px-3.5 py-2 text-xs font-medium text-[#E6EAF0] transition-colors hover:bg-[#1C222B]"
          >
            <Settings size={14} /> Manage Requests
          </Link>
          <Link
            to={`/projects/${projectId}/edit`}
            className="flex items-center gap-2 rounded-lg border border-[#2A313B] bg-[#11151B] px-3.5 py-2 text-xs font-medium text-[#E6EAF0] transition-colors hover:bg-[#1C222B]"
          >
            <Edit size={14} /> Edit
          </Link>
        </div>
      );
    }

    if (isMember) {
      return (
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/projects/${projectId}/workspace`}
            className="flex items-center gap-2 rounded-lg bg-[#4F6BED] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#405BD0]"
          >
            <Sparkles size={14} /> Open Team Workspace
          </Link>
          <span className="flex items-center gap-1.5 rounded-lg border border-[#22A06B]/30 bg-[#22A06B]/15 px-3 py-1.5 text-xs font-medium text-[#22A06B]">
            <CheckCircle size={14} /> Member
          </span>
          <button
            onClick={handleLeave}
            className="flex items-center gap-1.5 rounded-2xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-400 transition hover:bg-red-500/20"
          >
            <LogOut size={13} /> Leave
          </button>
        </div>
      );
    }

    if (requestStatus === "pending") {
      return (
        <span className="flex items-center gap-2 rounded-2xl border border-yellow-500/30 bg-yellow-500/10 px-4 py-2 text-xs font-bold text-yellow-400">
          <Clock size={15} /> Join Request Pending Approval
        </span>
      );
    }

    if (requestStatus === "rejected") {
      return (
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-2 rounded-2xl border border-red-500/20 bg-red-500/10 px-3.5 py-2 text-xs font-bold text-red-400">
            <XCircle size={15} /> Request Not Accepted
          </span>
          {project.lookingForCollaborators && memberCount < project.teamSize && (
            <button
              onClick={() => setShowJoinModal(true)}
              className="flex items-center gap-1.5 rounded-2xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/15 transition"
            >
              <UserPlus size={14} /> Apply Again
            </button>
          )}
        </div>
      );
    }

    if (!project.lookingForCollaborators) {
      return (
        <span className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-slate-500">
          Not Accepting Members
        </span>
      );
    }

    if (memberCount >= project.teamSize) {
      return (
        <span className="flex items-center gap-2 rounded-2xl border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-xs font-bold text-orange-400">
          Team Full ({memberCount}/{project.teamSize})
        </span>
      );
    }

    return (
      <button
        onClick={() => setShowJoinModal(true)}
        className="flex items-center gap-2 rounded-lg bg-[#4F6BED] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#405BD0]"
      >
        <UserPlus size={14} />
        Request to Join Team
      </button>
    );
  };

  return (
    <main className="h-full overflow-y-auto bg-[#0B0D10] text-[#E6EAF0] pb-16">
      {/* Cover Image Banner */}
      <div className="relative h-56 w-full overflow-hidden bg-[#11151B] sm:h-72">
        {project.coverImage ? (
          <img
            src={project.coverImage}
            alt={project.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#11151B]">
            <Code2 size={48} className="text-[#2A313B]" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D10] via-[#0B0D10]/40 to-transparent" />

        {/* Top Floating Controls */}
        <div className="absolute left-4 top-4 z-10 flex items-center gap-2">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 rounded-lg border border-[#2A313B] bg-[#161B22]/90 px-3 py-1.5 text-xs font-medium text-[#E6EAF0] backdrop-blur-md transition-colors hover:bg-[#1C222B]"
          >
            <ArrowLeft size={14} /> Back
          </button>
        </div>

        <div className="absolute right-4 top-4 z-10 flex items-center gap-2">
          <button
            onClick={handleBookmark}
            disabled={bookmarkLoading}
            className="flex items-center gap-1.5 rounded-lg border border-[#2A313B] bg-[#161B22]/90 p-2 text-[#9AA4B2] backdrop-blur-md transition-colors hover:text-[#4F6BED]"
            title={isBookmarked ? "Remove Bookmark" : "Save Project"}
          >
            {isBookmarked ? (
              <BookmarkCheck size={18} className="text-primary" />
            ) : (
              <Bookmark size={18} />
            )}
          </button>

          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 rounded-2xl bg-slate-950/80 p-2.5 text-slate-300 backdrop-blur-md transition hover:text-white shadow-lg"
            title="Share Project"
          >
            <Share2 size={18} />
          </button>

          {isOwner && (
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex items-center gap-1.5 rounded-2xl bg-slate-950/80 p-2.5 text-red-400 backdrop-blur-md transition hover:bg-red-500/20 shadow-lg"
              title="Delete Project"
            >
              <Trash2 size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Main Content Container */}
      <div className="mx-auto max-w-5xl px-4 sm:px-8">
        {/* Project Header Info */}
        <div className="relative -mt-16 mb-8 rounded-3xl border border-white/10 bg-slate-900/90 p-6 shadow-2xl backdrop-blur-xl">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <ProjectStatusBadge status={project.projectStatus} size="md" />
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  {project.category}
                </span>
                <span className="text-slate-600">•</span>
                <span className="text-xs text-slate-400">
                  Created {new Date(project.createdAt).toLocaleDateString()}
                </span>
              </div>

              <h1 className="text-2xl font-black text-white sm:text-3xl">
                {project.title}
              </h1>

              {/* Owner Info & Team Count */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                <div className="flex items-center gap-2.5">
                  <img
                    src={project.owner?.photoUrl}
                    alt={project.owner?.firstName}
                    className="h-8 w-8 rounded-full object-cover ring-2 ring-primary/40"
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                    }}
                  />
                  <div>
                    <span className="text-slate-400">Project Owner: </span>
                    <span className="font-bold text-white capitalize">
                      {project.owner?.firstName} {project.owner?.lastName}
                    </span>
                  </div>
                </div>

                <span className="text-slate-600">•</span>

                <div className="flex items-center gap-1.5 font-semibold">
                  <Users size={15} className="text-primary" />
                  <span>
                    Team: {memberCount} / {project.teamSize} Members
                  </span>
                </div>
              </div>
            </div>

            {/* Main Action Area */}
            <div className="self-start sm:self-auto pt-1">{renderJoinButton()}</div>
          </div>

          {/* Quick External Links Bar */}
          {(project.githubUrl || project.liveUrl || project.figmaUrl) && (
            <div className="mt-5 flex flex-wrap gap-2.5 border-t border-white/5 pt-4">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  GitHub Repository
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  <ExternalLink size={14} /> Live Demo
                </a>
              )}
              {project.figmaUrl && (
                <a
                  href={project.figmaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  <Code2 size={14} /> Figma Design
                </a>
              )}
            </div>
          )}
        </div>

        {/* 2-Column Layout */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Column (2 cols) */}
          <div className="space-y-6 lg:col-span-2">
            {/* Overview / Description */}
            <SectionCard title="Project Overview" icon={Sparkles}>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
                {project.description}
              </p>
            </SectionCard>

            {/* Tech Stack */}
            {project.techStack?.length > 0 && (
              <SectionCard title="Tech Stack" icon={Code2}>
                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <TechTag key={tech} label={tech} />
                  ))}
                </div>
              </SectionCard>
            )}

            {/* Tools & Services */}
            {project.tools?.length > 0 && (
              <SectionCard title="Tools & Services" icon={Wrench}>
                <div className="flex flex-wrap gap-2">
                  {project.tools.map((tool) => (
                    <TechTag key={tool} label={tool} />
                  ))}
                </div>
              </SectionCard>
            )}

            {/* Open Roles Needed */}
            <SectionCard title="Open Positions" icon={Users}>
              {project.openRoles?.length > 0 ? (
                <div className="space-y-3">
                  {project.openRoles.map((role, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 transition hover:border-white/20"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-white text-sm">
                              {role.roleName}
                            </h4>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                role.openings > 0
                                  ? "bg-green-500/15 text-green-400"
                                  : "bg-red-500/15 text-red-400"
                              }`}
                            >
                              {role.openings > 0 ? `${role.openings} opening(s)` : "Filled"}
                            </span>
                          </div>

                          {role.description && (
                            <p className="text-xs text-slate-400 mt-1">
                              {role.description}
                            </p>
                          )}

                          {role.requiredSkills?.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2.5">
                              {role.requiredSkills.map((s) => (
                                <span
                                  key={s}
                                  className="rounded-lg bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300"
                                >
                                  {s}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {!isOwner && !isMember && role.openings > 0 && project.lookingForCollaborators && (
                          <button
                            onClick={() => setShowJoinModal(true)}
                            className="rounded-xl border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/20 self-start sm:self-auto"
                          >
                            Apply for Role
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  No specific role requirements specified. You can submit an open collaboration request.
                </p>
              )}
            </SectionCard>
          </div>

          {/* Sidebar Column (1 col) */}
          <div className="space-y-6">
            {/* Team Members */}
            <SectionCard title="Project Team" icon={Users}>
              <div className="space-y-3.5">
                {/* Owner Member */}
                <div className="flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-3">
                  <img
                    src={project.owner?.photoUrl}
                    alt={project.owner?.firstName}
                    className="h-10 w-10 rounded-full object-cover ring-2 ring-primary/40"
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-white capitalize">
                      {project.owner?.firstName} {project.owner?.lastName}
                    </p>
                    <span className="text-[10px] font-bold text-primary uppercase tracking-wider">
                      Project Lead / Owner
                    </span>
                  </div>
                </div>

                {/* Accepted Team Members */}
                {nonOwnerMembers.length === 0 ? (
                  <p className="text-xs text-slate-500 italic py-1 px-1">
                    No other team members yet.
                  </p>
                ) : (
                  nonOwnerMembers.map((member, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/3 p-3 transition hover:bg-white/5"
                    >
                      <img
                        src={member.user?.photoUrl}
                        alt={member.user?.firstName}
                        className="h-9 w-9 rounded-full object-cover ring-1 ring-white/10"
                        onError={(e) => {
                          e.currentTarget.src =
                            "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                        }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-white capitalize">
                          {member.user?.firstName
                            ? `${member.user.firstName} ${member.user.lastName || ""}`
                            : "Collaborator"}
                        </p>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {member.role || "Member"}
                        </span>
                      </div>
                    </div>
                  ))
                )}

                {/* Capacity Progress Bar */}
                <div className="pt-2">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                    <span>Capacity Filled</span>
                    <span className="font-bold text-white">
                      {memberCount} / {project.teamSize}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#11151B] overflow-hidden border border-[#2A313B]">
                    <div
                      className="h-full rounded-full bg-[#4F6BED] transition-all"
                      style={{
                        width: `${Math.min((memberCount / project.teamSize) * 100, 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </SectionCard>

            {/* Project Details Info List */}
            <SectionCard title="Metadata" icon={Calendar}>
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Collaboration</span>
                  <span
                    className={`font-semibold ${
                      project.lookingForCollaborators ? "text-green-400" : "text-slate-500"
                    }`}
                  >
                    {project.lookingForCollaborators ? "Accepting Members" : "Closed"}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Category</span>
                  <span className="font-semibold text-slate-200">{project.category}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Open Positions</span>
                  <span className="font-semibold text-slate-200">
                    {availableRoles.reduce((sum, r) => sum + r.openings, 0)} slots
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Bookmarked</span>
                  <span className="font-semibold text-slate-200">
                    {project.bookmarks?.length || 0} times
                  </span>
                </div>
              </div>
            </SectionCard>
          </div>
        </div>
      </div>

      {/* Join Request Modal */}
      {showJoinModal && (
        <JoinRequestModal
          project={project}
          currentUser={currentUser}
          onClose={() => setShowJoinModal(false)}
          onSuccess={() => {
            setRequestStatus("pending");
            setShowJoinModal(false);
          }}
        />
      )}
    </main>
  );
};

export default ProjectDetails;
