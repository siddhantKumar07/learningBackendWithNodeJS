const express = require("express");
const multer = require("multer");
const { userAuth } = require("../middleware/auth");
const Project = require("../model/project");
const ProjectJoinRequest = require("../model/projectJoinRequest");
const Notification = require("../model/notification");
const User = require("../model/user");
const uploadImage = require("../service/storage.service");

const projectRouter = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only images are allowed for cover images"));
    }
    cb(null, true);
  },
});



const emitToUser = (userId, event, data) => {
  try {
    const { getIO } = require("../utils/socket");
    const io = getIO();
    if (io) io.to(String(userId)).emit(event, data);
  } catch (_) {}
};

const broadcastEvent = (event, data) => {
  try {
    const { getIO } = require("../utils/socket");
    const io = getIO();
    if (io) io.emit(event, data);
  } catch (_) {}
};

const buildCleanProject = async (projectDoc) => {
  await projectDoc.populate("owner", "firstName lastName photoUrl skills about");
  await projectDoc.populate("members.user", "firstName lastName photoUrl skills about");
  const cleanProject = projectDoc.toObject();
  const ownerId = String(cleanProject.owner?._id || cleanProject.owner);
  cleanProject.members = (cleanProject.members || []).filter(
    (m) => String(m.user?._id || m.user) !== ownerId
  );
  cleanProject.memberCount = 1 + cleanProject.members.length;
  cleanProject.pendingRequestCount = await ProjectJoinRequest.countDocuments({
    project: projectDoc._id,
    status: "pending",
  });
  return cleanProject;
};

const createNotification = async (data) => {
  try {
    return await Notification.create(data);
  } catch (err) {
    console.error("Notification creation failed:", err.message);
  }
};

// ─── BOOKMARKED (must come before /:projectId) ───────────────────────
projectRouter.get("/projects/bookmarked", userAuth, async (req, res) => {
  try {
    const projects = await Project.find({ bookmarks: req.user._id })
      .populate("owner", "firstName lastName photoUrl")
      .sort({ createdAt: -1 });
    return res.status(200).json({ message: "Bookmarked projects fetched", projects });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// ─── MY PROJECTS ──────────────────────────────────────────────────────
projectRouter.get("/projects/my", userAuth, async (req, res) => {
  try {
    const projects = await Project.find({ owner: req.user._id })
      .populate("members.user", "firstName lastName photoUrl skills")
      .sort({ createdAt: -1 });

    const projectsWithCounts = await Promise.all(
      projects.map(async (p) => {
        const obj = p.toObject();
        obj.members = (obj.members || []).filter(
          (m) => String(m.user?._id || m.user) !== String(p.owner)
        );
        const pendingRequestCount = await ProjectJoinRequest.countDocuments({
          project: p._id,
          status: "pending",
        });
        return { ...obj, pendingRequestCount };
      })
    );

    return res.status(200).json({ message: "My projects fetched", projects: projectsWithCounts });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// ─── JOINED PROJECTS ──────────────────────────────────────────────────
projectRouter.get("/projects/joined", userAuth, async (req, res) => {
  try {
    const userId = req.user._id;

    // Self-healing: ensure any project where applicant was accepted includes them in members
    const acceptedRequests = await ProjectJoinRequest.find({
      applicant: userId,
      status: "accepted",
    }).select("project requestedRole createdAt updatedAt");

    for (const ar of acceptedRequests) {
      if (ar.project) {
        await Project.updateOne(
          {
            _id: ar.project,
            "members.user": { $ne: userId },
            owner: { $ne: userId },
          },
          {
            $push: {
              members: {
                user: userId,
                role: ar.requestedRole || "Member",
                joinedAt: ar.updatedAt || ar.createdAt || new Date(),
              },
            },
          }
        );
      }
    }

    const projects = await Project.find({
      "members.user": userId,
      owner: { $ne: userId },
    })
      .populate("owner", "firstName lastName photoUrl")
      .populate("members.user", "firstName lastName photoUrl skills")
      .sort({ createdAt: -1 });

    return res.status(200).json({ message: "Joined projects fetched", projects });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// ─── MY JOIN REQUESTS ─────────────────────────────────────────────────
projectRouter.get("/projects/my-requests", userAuth, async (req, res) => {
  try {
    const requests = await ProjectJoinRequest.find({ applicant: req.user._id })
      .populate({
        path: "project",
        select: "title coverImage projectStatus owner",
        populate: { path: "owner", select: "firstName lastName photoUrl" },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({ message: "Join requests fetched", requests });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// ─── RECOMMENDED PROJECTS ─────────────────────────────────────────────
projectRouter.get("/projects/recommended", userAuth, async (req, res) => {
  try {
    const userSkills = (req.user.skills || []).map((s) => s.toLowerCase());

    const projects = await Project.find({
      lookingForCollaborators: true,
      owner: { $ne: req.user._id },
      "members.user": { $ne: req.user._id },
      projectStatus: { $ne: "Completed" },
    })
      .populate("owner", "firstName lastName photoUrl")
      .limit(50)
      .lean();

    const scored = projects
      .map((p) => {
        const techLower = (p.techStack || []).map((t) => t.toLowerCase().trim());
        const roleskills = (p.openRoles || []).flatMap((r) =>
          (r.requiredSkills || []).map((s) => s.toLowerCase().trim())
        );
        const allProjectSkills = [...new Set([...techLower, ...roleskills])];

        const skillMatches = userSkills.filter((s) => allProjectSkills.includes(s)).length;
        const techMatches = userSkills.filter((s) => techLower.includes(s)).length;
        const hasOpenRoles = (p.openRoles || []).some((r) => r.openings > 0);

        // Require at least one matching skill to be recommended based on skills
        if (userSkills.length > 0 && skillMatches === 0) {
          return null;
        }

        const skillScore = userSkills.length > 0 ? (skillMatches / Math.max(userSkills.length, 1)) * 40 : 0;
        const techScore = techLower.length > 0 ? (techMatches / Math.max(techLower.length, 1)) * 30 : 0;
        const roleScore = hasOpenRoles ? 20 : 0;
        const score = skillScore + techScore + roleScore;

        return { ...p, score, skillMatches };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    return res.status(200).json({ message: "Recommended projects fetched", projects: scored });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// ─── NOTIFICATIONS ────────────────────────────────────────────────────
projectRouter.get("/notifications", userAuth, async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .populate("sender", "firstName lastName photoUrl")
      .populate("project", "title coverImage")
      .sort({ createdAt: -1 })
      .limit(30);

    const unreadCount = await Notification.countDocuments({
      recipient: req.user._id,
      read: false,
    });

    return res.status(200).json({ message: "Notifications fetched", notifications, unreadCount });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

projectRouter.patch("/notifications/read-all", userAuth, async (req, res) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, read: false }, { read: true });
    return res.status(200).json({ message: "All notifications marked as read" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

projectRouter.patch("/notifications/:notificationId/read", userAuth, async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.notificationId, recipient: req.user._id },
      { read: true },
      { new: true }
    );
    if (!notification) return res.status(404).json({ message: "Notification not found" });
    return res.status(200).json({ message: "Notification marked as read", notification });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// ─── CREATE PROJECT ───────────────────────────────────────────────────
projectRouter.post("/projects", userAuth, upload.single("coverImage"), async (req, res) => {
  try {
    const {
      title, description, category, techStack, tools,
      projectStatus, teamSize, lookingForCollaborators,
      openRoles, githubUrl, liveUrl, figmaUrl, additionalLinks,
    } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: "title, description, and category are required" });
    }

    const projectData = {
      owner: req.user._id,
      title: title.trim(),
      description: description.trim(),
      category,
      projectStatus: projectStatus || "Planning",
      teamSize: parseInt(teamSize) || 1,
      lookingForCollaborators: lookingForCollaborators !== "false" && lookingForCollaborators !== false,
      members: [],
    };

    // Parse JSON string fields if sent as form data
    if (techStack) projectData.techStack = typeof techStack === "string" ? JSON.parse(techStack) : techStack;
    if (tools) projectData.tools = typeof tools === "string" ? JSON.parse(tools) : tools;
    if (openRoles) projectData.openRoles = typeof openRoles === "string" ? JSON.parse(openRoles) : openRoles;
    if (additionalLinks) projectData.additionalLinks = typeof additionalLinks === "string" ? JSON.parse(additionalLinks) : additionalLinks;
    if (githubUrl) projectData.githubUrl = githubUrl;
    if (liveUrl) projectData.liveUrl = liveUrl;
    if (figmaUrl) projectData.figmaUrl = figmaUrl;

    if (req.file) {
      const result = await uploadImage(req.file.buffer, req.file.originalname);
      if (result.error) return res.status(500).json({ message: result.message });
      projectData.coverImage = result.url;
    } else if (req.body.coverImage && typeof req.body.coverImage === "string" && req.body.coverImage.trim()) {
      projectData.coverImage = req.body.coverImage.trim();
    }

    const project = await Project.create(projectData);
    return res.status(201).json({ message: "Project created successfully", project });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// ─── EXPLORE / LIST PROJECTS ──────────────────────────────────────────
projectRouter.get("/projects", userAuth, async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 12, 20);
    const skip = (page - 1) * limit;

    const filter = {};

    if (req.query.q) filter.$text = { $search: req.query.q };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.status) filter.projectStatus = req.query.status;
    if (req.query.lookingForCollaborators === "true") filter.lookingForCollaborators = true;
    if (req.query.tech) {
      const techs = Array.isArray(req.query.tech) ? req.query.tech : [req.query.tech];
      filter.techStack = { $in: techs };
    }
    if (req.query.role) {
      filter["openRoles.roleName"] = { $regex: new RegExp(req.query.role.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") };
    }

    let sortOption = { createdAt: -1 };
    if (req.query.sort === "updated") sortOption = { updatedAt: -1 };
    else if (req.query.sort === "openings") sortOption = { openRoles: -1 };

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .populate("owner", "firstName lastName photoUrl")
        .populate("members.user", "firstName lastName photoUrl")
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .lean(),
      Project.countDocuments(filter),
    ]);

    // Add isMember / isOwner flags and ensure members only contains non-owner collaborators
    const userId = String(req.user._id);
    const enriched = projects.map((p) => {
      const ownerId = String(p.owner._id || p.owner);
      const cleanMembers = (p.members || []).filter(
        (m) => String(m.user?._id ?? m.user) !== ownerId
      );
      return {
        ...p,
        members: cleanMembers,
        isOwner: ownerId === userId,
        isMember: p.members?.some((m) => String(m.user?._id ?? m.user) === userId),
      };
    });

    return res.status(200).json({ message: "Projects fetched", projects: enriched, total, page, limit });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// ─── GET SINGLE PROJECT ───────────────────────────────────────────────
projectRouter.get("/projects/:projectId", userAuth, async (req, res) => {
  try {
    let project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    // Self-healing sync: Ensure any accepted applicants are present in project.members
    const acceptedRequests = await ProjectJoinRequest.find({
      project: project._id,
      status: "accepted",
    });

    let syncNeeded = false;
    for (const ar of acceptedRequests) {
      const applicantId = String(ar.applicant);
      const isAlreadyMember = project.members.some(
        (m) => String(m.user?._id || m.user) === applicantId
      );
      if (!isAlreadyMember) {
        project.members.push({
          user: ar.applicant,
          role: ar.requestedRole || "Member",
          joinedAt: ar.updatedAt || ar.createdAt || new Date(),
        });
        syncNeeded = true;
      }
    }
    if (syncNeeded) {
      await project.save();
    }

    project = await Project.findById(req.params.projectId)
      .populate("owner", "firstName lastName photoUrl skills about")
      .populate("members.user", "firstName lastName photoUrl skills about");

    const userId = req.user._id;
    const isOwner = String(project.owner._id) === String(userId);
    const isMember = project.isMember(userId);

    let requestStatus = "none";
    if (!isOwner && !isMember) {
      const existing = await ProjectJoinRequest.findOne({
        project: project._id,
        applicant: userId,
      }).sort({ createdAt: -1 });
      if (existing) requestStatus = existing.status;
    } else if (isMember) {
      requestStatus = "accepted";
    }

    const isBookmarked = project.bookmarks?.some((b) => String(b) === String(userId));

    // Ensure members array only holds non-owner accepted team members
    const ownerId = String(project.owner._id || project.owner);
    const cleanProject = project.toObject();
    cleanProject.members = (cleanProject.members || []).filter(
      (m) => String(m.user?._id || m.user) !== ownerId
    );

    return res.status(200).json({
      message: "Project fetched",
      project: cleanProject,
      isOwner,
      isMember,
      requestStatus,
      isBookmarked: !!isBookmarked,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// ─── UPDATE PROJECT ───────────────────────────────────────────────────
projectRouter.patch("/projects/:projectId", userAuth, upload.single("coverImage"), async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (String(project.owner) !== String(req.user._id)) {
      return res.status(403).json({ message: "Only the project owner can edit this project" });
    }

    const allowedFields = [
      "title","description","category","techStack","tools","projectStatus",
      "teamSize","lookingForCollaborators","openRoles","githubUrl","liveUrl",
      "figmaUrl","additionalLinks",
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        let value = req.body[field];
        if (["techStack","tools","openRoles","additionalLinks"].includes(field) && typeof value === "string") {
          try { value = JSON.parse(value); } catch (_) {}
        }
        updates[field] = value;
      }
    }

    if (updates.teamSize !== undefined) {
      const newSize = parseInt(updates.teamSize);
      if (newSize < project.currentMemberCount()) {
        return res.status(400).json({
          message: `Team size cannot be reduced below current member count (${project.currentMemberCount()})`,
        });
      }
      updates.teamSize = newSize;
    }

    if (req.file) {
      const result = await uploadImage(req.file.buffer, req.file.originalname);
      if (result.error) return res.status(500).json({ message: result.message });
      updates.coverImage = result.url;
    }

    Object.assign(project, updates);
    await project.save({ runValidators: true });

    return res.status(200).json({ message: "Project updated successfully", project });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// ─── DELETE PROJECT ───────────────────────────────────────────────────
projectRouter.delete("/projects/:projectId", userAuth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (String(project.owner) !== String(req.user._id)) {
      return res.status(403).json({ message: "Only the project owner can delete this project" });
    }

    await Promise.all([
      ProjectJoinRequest.deleteMany({ project: project._id }),
      Notification.deleteMany({ project: project._id }),
      Project.findByIdAndDelete(project._id),
    ]);

    return res.status(200).json({ message: "Project deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// ─── BOOKMARK TOGGLE ──────────────────────────────────────────────────
projectRouter.post("/projects/:projectId/bookmark", userAuth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const userId = req.user._id;
    const alreadyBookmarked = project.bookmarks.some((b) => String(b) === String(userId));

    if (alreadyBookmarked) {
      project.bookmarks = project.bookmarks.filter((b) => String(b) !== String(userId));
    } else {
      project.bookmarks.push(userId);
    }

    await project.save();
    return res.status(200).json({ message: alreadyBookmarked ? "Bookmark removed" : "Project bookmarked", bookmarked: !alreadyBookmarked });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// ─── SUBMIT JOIN REQUEST ──────────────────────────────────────────────
projectRouter.post("/projects/:projectId/request", userAuth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const userId = req.user._id;

    if (String(project.owner) === String(userId)) {
      return res.status(400).json({ message: "You cannot request to join your own project" });
    }

    if (!project.lookingForCollaborators) {
      return res.status(400).json({ message: "This project is not accepting new members" });
    }

    if (project.isMember(userId)) {
      return res.status(409).json({ message: "You are already a member of this project" });
    }

    if (project.currentMemberCount() >= project.teamSize) {
      return res.status(400).json({ message: "This project team is already full" });
    }

    const { requestedRole, message, highlightedSkills } = req.body;
    if (!requestedRole || !message) {
      return res.status(400).json({ message: "requestedRole and message are required" });
    }

    // Check role exists and has openings
    const roleObj = project.openRoles.find(
      (r) => r.roleName.toLowerCase() === requestedRole.toLowerCase()
    );
    if (project.openRoles.length > 0 && !roleObj) {
      return res.status(400).json({ message: "The requested role does not exist in this project" });
    }
    if (roleObj && roleObj.openings <= 0) {
      return res.status(400).json({ message: "No openings for this role" });
    }

    // Check no active pending request
    const existing = await ProjectJoinRequest.findOne({
      project: project._id,
      applicant: userId,
      status: "pending",
    });
    if (existing) {
      return res.status(409).json({ message: "You already have a pending request for this project" });
    }

    // Upsert join request: updates previous canceled/rejected request or creates new pending request
    const joinRequest = await ProjectJoinRequest.findOneAndUpdate(
      { project: project._id, applicant: userId },
      {
        requestedRole,
        message,
        highlightedSkills: highlightedSkills || [],
        status: "pending",
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    // Create notification for owner
    const notif = await createNotification({
      recipient: project.owner,
      sender: userId,
      type: "PROJECT_JOIN_REQUEST",
      project: project._id,
      joinRequest: joinRequest._id,
      message: `${req.user.firstName} ${req.user.lastName || ""} wants to join your project "${project.title}"`,
    });

    // Real-time notification
    emitToUser(project.owner, "project:joinRequest", {
      notification: notif,
      projectId: String(project._id),
      projectTitle: project.title,
      applicantName: `${req.user.firstName} ${req.user.lastName || ""}`.trim(),
      applicantPhoto: req.user.photoUrl,
      requestId: String(joinRequest._id),
    });

    return res.status(201).json({ message: "Join request submitted successfully", request: joinRequest });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "You have already applied to this project" });
    }
    return res.status(500).json({ message: error.message });
  }
});

// ─── GET JOIN REQUESTS (owner only) ──────────────────────────────────
projectRouter.get("/projects/:projectId/requests", userAuth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId).select("owner");
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (String(project.owner) !== String(req.user._id)) {
      return res.status(403).json({ message: "Only the project owner can view requests" });
    }

    const requests = await ProjectJoinRequest.find({ project: req.params.projectId })
      .populate("applicant", "firstName lastName photoUrl skills about age gender")
      .sort({ createdAt: -1 });

    return res.status(200).json({ message: "Requests fetched", requests });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// ─── ACCEPT JOIN REQUEST ──────────────────────────────────────────────
projectRouter.patch("/projects/:projectId/requests/:requestId/accept", userAuth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (String(project.owner) !== String(req.user._id)) {
      return res.status(403).json({ message: "Only the project owner can accept requests" });
    }

    const joinRequest = await ProjectJoinRequest.findOne({
      _id: req.params.requestId,
      project: project._id,
      status: "pending",
    });
    if (!joinRequest) return res.status(404).json({ message: "Pending request not found" });

    // Re-validate capacity
    if (project.currentMemberCount() >= project.teamSize) {
      return res.status(400).json({ message: "Team is already at full capacity" });
    }

    // Check applicant not already a member
    if (project.isMember(joinRequest.applicant)) {
      return res.status(409).json({ message: "User is already a member" });
    }

    // Check role openings
    const roleIndex = project.openRoles.findIndex(
      (r) => r.roleName.toLowerCase() === joinRequest.requestedRole.toLowerCase()
    );
    if (roleIndex !== -1 && project.openRoles[roleIndex].openings <= 0) {
      return res.status(400).json({ message: "No openings remaining for this role" });
    }

    // Add member if not already in members
    const applicantId = String(joinRequest.applicant);
    const alreadyInMembers = project.members.some(
      (m) => String(m.user?._id || m.user) === applicantId
    );
    if (!alreadyInMembers) {
      project.members.push({
        user: joinRequest.applicant,
        role: joinRequest.requestedRole,
        joinedAt: new Date(),
      });
    }

    // Decrement role openings safely (never below 0)
    if (roleIndex !== -1 && project.openRoles[roleIndex].openings > 0) {
      project.openRoles[roleIndex].openings -= 1;
    }

    // Update request status
    joinRequest.status = "accepted";

    // Save project and request
    await project.save();
    await joinRequest.save();

    const cleanProject = await buildCleanProject(project);

    // Notify applicant
    const notif = await createNotification({
      recipient: joinRequest.applicant,
      sender: req.user._id,
      type: "PROJECT_REQUEST_ACCEPTED",
      project: project._id,
      joinRequest: joinRequest._id,
      message: `Your request to join "${project.title}" has been accepted!`,
    });

    emitToUser(joinRequest.applicant, "project:requestAccepted", {
      notification: notif,
      projectTitle: project.title,
      projectId: String(project._id),
      requestId: String(joinRequest._id),
      project: cleanProject,
    });

    broadcastEvent("project:updated", { project: cleanProject });

    return res.status(200).json({
      message: "Request accepted. User added to team.",
      project: cleanProject,
      joinRequest,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// ─── REJECT JOIN REQUEST ──────────────────────────────────────────────
projectRouter.patch("/projects/:projectId/requests/:requestId/reject", userAuth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId).select("owner title");
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (String(project.owner) !== String(req.user._id)) {
      return res.status(403).json({ message: "Only the project owner can reject requests" });
    }

    const joinRequest = await ProjectJoinRequest.findOne({
      _id: req.params.requestId,
      project: project._id,
      status: "pending",
    });
    if (!joinRequest) return res.status(404).json({ message: "Pending request not found" });

    joinRequest.status = "rejected";
    await joinRequest.save();

    const notif = await createNotification({
      recipient: joinRequest.applicant,
      sender: req.user._id,
      type: "PROJECT_REQUEST_REJECTED",
      project: project._id,
      joinRequest: joinRequest._id,
      message: `Your request to join "${project.title}" was not accepted.`,
    });

    emitToUser(joinRequest.applicant, "project:requestRejected", {
      notification: notif,
      projectTitle: project.title,
      projectId: String(project._id),
      requestId: String(joinRequest._id),
    });

    return res.status(200).json({ message: "Request rejected", joinRequest });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// ─── CANCEL JOIN REQUEST (applicant) ─────────────────────────────────
projectRouter.delete("/projects/:projectId/requests/:requestId", userAuth, async (req, res) => {
  try {
    const joinRequest = await ProjectJoinRequest.findOne({
      _id: req.params.requestId,
      applicant: req.user._id,
      status: "pending",
    });
    if (!joinRequest) return res.status(404).json({ message: "Pending request not found" });

    joinRequest.status = "canceled";
    await joinRequest.save();

    return res.status(200).json({ message: "Request canceled" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// ─── REMOVE MEMBER (owner) ────────────────────────────────────────────
projectRouter.delete("/projects/:projectId/members/:memberId", userAuth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (String(project.owner) !== String(req.user._id)) {
      return res.status(403).json({ message: "Only the project owner can remove members" });
    }

    const memberId = String(req.params.memberId);
    if (String(project.owner) === memberId) {
      return res.status(400).json({ message: "Cannot remove the project owner" });
    }

    const memberExists = project.members.some(
      (m) => String(m.user?._id || m.user) === memberId
    );
    if (!memberExists) return res.status(404).json({ message: "Member not found in project" });

    // Restore role opening if applicable
    const removedMember = project.members.find(
      (m) => String(m.user?._id || m.user) === memberId
    );
    if (removedMember && removedMember.role) {
      const roleIdx = project.openRoles.findIndex(
        (r) => r.roleName.toLowerCase() === removedMember.role.toLowerCase()
      );
      if (roleIdx !== -1) {
        project.openRoles[roleIdx].openings += 1;
      }
    }

    project.members = project.members.filter(
      (m) => String(m.user?._id || m.user) !== memberId
    );
    await project.save();

    // Mark ALL join requests for this applicant on this project as canceled (so they are not re-synced)
    await ProjectJoinRequest.updateMany(
      { project: project._id, applicant: memberId },
      { status: "canceled" }
    );

    const cleanProject = await buildCleanProject(project);

    await createNotification({
      recipient: memberId,
      sender: req.user._id,
      type: "PROJECT_MEMBER_REMOVED",
      project: project._id,
      message: `You have been removed from the project "${project.title}"`,
    });

    emitToUser(memberId, "project:memberRemoved", {
      projectTitle: project.title,
      projectId: String(project._id),
      project: cleanProject,
    });

    broadcastEvent("project:updated", { project: cleanProject });

    return res.status(200).json({ message: "Member removed successfully", project: cleanProject });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// ─── LEAVE PROJECT (member) ───────────────────────────────────────────
projectRouter.delete("/projects/:projectId/leave", userAuth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const userId = String(req.user._id);
    if (String(project.owner) === userId) {
      return res.status(400).json({ message: "Project owners cannot leave their own project. Delete it instead." });
    }

    const memberExists = project.members.some(
      (m) => String(m.user?._id || m.user) === userId
    );
    if (!memberExists) return res.status(404).json({ message: "You are not a member of this project" });

    // Restore role opening if applicable
    const leavingMember = project.members.find(
      (m) => String(m.user?._id || m.user) === userId
    );
    if (leavingMember && leavingMember.role) {
      const roleIdx = project.openRoles.findIndex(
        (r) => r.roleName.toLowerCase() === leavingMember.role.toLowerCase()
      );
      if (roleIdx !== -1) {
        project.openRoles[roleIdx].openings += 1;
      }
    }

    project.members = project.members.filter(
      (m) => String(m.user?._id || m.user) !== userId
    );
    await project.save();

    // Mark ALL join requests for this user on this project as canceled
    await ProjectJoinRequest.updateMany(
      { project: project._id, applicant: userId },
      { status: "canceled" }
    );

    const cleanProject = await buildCleanProject(project);
    broadcastEvent("project:updated", { project: cleanProject });

    return res.status(200).json({ message: "You have left the project", project: cleanProject });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = projectRouter;
