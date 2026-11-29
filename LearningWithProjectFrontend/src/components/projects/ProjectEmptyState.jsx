import React from "react";
import { Rocket, FolderOpen, Search, Bookmark, Users } from "lucide-react";
import { Link } from "react-router-dom";

const configs = {
  explore: {
    icon: Search,
    title: "No projects found",
    desc: "Try adjusting your filters, category, or search keywords.",
    action: null,
  },
  my: {
    icon: Rocket,
    title: "You haven't created any projects yet",
    desc: "Bring your idea to life. Create a project, define roles, and build your team.",
    action: { label: "Create Your First Project", to: "/projects/create" },
  },
  joined: {
    icon: FolderOpen,
    title: "You haven't joined any projects yet",
    desc: "Explore projects created by other developers and send a request to join.",
    action: { label: "Explore Projects", to: "/projects" },
  },
  requests: {
    icon: Users,
    title: "No join requests submitted",
    desc: "Find projects looking for your skills and apply for open positions.",
    action: { label: "Explore Projects", to: "/projects" },
  },
  bookmarked: {
    icon: Bookmark,
    title: "No saved projects",
    desc: "Bookmark interesting projects to keep track of them here.",
    action: { label: "Explore Projects", to: "/projects" },
  },
  recommended: {
    icon: Rocket,
    title: "No recommendations available",
    desc: "Add skills to your developer profile to get tailored project recommendations.",
    action: { label: "Edit Profile Skills", to: "/profile" },
  },
  applicants: {
    icon: Users,
    title: "No applicants yet",
    desc: "When developers apply to join your open roles, their applications will show up here.",
    action: null,
  },
};

const ProjectEmptyState = ({ variant = "explore" }) => {
  const config = configs[variant] || configs.explore;
  const Icon = config.icon;

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-inner">
        <Icon size={36} className="text-slate-400" />
      </div>
      <div>
        <h3 className="text-base font-bold text-white">{config.title}</h3>
        <p className="mt-1 text-sm text-slate-400 max-w-sm mx-auto">{config.desc}</p>
      </div>
      {config.action && (
        <Link
          to={config.action.to}
          className="mt-2 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-secondary px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:opacity-95"
        >
          {config.action.label}
        </Link>
      )}
    </div>
  );
};

export default ProjectEmptyState;
