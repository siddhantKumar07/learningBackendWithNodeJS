const express = require("express");
const multer = require("multer");
const path = require("path");
const { userAuth } = require("../middleware/auth");
const Project = require("../model/project");
const ProjectTask = require("../model/projectTask");
const ProjectGroupChat = require("../model/projectGroupChat");
const Notification = require("../model/notification");
const uploadImage = require("../service/storage.service");
const { emitToProject, getIO } = require("../utils/socket");

const workspaceRouter = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_, file, callback) => {
    const allowed =
      file.mimetype.startsWith("image/") ||
      file.mimetype.startsWith("audio/") ||
      [
        "application/pdf",
        "text/plain",
        "application/zip",
        "application/x-zip-compressed",
      ].includes(file.mimetype);

    callback(
      allowed ? null : new Error("File type not allowed for workspace attachments."),
      allowed
    );
  },
});

// ─── VERIFY WORKSPACE ACCESS MIDDLEWARE ─────────────────────────────────
const verifyWorkspaceAccess = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    if (!projectId) return res.status(400).json({ message: "Project ID is required" });

    const project = await Project.findById(projectId)
      .populate("owner", "firstName lastName photoUrl skills about")
      .populate("members.user", "firstName lastName photoUrl skills about");

    if (!project) return res.status(404).json({ message: "Project not found" });

    const userId = String(req.user._id);
    const ownerId = String(project.owner?._id || project.owner);
    const isOwner = ownerId === userId;
    const isMember = (project.members || []).some(
      (m) => String(m.user?._id || m.user) === userId
    );

    if (!isOwner && !isMember) {
      return res.status(403).json({
        message: "Access denied: This private workspace is restricted to project members only.",
      });
    }

    req.project = project;
    req.isOwner = isOwner;
    req.isMember = isMember;
    next();
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ─── 1. WORKSPACE OVERVIEW ─────────────────────────────────────────────
workspaceRouter.get(
  "/workspace/:projectId/overview",
  userAuth,
  verifyWorkspaceAccess,
  async (req, res) => {
    try {
      const { project, isOwner, isMember } = req;
      const projectId = project._id;

      const tasks = await ProjectTask.find({ project: projectId })
        .populate("assignedTo", "firstName lastName photoUrl")
        .populate("assignedBy", "firstName lastName photoUrl")
        .sort({ updatedAt: -1 });

      const totalTasks = tasks.length;
      const completedTasks = tasks.filter((t) => t.status === "Completed").length;
      const inProgressTasks = tasks.filter((t) => t.status === "In Progress").length;
      const inReviewTasks = tasks.filter((t) => t.status === "In Review").length;
      const todoTasks = tasks.filter((t) => t.status === "To Do").length;
      const progressPercentage =
        totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      const ownerId = String(project.owner?._id || project.owner);
      const cleanMembers = (project.members || []).filter(
        (m) => String(m.user?._id || m.user) !== ownerId
      );

      const recentMessages = await ProjectGroupChat.find({ project: projectId })
        .populate("sender", "firstName lastName photoUrl")
        .sort({ createdAt: -1 })
        .limit(3);

      return res.status(200).json({
        message: "Workspace overview fetched",
        project: {
          _id: project._id,
          title: project.title,
          description: project.description,
          coverImage: project.coverImage,
          category: project.category,
          techStack: project.techStack,
          tools: project.tools,
          projectStatus: project.projectStatus,
          teamSize: project.teamSize,
          githubUrl: project.githubUrl,
          liveUrl: project.liveUrl,
          figmaUrl: project.figmaUrl,
          owner: project.owner,
          members: cleanMembers,
          memberCount: 1 + cleanMembers.length,
        },
        stats: {
          totalTasks,
          completedTasks,
          inProgressTasks,
          inReviewTasks,
          todoTasks,
          progressPercentage,
        },
        recentTasks: tasks.slice(0, 5),
        recentMessages: recentMessages.reverse(),
        isOwner,
        isMember,
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
);

// ─── 2. WORKSPACE TEAM ─────────────────────────────────────────────────
workspaceRouter.get(
  "/workspace/:projectId/team",
  userAuth,
  verifyWorkspaceAccess,
  async (req, res) => {
    try {
      const { project, isOwner } = req;
      const projectId = project._id;

      const ownerId = String(project.owner?._id || project.owner);
      const nonOwnerMembers = (project.members || []).filter(
        (m) => String(m.user?._id || m.user) !== ownerId
      );

      // Fetch task counts per member
      const memberTaskCounts = await ProjectTask.aggregate([
        { $match: { project: project._id } },
        { $group: { _id: "$assignedTo", count: { $sum: 1 } } },
      ]);

      const countMap = {};
      memberTaskCounts.forEach((c) => {
        if (c._id) countMap[String(c._id)] = c.count;
      });

      const teamRoster = [
        {
          user: project.owner,
          role: "Project Lead / Owner",
          isOwner: true,
          assignedTasksCount: countMap[ownerId] || 0,
          joinedAt: project.createdAt,
        },
        ...nonOwnerMembers.map((m) => ({
          user: m.user,
          role: m.role || "Team Member",
          isOwner: false,
          assignedTasksCount: countMap[String(m.user?._id || m.user)] || 0,
          joinedAt: m.joinedAt,
        })),
      ];

      return res.status(200).json({
        message: "Workspace team fetched",
        team: teamRoster,
        teamSize: project.teamSize,
        memberCount: teamRoster.length,
        isOwner,
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
);

// ─── 3. WORKSPACE GROUP CHAT ───────────────────────────────────────────
workspaceRouter.get(
  "/workspace/:projectId/chat/messages",
  userAuth,
  verifyWorkspaceAccess,
  async (req, res) => {
    try {
      const { projectId } = req.params;
      const limit = parseInt(req.query.limit) || 100;

      const messages = await ProjectGroupChat.find({ project: projectId })
        .populate("sender", "firstName lastName photoUrl")
        .sort({ createdAt: 1 })
        .limit(limit);

      return res.status(200).json({ message: "Messages fetched", messages });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
);

workspaceRouter.post(
  "/workspace/:projectId/chat/messages",
  userAuth,
  verifyWorkspaceAccess,
  async (req, res) => {
    try {
      const { projectId } = req.params;
      const { message, attachment } = req.body;

      if (!message && !attachment) {
        return res.status(400).json({ message: "Message or attachment is required" });
      }

      const chatMessage = await ProjectGroupChat.create({
        project: projectId,
        sender: req.user._id,
        message: message || "",
        attachment: attachment || null,
      });

      const populated = await chatMessage.populate(
        "sender",
        "firstName lastName photoUrl"
      );

      emitToProject(projectId, "project:message:receive", populated);

      return res.status(201).json({ message: "Message sent", chatMessage: populated });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
);

workspaceRouter.post(
  "/workspace/:projectId/chat/upload",
  userAuth,
  verifyWorkspaceAccess,
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const fileName = `${Date.now()}-${path.basename(req.file.originalname)}`;
      const uploaded = await uploadImage(req.file.buffer, fileName);

      if (uploaded?.error) {
        return res.status(500).json({ message: uploaded.message });
      }

      return res.status(201).json({
        attachment: {
          url: uploaded.url,
          name: req.file.originalname,
          type: req.file.mimetype,
          size: req.file.size,
        },
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
);

// ─── 4. WORKSPACE TASKS (KANBAN) ───────────────────────────────────────
workspaceRouter.get(
  "/workspace/:projectId/tasks",
  userAuth,
  verifyWorkspaceAccess,
  async (req, res) => {
    try {
      const { projectId } = req.params;
      const { status, priority, assignedTo, search } = req.query;

      const filter = { project: projectId };

      if (status) filter.status = status;
      if (priority) filter.priority = priority;
      if (assignedTo) filter.assignedTo = assignedTo;
      if (search) {
        filter.$or = [
          { title: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
          { tags: { $in: [new RegExp(search, "i")] } },
        ];
      }

      const tasks = await ProjectTask.find(filter)
        .populate("assignedTo", "firstName lastName photoUrl skills")
        .populate("assignedBy", "firstName lastName photoUrl")
        .populate("comments.sender", "firstName lastName photoUrl")
        .sort({ updatedAt: -1 });

      return res.status(200).json({ message: "Tasks fetched", tasks });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
);

workspaceRouter.post(
  "/workspace/:projectId/tasks",
  userAuth,
  verifyWorkspaceAccess,
  async (req, res) => {
    try {
      const { project } = req;
      const { title, description, assignedTo, priority, status, dueDate, tags } = req.body;

      if (!title || title.trim().length < 2) {
        return res.status(400).json({ message: "Task title must be at least 2 characters long" });
      }

      let validAssignee = null;
      if (assignedTo) {
        const ownerId = String(project.owner?._id || project.owner);
        const isOwner = ownerId === String(assignedTo);
        const isMember = (project.members || []).some(
          (m) => String(m.user?._id || m.user) === String(assignedTo)
        );

        if (!isOwner && !isMember) {
          return res.status(400).json({
            message: "Assignee must be an active member or owner of this project team.",
          });
        }
        validAssignee = assignedTo;
      }

      // Guard against accidental double-submission creating duplicate tasks within 5 seconds
      const recentCutoff = new Date(Date.now() - 5000);
      const duplicateTask = await ProjectTask.findOne({
        project: project._id,
        title: title.trim(),
        assignedBy: req.user._id,
        assignedTo: validAssignee || null,
        createdAt: { $gte: recentCutoff },
      }).populate([
        { path: "assignedTo", select: "firstName lastName photoUrl skills" },
        { path: "assignedBy", select: "firstName lastName photoUrl" },
      ]);

      if (duplicateTask) {
        return res.status(200).json({ message: "Task created successfully", task: duplicateTask });
      }

      const task = await ProjectTask.create({
        project: project._id,
        title: title.trim(),
        description: description?.trim() || "",
        assignedTo: validAssignee,
        assignedBy: req.user._id,
        priority: priority || "Medium",
        status: status || "To Do",
        dueDate: dueDate ? new Date(dueDate) : null,
        tags: Array.isArray(tags) ? tags : [],
      });

      const populated = await task.populate([
        { path: "assignedTo", select: "firstName lastName photoUrl skills" },
        { path: "assignedBy", select: "firstName lastName photoUrl" },
      ]);

      // Real-time broadcast to room
      emitToProject(project._id, "task:created", populated);

      // Notify assignee if assigned to someone else
      if (validAssignee && String(validAssignee) !== String(req.user._id)) {
        await Notification.create({
          recipient: validAssignee,
          sender: req.user._id,
          type: "TASK_ASSIGNED",
          project: project._id,
          task: task._id,
          message: `${req.user.firstName} assigned you a new task: "${task.title}"`,
        });

        const io = getIO();
        if (io) {
          io.to(String(validAssignee)).emit("task:assigned", {
            task: populated,
            projectTitle: project.title,
          });
        }
      }

      return res.status(201).json({ message: "Task created successfully", task: populated });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
);

workspaceRouter.get(
  "/workspace/:projectId/tasks/:taskId",
  userAuth,
  verifyWorkspaceAccess,
  async (req, res) => {
    try {
      const { taskId } = req.params;
      const task = await ProjectTask.findById(taskId)
        .populate("assignedTo", "firstName lastName photoUrl skills")
        .populate("assignedBy", "firstName lastName photoUrl")
        .populate("comments.sender", "firstName lastName photoUrl");

      if (!task) return res.status(404).json({ message: "Task not found" });

      return res.status(200).json({ message: "Task details fetched", task });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
);

workspaceRouter.patch(
  "/workspace/:projectId/tasks/:taskId",
  userAuth,
  verifyWorkspaceAccess,
  async (req, res) => {
    try {
      const { project, isOwner } = req;
      const { taskId } = req.params;

      const task = await ProjectTask.findById(taskId);
      if (!task) return res.status(404).json({ message: "Task not found" });

      const userId = String(req.user._id);
      const isAssignee = String(task.assignedTo) === userId;

      // Only owner, creator, or assignee can edit
      if (!isOwner && String(task.assignedBy) !== userId && !isAssignee) {
        return res.status(403).json({ message: "Not authorized to edit this task" });
      }

      const { title, description, assignedTo, priority, status, dueDate, tags } = req.body;

      if (title !== undefined) {
        if (!isOwner && String(task.assignedBy) !== userId) {
          return res.status(403).json({ message: "Only project owner or creator can change task title" });
        }
        task.title = title.trim();
      }

      if (description !== undefined) task.description = description.trim();
      if (status !== undefined) task.status = status;
      if (priority !== undefined) task.priority = priority;
      if (dueDate !== undefined) task.dueDate = dueDate ? new Date(dueDate) : null;
      if (tags !== undefined) task.tags = Array.isArray(tags) ? tags : [];

      // Reassignment handling
      let previousAssignee = task.assignedTo;
      if (assignedTo !== undefined) {
        if (!isOwner && String(task.assignedBy) !== userId) {
          return res.status(403).json({ message: "Only project owner or creator can reassign tasks" });
        }

        if (assignedTo) {
          const ownerId = String(project.owner?._id || project.owner);
          const isOwnerAssignee = ownerId === String(assignedTo);
          const isMemberAssignee = (project.members || []).some(
            (m) => String(m.user?._id || m.user) === String(assignedTo)
          );

          if (!isOwnerAssignee && !isMemberAssignee) {
            return res.status(400).json({
              message: "Assignee must be an active member or owner of this project team.",
            });
          }
          task.assignedTo = assignedTo;
        } else {
          task.assignedTo = null;
        }
      }

      await task.save();

      const populated = await task.populate([
        { path: "assignedTo", select: "firstName lastName photoUrl skills" },
        { path: "assignedBy", select: "firstName lastName photoUrl" },
        { path: "comments.sender", select: "firstName lastName photoUrl" },
      ]);

      emitToProject(project._id, "task:updated", populated);

      // Notify new assignee if reassigned
      if (
        task.assignedTo &&
        String(task.assignedTo._id || task.assignedTo) !== String(previousAssignee) &&
        String(task.assignedTo._id || task.assignedTo) !== userId
      ) {
        await Notification.create({
          recipient: task.assignedTo,
          sender: req.user._id,
          type: "TASK_REASSIGNED",
          project: project._id,
          task: task._id,
          message: `${req.user.firstName} reassigned task to you: "${task.title}"`,
        });
      }

      return res.status(200).json({ message: "Task updated successfully", task: populated });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
);

workspaceRouter.patch(
  "/workspace/:projectId/tasks/:taskId/status",
  userAuth,
  verifyWorkspaceAccess,
  async (req, res) => {
    try {
      const { project, isOwner } = req;
      const { taskId } = req.params;
      const { status } = req.body;

      if (!status || !["To Do", "In Progress", "In Review", "Completed"].includes(status)) {
        return res.status(400).json({ message: "Invalid status value" });
      }

      const task = await ProjectTask.findById(taskId);
      if (!task) return res.status(404).json({ message: "Task not found" });

      const userId = String(req.user._id);
      const isAssignee = String(task.assignedTo) === userId;
      const isCreator = String(task.assignedBy) === userId;

      if (!isOwner && !isAssignee && !isCreator) {
        return res.status(403).json({ message: "Not authorized to change this task's status" });
      }

      task.status = status;
      await task.save();

      const populated = await task.populate([
        { path: "assignedTo", select: "firstName lastName photoUrl skills" },
        { path: "assignedBy", select: "firstName lastName photoUrl" },
      ]);

      emitToProject(project._id, "task:status:updated", {
        taskId: task._id,
        status: task.status,
        task: populated,
      });

      return res.status(200).json({ message: "Task status updated", task: populated });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
);

workspaceRouter.delete(
  "/workspace/:projectId/tasks/:taskId",
  userAuth,
  verifyWorkspaceAccess,
  async (req, res) => {
    try {
      const { project, isOwner } = req;
      const { taskId } = req.params;

      const task = await ProjectTask.findById(taskId);
      if (!task) return res.status(404).json({ message: "Task not found" });

      const userId = String(req.user._id);
      if (!isOwner && String(task.assignedBy) !== userId) {
        return res.status(403).json({ message: "Only the project owner or creator can delete this task" });
      }

      await ProjectTask.findByIdAndDelete(taskId);

      emitToProject(project._id, "task:deleted", { taskId });

      return res.status(200).json({ message: "Task deleted successfully" });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
);

// ─── 5. TASK COMMENTS ──────────────────────────────────────────────────
workspaceRouter.post(
  "/workspace/:projectId/tasks/:taskId/comments",
  userAuth,
  verifyWorkspaceAccess,
  async (req, res) => {
    try {
      const { project } = req;
      const { taskId } = req.params;
      const { text } = req.body;

      if (!text || text.trim().length === 0) {
        return res.status(400).json({ message: "Comment text cannot be empty" });
      }

      const task = await ProjectTask.findById(taskId);
      if (!task) return res.status(404).json({ message: "Task not found" });

      const newComment = {
        sender: req.user._id,
        text: text.trim(),
        createdAt: new Date(),
      };

      task.comments.push(newComment);
      await task.save();

      const populated = await ProjectTask.findById(taskId).populate(
        "comments.sender",
        "firstName lastName photoUrl"
      );

      const savedComment = populated.comments[populated.comments.length - 1];

      emitToProject(project._id, "task:comment:new", {
        taskId,
        comment: savedComment,
      });

      // Notify task assignee if different
      if (task.assignedTo && String(task.assignedTo) !== String(req.user._id)) {
        await Notification.create({
          recipient: task.assignedTo,
          sender: req.user._id,
          type: "TASK_COMMENT",
          project: project._id,
          task: task._id,
          message: `${req.user.firstName} commented on your task: "${task.title}"`,
        });
      }

      return res.status(201).json({
        message: "Comment added successfully",
        comment: savedComment,
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
);

// ─── 6. GLOBAL MY TASKS (AGGREGATED ACROSS ALL PROJECTS) ───────────────
workspaceRouter.get("/tasks/my", userAuth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { status, priority, overdue, search } = req.query;

    const filter = { assignedTo: userId };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    if (overdue === "true") {
      filter.dueDate = { $lt: new Date() };
      filter.status = { $ne: "Completed" };
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } },
      ];
    }

    const tasks = await ProjectTask.find(filter)
      .populate("project", "title coverImage category projectStatus owner")
      .populate("assignedBy", "firstName lastName photoUrl")
      .sort({ dueDate: 1, updatedAt: -1 });

    return res.status(200).json({ message: "My tasks fetched", tasks });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = workspaceRouter;
