const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },
    type: {
      type: String,
      required: true,
      enum: [
        "PROJECT_JOIN_REQUEST",
        "PROJECT_REQUEST_ACCEPTED",
        "PROJECT_REQUEST_REJECTED",
        "PROJECT_MEMBER_REMOVED",
        "PROJECT_UPDATED",
        "NEW_MESSAGE",
        "TASK_ASSIGNED",
        "TASK_REASSIGNED",
        "TASK_STATUS_UPDATED",
        "TASK_COMMENT",
        "WORKSPACE_MESSAGE",
        "CONNECTION_REQUEST",
        "CONNECTION_ACCEPTED",
      ],
    },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "project", default: null },
    task: { type: mongoose.Schema.Types.ObjectId, ref: "projectTask", default: null },
    joinRequest: { type: mongoose.Schema.Types.ObjectId, ref: "projectJoinRequest", default: null },
    message: { type: String, required: true, maxLength: 300 },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, read: 1 });
notificationSchema.index({ recipient: 1, createdAt: -1 });

module.exports = mongoose.model("notification", notificationSchema);
