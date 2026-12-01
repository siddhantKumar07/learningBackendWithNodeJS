const socket = require("socket.io");
const crypto = require("crypto");
const chatModel = require("../model/chat");
const User = require("../model/user");
const Project = require("../model/project");
const ProjectGroupChat = require("../model/projectGroupChat");
const Notification = require("../model/notification");

let _io = null;

const emitToProject = (projectId, event, data) => {
  if (_io) {
    _io.to(`project_${projectId}`).emit(event, data);
  }
};

const isAllowedOrigin = (origin) => {
  if (!origin) return true;
  const clean = origin.replace(/\/$/, "");
  if (
    clean === "http://localhost:5173" ||
    clean === "http://localhost:3000" ||
    clean.includes("vercel.app") ||
    clean.includes("onrender.com")
  ) {
    return true;
  }
  return true;
};

const createRoomId = (senderId, receiverId) =>
  crypto
    .createHash("sha256")
    .update([String(senderId), String(receiverId)].sort().join("_"))
    .digest("hex");

const intializeSocket = (server) => {
  const io = socket(server, {
    cors: {
      origin: (origin, callback) => callback(null, true),
      credentials: true,
      methods: ["GET", "POST"],
    },
    transports: ["polling", "websocket"],
    allowEIO3: true,
  });

  _io = io;

  // userId -> connected socket IDs
  const onlineUsers = new Map();

  const broadcastPresence = () => {
    io.emit("presence:update", Array.from(onlineUsers.keys()));
  };

  io.on("connection", (socket) => {
    // Immediately send online users to newly connected socket
    socket.emit("presence:update", Array.from(onlineUsers.keys()));
    socket.on("registerPresence", (userId) => {
      const nextUserId = String(userId);
      if (socket.userId && socket.userId !== nextUserId) {
        socket.leave(socket.userId);
        const prevSockets = onlineUsers.get(socket.userId);
        if (prevSockets) {
          prevSockets.delete(socket.id);
          if (prevSockets.size === 0) onlineUsers.delete(socket.userId);
        }
      }
      socket.userId = nextUserId;
      socket.join(nextUserId);

      const userSockets = onlineUsers.get(socket.userId) || new Set();
      userSockets.add(socket.id);
      onlineUsers.set(socket.userId, userSockets);

      broadcastPresence();
    });

    socket.on("joinChat", ({ senderId, receiverId }) => {
      const roomId = createRoomId(senderId, receiverId);
      socket.join(roomId);
    });

    socket.on("typing", ({ senderId, receiverId }) => {
      if (!senderId || !receiverId) return;
      const roomId = createRoomId(senderId, receiverId);
      socket.to(roomId).emit("userTyping", { senderId: String(senderId) });
      io.to(String(receiverId)).emit("userTypingNotification", {
        senderId: String(senderId),
        isTyping: true,
      });
    });

    socket.on("stopTyping", ({ senderId, receiverId }) => {
      if (!senderId || !receiverId) return;
      const roomId = createRoomId(senderId, receiverId);
      socket.to(roomId).emit("userStoppedTyping", { senderId: String(senderId) });
      io.to(String(receiverId)).emit("userTypingNotification", {
        senderId: String(senderId),
        isTyping: false,
      });
    });

    socket.on(
      "sendMessage",
      async ({
        senderName,
        senderId,
        receiverId,
        receiverName,
        senderPhotoUrl,
        message,
        attachment,
      }) => {
        const sender = await User.findById(senderId).select("photoUrl");

        const notification = {
          senderId: String(senderId),
          senderName,
          senderPhotoUrl: senderPhotoUrl || sender?.photoUrl || "",
          receiverId: String(receiverId),
          receiverName,
          message: message || "",
          attachment: attachment || null,
          timestamp: new Date().toISOString(),
        };

        const roomId = createRoomId(senderId, receiverId);

        try {
          const messageData = {
            senderId,
            message: message || "",
            attachment: attachment || null,
          };

          const chat = await chatModel.findOne({
            participants: { $all: [senderId, receiverId] },
          });

          if (chat) {
            chat.messages.push(messageData);
            await chat.save();
          } else {
            await chatModel.create({
              participants: [senderId, receiverId],
              messages: [messageData],
            });
          }

          io.to(roomId).emit("receiveMessage", notification);
          io.to(String(receiverId)).emit("newMessageNotification", notification);
        } catch (error) {
          console.error("Message save error:", error);
        }
      },
    );

    // ─── PROJECT WORKSPACE SOCKET EVENTS ──────────────────────────────────
    socket.on("project:join", async ({ projectId, userId }) => {
      try {
        if (!projectId || !userId) return;
        const project = await Project.findById(projectId).select("owner members");
        if (!project) return;

        const isOwner = String(project.owner) === String(userId);
        const isMember = project.members.some((m) => String(m.user) === String(userId));
        if (!isOwner && !isMember) return;

        socket.join(`project_${projectId}`);
        io.to(`project_${projectId}`).emit("project:member:presence", {
          projectId,
          userId: String(userId),
          online: true,
        });
      } catch (err) {
        console.error("project:join error:", err);
      }
    });

    socket.on("project:leave", ({ projectId }) => {
      if (projectId) {
        socket.leave(`project_${projectId}`);
      }
    });

    socket.on("project:message:send", async ({ projectId, senderId, message, attachment }) => {
      try {
        if (!projectId || !senderId) return;

        const project = await Project.findById(projectId).select("owner members title");
        if (!project) return;

        const isOwner = String(project.owner) === String(senderId);
        const isMember = project.members.some((m) => String(m.user) === String(senderId));
        if (!isOwner && !isMember) return;

        const sender = await User.findById(senderId).select("firstName lastName photoUrl");
        if (!sender) return;

        const chatMessage = await ProjectGroupChat.create({
          project: projectId,
          sender: senderId,
          message: message || "",
          attachment: attachment || null,
        });

        const payload = {
          _id: chatMessage._id,
          project: projectId,
          sender: {
            _id: sender._id,
            firstName: sender.firstName,
            lastName: sender.lastName,
            photoUrl: sender.photoUrl,
          },
          message: chatMessage.message,
          attachment: chatMessage.attachment,
          createdAt: chatMessage.createdAt,
        };

        io.to(`project_${projectId}`).emit("project:message:receive", payload);

        // ── Notify every team member personally (except the sender) ──────────
        // Each connected user joins a room keyed by their userId (see registerPresence).
        // We emit workspace:newMessage to that personal room and persist a Notification.
        const allMemberIds = [
          String(project.owner?._id || project.owner),
          ...project.members.map((m) => String(m.user?._id || m.user)),
        ].filter((id, index, arr) => id && id !== String(senderId) && arr.indexOf(id) === index);

        const notifText = `${sender.firstName} in #${project.title}: ${chatMessage.message || (chatMessage.attachment ? "Sent an attachment" : "New message")}`.substring(0, 300);

        for (const memberId of allMemberIds) {
          let notifDoc = null;
          try {
            notifDoc = await Notification.create({
              recipient: memberId,
              sender: senderId,
              type: "WORKSPACE_MESSAGE",
              project: projectId,
              message: notifText,
            });
          } catch (nErr) {
            console.error("Failed to persist workspace notification:", nErr.message);
          }

          io.to(memberId).emit("workspace:newMessage", {
            notification: notifDoc
              ? {
                  _id: notifDoc._id,
                  recipient: memberId,
                  sender: {
                    _id: sender._id,
                    firstName: sender.firstName,
                    lastName: sender.lastName,
                    photoUrl: sender.photoUrl,
                  },
                  type: "WORKSPACE_MESSAGE",
                  project: {
                    _id: project._id,
                    title: project.title,
                  },
                  message: notifDoc.message,
                  read: false,
                  createdAt: notifDoc.createdAt,
                }
              : null,
            projectId: String(projectId),
            projectTitle: project.title,
            senderName: `${sender.firstName} ${sender.lastName || ""}`.trim(),
            senderPhoto: sender.photoUrl || "",
            message: chatMessage.message || (chatMessage.attachment ? "📎 Attachment" : ""),
            messageId: String(chatMessage._id),
          });
        }
      } catch (err) {
        console.error("project:message:send error:", err);
      }
    });

    socket.on("project:typing", ({ projectId, user }) => {
      if (projectId) {
        socket.to(`project_${projectId}`).emit("project:typing", { projectId, user });
      }
    });

    socket.on("project:typing:stop", ({ projectId, user }) => {
      if (projectId) {
        socket.to(`project_${projectId}`).emit("project:typing:stop", { projectId, user });
      }
    });

    socket.on("disconnect", () => {
      if (!socket.userId) return;

      const userSockets = onlineUsers.get(socket.userId);

      if (!userSockets) return;

      userSockets.delete(socket.id);

      if (userSockets.size === 0) {
        onlineUsers.delete(socket.userId);
      }

      broadcastPresence();
    });
  });
};

module.exports = {
  intializeSocket,
  getIO: () => _io,
  emitToProject,
};
