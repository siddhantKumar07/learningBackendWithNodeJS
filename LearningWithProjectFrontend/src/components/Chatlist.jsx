import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link, useLocation } from "react-router-dom";
import { Search, Users } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { base_url } from "../utils/constants.js";
import { addConnection } from "../utils/connectionSlice.js";
import { markChatRead } from "../utils/unreadMessageSlice.js";
import { subscribeToPresence, getSocket } from "../utils/socketClient.js";

const Chatlist = () => {
  const dispatch = useDispatch();
  const unread = useSelector((store) => store.unread || {});
  const location = useLocation();

  const user = useSelector((store) => store.user);
  const connections = useSelector((store) => store.connection) || [];

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleTypingNotif = ({ senderId, isTyping }) => {
      setTypingUsers((prev) => ({
        ...prev,
        [String(senderId)]: Boolean(isTyping),
      }));
    };

    socket.on("userTypingNotification", handleTypingNotif);

    return () => {
      socket.off("userTypingNotification", handleTypingNotif);
    };
  }, []);

  useEffect(() => {
    const loadConnections = async () => {
      try {
        const response = await axios.get(`${base_url}/user/connections`, {
          withCredentials: true,
        });

        dispatch(addConnection(response.data.allConnections || []));
      } catch (error) {
        console.error(error.response?.data?.message);
      } finally {
        setLoading(false);
      }
    };

    if (!connections.length) {
      loadConnections();
    } else {
      setLoading(false);
    }
  }, [dispatch, connections.length]);

  useEffect(() => {
    const unsubscribe = subscribeToPresence((users) => {
      setOnlineUsers(users.map(String));
    });

    return unsubscribe;
  }, []);

  const chatPreview = useSelector((store) => store.chatPreview || {});

  const sortedConnections = useMemo(() => {
    return [...connections].sort((first, second) => {
      const firstDate = chatPreview[String(first._id)]?.timestamp;
      const secondDate = chatPreview[String(second._id)]?.timestamp;

      return (
        new Date(secondDate || 0).getTime() -
        new Date(firstDate || 0).getTime()
      );
    });
  }, [connections, chatPreview]);

  const filteredConnections = useMemo(() => {
    const value = search.toLowerCase().trim();

    const result = value
      ? sortedConnections.filter((connection) =>
          `${connection.firstName} ${connection.lastName}`
            .toLowerCase()
            .includes(value),
        )
      : sortedConnections;

    return result;
  }, [sortedConnections, search]);

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-[#0B0D10] text-[#E6EAF0]">
      <header className="shrink-0 border-b border-[#2A313B] p-3.5">
        <div className="mb-3 flex items-center gap-2.5">
          <img
            src={user?.photoUrl}
            alt="Your profile"
            className="h-9 w-9 rounded-full object-cover ring-1 ring-[#2A313B]"
          />

          <div className="min-w-0">
            <h2 className="truncate text-xs font-bold text-[#E6EAF0]">Chats</h2>
            <p className="text-[11px] text-[#717C8A]">
              {connections.length} conversation{connections.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        <label className="flex items-center gap-2 rounded-lg border border-[#2A313B] bg-[#11151B] px-2.5 transition-colors focus-within:border-[#4F6BED]">
          <Search size={14} className="shrink-0 text-[#717C8A]" />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search conversations..."
            className="h-8 min-w-0 flex-1 bg-transparent text-xs text-[#E6EAF0] outline-none placeholder:text-[#717C8A]"
          />
        </label>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {loading ? (
          <div className="flex justify-center py-8">
            <span className="loading loading-spinner loading-sm text-[#717C8A]" />
          </div>
        ) : (
          <div className="space-y-0.5">
            {filteredConnections.map((connection) => {
              const preview = chatPreview[String(connection._id)];
              const previewText =
                preview?.message ||
                (preview?.attachment ? "Attachment received" : "Start a conversation");

              const chatPath = `/chat/${connection._id}`;
              const isSelected = location.pathname === chatPath;

              const isOnline = onlineUsers.includes(String(connection._id));

              return (
                <Link
                  key={connection._id}
                  to={chatPath}
                  onClick={() => dispatch(markChatRead(String(connection._id)))}
                  className={`flex w-full items-center gap-2.5 rounded-lg border p-2.5 transition-colors duration-150 ${
                    isSelected
                      ? "border-[#2A313B] bg-[#1C222B]"
                      : "border-transparent hover:bg-[#161B22]"
                  }`}
                >
                  <div className="relative shrink-0">
                    <img
                      src={connection.photoUrl}
                      alt={`${connection.firstName} ${connection.lastName}`}
                      loading="lazy"
                      className={`h-9 w-9 rounded-full object-cover ring-1 ring-[#2A313B]`}
                    />

                    {isOnline && (
                      <span
                        title="Online"
                        className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#0B0D10] bg-[#22A06B]"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-xs capitalize ${
                        isSelected
                          ? "font-semibold text-[#E6EAF0]"
                          : "font-medium text-[#9AA4B2]"
                      }`}
                    >
                      {connection.firstName} {connection.lastName}
                    </p>

                    {typingUsers[String(connection._id)] ? (
                      <p className="mt-0.5 truncate text-[11px] font-medium text-[#4F6BED] animate-pulse">
                        typing...
                      </p>
                    ) : (
                      <p className="mt-0.5 truncate text-[11px] text-[#717C8A]">
                        {previewText}
                      </p>
                    )}
                  </div>

                  {unread[String(connection._id)] > 0 && (
                    <span className="flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-[#4F6BED] px-1 text-[9px] font-bold text-white">
                      {unread[String(connection._id)] > 99
                        ? "99+"
                        : unread[String(connection._id)]}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Chatlist;
