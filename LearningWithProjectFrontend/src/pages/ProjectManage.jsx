import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  ArrowLeft, Check, X, Users, UserCheck, Trash2, Mail,
  Clock, ShieldAlert, Sparkles, ExternalLink
} from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";
import { base_url } from "../utils/constants";
import { getSocket } from "../utils/socketClient";
import { updateProjectInFeed, setCurrentProject } from "../utils/projectSlice";
import ProjectStatusBadge from "../components/projects/ProjectStatusBadge";

const ProjectManage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [project, setProject] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [removingMemberId, setRemovingMemberId] = useState(null);

  const fetchData = async () => {
    try {
      const [projRes, reqRes] = await Promise.all([
        axios.get(`${base_url}/projects/${projectId}`, { withCredentials: true }),
        axios.get(`${base_url}/projects/${projectId}/requests`, { withCredentials: true }),
      ]);

      if (!projRes.data.isOwner) {
        toast.error("Access denied: only the project owner can manage this project");
        return navigate(`/projects/${projectId}`);
      }

      setProject(projRes.data.project);
      setRequests(reqRes.data.requests || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load project management data");
      navigate("/projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  // Real-time refresh when new join requests arrive or project updates
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onJoinRequest = (data) => {
      if (String(data?.projectId) === String(projectId)) {
        fetchData();
      }
    };

    const onProjectUpdated = (data) => {
      if (String(data?.project?._id) === String(projectId)) {
        setProject(data.project);
      }
    };

    socket.on("project:joinRequest", onJoinRequest);
    socket.on("project:updated", onProjectUpdated);

    return () => {
      socket.off("project:joinRequest", onJoinRequest);
      socket.off("project:updated", onProjectUpdated);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const handleAccept = async (requestId) => {
    setProcessingId(requestId);
    try {
      const { data } = await axios.patch(
        `${base_url}/projects/${projectId}/requests/${requestId}/accept`,
        {},
        { withCredentials: true }
      );
      if (data?.project) {
        setProject(data.project);
        dispatch(updateProjectInFeed(data.project));
        dispatch(setCurrentProject(data.project));
      }
      toast.success("Applicant accepted into the team!");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to accept applicant");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (requestId) => {
    if (!window.confirm("Are you sure you want to reject this request?")) return;
    setProcessingId(requestId);
    try {
      await axios.patch(
        `${base_url}/projects/${projectId}/requests/${requestId}/reject`,
        {},
        { withCredentials: true }
      );
      toast.success("Request rejected");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to reject request");
    } finally {
      setProcessingId(null);
    }
  };

  const handleRemoveMember = async (memberId, memberName) => {
    if (!window.confirm(`Are you sure you want to remove ${memberName} from the team?`)) return;
    setRemovingMemberId(memberId);
    try {
      const { data } = await axios.delete(
        `${base_url}/projects/${projectId}/members/${memberId}`,
        { withCredentials: true }
      );
      if (data?.project) {
        setProject(data.project);
        dispatch(updateProjectInFeed(data.project));
        dispatch(setCurrentProject(data.project));
      }
      toast.success("Member removed from the team");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to remove member");
    } finally {
      setRemovingMemberId(null);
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

  const pendingRequests = requests.filter((r) => r.status === "pending");
  const processedRequests = requests.filter((r) => r.status !== "pending");
  const nonOwnerMembers = (project.members || []).filter(
    (m) => String(m.user?._id || m.user) !== String(project.owner?._id || project.owner)
  );
  const memberCount = 1 + nonOwnerMembers.length;

  return (
    <main className="h-full overflow-y-auto bg-[#0B0D10] text-[#E6EAF0] pb-16">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-8">
        {/* Top Header */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#2A313B] pb-5">
          <div>
            <button
              onClick={() => navigate(`/projects/${projectId}`)}
              className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[#9AA4B2] hover:text-[#E6EAF0] transition-colors"
            >
              <ArrowLeft size={14} /> Back to Project
            </button>
            <h1 className="text-xl font-bold tracking-tight text-[#E6EAF0] sm:text-2xl">Team & Applicant Management</h1>
            <p className="text-xs text-slate-400 mt-1">
              Project: <span className="font-semibold text-white">{project.title}</span> • Capacity:{" "}
              <span className="font-semibold text-primary">{memberCount} / {project.teamSize}</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/projects/${projectId}/edit`}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-white/10 hover:text-white transition"
            >
              Edit Project Settings
            </Link>
          </div>
        </div>

        {/* Section 1: Pending Join Requests */}
        <section className="space-y-4 mb-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-primary animate-pulse" />
              <h2 className="text-base font-black text-white">Pending Applicant Requests</h2>
              <span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs font-bold text-primary">
                {pendingRequests.length}
              </span>
            </div>
          </div>

          {pendingRequests.length === 0 ? (
            <div className="rounded-3xl border border-white/8 bg-slate-900/50 p-8 text-center">
              <Users size={32} className="mx-auto text-slate-500 mb-2" />
              <p className="text-sm font-bold text-white">No pending applications</p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                When developers request to join your open roles, their applications and messages will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {pendingRequests.map((req) => (
                <div
                  key={req._id}
                  className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-xl backdrop-blur-sm space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    {/* Applicant Profile */}
                    <div className="flex items-start gap-3.5">
                      <img
                        src={req.applicant?.photoUrl}
                        alt={req.applicant?.firstName}
                        className="h-12 w-12 rounded-full object-cover ring-2 ring-primary/40"
                        onError={(e) => {
                          e.currentTarget.src =
                            "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                        }}
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-white capitalize text-base">
                            {req.applicant?.firstName} {req.applicant?.lastName}
                          </h3>
                          <span className="rounded-lg bg-primary/15 px-2.5 py-0.5 text-xs font-bold text-primary">
                            Role: {req.requestedRole}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {req.applicant?.about || "DevCollab Developer"}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-1">
                          Applied {new Date(req.createdAt).toLocaleDateString()} at{" "}
                          {new Date(req.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <button
                        onClick={() => handleReject(req._id)}
                        disabled={processingId === req._id}
                        className="flex items-center gap-1.5 rounded-xl border border-red-500/20 bg-red-500/10 px-3.5 py-2 text-xs font-bold text-red-400 hover:bg-red-500/20 transition disabled:opacity-50"
                      >
                        <X size={14} /> Reject
                      </button>

                      <button
                        onClick={() => handleAccept(req._id)}
                        disabled={processingId === req._id || memberCount >= project.teamSize}
                        className="flex items-center gap-1.5 rounded-lg bg-[#4F6BED] px-4 py-2 text-xs font-medium text-white hover:bg-[#405BD0] transition-colors disabled:opacity-50"
                      >
                        {processingId === req._id ? (
                          <span className="loading loading-spinner loading-xs" />
                        ) : (
                          <>
                            <Check size={14} /> Accept into Team
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Message */}
                  <div className="rounded-2xl border border-white/5 bg-white/3 p-3.5 text-xs text-slate-300">
                    <span className="font-bold text-slate-400 block mb-1">Applicant Message:</span>
                    <p className="whitespace-pre-wrap leading-relaxed">{req.message}</p>
                  </div>

                  {/* Highlighted Skills */}
                  {req.highlightedSkills?.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-slate-400 font-medium">Highlighted Skills:</span>
                      {req.highlightedSkills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg bg-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section 2: Current Team Members */}
        <section className="space-y-4 mb-10">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-black text-white">
              Current Team Roster ({memberCount} / {project.teamSize})
            </h2>
          </div>

          <div className="rounded-3xl border border-white/8 bg-slate-900/50 p-5 space-y-3">
            {/* Owner Row */}
            <div className="flex items-center justify-between rounded-2xl border border-primary/20 bg-primary/5 p-4">
              <div className="flex items-center gap-3">
                <img
                  src={project.owner?.photoUrl}
                  alt={project.owner?.firstName}
                  className="h-10 w-10 rounded-full object-cover ring-2 ring-primary/40"
                  onError={(e) => {
                    e.currentTarget.src =
                      "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                  }}
                />
                <div>
                  <h4 className="font-bold text-white text-sm capitalize">
                    {project.owner?.firstName} {project.owner?.lastName} (You)
                  </h4>
                  <p className="text-xs text-primary font-semibold">Project Owner & Lead</p>
                </div>
              </div>
              <span className="text-xs text-slate-400">Created Project</span>
            </div>

            {/* Other Members */}
            {nonOwnerMembers.length === 0 ? (
              <p className="text-xs text-slate-500 italic p-3 text-center">
                No team members joined yet. Accept applicants above to add them to your team.
              </p>
            ) : (
              nonOwnerMembers.map((member) => (
                <div
                  key={member.user?._id || member.user}
                  className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/3 p-4 transition hover:bg-white/5"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={member.user?.photoUrl}
                      alt={member.user?.firstName}
                      className="h-10 w-10 rounded-full object-cover ring-1 ring-white/10"
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                      }}
                    />
                    <div>
                      <h4 className="font-bold text-white text-sm capitalize">
                        {member.user?.firstName
                          ? `${member.user.firstName} ${member.user.lastName || ""}`
                          : "Collaborator"}
                      </h4>
                      <p className="text-xs text-slate-400 font-medium">Role: {member.role}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500 hidden sm:inline">
                      Joined {new Date(member.joinedAt).toLocaleDateString()}
                    </span>
                    <button
                      onClick={() =>
                        handleRemoveMember(
                          member.user?._id || member.user,
                          `${member.user?.firstName} ${member.user?.lastName}`
                        )
                      }
                      disabled={removingMemberId === (member.user?._id || member.user)}
                      className="flex items-center gap-1.5 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-400 hover:bg-red-500/20 transition disabled:opacity-50"
                    >
                      <Trash2 size={13} />
                      Remove
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Section 3: Historical / Processed Requests */}
        {processedRequests.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Application History ({processedRequests.length})
            </h2>

            <div className="rounded-3xl border border-white/8 bg-slate-900/30 p-4 space-y-2">
              {processedRequests.map((req) => (
                <div
                  key={req._id}
                  className="flex items-center justify-between rounded-xl border border-white/5 p-3 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-white capitalize">
                      {req.applicant?.firstName} {req.applicant?.lastName}
                    </span>
                    <span className="text-slate-500">applied for</span>
                    <span className="text-slate-300 font-semibold">{req.requestedRole}</span>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 font-bold ${
                      req.status === "accepted"
                        ? "bg-green-500/15 text-green-400"
                        : "bg-red-500/15 text-red-400"
                    }`}
                  >
                    {req.status}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};

export default ProjectManage;
