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
      className="group flex flex-col overflow-hidden rounded-xl border border-[#2A313B] bg-[#161B22] shadow-sm transition-colors duration-150 hover:border-[#3B4452]"
    >
      {/* Cover Image */}
      <div className="relative h-36 w-full overflow-hidden bg-[#11151B]">
        {coverImage ? (
          <img
            src={coverImage}
            alt={title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#11151B]">
            <Code2 size={32} className="text-[#717C8A]" />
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
          className="absolute right-2.5 top-2.5 rounded-lg border border-[#2A313B] bg-[#161B22]/90 p-1.5 text-[#9AA4B2] transition hover:text-[#4F6BED]"
          aria-label={isBookmarked ? "Remove bookmark" : "Bookmark project"}
        >
          {isBookmarked ? <BookmarkCheck size={14} className="text-[#4F6BED]" /> : <Bookmark size={14} />}
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        {/* Category */}
        <p className={`text-[10px] font-semibold uppercase tracking-wider text-[#9AA4B2]`}>{category}</p>

        {/* Title */}
        <h3 className="text-sm font-bold leading-snug text-[#E6EAF0] line-clamp-2">{title}</h3>

        {/* Description */}
        <p className="text-xs leading-relaxed text-[#9AA4B2] line-clamp-2">{shortDesc}</p>

        {/* Tech Stack */}
        {techStack.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {techStack.slice(0, 5).map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-[#2A313B] bg-[#11151B] px-2 py-0.5 text-[10px] font-medium text-[#9AA4B2]"
              >
                {tech}
              </span>
            ))}
            {techStack.length > 5 && (
              <span className="rounded-md border border-[#2A313B] bg-[#11151B] px-1.5 py-0.5 text-[10px] text-[#717C8A]">
                +{techStack.length - 5}
              </span>
            )}
          </div>
        )}

        {/* Owner + Team Info */}
        <div className="flex items-center justify-between gap-2 border-t border-[#2A313B]/60 pt-2 text-xs text-[#9AA4B2]">
          <div className="flex items-center gap-1.5">
            <img
              src={owner?.photoUrl}
              alt={owner?.firstName}
              className="h-5 w-5 rounded-full object-cover ring-1 ring-[#2A313B]"
              onError={(e) => { e.currentTarget.src = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png"; }}
            />
            <span className="capitalize text-xs font-medium text-[#E6EAF0]">{owner?.firstName} {owner?.lastName}</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-[#717C8A]">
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
                className="rounded-md border border-[#2A313B] bg-[#1C222B] px-2 py-0.5 text-[10px] font-medium text-[#E6EAF0]"
              >
                {role.roleName} ×{role.openings}
              </span>
            ))}
            {availableRoles.length > 3 && (
              <span className="rounded-md border border-[#2A313B] bg-[#11151B] px-1.5 py-0.5 text-[10px] text-[#717C8A]">
                +{availableRoles.length - 3}
              </span>
            )}
          </div>
        )}

        {!lookingForCollaborators && (
          <span className="text-[10px] text-[#717C8A] italic">Not accepting members</span>
        )}

        {lookingForCollaborators && availableRoles.length === 0 && memberCount >= teamSize && (
          <span className="text-[10px] text-[#D9A441] font-medium">Team Full</span>
        )}

        {/* Actions */}
        <div className="mt-auto flex items-center gap-2 pt-2 border-t border-[#2A313B]/60">
          <Link
            to={`/projects/${_id}`}
            className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#2A313B] bg-[#11151B] px-3 py-1.5 text-xs font-medium text-[#E6EAF0] transition-colors hover:bg-[#1C222B]"
          >
            Details
            <ArrowRight size={12} />
          </Link>

          {!isOwner && !isMember && lookingForCollaborators && memberCount < teamSize && (
            <Link
              to={`/projects/${_id}`}
              className="rounded-lg bg-[#4F6BED] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#405BD0]"
            >
              Apply
            </Link>
          )}

          {isOwner && (
            <span className="rounded-md border border-[#4F6BED]/30 bg-[#4F6BED]/10 px-2 py-1 text-[10px] font-medium text-[#4F6BED]">
              Owner
            </span>
          )}
          {isMember && !isOwner && (
            <span className="rounded-md border border-[#22A06B]/30 bg-[#22A06B]/10 px-2 py-1 text-[10px] font-medium text-[#22A06B]">
              Member
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
export default ProjectCard;
