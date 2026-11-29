const mongoose = require("mongoose");

const attachmentSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    name: { type: String, default: "attachment" },
    type: { type: String, default: "" },
    size: { type: Number, default: 0 },
  },
  { _id: false }
);

const projectGroupChatSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "project",
      required: true,
      index: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    message: {
      type: String,
      default: "",
      trim: true,
      maxLength: 3000,
    },
    attachment: {
      type: attachmentSchema,
      default: null,
    },
  },
  { timestamps: true }
);

projectGroupChatSchema.index({ project: 1, createdAt: -1 });

module.exports = mongoose.model("projectGroupChat", projectGroupChatSchema);
