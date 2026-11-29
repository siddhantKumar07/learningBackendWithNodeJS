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
import { base_url } from "../utils/constants.js";
import { stopPresence } from "../utils/socketClient.js";
import axios from "axios";

const SideBar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [isCollapsed, setIsCollapsed] = useState(() => {
    const saved = localStorage.getItem("devcollab_sidebar_collapsed");
    return saved !== null ? saved === "true" : true;
  });

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("devcollab_sidebar_collapsed", String(next));
      return next;
    });
  };

  const handleItemClick = () => {
    setIsCollapsed(true);
    localStorage.setItem("devcollab_sidebar_collapsed", "true");
  };

  const handleLogOut = async () => {
    try {
      await axios.post(`${base_url}/logout`, {}, { withCredentials: true });
    } catch (err) {
      console.log(err);
    } finally {
      localStorage.removeItem("token");
      stopPresence();
      dispatch(removeUser());
      dispatch(clearFeed());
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
      className={`flex h-full flex-col border-r border-[#2A313B] bg-[#0B0D10] text-[#E6EAF0] transition-all duration-200 ${
        isCollapsed ? "w-16 px-2 py-4" : "w-60 px-3 py-4"
      }`}
    >
      {/* Top Header with ChatGPT-style PanelLeft toggle */}
      <div
        className={`mb-3 flex items-center ${
          isCollapsed ? "justify-center" : "justify-between px-2"
        }`}
      >
        {!isCollapsed && (
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#717C8A]">
            Menu
          </span>
        )}
        <button
          type="button"
          onClick={toggleCollapse}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="rounded-lg p-2 text-[#9AA4B2] hover:bg-[#161B22] hover:text-[#E6EAF0] transition-colors"
        >
          <PanelLeft size={20} />
        </button>
      </div>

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
              className={`group relative flex items-center rounded-lg transition-all duration-150 cursor-pointer active:scale-90 ${
                isCollapsed
                  ? "justify-center p-2.5 my-1"
                  : "w-full gap-3 px-3 py-2.5 text-sm font-medium"
              } ${
                active
                  ? "bg-[#1C222B] text-[#E6EAF0] border border-[#2A313B]"
                  : "text-[#9AA4B2] hover:bg-[#161B22] hover:text-[#E6EAF0] border border-transparent"
              }`}
            >
              <Icon
                size={20}
                strokeWidth={active ? 2 : 1.7}
                className={active ? "text-[#4F6BED]" : "text-[#717C8A] group-hover:text-[#9AA4B2]"}
              />

              {!isCollapsed && <span className="truncate">{item.label}</span>}

              {item.label === "Messages" && unreadTotal > 0 && (
                isCollapsed ? (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#4F6BED]" />
                ) : (
                  <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-[#4F6BED] px-1.5 text-[10px] font-semibold text-white">
                    {unreadTotal > 99 ? "99+" : unreadTotal}
                  </span>
                )
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-[#2A313B] pt-3">
        <button
          type="button"
          onClick={handleLogOut}
          title="Logout"
          className={`cursor-pointer group flex items-center rounded-lg text-sm font-medium text-[#9AA4B2] transition-colors duration-150 hover:bg-[#1C222B] hover:text-[#D9534D] ${
            isCollapsed ? "w-full justify-center p-2.5" : "w-full gap-3 px-3 py-2.5"
          }`}
        >
          <LogOut
            size={20}
            className="rotate-180 transition-transform duration-150"
          />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>

      {!isCollapsed && unreadTotal > 0 && (
        <div className="mt-2 flex w-full items-center gap-2 rounded-lg border border-[#2A313B] bg-[#11151B] px-3 py-2 text-xs font-medium text-[#9AA4B2]">
          <span className="h-2 w-2 rounded-full bg-[#4F6BED]" />
          <span>{unreadTotal} unread message{unreadTotal !== 1 ? "s" : ""}</span>
        </div>
      )}
    </aside>
  );
};

export default SideBar;
