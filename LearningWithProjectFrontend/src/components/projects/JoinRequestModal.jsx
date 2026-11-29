import React, { useState } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { X, Send, Sparkles, AlertCircle } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";
import { base_url } from "../../utils/constants";

const JoinRequestModal = ({ project, currentUser, onClose, onSuccess }) => {
  const availableRoles = (project.openRoles || []).filter((r) => r.openings > 0);
  
  const [form, setForm] = useState({
    requestedRole: availableRoles[0]?.roleName || "",
    message: "",
    highlightedSkills: [],
  });
  const [submitting, setSubmitting] = useState(false);

  const userSkills = currentUser?.skills || [];

  const toggleSkill = (skill) => {
    setForm((f) => ({
      ...f,
      highlightedSkills: f.highlightedSkills.includes(skill)
        ? f.highlightedSkills.filter((s) => s !== skill)
        : [...f.highlightedSkills, skill],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.requestedRole.trim()) {
      return toast.error("Please select or specify the role you are applying for");
    }
    if (form.message.trim().length < 20) {
      return toast.error("Application message must be at least 20 characters");
    }

    setSubmitting(true);
    try {
      const { data } = await axios.post(
        `${base_url}/projects/${project._id}/request`,
        form,
        { withCredentials: true }
      );
      toast.success("Join request submitted successfully!");
      onSuccess?.(data.request);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit request");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <Motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md"
        />

        {/* Modal Dialog */}
        <Motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-slate-900 shadow-2xl shadow-black/60"
        >
          {/* Header */}
          <div className="flex items-start justify-between border-b border-white/10 px-6 py-5 bg-gradient-to-r from-slate-900 to-slate-800/50">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-primary" />
                <h2 className="text-lg font-black tracking-tight text-white">Request to Join Team</h2>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Project: <span className="font-semibold text-slate-200">{project.title}</span>
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-xl p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="max-h-[75vh] overflow-y-auto p-6 space-y-5">
            {/* Role Selection */}
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300">
                Select Open Role *
              </label>
              {availableRoles.length > 0 ? (
                <div className="space-y-2">
                  <select
                    value={form.requestedRole}
                    onChange={(e) => setForm((f) => ({ ...f, requestedRole: e.target.value }))}
                    required
                    className="w-full rounded-xl border border-white/10 bg-slate-800/90 px-4 py-2.5 text-sm text-white focus:border-primary focus:outline-none"
                  >
                    {availableRoles.map((r) => (
                      <option key={r.roleName} value={r.roleName} className="bg-slate-900">
                        {r.roleName} ({r.openings} opening{r.openings !== 1 ? "s" : ""})
                      </option>
                    ))}
                  </select>

                  {/* Show required skills for the selected role */}
                  {(() => {
                    const selectedRoleObj = availableRoles.find(
                      (r) => r.roleName.toLowerCase() === form.requestedRole.toLowerCase()
                    );
                    if (!selectedRoleObj || !selectedRoleObj.requiredSkills?.length) return null;
                    return (
                      <div className="rounded-xl border border-white/5 bg-white/5 p-3 text-xs">
                        <span className="text-slate-400">Required Skills for this role: </span>
                        <span className="font-semibold text-slate-200">
                          {selectedRoleObj.requiredSkills.join(", ")}
                        </span>
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <div>
                  <input
                    value={form.requestedRole}
                    onChange={(e) => setForm((f) => ({ ...f, requestedRole: e.target.value }))}
                    placeholder="e.g. Frontend Developer"
                    required
                    maxLength={50}
                    className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-primary focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    No predefined roles open. You can propose how you wish to contribute.
                  </p>
                </div>
              )}
            </div>

            {/* Profile Skills to Highlight */}
            {userSkills.length > 0 ? (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Highlight Your Relevant Skills
                  </label>
                  <span className="text-[11px] text-slate-500">From your profile</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {userSkills.map((skill) => {
                    const isSelected = form.highlightedSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                          isSelected
                            ? "border-primary/60 bg-primary/20 text-primary shadow-sm"
                            : "border-white/10 bg-white/5 text-slate-400 hover:border-white/20 hover:text-white"
                        }`}
                      >
                        {skill} {isSelected ? "✓" : "+"}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-3 text-xs text-yellow-300">
                <AlertCircle size={15} className="shrink-0" />
                <span>You haven't added skills to your profile yet. You can still apply below!</span>
              </div>
            )}

            {/* Message */}
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300">
                Application Message *
              </label>
              <textarea
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                placeholder="Introduce yourself, explain why you're interested in this project, what relevant experience or projects you have, and what you can contribute..."
                rows={4}
                minLength={20}
                maxLength={1000}
                required
                className="w-full resize-none rounded-xl border border-white/10 bg-slate-800/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-primary focus:outline-none"
              />
              <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                <span>Min 20 characters</span>
                <span className={form.message.length > 900 ? "text-yellow-400" : ""}>
                  {form.message.length}/1000
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-secondary py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition hover:opacity-95 disabled:opacity-50"
              >
                {submitting ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  <>
                    <Send size={15} />
                    Submit Request
                  </>
                )}
              </button>
            </div>
          </form>
        </Motion.div>
      </div>
    </AnimatePresence>
  );
};

export default JoinRequestModal;
