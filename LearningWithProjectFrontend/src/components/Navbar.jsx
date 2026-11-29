import React, { useMemo, useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import {
  Bell,
  ChevronDown,
  Clock3,
  Heart,
  LogOut,
  MessageCircle,
  Search,
  User,
  X,
  Layers,
  FolderKanban,
  ListTodo,
  Check,
} from "lucide-react";
import { base_url } from "../utils/constants.js";
import { removeUser } from "../utils/userSlice.js";
import { clearFeed } from "../utils/feedSlice.js";
import {
  clearAllUsers,
  updateUserConnectionStatus,
} from "../utils/allUsersSlice.js";
import {
  createConnection,
  startPresence,
} from "../utils/socketClient";
import { addUnreadMessage } from "../utils/unreadMessageSlice.js";
import { updateChatPreview } from "../utils/chatPreviewSlice.js";
import {
  setNotifications,
  addNotification,
  markAllRead,
  clearNotifications,
} from "../utils/notificationSlice.js";
import toast from "react-hot-toast";

const showMessageToast = (navigate, message, senderId) => {
  toast.custom(
    (toastItem) => (
      <button
        type="button"
        onClick={() => {
          toast.dismiss(toastItem.id);
          navigate(`/chat/${senderId}`);
        }}
        className={`flex w-[350px] items-center gap-3 rounded-2xl border border-white/10 bg-[#151e34] p-3 text-left shadow-2xl shadow-black/40 transition ${
          toastItem.visible
            ? "animate-in slide-in-from-right-5"
            : "animate-out fade-out"
        }`}
      >
        <img
          src={message.senderPhotoUrl || "/default-avatar.png"}
          alt=""
          onError={(event) => {
            event.currentTarget.src = "/default-avatar.png";
          }}
          className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-primary/40"
        />

        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2">
            <strong className="truncate text-sm text-white">
              {message.senderName || "New message"}
            </strong>
            <span className="text-[10px] text-slate-500">now</span>
          </span>
          <span className="mt-1 block truncate text-xs text-slate-400">
            {message.message || "Sent an attachment"}
          </span>
        </span>

        <span
          onClick={(event) => {
            event.stopPropagation();
            toast.dismiss(toastItem.id);
          }}
          className="rounded-lg p-1 text-slate-500 hover:bg-white/10 hover:text-white"
        >
          <X size={16} />
        </span>
      </button>
    ),
    {
      id: `message-${senderId}-${message.timestamp}`,
      duration: 5000,
      position: "top-right",
    },
  );
};

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const loggedInData = useSelector((store) => store.user);
  const [open, setOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [requestingUserId, setRequestingUserId] = useState(null);
  const allUsers = useSelector((store) => store.allUsers);
  const unread = useSelector((store) => store.unread || {});
  const notifications = useSelector((store) => store.notifications?.items || []);
  const notifUnreadCount = useSelector((store) => store.notifications?.unreadCount || 0);
  const unreadTotal = Object.values(unread).reduce(
    (total, count) => total + count,
    0,
  );

  useEffect(() => {
    if (!loggedInData?._id) return;

    const fetchNotifications = async () => {
      try {
        const { data } = await axios.get(`${base_url}/notifications`, {
          withCredentials: true,
        });
        dispatch(setNotifications(data));
      } catch (err) {
        console.error("Failed to fetch notifications:", err.message);
      }
    };

    fetchNotifications();
  }, [loggedInData?._id, dispatch]);

  useEffect(() => {
    if (!loggedInData?._id) return;

    startPresence(String(loggedInData._id));

    const notificationSocket = createConnection();

    notificationSocket.emit(
      "registerPresence",
      String(loggedInData._id),
    );

    const handleNotification = (message) => {
      const senderId = String(message.senderId);
      const currentChatId = window.location.pathname.split("/")[2];

      dispatch(
        updateChatPreview({
          ...message,
          senderId,
          timestamp: message.timestamp || new Date().toISOString(),
        }),
      );

      if (currentChatId !== senderId) {
        dispatch(addUnreadMessage({ ...message, senderId }));
        showMessageToast(navigate, message, senderId);
      }
    };

    const handleProjectJoinRequest = (data) => {
      if (data.notification) {
        dispatch(addNotification(data.notification));
      }
      toast.custom(() => (
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#151e34] p-3 text-white shadow-2xl">
          <span className="flex h-2 w-2 rounded-full bg-primary" />
          <div className="text-xs">
            <p className="font-bold">{data.applicantName} requested to join</p>
            <p className="text-slate-400">{data.projectTitle}</p>
          </div>
        </div>
      ), { duration: 5000 });
    };

    const handleProjectRequestAccepted = (data) => {
      if (data.notification) {
        dispatch(addNotification(data.notification));
      }
      toast.success(`You were accepted into "${data.projectTitle}"!`, { duration: 5000 });
    };

    const handleProjectRequestRejected = (data) => {
      if (data.notification) {
        dispatch(addNotification(data.notification));
      }
      toast.error(`Your request to join "${data.projectTitle}" was not accepted.`, { duration: 5000 });
    };

    const handleWorkspaceMessage = (data) => {
      // Only show notification if the user is NOT currently viewing that project's chat
      const currentPath = window.location.pathname;
      const inThatChat =
        currentPath.includes(`/workspace/chat`) &&
        currentPath.includes(data.projectId);
      if (!inThatChat) {
        if (data.notification) {
          dispatch(addNotification(data.notification));
        }
        dispatch(
          addUnreadMessage({
            senderId: `project_${data.projectId}`,
            message: data.message,
          }),
        );
        toast.custom(
          (t) => (
            <div
              onClick={() => {
                toast.dismiss(t.id);
                navigate(`/projects/${data.projectId}/workspace/chat`);
              }}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#151e34] p-3 text-white shadow-2xl cursor-pointer hover:border-primary/50 transition"
            >
              <img
                src={data.senderPhoto || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png"}
                alt={data.senderName}
                className="h-9 w-9 rounded-full object-cover ring-1 ring-primary/40 flex-shrink-0"
                onError={(e) => {
                  e.currentTarget.src =
                    "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                }}
              />
              <div className="text-xs min-w-0">
                <p className="font-bold text-white truncate">
                  {data.senderName}{" "}
                  <span className="text-primary font-normal">in #{data.projectTitle}</span>
                </p>
                <p className="text-slate-400 truncate max-w-48">{data.message}</p>
              </div>
            </div>
          ),
          { duration: 5000 },
        );
      }
    };

    notificationSocket.on("newMessageNotification", handleNotification);
    notificationSocket.on("project:joinRequest", handleProjectJoinRequest);
    notificationSocket.on("project:requestAccepted", handleProjectRequestAccepted);
    notificationSocket.on("project:requestRejected", handleProjectRequestRejected);
    notificationSocket.on("workspace:newMessage", handleWorkspaceMessage);

    return () => {
      notificationSocket.off("newMessageNotification", handleNotification);
      notificationSocket.off("project:joinRequest", handleProjectJoinRequest);
      notificationSocket.off("project:requestAccepted", handleProjectRequestAccepted);
      notificationSocket.off("project:requestRejected", handleProjectRequestRejected);
      notificationSocket.off("workspace:newMessage", handleWorkspaceMessage);
      notificationSocket.disconnect();
    };
  }, [loggedInData?._id, dispatch, navigate]);

  const handleLogOut = async () => {
    try {
      await axios.post(
        `${base_url}/logout`,
        {},
        { withCredentials: true },
      );
    } catch (error) {
      console.error(error);
    } finally {
      dispatch(removeUser());
      dispatch(clearFeed());
      dispatch(clearAllUsers());
      dispatch(clearNotifications());
      navigate("/login");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await axios.patch(`${base_url}/notifications/read-all`, {}, { withCredentials: true });
      dispatch(markAllRead());
    } catch (err) {
      console.error(err);
    }
  };

  const isDiscoverActive =
    location.pathname === "/" || location.pathname.startsWith("/profile");

  const isChatActive = location.pathname.startsWith("/chat");
  const searchResults = useMemo(() => {
    const normalizedTerm = searchTerm.trim().toLowerCase();

    if (!normalizedTerm) return [];

    return allUsers
      .filter((user) =>
        `${user.firstName} ${user.lastName || ""}`
          .toLowerCase()
          .includes(normalizedTerm) ||
        user.skills?.some((skill) =>
          skill.toLowerCase().includes(normalizedTerm),
        ),
      )
      .slice(0, 8);
  }, [allUsers, searchTerm]);

  const sendConnectionRequest = async (userId) => {
    setRequestingUserId(userId);

    try {
      await axios.post(
        `${base_url}/request/send/interested/${userId}`,
        {},
        { withCredentials: true },
      );
      dispatch(
        updateUserConnectionStatus({
          userId,
          status: "interested",
        }),
      );
      toast.success("Connection request sent");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to send request");
    } finally {
      setRequestingUserId(null);
    }
  };

  const navClass = (active) =>
    `flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
      active
        ? "bg-primary/15 text-primary"
        : "text-slate-300 hover:bg-white/10 hover:text-white"
    }`;

  if (!loggedInData) return null;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/90 px-4 text-white shadow-xl backdrop-blur-xl sm:px-8">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between">
        <Link
          to="/"
          className="text-xl font-black tracking-tight transition hover:scale-105 sm:text-2xl"
        >
          <span className="text-primary">Dev</span>
          <span className="text-white">Collab</span>
        </Link>

        <nav className="flex items-center gap-2">
          <Link
            to="/"
            className={`${navClass(isDiscoverActive)} hidden md:flex`}
            aria-current={isDiscoverActive ? "page" : undefined}
          >
            Discover
          </Link>

          <Link
            to="/projects"
            className={`${navClass(location.pathname.startsWith("/projects"))} hidden md:flex`}
          >
            <Layers size={18} />
            Projects
          </Link>

          <Link
            to="/my-tasks"
            className={`${navClass(location.pathname === "/my-tasks")} hidden lg:flex`}
          >
            <ListTodo size={18} />
            My Tasks
          </Link>

          <Link
            to="/chat"
            className={`${navClass(isChatActive)} relative hidden md:flex`}
          >
            <MessageCircle size={18} />
            Chat

            {unreadTotal > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {unreadTotal > 99 ? "99+" : unreadTotal}
              </span>
            )}
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setSearchOpen((value) => !value);
                setSearchTerm("");
              }}
              className={navClass(searchOpen)}
              aria-label={searchOpen ? "Close user search" : "Search users"}
              aria-expanded={searchOpen}
            >
              {searchOpen ? <X size={18} /> : <Search size={18} />}
              {searchOpen ? "Close" : "Search"}
            </button>

            {searchOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close user search"
                  onClick={() => setSearchOpen(false)}
                  className="fixed inset-0 z-40 h-full w-full cursor-default"
                />
                <div className="absolute right-0 top-12 z-50 w-80 rounded-2xl border border-white/10 bg-slate-900 p-3 shadow-2xl shadow-black/40">
                <input
                  autoFocus
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search by name or skill..."
                  className="input input-sm w-full rounded-xl border-white/10 bg-white/5 text-white placeholder:text-slate-500 focus:border-primary focus:outline-none"
                />

                {searchTerm.trim() && (
                  <div className="mt-2 max-h-80 space-y-1 overflow-y-auto">
                    {searchResults.length ? (
                      searchResults.map((user) => (
                        <div
                          key={user._id}
                          className="flex items-center gap-3 rounded-xl p-2 hover:bg-white/5"
                        >
                          <img
                            src={user.photoUrl}
                            alt=""
                            className="h-10 w-10 rounded-full object-cover"
                          />
                          <span className="min-w-0 flex-1 truncate text-sm font-semibold capitalize text-white">
                            {user.firstName} {user.lastName}
                          </span>
                          {user.connectionStatus === "accepted" ? (
                            <button
                              type="button"
                              title="Open chat"
                              aria-label={`Chat with ${user.firstName}`}
                              onClick={() => navigate(`/chat/${user._id}`)}
                              className="btn btn-success btn-square btn-sm rounded-lg"
                            >
                              <MessageCircle size={16} />
                            </button>
                          ) : user.connectionStatus === "interested" ? (
                            <span
                              title="Connection request already sent"
                              className="flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-xs text-slate-400"
                            >
                              <Clock3 size={14} />
                              Sent
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={requestingUserId === user._id}
                              onClick={() => sendConnectionRequest(user._id)}
                              className="btn btn-primary btn-xs rounded-lg"
                            >
                              {requestingUserId === user._id
                                ? "Sending..."
                                : "Connect"}
                            </button>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="px-2 py-3 text-sm text-slate-400">
                        No users found
                      </p>
                    )}
                  </div>
                )}
                </div>
              </>
            )}
          </div>
        </nav>

        <div className="flex items-center gap-3">
          <p className="hidden text-sm text-slate-300 lg:block">
            Welcome,{" "}
            <span className="font-bold capitalize text-white">
              {loggedInData.firstName}
            </span>
          </p>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Notifications"
              className="relative rounded-xl p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <Bell size={20} />
              {notifUnreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-black text-white shadow-lg animate-pulse">
                  {notifUnreadCount > 9 ? "9+" : notifUnreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close notifications"
                  onClick={() => setNotifOpen(false)}
                  className="fixed inset-0 z-40 h-full w-full cursor-default"
                />
                <div className="absolute right-0 top-12 z-50 w-80 sm:w-96 overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl shadow-black/50">
                  <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 bg-slate-950/50">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white">Notifications</span>
                      {notifUnreadCount > 0 && (
                        <span className="rounded-full bg-primary/20 px-2 py-0.5 text-[10px] font-bold text-primary">
                          {notifUnreadCount} new
                        </span>
                      )}
                    </div>
                    {notifUnreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-white/5">
                    {notifications.length === 0 ? (
                      <p className="p-6 text-center text-xs text-slate-400">
                        No notifications yet
                      </p>
                    ) : (
                      notifications.slice(0, 15).map((n) => (
                        <div
                          key={n._id}
                          onClick={() => {
                            setNotifOpen(false);
                            if (n.type === "WORKSPACE_MESSAGE" && n.project?._id) {
                              navigate(`/projects/${n.project._id}/workspace/chat`);
                            } else if (n.type?.startsWith("TASK_") && n.project?._id) {
                              navigate(`/projects/${n.project._id}/workspace/tasks`);
                            } else if (n.project?._id) {
                              navigate(`/projects/${n.project._id}`);
                            } else {
                              navigate("/my-projects");
                            }
                          }}
                          className={`flex items-start gap-3 p-3.5 transition cursor-pointer hover:bg-white/5 ${
                            !n.read ? "bg-primary/5" : ""
                          }`}
                        >
                          <img
                            src={n.sender?.photoUrl || n.project?.coverImage}
                            alt=""
                            className="h-9 w-9 rounded-full object-cover shrink-0 ring-1 ring-white/10"
                            onError={(e) => {
                              e.currentTarget.src =
                                "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                            }}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs text-slate-200 leading-snug">
                              {n.message}
                            </p>
                            <span className="text-[10px] text-slate-500 mt-1 block">
                              {new Date(n.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          {!n.read && (
                            <span className="h-2 w-2 rounded-full bg-primary shrink-0 mt-1.5" />
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 p-1 pr-3 transition hover:border-primary/60 hover:bg-white/10"
            >
              <img
                src={loggedInData.photoUrl}
                alt={`${loggedInData.firstName}'s profile`}
                className="h-10 w-10 rounded-full object-cover"
              />
              <ChevronDown
                size={16}
                className={`hidden transition-transform sm:block ${
                  open ? "rotate-180" : ""
                }`}
              />
            </button>

            {open && (
              <>
                <button
                  aria-label="Close menu"
                  onClick={() => setOpen(false)}
                  className="fixed inset-0 z-40 h-full w-full cursor-default"
                />

                <div className="absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-2xl border border-white/10 bg-slate-900 p-2 shadow-2xl shadow-black/40">
                  <div className="flex items-center gap-3 border-b border-white/10 px-3 py-3">
                    <img
                      src={loggedInData.photoUrl}
                      alt=""
                      className="h-11 w-11 rounded-full object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-bold capitalize">
                        {loggedInData.firstName} {loggedInData.lastName}
                      </p>
                      <p className="truncate text-xs text-slate-400">
                        {loggedInData.emailId}
                      </p>
                    </div>
                    <button
                      onClick={() => setOpen(false)}
                      className="ml-auto rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div className="mt-2 space-y-1">
                    <Link
                      to="/profile"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                    >
                      <User size={18} />
                      Profile
                    </Link>

                    <Link
                      to="/my-projects"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                    >
                      <FolderKanban size={18} />
                      My Projects
                    </Link>

                    <Link
                      to="/my-tasks"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                    >
                      <ListTodo size={18} />
                      My Tasks
                    </Link>

                    <Link
                      to="/pendingConnections"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                    >
                      <Bell size={18} />
                      Pending connections
                    </Link>

                    <Link
                      to="/connections"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                    >
                      <Heart size={18} />
                      Connections
                    </Link>

                    <button
                      onClick={handleLogOut}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-400 transition hover:bg-red-500/10"
                    >
                      <LogOut size={18} />
                      Logout
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
