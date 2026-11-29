const mongoose = require("mongoose");

const projectJoinRequestSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: "project", required: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    requestedRole: { type: String, required: true, trim: true, maxLength: 50 },
    message: { type: String, required: true, trim: true, minLength: 20, maxLength: 1000 },
    highlightedSkills: { type: [String], default: [] },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "canceled"],
      default: "pending",
    },
  },
  { timestamps: true }
);

projectJoinRequestSchema.index({ project: 1, applicant: 1 }, { unique: true });
projectJoinRequestSchema.index({ applicant: 1 });
projectJoinRequestSchema.index({ project: 1, status: 1 });

module.exports = mongoose.model("projectJoinRequest", projectJoinRequestSchema);
