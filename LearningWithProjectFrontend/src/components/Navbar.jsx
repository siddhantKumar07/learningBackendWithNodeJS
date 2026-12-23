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
  Menu,
} from "lucide-react";
import { base_url } from "../utils/constants.js";
import { removeUser } from "../utils/userSlice.js";
import devCollabLogo from "../assets/devcollab-logo.png";
import UserProfileModal from "./UserProfileModal.jsx";
import { clearFeed, upsertUserInFeed, updateUserInFeed, removeFeedUser } from "../utils/feedSlice.js";
import {
  clearAllUsers,
  upsertUserInAllUsers,
  updateUserConnectionStatus,
} from "../utils/allUsersSlice.js";
import {
  upsertConnection,
  clearConnections,
} from "../utils/connectionSlice.js";
import {
  getSocket,
  startPresence,
  stopPresence,
} from "../utils/socketClient.js";
import { addUnreadMessage, clearUnread } from "../utils/unreadMessageSlice.js";
import { updateChatPreview, clearChatPreview } from "../utils/chatPreviewSlice.js";
import {
  setNotifications,
  addNotification,
  markAllRead,
  clearNotifications,
} from "../utils/notificationSlice.js";
import {
  updateProjectInFeed,
  handleProjectAcceptedInState,
  handleProjectRejectedInState,
  handleProjectRemovedInState,
  incrementPendingRequestInMyProjects,
} from "../utils/projectSlice.js";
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
        className={`flex w-[340px] items-center gap-3 rounded-2xl border border-[#222634] bg-[#0A0C11] p-3.5 text-left shadow-2xl transition ${
          toastItem.visible
            ? "animate-in fade-in duration-150"
            : "animate-out fade-out duration-150"
        }`}
      >
        <img
          src={message.senderPhotoUrl || "/default-avatar.png"}
          alt=""
          onError={(event) => {
            event.currentTarget.src = "/default-avatar.png";
          }}
          className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-[#222634]"
        />

        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2">
            <strong className="truncate text-xs font-bold text-[#F1F4F9]">
              {message.senderName || "New message"}
            </strong>
            <span className="text-[10px] text-[#6C7484] font-mono">now</span>
          </span>
          <span className="mt-0.5 block truncate text-xs text-[#9FA7B6]">
            {message.message || "Sent an attachment"}
          </span>
        </span>

        <span
          onClick={(event) => {
            event.stopPropagation();
            toast.dismiss(toastItem.id);
          }}
          className="rounded-lg p-1 text-[#6C7484] hover:bg-[#151821] hover:text-[#F1F4F9]"
        >
          <X size={15} />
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

const Navbar = ({ onToggleMobileMenu, isMobileMenuOpen }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const loggedInData = useSelector((store) => store.user);
  const [open, setOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUserId, setSelectedUserId] = useState(null);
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

    const notificationSocket = getSocket();

    notificationSocket.emit(
      "registerPresence",
      String(loggedInData._id),
    );

    const handleNotification = (message) => {
      if (
        message.receiverId &&
        String(message.receiverId) !== String(loggedInData._id)
      ) {
        return;
      }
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
      if (data.projectId) {
        dispatch(incrementPendingRequestInMyProjects({ projectId: data.projectId }));
      }
      toast.custom(
        (t) => (
          <div
            onClick={() => {
              toast.dismiss(t.id);
              if (data.projectId) {
                navigate(`/projects/${data.projectId}/manage`);
              }
            }}
            className="flex items-center gap-3 rounded-2xl border border-[#222634] bg-[#0A0C11] p-3.5 text-[#F1F4F9] shadow-2xl cursor-pointer hover:border-[#E8602E]/50 transition-colors"
          >
            <span className="flex h-2 w-2 rounded-full bg-[#E8602E]" />
            <div className="text-xs">
              <p className="font-bold text-[#F1F4F9]">{data.applicantName} requested to join</p>
              <p className="text-[#9FA7B6]">{data.projectTitle}</p>
            </div>
          </div>
        ),
        { duration: 5000 },
      );
    };

    const handleProjectRequestAccepted = (data) => {
      if (data.notification) {
        dispatch(addNotification(data.notification));
      }
      dispatch(
        handleProjectAcceptedInState({
          project: data.project,
          projectId: data.projectId,
          requestId: data.requestId,
        }),
      );
      toast.success(`You were accepted into "${data.projectTitle}"!`, { duration: 5000 });
    };

    const handleProjectRequestRejected = (data) => {
      if (data.notification) {
        dispatch(addNotification(data.notification));
      }
      dispatch(
        handleProjectRejectedInState({
          projectId: data.projectId,
          requestId: data.requestId,
        }),
      );
      toast.error(`Your request to join "${data.projectTitle}" was not accepted.`, { duration: 5000 });
    };

    const handleProjectMemberRemoved = (data) => {
      dispatch(
        handleProjectRemovedInState({
          project: data.project,
          projectId: data.projectId,
        }),
      );
      toast.error(`You were removed from "${data.projectTitle}".`, { duration: 5000 });
    };

    const handleProjectUpdated = (data) => {
      if (data?.project) {
        dispatch(updateProjectInFeed(data.project));
      }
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
              className="flex items-center gap-3 rounded-2xl border border-[#222634] bg-[#0A0C11] p-3 text-[#F1F4F9] shadow-2xl cursor-pointer hover:border-[#E8602E]/50 transition-colors"
            >
              <img
                src={data.senderPhoto || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png"}
                alt={data.senderName}
                className="h-8 w-8 rounded-full object-cover ring-1 ring-[#222634] flex-shrink-0"
                onError={(e) => {
                  e.currentTarget.src =
                    "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                }}
              />
              <div className="text-xs min-w-0">
                <p className="font-bold text-[#F1F4F9] truncate">
                  {data.senderName}{" "}
                  <span className="text-[#E8602E] font-normal">in #{data.projectTitle}</span>
                </p>
                <p className="text-[#9FA7B6] truncate max-w-48">{data.message}</p>
              </div>
            </div>
          ),
          { duration: 5000 },
        );
      }
    };

    const handleConnectionRequestReceived = (data) => {
      if (data.notification) {
        dispatch(addNotification(data.notification));
      }
      toast.custom(
        (t) => (
          <div
            onClick={() => {
              toast.dismiss(t.id);
              navigate("/pendingConnections");
            }}
            className="flex w-[320px] items-center gap-3 rounded-2xl border border-[#222634] bg-[#0A0C11] p-3.5 text-[#F1F4F9] shadow-2xl cursor-pointer hover:border-[#E8602E]/50 transition-colors"
          >
            <img
              src={
                data.senderPhotoUrl ||
                "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png"
              }
              alt={data.senderName || "Developer"}
              className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-[#222634]"
              onError={(e) => {
                e.currentTarget.src =
                  "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
              }}
            />
            <div className="min-w-0 flex-1 text-xs">
              <p className="truncate font-bold capitalize text-[#F1F4F9]">
                {data.senderName || "Someone"}
              </p>
              <p className="mt-0.5 text-[#9FA7B6]">Sent you a connection request</p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toast.dismiss(t.id);
              }}
              className="rounded-lg p-1 text-[#6C7484] hover:bg-[#151821] hover:text-[#F1F4F9]"
            >
              <X size={14} />
            </button>
          </div>
        ),
        {
          id: `conn-req-${data.requestId || data.senderId || Date.now()}`,
          duration: 5000,
          position: "top-right",
        },
      );
    };

    const handleConnectionRequestAccepted = (data) => {
      if (data.notification) {
        dispatch(addNotification(data.notification));
      }
      if (data.accepterId) {
        dispatch(
          updateUserConnectionStatus({
            userId: data.accepterId,
            status: "accepted",
          }),
        );
      }
      if (data.accepterUser) {
        dispatch(upsertConnection(data.accepterUser));
      } else if (data.accepterId) {
        axios
          .get(`${base_url}/user/profile/${data.accepterId}`, {
            withCredentials: true,
          })
          .then((res) => {
            if (res.data?.user) {
              dispatch(upsertConnection(res.data.user));
            }
          })
          .catch(() => {});
      }
      toast.success(
        `${data.accepterName || "Someone"} accepted your connection request!`,
        {
          id: `conn-acc-${data.requestId || data.accepterId || Date.now()}`,
          duration: 5000,
        },
      );
    };

    const handleConnectionAdded = (data) => {
      if (data?.user?._id) {
        dispatch(upsertConnection(data.user));
        dispatch(
          updateUserConnectionStatus({
            userId: data.user._id,
            status: "accepted",
          }),
        );
        dispatch(removeFeedUser(data.user._id));
      }
    };

    const handleUserSignedUp = (data) => {
      const newUser = data?.user;
      if (!newUser?._id) return;
      if (String(newUser._id) === String(loggedInData?._id)) return;
      dispatch(upsertUserInAllUsers(newUser));
      dispatch(upsertUserInFeed(newUser));
    };

    const handleUserProfileUpdated = (data) => {
      const updated = data?.user;
      if (!updated?._id) return;
      if (String(updated._id) === String(loggedInData?._id)) return;
      dispatch(upsertUserInAllUsers(updated));
      dispatch(updateUserInFeed(updated));
    };

    notificationSocket.on("newMessageNotification", handleNotification);
    notificationSocket.on("project:joinRequest", handleProjectJoinRequest);
    notificationSocket.on("project:requestAccepted", handleProjectRequestAccepted);
    notificationSocket.on("project:requestRejected", handleProjectRequestRejected);
    notificationSocket.on("project:memberRemoved", handleProjectMemberRemoved);
    notificationSocket.on("project:updated", handleProjectUpdated);
    notificationSocket.on("workspace:newMessage", handleWorkspaceMessage);
    notificationSocket.on("connection:requestReceived", handleConnectionRequestReceived);
    notificationSocket.on("connection:requestAccepted", handleConnectionRequestAccepted);
    notificationSocket.on("connection:added", handleConnectionAdded);
    notificationSocket.on("user:signedUp", handleUserSignedUp);
    notificationSocket.on("user:profileUpdated", handleUserProfileUpdated);

    return () => {
      notificationSocket.off("newMessageNotification", handleNotification);
      notificationSocket.off("project:joinRequest", handleProjectJoinRequest);
      notificationSocket.off("project:requestAccepted", handleProjectRequestAccepted);
      notificationSocket.off("project:requestRejected", handleProjectRequestRejected);
      notificationSocket.off("project:memberRemoved", handleProjectMemberRemoved);
      notificationSocket.off("project:updated", handleProjectUpdated);
      notificationSocket.off("workspace:newMessage", handleWorkspaceMessage);
      notificationSocket.off("connection:requestReceived", handleConnectionRequestReceived);
      notificationSocket.off("connection:requestAccepted", handleConnectionRequestAccepted);
      notificationSocket.off("connection:added", handleConnectionAdded);
      notificationSocket.off("user:signedUp", handleUserSignedUp);
      notificationSocket.off("user:profileUpdated", handleUserProfileUpdated);
    };
  }, [loggedInData?._id, dispatch, navigate]);

  const handleLogOut = async () => {
    try {
      await axios.post(
        `${base_url}/logout`,
        {},
        { withCredentials: true },
      );
      toast.success("Logged out successfully");
    } catch (error) {
      console.error(error);
      toast.error("Logout failed. Please try again.");
    } finally {
      localStorage.removeItem("token");
      stopPresence();
      dispatch(removeUser());
      dispatch(clearFeed());
      dispatch(clearAllUsers());
      dispatch(clearConnections());
      dispatch(clearChatPreview());
      dispatch(clearUnread());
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
    location.pathname === "/dashboard" || location.pathname.startsWith("/profile");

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

  const selectedUser = useMemo(() => {
    if (!selectedUserId) return null;
    return (
      allUsers.find((user) => String(user._id) === String(selectedUserId)) ||
      null
    );
  }, [allUsers, selectedUserId]);

  const handleOpenUserProfile = (user) => {
    if (!user?._id) return;
    setSelectedUserId(user._id);
    setSearchOpen(false);
  };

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
      dispatch(removeFeedUser(userId));
      toast.success("Connection request sent");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to send request");
    } finally {
      setRequestingUserId(null);
    }
  };

  const navClass = (active) =>
    `flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all duration-150 cursor-pointer active:scale-95 ${
      active
        ? "bg-[#151821] text-white border border-[#E8602E]/30 shadow-sm"
        : "text-[#9FA7B6] hover:bg-[#12151F] hover:text-white border border-transparent"
    }`;

  if (!loggedInData) return null;

  return (
    <header className="sticky top-0 z-50 border-b border-[#222634] bg-[#000000]/90 px-3 text-[#F1F4F9] backdrop-blur-xl sm:px-6 font-body">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-1.5 sm:gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink">
          {onToggleMobileMenu && (
            <button
              type="button"
              onClick={onToggleMobileMenu}
              aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border border-[#222634] bg-[#12151F] text-[#9FA7B6] hover:bg-[#151821] hover:text-white lg:hidden transition-colors"
            >
              {isMobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          )}

          <Link
            to="/dashboard"
            className="flex items-center transition-transform active:scale-95 cursor-pointer shrink-0"
          >
            <img
              src={devCollabLogo}
              alt="DevCollab"
              className="h-5 sm:h-7 md:h-8 w-auto object-contain brightness-110"
            />
          </Link>
        </div>

        <nav className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Link
            to="/dashboard"
            className={`${navClass(isDiscoverActive)} hidden md:flex`}
            aria-current={isDiscoverActive ? "page" : undefined}
          >
            Discover
          </Link>

          <Link
            to="/projects"
            className={`${navClass(location.pathname.startsWith("/projects"))} hidden md:flex`}
          >
            <Layers size={17} />
            Projects
          </Link>

          <Link
            to="/my-tasks"
            className={`${navClass(location.pathname === "/my-tasks")} hidden lg:flex`}
          >
            <ListTodo size={17} />
            My Tasks
          </Link>

          <Link
            to="/chat"
            className={`${navClass(isChatActive)} relative hidden md:flex`}
          >
            <MessageCircle size={17} />
            Chat

            {unreadTotal > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E8602E] px-1 text-[9px] font-bold text-white">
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
              {searchOpen ? <X size={17} /> : <Search size={17} />}
              <span className="hidden sm:inline">{searchOpen ? "Close" : "Search"}</span>
            </button>

            {searchOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close user search"
                  onClick={() => setSearchOpen(false)}
                  className="fixed inset-0 z-40 h-full w-full cursor-default"
                />
                <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-16 sm:top-11 z-50 sm:w-80 rounded-2xl border border-[#222634] bg-[#0A0C11] p-3 shadow-2xl">
                <input
                  autoFocus
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search by name or skill..."
                  className="w-full rounded-xl border border-[#222634] bg-[#12151F] px-3.5 py-2 text-xs text-[#F1F4F9] placeholder:text-[#6C7484] focus:border-[#E8602E] focus:outline-none focus:ring-1 focus:ring-[#E8602E]"
                />

                {searchTerm.trim() && (
                  <div className="mt-2 max-h-80 space-y-1 overflow-y-auto">
                    {searchResults.length ? (
                      searchResults.map((user) => (
                        <div
                          key={user._id}
                          className="flex items-center gap-3 rounded-xl p-2 hover:bg-[#151821] transition-colors duration-150"
                        >
                          <button
                            type="button"
                            onClick={() => handleOpenUserProfile(user)}
                            aria-label={`View ${`${user.firstName || ""} ${user.lastName || ""}`.trim()}'s profile`}
                            className="flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left focus:outline-none"
                          >
                            <img
                              src={user.photoUrl}
                              alt=""
                              className="h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-[#222634]"
                            />
                            <span className="min-w-0 flex-1 truncate text-xs font-semibold capitalize text-[#F1F4F9]">
                              {user.firstName} {user.lastName}
                            </span>
                          </button>
                          {user.connectionStatus === "accepted" ? (
                            <button
                              type="button"
                              title="Open chat"
                              aria-label={`Chat with ${user.firstName}`}
                              onClick={() => navigate(`/chat/${user._id}`)}
                              className="rounded-lg bg-[#22C55E] p-1.5 text-white hover:bg-[#1EA74F] transition-colors"
                            >
                              <MessageCircle size={14} />
                            </button>
                          ) : user.connectionStatus === "interested" ? (
                            <span
                              title="Connection request already sent"
                              className="flex items-center gap-1 rounded-md bg-[#1C222B] border border-[#2A313B] px-2 py-0.5 text-[11px] text-[#9AA4B2]"
                            >
                              <Clock3 size={12} />
                              Sent
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={requestingUserId === user._id}
                              onClick={() => sendConnectionRequest(user._id)}
                              className="rounded-md bg-[#4F6BED] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#405BD0] transition-colors disabled:opacity-50"
                            >
                              {requestingUserId === user._id
                                ? "Sending..."
                                : "Connect"}
                            </button>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="px-2 py-3 text-xs text-[#717C8A]">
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

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <p className="hidden text-sm text-[#9AA4B2] lg:block">
            Welcome,{" "}
            <span className="font-semibold capitalize text-[#E6EAF0]">
              {loggedInData.firstName}
            </span>
          </p>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Notifications"
              className="relative rounded-lg p-1.5 sm:p-2 text-[#9AA4B2] transition hover:bg-[#161B22] hover:text-[#E6EAF0]"
            >
              <Bell size={19} />
              {notifUnreadCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E8602E] px-1 text-[9px] font-bold text-white">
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
                <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-16 sm:top-11 z-50 sm:w-96 overflow-hidden rounded-2xl border border-[#222634] bg-[#0A0C11] shadow-2xl">
                  <div className="flex items-center justify-between border-b border-[#222634] px-4 py-3 bg-[#0E1017]">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-[#F1F4F9]">Notifications</span>
                      {notifUnreadCount > 0 && (
                        <span className="rounded-full bg-[#E8602E]/15 border border-[#E8602E]/30 px-2 py-0.2 text-[10px] font-bold text-[#E8602E]">
                          {notifUnreadCount} new
                        </span>
                      )}
                    </div>
                    {notifUnreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-xs font-bold text-[#E8602E] hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-[#222634]/40">
                    {notifications.length === 0 ? (
                      <p className="p-6 text-center text-xs text-[#6C7484]">
                        No notifications yet
                      </p>
                    ) : (
                      notifications.slice(0, 15).map((n) => (
                        <div
                          key={n._id}
                          onClick={() => {
                            setNotifOpen(false);
                            if (n.type === "CONNECTION_REQUEST") {
                              navigate("/pendingConnections");
                            } else if (n.type === "CONNECTION_ACCEPTED") {
                              navigate("/connections");
                            } else if (n.type === "WORKSPACE_MESSAGE" && n.project?._id) {
                              navigate(`/projects/${n.project._id}/workspace/chat`);
                            } else if (n.type?.startsWith("TASK_") && n.project?._id) {
                              navigate(`/projects/${n.project._id}/workspace/tasks`);
                            } else if (n.project?._id) {
                              navigate(`/projects/${n.project._id}`);
                            } else {
                              navigate("/my-projects");
                            }
                          }}
                          className={`flex items-start gap-3 p-3 transition cursor-pointer hover:bg-[#151821] ${
                            !n.read ? "bg-[#151821]/60" : ""
                          }`}
                        >
                          <img
                            src={n.sender?.photoUrl || n.project?.coverImage}
                            alt=""
                            className="h-8 w-8 min-w-8 shrink-0 rounded-full object-cover ring-1 ring-[#222634]"
                            onError={(e) => {
                              e.currentTarget.src =
                                "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
                            }}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs text-[#F1F4F9] leading-snug">
                              {n.message}
                            </p>
                            <span className="text-[10px] text-[#6C7484] font-mono mt-1 block">
                              {new Date(n.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          {!n.read && (
                            <span className="h-2 w-2 rounded-full bg-[#E8602E] shrink-0 mt-1.5" />
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="relative shrink-0">
            <button
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              className="flex items-center gap-1.5 rounded-lg border border-[#2A313B] bg-[#161B22] p-1 pr-1.5 sm:pr-2.5 transition hover:bg-[#1C222B] shrink-0"
            >
              <img
                src={loggedInData.photoUrl}
                alt={`${loggedInData.firstName}'s profile`}
                className="h-8 w-8 min-w-8 shrink-0 aspect-square rounded-full object-cover ring-1 ring-[#2A313B]"
              />
              <ChevronDown
                size={14}
                className={`hidden text-[#9AA4B2] transition-transform sm:block ${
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

                <div className="absolute right-0 top-12 z-50 w-56 sm:w-60 overflow-hidden rounded-xl border border-[#2A313B] bg-[#161B22] p-1.5 shadow-xl">
                  <div className="flex items-center gap-2.5 border-b border-[#2A313B] px-2.5 py-2.5">
                    <img
                      src={loggedInData.photoUrl}
                      alt=""
                      className="h-9 w-9 min-w-9 shrink-0 aspect-square rounded-full object-cover ring-1 ring-[#2A313B]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold capitalize text-[#E6EAF0]">
                        {loggedInData.firstName} {loggedInData.lastName}
                      </p>
                      <p className="truncate text-[11px] text-[#717C8A]">
                        {loggedInData.emailId}
                      </p>
                    </div>
                  </div>

                  <div className="mt-1 space-y-0.5">
                    <Link
                      to="/profile"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-[#9AA4B2] transition hover:bg-[#1C222B] hover:text-[#E6EAF0]"
                    >
                      <User size={15} />
                      Profile
                    </Link>

                    <Link
                      to="/my-projects"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-[#9AA4B2] transition hover:bg-[#1C222B] hover:text-[#E6EAF0]"
                    >
                      <FolderKanban size={15} />
                      My Projects
                    </Link>

                    <Link
                      to="/my-tasks"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-[#9AA4B2] transition hover:bg-[#1C222B] hover:text-[#E6EAF0]"
                    >
                      <ListTodo size={15} />
                      My Tasks
                    </Link>

                    <Link
                      to="/pendingConnections"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-[#9AA4B2] transition hover:bg-[#1C222B] hover:text-[#E6EAF0]"
                    >
                      <Bell size={15} />
                      Pending Requests
                    </Link>

                    <Link
                      to="/connections"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-[#9AA4B2] transition hover:bg-[#1C222B] hover:text-[#E6EAF0]"
                    >
                      <Heart size={15} />
                      Connections
                    </Link>

                    <button
                      onClick={handleLogOut}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[#D9534D] transition hover:bg-[#D9534D]/10"
                    >
                      <LogOut size={15} />
                      Logout
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <UserProfileModal
        user={selectedUser}
        onClose={() => setSelectedUserId(null)}
      />
    </header>
  );
};

export default Navbar;
