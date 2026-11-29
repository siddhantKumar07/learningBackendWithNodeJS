import React, { useEffect, useState, useRef, useCallback } from "react";
import { useOutletContext } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import {
  Send,
  Paperclip,
  Image as ImageIcon,
  FileText,
  Users,
  Smile,
  X,
  Clock,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import toast from "react-hot-toast";
import { base_url } from "../../utils/constants";
import { getSocket } from "../../utils/socketClient";
import { markChatRead } from "../../utils/unreadMessageSlice";

const WorkspaceChat = () => {
  const dispatch = useDispatch();
  const { project, onlineUserIds } = useOutletContext();
  const currentUser = useSelector((store) => store.user);

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedAttachment, setSelectedAttachment] = useState(null);
  const [typingUsers, setTypingUsers] = useState([]);
  const [showMembersDrawer, setShowMembersDrawer] = useState(false);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const scrollToBottom = (behavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  // Fetch initial group messages
  const fetchMessages = useCallback(async () => {
    try {
      const { data } = await axios.get(
        `${base_url}/workspace/${project._id}/chat/messages?limit=100`,
        { withCredentials: true }
      );
      setMessages(data.messages || []);
      setTimeout(() => scrollToBottom("auto"), 100);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load group messages");
    } finally {
      setLoading(false);
    }
  }, [project._id]);

  useEffect(() => {
    fetchMessages();
    if (project._id) {
      dispatch(markChatRead(`project_${project._id}`));
    }
  }, [fetchMessages, project._id, dispatch]);

  // Socket.IO event listeners for project group chat
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !project._id) return;

    dispatch(markChatRead(`project_${project._id}`));

    socket.emit("project:join", {
      projectId: project._id,
      userId: currentUser?._id,
    });

    const handleNewMessage = (newMsg) => {
      setMessages((prev) => {
        // Prevent duplicate appending if already in list
        if (prev.some((m) => m._id === newMsg._id)) return prev;
        return [...prev, newMsg];
      });
      dispatch(markChatRead(`project_${project._id}`));
      setTimeout(() => scrollToBottom("smooth"), 80);
    };

    const handleTyping = ({ projectId, user }) => {
      if (projectId === project._id && user?.userId !== currentUser?._id) {
        setTypingUsers((prev) => {
          if (!prev.includes(user.name)) return [...prev, user.name];
          return prev;
        });
      }
    };

    const handleStopTyping = ({ projectId, user }) => {
      if (projectId === project._id) {
        setTypingUsers((prev) => prev.filter((name) => name !== user.name));
      }
    };

    socket.on("project:message:receive", handleNewMessage);
    socket.on("project:typing", handleTyping);
    socket.on("project:typing:stop", handleStopTyping);

    return () => {
      socket.off("project:message:receive", handleNewMessage);
      socket.off("project:typing", handleTyping);
      socket.off("project:typing:stop", handleStopTyping);
    };
  }, [project._id, currentUser?._id, dispatch]);

  // Handle typing debounce
  const handleInputChange = (e) => {
    setInputText(e.target.value);

    const socket = getSocket();
    if (socket && project._id && currentUser?._id) {
      socket.emit("project:typing", {
        projectId: project._id,
        user: {
          userId: currentUser._id,
          name: `${currentUser.firstName} ${currentUser.lastName || ""}`.trim(),
        },
      });

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit("project:typing:stop", {
          projectId: project._id,
          user: {
            userId: currentUser._id,
            name: `${currentUser.firstName} ${currentUser.lastName || ""}`.trim(),
          },
        });
      }, 2000);
    }
  };

  // Handle file upload
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be under 5MB");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setIsUploading(true);
    try {
      const { data } = await axios.post(
        `${base_url}/workspace/${project._id}/chat/upload`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true,
        }
      );
      setSelectedAttachment(data.attachment);
      toast.success("Attachment ready to send");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to upload file");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Send message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed && !selectedAttachment) return;

    const socket = getSocket();

    // Optimistic payload
    const payload = {
      projectId: project._id,
      senderId: currentUser?._id,
      message: trimmed,
      attachment: selectedAttachment,
    };

    if (socket) {
      socket.emit("project:message:send", payload);
      socket.emit("project:typing:stop", {
        projectId: project._id,
        user: {
          userId: currentUser._id,
          name: `${currentUser.firstName} ${currentUser.lastName || ""}`.trim(),
        },
      });
    } else {
      // Fallback to HTTP POST
      try {
        await axios.post(
          `${base_url}/workspace/${project._id}/chat/messages`,
          { message: trimmed, attachment: selectedAttachment },
          { withCredentials: true }
        );
      } catch {
        toast.error("Failed to send message");
      }
    }

    setInputText("");
    setSelectedAttachment(null);
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  // All team members roster for drawer
  const allTeamMembers = [
    {
      user: project.owner,
      role: "Owner",
      isOwner: true,
    },
    ...(project.members || []).map((m) => ({
      user: m.user,
      role: m.role || "Member",
      isOwner: false,
    })),
  ];

  return (
    <div className="flex h-[calc(100vh-4rem)] w-full overflow-hidden">
      {/* ─── MAIN CHAT AREA ─────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col overflow-hidden bg-[#070b18]">
        {/* Chat Sub-Header */}
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-white/8 bg-[#090f23]/60 px-5">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <h2 className="text-xs font-bold text-white"># team-collaboration</h2>
            <span className="text-[11px] text-slate-500 hidden sm:inline">
              Private group channel for {project.title}
            </span>
          </div>

          <button
            onClick={() => setShowMembersDrawer(!showMembersDrawer)}
            className="flex items-center gap-1.5 rounded-xl border border-white/8 bg-white/5 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition"
          >
            <Users size={13} />
            <span>Members ({allTeamMembers.length})</span>
          </button>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center p-6 space-y-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-primary/10 text-primary border border-primary/20">
                <Users size={28} />
              </div>
              <h3 className="text-base font-bold text-white">
                Welcome to #{project.title} Team Chat!
              </h3>
              <p className="max-w-sm text-xs text-slate-400">
                This is the private channel for your team. Share updates, coordinate tasks,
                and brainstorm real-time with fellow collaborators.
              </p>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const sender = msg.sender || {};
              const isSelf = String(sender._id) === String(currentUser?._id);
              const prevMsg = messages[idx - 1];
              const isSameSender =
                prevMsg && String(prevMsg.sender?._id) === String(sender._id);

              return (
                <div
                  key={msg._id || idx}
                  className={`flex items-end gap-2.5 ${
                    isSelf ? "justify-end" : "justify-start"
                  } ${isSameSender ? "mt-1.5" : "mt-4"}`}
                >
                  {/* Left Avatar (for others) */}
                  {!isSelf && (
                    <div className="w-8 shrink-0 mb-0.5">
                      {!isSameSender ? (
                        <img
                          src={sender.photoUrl}
                          alt={sender.firstName}
                          className="h-8 w-8 rounded-full object-cover ring-1 ring-white/10"
                          onError={(e) => {
                            e.currentTarget.src =
                              "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                          }}
                        />
                      ) : (
                        <div className="h-8 w-8" />
                      )}
                    </div>
                  )}

                  {/* Message Bubble & Content */}
                  <div
                    className={`max-w-[80%] sm:max-w-xl flex flex-col ${
                      isSelf ? "items-end" : "items-start"
                    }`}
                  >
                    {!isSameSender && (
                      <div
                        className={`flex items-baseline gap-2 mb-1 px-1 ${
                          isSelf ? "justify-end" : "justify-start"
                        }`}
                      >
                        {!isSelf && (
                          <span className="text-xs font-bold text-slate-200 capitalize">
                            {sender.firstName} {sender.lastName}
                          </span>
                        )}
                        {isSelf && (
                          <span className="text-xs font-bold text-primary">
                            You
                          </span>
                        )}
                        <span className="text-[10px] text-slate-500">
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    )}

                    <div
                      className={`rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-sm break-words ${
                        isSelf
                          ? "rounded-tr-xs bg-primary text-white shadow-primary/20"
                          : "rounded-tl-xs bg-[#192238] border border-white/5 text-slate-200"
                      }`}
                    >
                      {msg.message && <p className="whitespace-pre-wrap">{msg.message}</p>}

                      {/* Attachment render */}
                      {msg.attachment && (
                        <div className="mt-2 rounded-xl overflow-hidden border border-white/10 bg-black/30 p-2">
                          {msg.attachment.type?.startsWith("image/") ? (
                            <a
                              href={msg.attachment.url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <img
                                src={msg.attachment.url}
                                alt={msg.attachment.name}
                                className="max-h-56 rounded-lg object-cover hover:opacity-95 transition"
                              />
                            </a>
                          ) : (
                            <a
                              href={msg.attachment.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`flex items-center gap-2 hover:underline ${
                                isSelf ? "text-white" : "text-primary"
                              }`}
                            >
                              <FileText size={16} />
                              <span className="truncate">{msg.attachment.name}</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Avatar (for self) */}
                  {isSelf && (
                    <div className="w-8 shrink-0 mb-0.5">
                      {!isSameSender ? (
                        <img
                          src={currentUser?.photoUrl || sender.photoUrl}
                          alt="You"
                          className="h-8 w-8 rounded-full object-cover ring-1 ring-primary/40"
                          onError={(e) => {
                            e.currentTarget.src =
                              "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                          }}
                        />
                      ) : (
                        <div className="h-8 w-8" />
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Typing indicator */}
        {typingUsers.length > 0 && (
          <div className="px-5 py-1 text-[11px] text-primary italic animate-pulse">
            {typingUsers.join(", ")} {typingUsers.length > 1 ? "are" : "is"} typing...
          </div>
        )}

        {/* Selected Attachment Preview in Input Bar */}
        {selectedAttachment && (
          <div className="mx-4 mb-2 flex items-center justify-between rounded-xl border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs">
            <div className="flex items-center gap-2 truncate">
              <Paperclip size={13} className="text-primary" />
              <span className="truncate text-white font-medium">
                {selectedAttachment.name}
              </span>
            </div>
            <button
              onClick={() => setSelectedAttachment(null)}
              className="text-slate-400 hover:text-white"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* Chat Input Bar */}
        <form
          onSubmit={handleSendMessage}
          className="border-t border-white/8 bg-[#090f23]/90 p-3 sm:p-4 flex items-center gap-2"
        >
          {/* File attachment button */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="rounded-2xl border border-white/10 bg-white/5 p-2.5 text-slate-400 hover:bg-white/10 hover:text-white transition disabled:opacity-50"
            title="Attach image or file"
          >
            {isUploading ? (
              <span className="loading loading-spinner loading-xs text-primary" />
            ) : (
              <Paperclip size={16} />
            )}
          </button>

          {/* Text input */}
          <input
            type="text"
            value={inputText}
            onChange={handleInputChange}
            placeholder={`Message #team-collaboration...`}
            className="flex-1 rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-primary focus:outline-none"
          />

          {/* Send button */}
          <button
            type="submit"
            disabled={!inputText.trim() && !selectedAttachment}
            className="flex items-center justify-center rounded-2xl bg-gradient-to-r from-primary to-secondary p-2.5 text-white shadow-lg shadow-primary/20 hover:opacity-95 transition disabled:opacity-40"
          >
            <Send size={16} />
          </button>
        </form>
      </div>

      {/* ─── RIGHT MEMBERS ROSTER DRAWER (DESKTOP / TOGGLE) ─────────────── */}
      {showMembersDrawer && (
        <aside className="w-64 shrink-0 border-l border-white/8 bg-[#090f23] p-4 flex flex-col space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/8">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Team Channel Members
            </h3>
            <button
              onClick={() => setShowMembersDrawer(false)}
              className="text-slate-400 hover:text-white"
            >
              <X size={14} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5">
            {allTeamMembers.map((m, idx) => {
              const u = m.user || {};
              const uId = String(u._id || u);
              const isOnline = onlineUserIds.includes(uId);

              return (
                <div key={idx} className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-white/5 transition">
                  <div className="relative">
                    <img
                      src={u.photoUrl}
                      alt={u.firstName}
                      className="h-8 w-8 rounded-full object-cover ring-1 ring-white/10"
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                      }}
                    />
                    <span
                      className={`absolute bottom-0 right-0 h-2 w-2 rounded-full ring-1 ring-[#090f23] ${
                        isOnline ? "bg-green-500" : "bg-slate-600"
                      }`}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-white capitalize">
                      {u.firstName} {u.lastName}
                    </p>
                    <span className="text-[10px] text-slate-400">
                      {m.role || "Member"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      )}
    </div>
  );
};

export default WorkspaceChat;
