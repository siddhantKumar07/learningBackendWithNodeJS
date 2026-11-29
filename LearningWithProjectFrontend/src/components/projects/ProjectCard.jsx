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
    <Motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/8 bg-slate-900/60 shadow-lg backdrop-blur-sm hover:border-white/20 hover:shadow-primary/5 transition-all duration-200"
    >
      {/* Cover Image */}
      <div className="relative h-40 w-full overflow-hidden bg-slate-800">
        {coverImage ? (
          <img
            src={coverImage}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
            <Code2 size={40} className="text-slate-600" />
          </div>
        )}

        {/* Status badge */}
        <div className="absolute left-3 top-3">
          <ProjectStatusBadge status={projectStatus} />
        </div>

        {/* Bookmark button */}
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); onBookmark && onBookmark(_id, isBookmarked); }}
          disabled={bookmarkLoading === _id}
          className="absolute right-3 top-3 rounded-xl bg-slate-900/80 p-1.5 text-slate-400 backdrop-blur-sm transition hover:text-primary"
          aria-label={isBookmarked ? "Remove bookmark" : "Bookmark project"}
        >
          {isBookmarked ? <BookmarkCheck size={16} className="text-primary" /> : <Bookmark size={16} />}
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        {/* Category */}
        <p className={`text-[11px] font-bold uppercase tracking-wider ${categoryColor}`}>{category}</p>

        {/* Title */}
        <h3 className="text-base font-black leading-snug text-white line-clamp-2">{title}</h3>

        {/* Description */}
        <p className="text-sm leading-relaxed text-slate-400 line-clamp-3">{shortDesc}</p>

        {/* Tech Stack */}
        {techStack.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {techStack.slice(0, 5).map((tech) => (
              <span
                key={tech}
                className="rounded-lg bg-white/5 px-2 py-0.5 text-[11px] font-medium text-slate-300"
              >
                {tech}
              </span>
            ))}
            {techStack.length > 5 && (
              <span className="rounded-lg bg-white/5 px-2 py-0.5 text-[11px] text-slate-500">
                +{techStack.length - 5}
              </span>
            )}
          </div>
        )}

        {/* Owner + Team Info */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <img
              src={owner?.photoUrl}
              alt={owner?.firstName}
              className="h-6 w-6 rounded-full object-cover ring-1 ring-white/10"
              onError={(e) => { e.currentTarget.src = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png"; }}
            />
            <span className="capitalize font-medium text-white">{owner?.firstName} {owner?.lastName}</span>
          </div>
          <div className="flex items-center gap-1">
            <Users size={12} />
            <span>{memberCount} / {teamSize}</span>
          </div>
        </div>

        {/* Open Roles */}
        {lookingForCollaborators && availableRoles.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {availableRoles.slice(0, 3).map((role) => (
              <span
                key={role.roleName}
                className="rounded-lg border border-primary/30 bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary"
              >
                {role.roleName} ×{role.openings}
              </span>
            ))}
            {availableRoles.length > 3 && (
              <span className="rounded-lg border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-500">
                +{availableRoles.length - 3} more
              </span>
            )}
          </div>
        )}

        {!lookingForCollaborators && (
          <span className="text-[11px] text-slate-500 italic">Not accepting members</span>
        )}

        {lookingForCollaborators && availableRoles.length === 0 && memberCount >= teamSize && (
          <span className="text-[11px] text-orange-400 font-medium">Team Full</span>
        )}

        {/* Actions */}
        <div className="mt-auto flex gap-2 pt-2">
          <Link
            to={`/projects/${_id}`}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary/15 px-3 py-2 text-xs font-semibold text-primary transition hover:bg-primary/25"
          >
            View Project
            <ArrowRight size={13} />
          </Link>

          {!isOwner && !isMember && lookingForCollaborators && memberCount < teamSize && (
            <Link
              to={`/projects/${_id}`}
              className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              Join
            </Link>
          )}

          {isOwner && (
            <span className="flex items-center rounded-xl border border-primary/30 px-2 py-2 text-[10px] font-bold text-primary">
              Owner
            </span>
          )}
          {isMember && !isOwner && (
            <span className="flex items-center rounded-xl border border-green-500/30 px-2 py-2 text-[10px] font-bold text-green-400">
              Member
            </span>
          )}
        </div>
      </div>
    </Motion.article>
  );
};

export default ProjectCard;
