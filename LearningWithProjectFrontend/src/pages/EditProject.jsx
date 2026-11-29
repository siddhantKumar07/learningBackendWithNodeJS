import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Upload, X, Plus, Trash2, ArrowLeft, Save, Code2, Wrench, Users, Link as LinkIcon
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
  "Jira","Notion","Slack","Discord","AWS","Firebase","Vercel"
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
                min={0}
                max={10}
                value={role.openings}
                onChange={(e) => updateRole(idx, "openings", Math.max(0, parseInt(e.target.value) || 0))}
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

const EditProject = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const coverInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [coverPreview, setCoverPreview] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [currentMemberCount, setCurrentMemberCount] = useState(1);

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

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const { data } = await axios.get(`${base_url}/projects/${projectId}`, {
          withCredentials: true,
        });
        if (!data.isOwner) {
          toast.error("Only the project owner can edit this project");
          return navigate(`/projects/${projectId}`);
        }
        const p = data.project;
        setForm({
          title: p.title || "",
          description: p.description || "",
          category: p.category || "",
          techStack: p.techStack || [],
          tools: p.tools || [],
          projectStatus: p.projectStatus || "Planning",
          teamSize: p.teamSize || 2,
          lookingForCollaborators: p.lookingForCollaborators !== false,
          openRoles: p.openRoles || [],
          githubUrl: p.githubUrl || "",
          liveUrl: p.liveUrl || "",
          figmaUrl: p.figmaUrl || "",
        });
        if (p.coverImage) setCoverPreview(p.coverImage);
        const nonOwnerMembers = (p.members || []).filter(
          (m) => String(m.user?._id || m.user) !== String(p.owner?._id || p.owner)
        );
        setCurrentMemberCount(1 + nonOwnerMembers.length);
      } catch {
        toast.error("Failed to load project details");
        navigate("/projects");
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [projectId, navigate]);

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const handleCoverChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      return toast.error("Please upload an image file");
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
    if (!form.category) return toast.error("Please select a category");
    if (form.description.trim().length < 20) {
      return toast.error("Description must be at least 20 characters");
    }
    if (form.teamSize < currentMemberCount) {
      return toast.error(`Team size cannot be less than current member count (${currentMemberCount})`);
    }

    setSaving(true);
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
      if (form.githubUrl !== undefined) formData.append("githubUrl", form.githubUrl);
      if (form.liveUrl !== undefined) formData.append("liveUrl", form.liveUrl);
      if (form.figmaUrl !== undefined) formData.append("figmaUrl", form.figmaUrl);
      if (coverFile) formData.append("coverImage", coverFile);

      await axios.patch(`${base_url}/projects/${projectId}`, formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Project updated successfully!");
      navigate(`/projects/${projectId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update project");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="flex h-full items-center justify-center bg-[#080d1d]">
        <span className="loading loading-spinner loading-lg text-primary" />
      </main>
    );
  }

  return (
    <main className="h-full overflow-y-auto bg-[#080d1d] text-slate-100 pb-16">
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <button
              onClick={() => navigate(-1)}
              className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
            >
              <ArrowLeft size={14} /> Back
            </button>
            <h1 className="text-2xl font-black text-white sm:text-3xl">Edit Project</h1>
            <p className="text-xs text-slate-400 mt-1">
              Update your project details, tech stack, and team roles.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <FormSection icon={Code2} title="1. Project Basics" desc="General project information">
            <div className="space-y-5">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Cover Image
                </label>
                <div
                  onClick={() => coverInputRef.current?.click()}
                  className="relative flex h-44 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-white/15 bg-white/3 transition hover:border-primary/50 hover:bg-white/5"
                >
                  {coverPreview ? (
                    <>
                      <img src={coverPreview} alt="Cover" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCoverPreview(null);
                          setCoverFile(null);
                        }}
                        className="absolute right-3 top-3 rounded-xl bg-slate-900/80 p-1.5 text-slate-300 hover:text-red-400 transition"
                      >
                        <X size={16} />
                      </button>
                    </>
                  ) : (
                    <div className="text-center p-4">
                      <Upload size={28} className="mx-auto text-slate-500" />
                      <p className="mt-2 text-sm font-semibold text-slate-300">Click to upload cover image</p>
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

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Project Name *
                </label>
                <input
                  value={form.title}
                  onChange={(e) => update("title", e.target.value)}
                  maxLength={100}
                  required
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-primary focus:outline-none"
                />
              </div>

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
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-slate-900">{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Project Description *
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                  rows={5}
                  minLength={20}
                  maxLength={2000}
                  required
                  className="w-full resize-none rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Project Status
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

          <FormSection icon={Code2} title="2. Technologies & Tools" desc="Languages, frameworks, and tools">
            <div className="space-y-5">
              <TagInput
                label="Tech Stack"
                placeholder="Type tech & press Enter..."
                tags={form.techStack}
                onAdd={(t) => update("techStack", [...form.techStack, t])}
                onRemove={(t) => update("techStack", form.techStack.filter((x) => x !== t))}
                suggestions={COMMON_TECHS}
              />
              <TagInput
                label="Tools & Services"
                placeholder="Type tool & press Enter..."
                tags={form.tools}
                onAdd={(t) => update("tools", [...form.tools, t])}
                onRemove={(t) => update("tools", form.tools.filter((x) => x !== t))}
                suggestions={COMMON_TOOLS}
              />
            </div>
          </FormSection>

          <FormSection icon={Users} title="3. Team Setup & Capacity" desc="Manage open positions">
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Maximum Team Size (Min {currentMemberCount} currently)
                  </label>
                  <span className="text-sm font-black text-primary bg-primary/15 px-3 py-1 rounded-xl">
                    {form.teamSize} Members
                  </span>
                </div>
                <input
                  type="range"
                  min={Math.max(1, currentMemberCount)}
                  max={10}
                  value={form.teamSize}
                  onChange={(e) => update("teamSize", parseInt(e.target.value) || currentMemberCount)}
                  className="range range-primary range-sm w-full"
                />
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <div>
                  <p className="text-sm font-bold text-white">Looking for Collaborators</p>
                  <p className="text-xs text-slate-400">Accept new member requests</p>
                </div>
                <input
                  type="checkbox"
                  checked={form.lookingForCollaborators}
                  onChange={(e) => update("lookingForCollaborators", e.target.checked)}
                  className="checkbox checkbox-primary"
                />
              </div>

              {form.lookingForCollaborators && (
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2 block">
                    Open Roles & Requirements
                  </label>
                  <RoleEditor roles={form.openRoles} onChange={(r) => update("openRoles", r)} />
                </div>
              )}
            </div>
          </FormSection>

          <FormSection icon={LinkIcon} title="4. Project Links" desc="External project URLs">
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">GitHub Repository URL</label>
                <input
                  type="url"
                  value={form.githubUrl}
                  onChange={(e) => update("githubUrl", e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">Live Demo URL</label>
                <input
                  type="url"
                  value={form.liveUrl}
                  onChange={(e) => update("liveUrl", e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">Figma URL</label>
                <input
                  type="url"
                  value={form.figmaUrl}
                  onChange={(e) => update("figmaUrl", e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          </FormSection>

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
              disabled={saving}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary to-secondary py-3.5 text-sm font-semibold text-white shadow-xl shadow-primary/25 hover:opacity-95 transition disabled:opacity-50"
            >
              {saving ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default EditProject;
