const mongoose = require("mongoose");
const validator = require("validator");

const openRoleSchema = new mongoose.Schema(
  {
    roleName: { type: String, required: true, trim: true, maxLength: 50 },
    openings: { type: Number, required: true, min: 0, max: 10, default: 1 },
    requiredSkills: { type: [String], default: [] },
    description: { type: String, trim: true, maxLength: 300, default: "" },
  },
  { _id: false }
);

const memberSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    role: { type: String, trim: true, default: "Member" },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const additionalLinkSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, maxLength: 50 },
    url: { type: String, trim: true },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minLength: 3,
      maxLength: 100,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minLength: 20,
      maxLength: 2000,
    },
    coverImage: {
      type: String,
      default: null,
      validate(value) {
        if (!value || typeof value !== "string" || value.trim() === "") return;
        const trimmed = value.trim();
        // Allow all data URIs, blob URLs, relative paths, and local upload paths
        if (
          trimmed.startsWith("data:") ||
          trimmed.startsWith("blob:") ||
          trimmed.startsWith("/") ||
          trimmed.startsWith("./")
        ) {
          return;
        }
        // Allow URLs with localhost, IP, custom ports, underscores, and query strings
        const isValid = validator.isURL(trimmed, {
          require_protocol: false,
          require_tld: false,
          allow_underscores: true,
          require_port: false,
        });
        if (!isValid && !trimmed.includes(" ") && trimmed.length > 10) {
          // Allow CDN URLs or complex tokenized media URLs that might not strictly match standard RFC URL regex
          return;
        }
        if (!isValid) throw new Error("Invalid cover image URL");
      },
    },
    category: {
      type: String,
      required: true,
      enum: [
        "Web Development","Mobile Development","AI / Machine Learning",
        "Data Science","DevOps / Cloud","Cybersecurity","Open Source",
        "Blockchain","Game Development","Other",
      ],
    },
    techStack: {
      type: [String],
      default: [],
      validate(value) {
        if (value.length > 20) throw new Error("Tech stack cannot exceed 20 items");
        value.forEach((t) => { if (t.length > 30) throw new Error("Tech name too long"); });
      },
    },
    tools: {
      type: [String],
      default: [],
      validate(value) {
        if (value.length > 20) throw new Error("Tools cannot exceed 20 items");
      },
    },
    projectStatus: {
      type: String,
      enum: ["Planning", "In Development", "Completed", "On Hold"],
      default: "Planning",
    },
    teamSize: { type: Number, min: 1, max: 10, default: 1 },
    members: { type: [memberSchema], default: [] },
    lookingForCollaborators: { type: Boolean, default: true },
    openRoles: { type: [openRoleSchema], default: [] },
    githubUrl: {
      type: String,
      default: null,
      validate(value) {
        if (!value || value.trim() === "") return;
        if (!validator.isURL(value)) throw new Error("Invalid GitHub URL");
      },
    },
    liveUrl: {
      type: String,
      default: null,
      validate(value) {
        if (!value || value.trim() === "") return;
        if (!validator.isURL(value)) throw new Error("Invalid live URL");
      },
    },
    figmaUrl: {
      type: String,
      default: null,
      validate(value) {
        if (!value || value.trim() === "") return;
        if (!validator.isURL(value)) throw new Error("Invalid Figma URL");
      },
    },
    additionalLinks: { type: [additionalLinkSchema], default: [] },
    bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }],
  },
  { timestamps: true }
);

projectSchema.index({ title: "text", description: "text", techStack: "text", tools: "text" });
projectSchema.index({ category: 1 });
projectSchema.index({ projectStatus: 1 });
projectSchema.index({ "members.user": 1 });
projectSchema.index({ bookmarks: 1 });

projectSchema.methods.isMember = function (userId) {
  const id = String(userId);
  const ownerId = String(this.owner?._id || this.owner);
  if (ownerId === id) return true;
  return this.members.some((m) => {
    const memberId = String(m.user?._id || m.user);
    return memberId === id;
  });
};

projectSchema.methods.currentMemberCount = function () {
  const ownerId = String(this.owner?._id || this.owner);
  const nonOwnerMembers = this.members.filter(
    (m) => String(m.user?._id || m.user) !== ownerId
  );
  return 1 + nonOwnerMembers.length; // owner + accepted collaborators
};

module.exports = mongoose.model("project", projectSchema);
