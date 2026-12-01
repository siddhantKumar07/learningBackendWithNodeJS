import React, { useEffect, useState } from "react";
import { useOutletContext, useNavigate, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import {
  Users,
  MessageCircle,
  CheckSquare,
  Shield,
  Calendar,
  Sparkles,
  Settings,
  Mail,
} from "lucide-react";
import toast from "react-hot-toast";
import { base_url } from "../../utils/constants";

const WorkspaceTeam = () => {
  const { project, isOwner, onlineUserIds } = useOutletContext();
  const navigate = useNavigate();
  const currentUser = useSelector((store) => store.user);

  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const memberSignature = `${project?._id}-${(project?.members || []).length}-${project?.memberCount || 0}`;

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const { data } = await axios.get(
          `${base_url}/workspace/${project._id}/team`,
          { withCredentials: true }
        );
        setTeam(data.team || []);
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to load team data");
      } finally {
        setLoading(false);
      }
    };

    fetchTeam();
  }, [project._id, memberSignature]);

  const handleOpenDirectChat = (memberId) => {
    if (!memberId) return;
    if (String(memberId) === String(currentUser?._id)) {
      toast("You cannot direct message yourself", { icon: "ℹ️" });
      return;
    }
    navigate(`/chat/${memberId}`);
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
      {/* ─── TOP HEADER ───────────────────────────────────────────────── */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#2A313B] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Users size={18} className="text-[#4F6BED]" />
            <h1 className="text-xl font-bold tracking-tight text-[#E6EAF0]">Team Management</h1>
            <span className="rounded border border-[#4F6BED]/30 bg-[#4F6BED]/10 px-2 py-0.5 text-xs font-medium text-[#4F6BED]">
              {team.length} Members
            </span>
          </div>
          <p className="text-xs text-[#9AA4B2] mt-1">
            Active collaborators and contributors working on{" "}
            <span className="text-[#E6EAF0] font-medium">{project.title}</span>.
          </p>
        </div>

        {isOwner && (
          <Link
            to={`/projects/${project._id}/manage`}
            className="flex items-center gap-1.5 rounded-lg border border-[#4F6BED]/30 bg-[#4F6BED]/10 px-3.5 py-1.5 text-xs font-medium text-[#4F6BED] hover:bg-[#4F6BED]/20 transition-colors self-start sm:self-auto"
          >
            <Settings size={14} /> Manage Applications & Roster
          </Link>
        )}
      </div>

      {/* ─── TEAM MEMBER CARDS GRID ───────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {team.map((member) => {
          const mUser = member.user || {};
          const mId = String(mUser._id || mUser);
          const isOnline = onlineUserIds.includes(mId);
          const isSelf = String(currentUser?._id) === mId;

          return (
            <div
              key={mId}
              className={`flex flex-col justify-between overflow-hidden rounded-xl border bg-[#161B22] p-4 transition-colors hover:border-[#4F6BED]/40 ${
                member.isOwner
                  ? "border-[#4F6BED]/40"
                  : "border-[#2A313B]"
              }`}
            >
              <div>
                {/* Member Top Row: Avatar, Name & Online Dot */}
                <div className="flex items-start gap-3">
                  <div className="relative shrink-0">
                    <img
                      src={mUser.photoUrl}
                      alt={mUser.firstName}
                      className={`h-12 w-12 rounded-lg object-cover ring-1 ${
                        member.isOwner ? "ring-[#4F6BED]" : "ring-[#2A313B]"
                      }`}
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                      }}
                    />
                    <span
                      className={`absolute -bottom-1 -right-1 h-3 w-3 rounded-full ring-2 ring-[#161B22] ${
                        isOnline ? "bg-[#22A06B]" : "bg-[#717C8A]"
                      }`}
                      title={isOnline ? "Online" : "Offline"}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="truncate font-semibold text-[#E6EAF0] text-sm capitalize">
                        {mUser.firstName} {mUser.lastName}
                      </h3>
                      {isSelf && (
                        <span className="rounded bg-[#1C222B] border border-[#2A313B] px-1.5 py-0.2 text-[9px] font-medium text-[#9AA4B2]">
                          You
                        </span>
                      )}
                    </div>

                    <span
                      className={`inline-block mt-0.5 rounded px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${
                        member.isOwner
                          ? "bg-[#4F6BED]/10 text-[#4F6BED] border border-[#4F6BED]/30"
                          : "bg-[#11151B] text-[#9AA4B2] border border-[#2A313B]"
                      }`}
                    >
                      {member.role}
                    </span>

                    <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isOnline ? "bg-green-500" : "bg-slate-600"
                        }`}
                      />
                      {isOnline ? "Active Now" : "Offline"}
                    </p>
                  </div>
                </div>

                {/* About Bio */}
                <p className="text-xs text-slate-300 mt-3 line-clamp-2 leading-relaxed">
                  {mUser.about || "DevCollab developer and team collaborator."}
                </p>

                {/* Skills tags */}
                {mUser.skills?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {mUser.skills.slice(0, 4).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-300 border border-white/5"
                      >
                        {skill}
                      </span>
                    ))}
                    {mUser.skills.length > 4 && (
                      <span className="rounded-lg bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-500">
                        +{mUser.skills.length - 4}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Card Footer: Assigned Tasks Count & Direct Message Button */}
              <div className="mt-5 pt-3.5 border-t border-white/5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <CheckSquare size={13} className="text-primary" />
                  <span>
                    <span className="font-bold text-white">
                      {member.assignedTasksCount}
                    </span>{" "}
                    Task{member.assignedTasksCount !== 1 ? "s" : ""}
                  </span>
                </div>

                {!isSelf ? (
                  <button
                    onClick={() => handleOpenDirectChat(mId)}
                    className="flex items-center gap-1.5 rounded-lg bg-[#4F6BED] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#405BD0] transition-colors"
                  >
                    <MessageCircle size={13} />
                    Message
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-500 italic">Current User</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WorkspaceTeam;
