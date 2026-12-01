import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Compass,
  User,
  Heart,
  MessageSquare,
  Radio,
  LogOut,
  Layers,
  FolderKanban,
  ListTodo,
  PanelLeft,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { removeUser } from "../utils/userSlice.js";
import { clearFeed } from "../utils/feedSlice.js";
import { clearConnections } from "../utils/connectionSlice.js";
import { clearChatPreview } from "../utils/chatPreviewSlice.js";
import { clearUnread } from "../utils/unreadMessageSlice.js";
import { base_url } from "../utils/constants.js";
import { stopPresence } from "../utils/socketClient.js";
import axios from "axios";
import toast from "react-hot-toast";

const SideBar = ({ onItemClick, isMobileDrawer = false }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [isCollapsed, setIsCollapsed] = useState(() => {
    if (isMobileDrawer) return false;
    const saved = localStorage.getItem("devcollab_sidebar_collapsed");
    return saved !== null ? saved === "true" : true;
  });

  // For mobile drawer, always keep expanded
  const effectiveCollapsed = isMobileDrawer ? false : isCollapsed;

  const toggleCollapse = () => {
    if (isMobileDrawer) return;
    setIsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("devcollab_sidebar_collapsed", String(next));
      return next;
    });
  };

  const handleItemClick = () => {
    if (onItemClick) {
      onItemClick();
    }
    if (!isMobileDrawer) {
      setIsCollapsed(true);
      localStorage.setItem("devcollab_sidebar_collapsed", "true");
    }
  };

  const handleLogOut = async () => {
    try {
      await axios.post(`${base_url}/logout`, {}, { withCredentials: true });
      toast.success("Logged out successfully");
    } catch (err) {
      console.log(err);
      toast.error("Logout failed. Please try again.");
    } finally {
      localStorage.removeItem("token");
      stopPresence();
      dispatch(removeUser());
      dispatch(clearFeed());
      dispatch(clearConnections());
      dispatch(clearChatPreview());
      dispatch(clearUnread());
      navigate("/login");
    }
  };

  const menuItems = [
    { path: "/dashboard", label: "Discover", icon: Compass },
    { path: "/projects", label: "Explore Projects", icon: Layers },
    { path: "/my-projects", label: "My Projects", icon: FolderKanban },
    { path: "/my-tasks", label: "My Tasks", icon: ListTodo },
    { path: "/profile", label: "Profile", icon: User },
    { path: "/connections", label: "Connections", icon: Heart },
    { path: "/chat", label: "Messages", icon: MessageSquare },
    {
      path: "/pendingConnections",
      label: "Pending Requests",
      icon: Radio,
    },
  ];

  const isActive = (path) =>
    path === "/dashboard" ? location.pathname === "/dashboard" : location.pathname.startsWith(path);

  const unread = useSelector((store) => store.unread || {});
  const unreadTotal = Object.values(unread).reduce((total, count) => total + count, 0);

  return (
    <aside
      className={`flex h-full flex-col ${
        isMobileDrawer
          ? "w-full border-none bg-transparent px-3 py-4"
          : `border-r border-[#222634] bg-[#0A0C11] text-[#F1F4F9] transition-all duration-200 ${
              effectiveCollapsed ? "w-16 px-2 py-4" : "w-60 px-3 py-4"
            }`
      }`}
    >
      {/* Top Header with ChatGPT-style PanelLeft toggle (hidden on mobile drawer) */}
      {!isMobileDrawer && (
        <div
          className={`mb-3 flex items-center ${
            effectiveCollapsed ? "justify-center" : "justify-between px-2"
          }`}
        >
          {!effectiveCollapsed && (
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#6C7484]">
              Menu
            </span>
          )}
          <button
            type="button"
            onClick={toggleCollapse}
            title={effectiveCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="rounded-lg p-2 text-[#9FA7B6] hover:bg-[#151821] hover:text-[#F1F4F9] transition-colors"
          >
            <PanelLeft size={19} />
          </button>
        </div>
      )}

      <nav className="space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={handleItemClick}
              title={item.label}
              aria-current={active ? "page" : undefined}
              className={`group relative flex items-center rounded-xl transition-all duration-150 cursor-pointer active:scale-95 ${
                effectiveCollapsed
                  ? "justify-center p-2.5 my-1"
                  : "w-full gap-3 px-3 py-2.5 text-xs font-semibold"
              } ${
                active
                  ? "bg-[#151821] text-white border border-[#E8602E]/30 shadow-sm"
                  : "text-[#9FA7B6] hover:bg-[#12151F] hover:text-white border border-transparent"
              }`}
            >
              <Icon
                size={18}
                strokeWidth={active ? 2.2 : 1.7}
                className={active ? "text-[#E8602E]" : "text-[#6C7484] group-hover:text-[#9FA7B6]"}
              />

              {!effectiveCollapsed && <span className="truncate">{item.label}</span>}

              {item.label === "Messages" && unreadTotal > 0 && (
                effectiveCollapsed ? (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#E8602E]" />
                ) : (
                  <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E8602E] px-1.5 text-[10px] font-bold text-white">
                    {unreadTotal > 99 ? "99+" : unreadTotal}
                  </span>
                )
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-[#222634] pt-3">
        <button
          type="button"
          onClick={handleLogOut}
          title="Logout"
          className={`cursor-pointer group flex items-center rounded-xl text-xs font-semibold text-[#9FA7B6] transition-colors duration-150 hover:bg-[#151821] hover:text-[#EF4444] ${
            effectiveCollapsed ? "w-full justify-center p-2.5" : "w-full gap-3 px-3 py-2.5"
          }`}
        >
          <LogOut
            size={18}
            className="rotate-180 transition-transform duration-150"
          />
          {!effectiveCollapsed && <span>Logout</span>}
        </button>
      </div>

      {!effectiveCollapsed && unreadTotal > 0 && (
        <div className="mt-2 flex w-full items-center gap-2 rounded-xl border border-[#222634] bg-[#12151F] px-3 py-2 text-xs font-semibold text-[#9FA7B6]">
          <span className="h-2 w-2 rounded-full bg-[#E8602E]" />
          <span>{unreadTotal} unread message{unreadTotal !== 1 ? "s" : ""}</span>
        </div>
      )}
    </aside>
  );
};

export default SideBar;
