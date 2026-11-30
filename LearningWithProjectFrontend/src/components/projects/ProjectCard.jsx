import React from "react";
import { Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import {
   ExternalLink, Users, Bookmark, BookmarkCheck,
  Code2, Wrench, Clock, ArrowRight,
} from "lucide-react";
import ProjectStatusBadge from "./ProjectStatusBadge";

const CATEGORY_COLORS = {
  "Web Development": "text-blue-400",
  "Mobile Development": "text-purple-400",
  "AI / Machine Learning": "text-pink-400",
  "Data Science": "text-cyan-400",
  "DevOps / Cloud": "text-orange-400",
  "Cybersecurity": "text-red-400",
  "Open Source": "text-green-400",
  "Blockchain": "text-yellow-400",
  "Game Development": "text-violet-400",
  "Other": "text-slate-400",
};

const ProjectCard = ({ project, onBookmark, bookmarkLoading }) => {
  const {
    _id, title, description, coverImage, category, projectStatus,
    owner, members = [], teamSize, openRoles = [], techStack = [],
    lookingForCollaborators,
    isOwner, isMember,
  } = project;

  const nonOwnerMembers = (members || []).filter(
    (m) => String(m.user?._id || m.user) !== String(owner?._id || owner)
  );
  const memberCount = 1 + nonOwnerMembers.length;
  const availableRoles = openRoles.filter((r) => r.openings > 0);
  const isBookmarked = project.isBookmarked;

  const shortDesc = description?.length > 120 ? description.slice(0, 120) + "…" : description;
  const categoryColor = CATEGORY_COLORS[category] || "text-slate-400";

  return (
    <article
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#222634] bg-[#0A0C11] shadow-xl transition-all duration-150 hover:border-[#E8602E]/40 font-body"
    >
      {/* Cover Image */}
      <div className="relative h-36 w-full overflow-hidden bg-[#12151F]">
        {coverImage ? (
          <img
            src={coverImage}
            alt={title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#12151F]">
            <Code2 size={32} className="text-[#6C7484]" />
          </div>
        )}

        {/* Status badge */}
        <div className="absolute left-2.5 top-2.5">
          <ProjectStatusBadge status={projectStatus} />
        </div>

        {/* Bookmark button */}
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); onBookmark && onBookmark(_id, isBookmarked); }}
          disabled={bookmarkLoading === _id}
          className="absolute right-2.5 top-2.5 rounded-xl border border-[#222634] bg-[#0A0C11]/90 p-1.5 text-[#9FA7B6] transition hover:text-[#E8602E] active:scale-90"
          aria-label={isBookmarked ? "Remove bookmark" : "Bookmark project"}
        >
          {isBookmarked ? <BookmarkCheck size={14} className="text-[#E8602E]" /> : <Bookmark size={14} />}
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        {/* Category */}
        <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#E8602E]">{category}</p>

        {/* Title */}
        <h3 className="text-sm font-bold font-display leading-snug text-[#F1F4F9] line-clamp-2">{title}</h3>

        {/* Description */}
        <p className="text-xs leading-relaxed text-[#9FA7B6] line-clamp-2">{shortDesc}</p>

        {/* Tech Stack */}
        {techStack.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {techStack.slice(0, 5).map((tech) => (
              <span
                key={tech}
                className="rounded-lg border border-[#222634] bg-[#12151F] px-2 py-0.5 text-[10px] font-mono font-medium text-[#9FA7B6]"
              >
                {tech}
              </span>
            ))}
            {techStack.length > 5 && (
              <span className="rounded-lg border border-[#222634] bg-[#12151F] px-1.5 py-0.5 text-[10px] text-[#6C7484]">
                +{techStack.length - 5}
              </span>
            )}
          </div>
        )}

        {/* Owner + Team Info */}
        <div className="flex items-center justify-between gap-2 border-t border-[#222634] pt-2 text-xs text-[#9FA7B6]">
          <div className="flex items-center gap-1.5">
            <img
              src={owner?.photoUrl}
              alt={owner?.firstName}
              className="h-5 w-5 rounded-full object-cover ring-1 ring-[#222634]"
              onError={(e) => { e.currentTarget.src = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png"; }}
            />
            <span className="capitalize text-xs font-semibold text-[#F1F4F9]">{owner?.firstName} {owner?.lastName}</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-[#6C7484]">
            <Users size={12} />
            <span>{memberCount} / {teamSize}</span>
          </div>
        </div>

        {/* Open Roles */}
        {lookingForCollaborators && availableRoles.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {availableRoles.slice(0, 3).map((role) => (
              <span
                key={role.roleName}
                className="rounded-lg border border-[#222634] bg-[#151821] px-2 py-0.5 text-[10px] font-medium text-[#F1F4F9]"
              >
                {role.roleName} ×{role.openings}
              </span>
            ))}
            {availableRoles.length > 3 && (
              <span className="rounded-lg border border-[#222634] bg-[#12151F] px-1.5 py-0.5 text-[10px] text-[#6C7484]">
                +{availableRoles.length - 3}
              </span>
            )}
          </div>
        )}

        {!lookingForCollaborators && (
          <span className="text-[10px] text-[#6C7484] italic">Not accepting members</span>
        )}

        {lookingForCollaborators && availableRoles.length === 0 && memberCount >= teamSize && (
          <span className="text-[10px] text-[#F59E0B] font-bold">Team Full</span>
        )}

        {/* Actions */}
        <div className="mt-auto flex items-center gap-2 pt-2 border-t border-[#222634]">
          <Link
            to={`/projects/${_id}`}
            className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-[#222634] bg-[#12151F] px-3 py-1.5 text-xs font-bold text-[#F1F4F9] transition-colors hover:bg-[#151821] active:scale-95"
          >
            Details
            <ArrowRight size={12} />
          </Link>

          {!isOwner && !isMember && lookingForCollaborators && memberCount < teamSize && (
            <Link
              to={`/projects/${_id}`}
              className="rounded-xl bg-[#E8602E] px-3.5 py-1.5 text-xs font-bold text-white transition-all hover:bg-[#D34F1F] active:scale-95 shadow-sm"
            >
              Apply
            </Link>
          )}

          {isOwner && (
            <span className="rounded-lg border border-[#E8602E]/30 bg-[#E8602E]/10 px-2 py-1 text-[10px] font-bold text-[#E8602E]">
              Owner
            </span>
          )}
          {isMember && !isOwner && (
            <span className="rounded-lg border border-[#22C55E]/30 bg-[#22C55E]/10 px-2 py-1 text-[10px] font-bold text-[#22C55E]">
              Member
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
export default ProjectCard;
