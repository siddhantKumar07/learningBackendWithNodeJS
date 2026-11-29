import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  Upload, X, Plus, Trash2, ArrowLeft, Rocket,
  Code2, Wrench, Users, Link as LinkIcon, Eye, CheckCircle2
} from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";
import { base_url } from "../utils/constants";
import ProjectStatusBadge from "../components/projects/ProjectStatusBadge";

const CATEGORIES = [
  "Web Development","Mobile Development","AI / Machine Learning",
  "Data Science","DevOps / Cloud","Cybersecurity","Open Source",
  "Blockchain","Game Development","Other",
];

const COMMON_TECHS = [
  "React","Next.js","Vue","Angular","Svelte","TypeScript","JavaScript",
  "Node.js","Express","Fastify","Python","Django","FastAPI","Flask",
  "Java","Spring Boot","Go","Rust","PHP","Laravel",
  "MongoDB","PostgreSQL","MySQL","Redis","SQLite","Firebase",
  "Docker","Kubernetes","AWS","GCP","Azure","Vercel","GraphQL","Tailwind CSS"
];

const COMMON_TOOLS = [
  "Git","GitHub","GitLab","Docker","Postman","Figma","VS Code",
  "Jira","Notion","Slack","Discord","AWS","Firebase","Vercel","GitHub Actions"
];

const ROLE_SUGGESTIONS = [
  "Frontend Developer","Backend Developer","Full-Stack Developer",
  "UI/UX Designer","AI/ML Engineer","DevOps Engineer",
  "Database Developer","QA Tester","Mobile Developer"
];

const TagInput = ({ label, placeholder, tags, onAdd, onRemove, suggestions }) => {
  const [input, setInput] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filtered = suggestions?.filter(
    (s) => s.toLowerCase().includes(input.toLowerCase()) && !tags.includes(s)
  ).slice(0, 8) || [];

  const handleAdd = (val) => {
    const trimmed = val.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onAdd(trimmed);
    }
    setInput("");
    setShowSuggestions(false);
  };

  return (
    <div>
      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300">
        {label}
      </label>
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-white/5 p-3 focus-within:border-primary/60 transition">
        {tags.map((tag) => (
          <span
            key={tag}
            className="flex items-center gap-1.5 rounded-xl bg-primary/20 px-2.5 py-1 text-xs font-semibold text-primary"
          >
            {tag}
            <button
              type="button"
              onClick={() => onRemove(tag)}
              className="text-primary hover:text-red-400 transition"
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <div className="relative flex-1 min-w-32">
          <input
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setShowSuggestions(true);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAdd(input);
              }
            }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            placeholder={tags.length === 0 ? placeholder : "Type and press Enter..."}
            className="w-full bg-transparent py-1 text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          {showSuggestions && filtered.length > 0 && (
            <div className="absolute left-0 top-8 z-30 w-56 rounded-2xl border border-white/10 bg-slate-900 p-1.5 shadow-2xl">
              {filtered.map((s) => (
                <button
                  key={s}
                  type="button"
                  onMouseDown={() => handleAdd(s)}
                  className="flex w-full items-center rounded-xl px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white text-left transition"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <p className="mt-1 text-[11px] text-slate-500">Press Enter or select suggestion to add</p>
    </div>
  );
};

const RoleEditor = ({ roles, onChange }) => {
  const addRole = () => {
    onChange([...roles, { roleName: "", openings: 1, requiredSkills: [], description: "" }]);
  };

  const removeRole = (idx) => {
    onChange(roles.filter((_, i) => i !== idx));
  };

  const updateRole = (idx, field, value) => {
    const updated = [...roles];
    updated[idx] = { ...updated[idx], [field]: value };
    onChange(updated);
  };

  const addSkillToRole = (idx, skill) => {
    const updated = [...roles];
    if (!updated[idx].requiredSkills.includes(skill)) {
      updated[idx] = { ...updated[idx], requiredSkills: [...(updated[idx].requiredSkills || []), skill] };
    }
    onChange(updated);
  };

  const removeSkillFromRole = (idx, skill) => {
    const updated = [...roles];
    updated[idx] = { ...updated[idx], requiredSkills: updated[idx].requiredSkills.filter((s) => s !== skill) };
    onChange(updated);
  };

  return (
    <div className="space-y-4">
      {roles.map((role, idx) => (
        <div key={idx} className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Role Position #{idx + 1}
            </span>
            <button
              type="button"
              onClick={() => removeRole(idx)}
              className="text-slate-400 hover:text-red-400 transition p-1"
            >
              <Trash2 size={15} />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400">Role Title *</label>
              <input
                value={role.roleName}
                onChange={(e) => updateRole(idx, "roleName", e.target.value)}
                list={`role-suggestions-${idx}`}
                placeholder="e.g. Frontend Developer"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-primary focus:outline-none"
              />
              <datalist id={`role-suggestions-${idx}`}>
                {ROLE_SUGGESTIONS.map((r) => <option key={r} value={r} />)}
              </datalist>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400">Openings Count *</label>
              <input
                type="number"
                min={1}
                max={10}
                value={role.openings}
                onChange={(e) => updateRole(idx, "openings", Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">Required Skills</label>
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-white/5 p-2.5">
              {(role.requiredSkills || []).map((skill) => (
                <span key={skill} className="flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                  {skill}
                  <button type="button" onClick={() => removeSkillFromRole(idx, skill)}>
                    <X size={11} />
                  </button>
                </span>
              ))}
              <input
                placeholder="Type skill & press Enter..."
                className="flex-1 min-w-28 bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    const val = e.target.value.trim();
                    if (val) {
                      addSkillToRole(idx, val);
                      e.target.value = "";
                    }
                  }
                }}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">Role Description (optional)</label>
            <input
              value={role.description || ""}
              onChange={(e) => updateRole(idx, "description", e.target.value)}
              placeholder="e.g. Will build responsive UI with React and Tailwind"
              maxLength={300}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-primary focus:outline-none"
            />
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addRole}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 py-3 text-xs font-bold text-slate-400 transition hover:border-primary hover:text-primary"
      >
        <Plus size={15} /> Add Open Role
      </button>
    </div>
  );
};

const FormSection = ({ icon, title, desc, children }) => {
  const Icon = icon;
  return (
    <div className="rounded-3xl border border-white/8 bg-slate-900/50 p-6 backdrop-blur-sm space-y-4">
      <div className="flex items-start gap-3 border-b border-white/5 pb-4">
        <div className="rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 p-2.5 text-primary">
          <Icon size={18} />
        </div>
        <div>
          <h2 className="text-base font-black text-white">{title}</h2>
          {desc && <p className="text-xs text-slate-400 mt-0.5">{desc}</p>}
        </div>
      </div>
      <div className="pt-2">{children}</div>
    </div>
  );
};

const CreateProject = () => {
  const navigate = useNavigate();
  const coverInputRef = useRef(null);
  const [submitting, setSubmitting] = useState(false);
  const [coverPreview, setCoverPreview] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    techStack: [],
    tools: [],
    projectStatus: "Planning",
    teamSize: 3,
    lookingForCollaborators: true,
    openRoles: [],
    githubUrl: "",
    liveUrl: "",
    figmaUrl: "",
  });

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const handleCoverChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      return toast.error("Please upload an image file (PNG, JPG, WebP)");
    }
    if (file.size > 5 * 1024 * 1024) {
      return toast.error("Image file size must be under 5MB");
    }
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error("Project name is required");
    if (!form.category) return toast.error("Please select a project category");
    if (form.description.trim().length < 20) {
      return toast.error("Project description must be at least 20 characters");
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", form.title.trim());
      formData.append("description", form.description.trim());
      formData.append("category", form.category);
      formData.append("projectStatus", form.projectStatus);
      formData.append("teamSize", form.teamSize);
      formData.append("lookingForCollaborators", form.lookingForCollaborators);
      formData.append("techStack", JSON.stringify(form.techStack));
      formData.append("tools", JSON.stringify(form.tools));
      formData.append("openRoles", JSON.stringify(form.openRoles));
      if (form.githubUrl) formData.append("githubUrl", form.githubUrl);
      if (form.liveUrl) formData.append("liveUrl", form.liveUrl);
      if (form.figmaUrl) formData.append("figmaUrl", form.figmaUrl);
      if (coverFile) formData.append("coverImage", coverFile);

      const { data } = await axios.post(`${base_url}/projects`, formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Project published successfully!");
      navigate(`/projects/${data.project._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create project");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="h-full overflow-y-auto bg-[#080d1d] text-slate-100 pb-16">
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-8">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              onClick={() => navigate(-1)}
              className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
            >
              <ArrowLeft size={14} /> Back
            </button>
            <h1 className="text-2xl font-black text-white sm:text-3xl">Create a New Project</h1>
            <p className="text-xs text-slate-400 mt-1">
              Share your software project with the DevCollab community and recruit team members.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-bold text-slate-300 hover:bg-white/10 hover:text-white self-start sm:self-auto transition"
          >
            <Eye size={15} />
            {showPreview ? "Hide Live Preview" : "Show Card Preview"}
          </button>
        </div>

        {/* Live Preview Card */}
        <AnimatePresence>
          {showPreview && (
            <Motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8 overflow-hidden"
            >
              <div className="rounded-3xl border border-primary/30 bg-slate-900/80 p-5 shadow-2xl">
                <span className="text-[11px] font-bold uppercase tracking-wider text-primary mb-3 block">
                  Live Card Preview (How it appears in Explore feed)
                </span>
                <div className="max-w-md mx-auto">
                  <div className="rounded-2xl border border-white/10 bg-slate-900 overflow-hidden shadow-lg">
                    <div className="h-40 bg-slate-800 relative">
                      {coverPreview ? (
                        <img src={coverPreview} alt="Preview" className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-slate-600">
                          <Code2 size={40} />
                        </div>
                      )}
                      <div className="absolute left-3 top-3">
                        <ProjectStatusBadge status={form.projectStatus} />
                      </div>
                    </div>
                    <div className="p-4 space-y-2">
                      <p className="text-[11px] font-bold uppercase text-primary">
                        {form.category || "Web Development"}
                      </p>
                      <h3 className="font-bold text-white text-base">
                        {form.title || "Your Project Name"}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-2">
                        {form.description || "Project description will appear here..."}
                      </p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {(form.techStack.length ? form.techStack : ["React", "Node.js"]).slice(0, 4).map((t) => (
                          <span key={t} className="rounded-lg bg-white/5 px-2 py-0.5 text-[10px] text-slate-300">
                            {t}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-white/5">
                        <span>Team: 1 / {form.teamSize}</span>
                        <span className={form.lookingForCollaborators ? "text-green-400 font-semibold" : "text-slate-500"}>
                          {form.lookingForCollaborators ? "Looking for Collaborators" : "Not Hiring"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Basics */}
          <FormSection icon={Rocket} title="1. Project Basics" desc="General information about your project">
            <div className="space-y-5">
              {/* Cover Image Upload */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Project Cover Image / Screenshot
                </label>
                <div
                  onClick={() => coverInputRef.current?.click()}
                  className="relative flex h-44 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-white/15 bg-white/3 transition hover:border-primary/50 hover:bg-white/5"
                >
                  {coverPreview ? (
                    <>
                      <img src={coverPreview} alt="Cover Preview" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCoverPreview(null);
                          setCoverFile(null);
                        }}
                        className="absolute right-3 top-3 rounded-xl bg-slate-900/80 p-1.5 text-slate-300 hover:text-red-400 transition backdrop-blur-sm"
                      >
                        <X size={16} />
                      </button>
                    </>
                  ) : (
                    <div className="text-center p-4">
                      <Upload size={28} className="mx-auto text-slate-500" />
                      <p className="mt-2 text-sm font-semibold text-slate-300">Click to upload cover image</p>
                      <p className="text-xs text-slate-500 mt-0.5">PNG, JPG, WebP — max 5MB</p>
                    </div>
                  )}
                </div>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCoverChange}
                  className="hidden"
                />
              </div>

              {/* Title */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Project Name *
                </label>
                <input
                  value={form.title}
                  onChange={(e) => update("title", e.target.value)}
                  placeholder="e.g. AI Resume Analyzer, DevCollab, Smart Expense Tracker"
                  maxLength={100}
                  required
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-primary focus:outline-none"
                />
              </div>

              {/* Category */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Project Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) => update("category", e.target.value)}
                  required
                  className="w-full rounded-2xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white focus:border-primary focus:outline-none"
                >
                  <option value="" className="bg-slate-900">Select a category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-slate-900">{c}</option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Project Description *
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                  placeholder="Explain what the project is, the problem it solves, its purpose, key features, and what your team plans to build..."
                  rows={5}
                  minLength={20}
                  maxLength={2000}
                  required
                  className="w-full resize-none rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-primary focus:outline-none"
                />
                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Min 20 characters</span>
                  <span>{form.description.length}/2000</span>
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Initial Project Status
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {["Planning", "In Development", "Completed", "On Hold"].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => update("projectStatus", s)}
                      className={`rounded-2xl border py-2.5 text-xs font-semibold transition ${
                        form.projectStatus === s
                          ? "border-primary bg-primary/20 text-primary shadow-sm"
                          : "border-white/10 bg-white/5 text-slate-400 hover:border-white/20 hover:text-white"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </FormSection>

          {/* Section 2: Tech Stack & Tools */}
          <FormSection icon={Code2} title="2. Technologies & Tools" desc="Frameworks, libraries, and toolchains">
            <div className="space-y-5">
              <TagInput
                label="Tech Stack (Languages & Frameworks)"
                placeholder="Type tech (e.g. React, Node.js, Python)..."
                tags={form.techStack}
                onAdd={(t) => update("techStack", [...form.techStack, t])}
                onRemove={(t) => update("techStack", form.techStack.filter((x) => x !== t))}
                suggestions={COMMON_TECHS}
              />

              <TagInput
                label="Tools & Services"
                placeholder="Type tool (e.g. Git, Docker, Postman, Figma)..."
                tags={form.tools}
                onAdd={(t) => update("tools", [...form.tools, t])}
                onRemove={(t) => update("tools", form.tools.filter((x) => x !== t))}
                suggestions={COMMON_TOOLS}
              />
            </div>
          </FormSection>

          {/* Section 3: Team Setup & Open Roles */}
          <FormSection icon={Users} title="3. Team Setup & Open Roles" desc="Set team capacity and define roles needed">
            <div className="space-y-5">
              {/* Team Size Slider */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Maximum Team Size (Capacity)
                  </label>
                  <span className="text-sm font-black text-primary bg-primary/15 px-3 py-1 rounded-xl">
                    {form.teamSize} Members
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={form.teamSize}
                  onChange={(e) => update("teamSize", parseInt(e.target.value) || 1)}
                  className="range range-primary range-sm w-full"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Includes yourself as the Project Owner (minimum 1, maximum 10)
                </p>
              </div>

              {/* Looking for Collaborators Toggle */}
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <div>
                  <p className="text-sm font-bold text-white">Looking for Collaborators</p>
                  <p className="text-xs text-slate-400">
                    When enabled, developers can submit requests to join your project
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={form.lookingForCollaborators}
                  onChange={(e) => update("lookingForCollaborators", e.target.checked)}
                  className="checkbox checkbox-primary"
                />
              </div>

              {/* Open Roles */}
              {form.lookingForCollaborators && (
                <div>
                  <div className="mb-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Open Positions / Roles
                    </label>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Specify specific roles needed so developers can apply with context
                    </p>
                  </div>
                  <RoleEditor roles={form.openRoles} onChange={(r) => update("openRoles", r)} />
                </div>
              )}
            </div>
          </FormSection>

          {/* Section 4: Links */}
          <FormSection icon={LinkIcon} title="4. Project Links" desc="External repositories, demos, and resources">
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">GitHub Repository URL</label>
                <input
                  type="url"
                  value={form.githubUrl}
                  onChange={(e) => update("githubUrl", e.target.value)}
                  placeholder="https://github.com/your-username/your-project"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">Live Demo / Deployed URL</label>
                <input
                  type="url"
                  value={form.liveUrl}
                  onChange={(e) => update("liveUrl", e.target.value)}
                  placeholder="https://yourproject.vercel.app"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">Figma Design URL</label>
                <input
                  type="url"
                  value={form.figmaUrl}
                  onChange={(e) => update("figmaUrl", e.target.value)}
                  placeholder="https://figma.com/file/..."
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          </FormSection>

          {/* Form Actions */}
          <div className="flex items-center gap-3 pt-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-2xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary to-secondary py-3.5 text-sm font-semibold text-white shadow-xl shadow-primary/25 hover:opacity-95 transition disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Publishing Project...
                </>
              ) : (
                <>
                  <Rocket size={17} />
                  Publish Project
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default CreateProject;
