import React, { useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useParams } from "react-router-dom";
import axios from "axios";
import { base_url } from "../utils/constants.js";
import { getSocket, subscribeToPresence } from "../utils/socketClient.js";
import { Images, Smile } from "lucide-react";
import AboutSection from "./AboutSection.jsx";
import { markChatRead } from "../utils/unreadMessageSlice.js";

const EMPTY_CONNECTIONS = [];

const ChatSection = () => {
  const dispatch = useDispatch();

  const chatRef = useRef(null);
  const socketRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const safetyTypingTimeoutRef = useRef(null);
  const { id } = useParams();

  const sender = useSelector((store) => store.user);
  const allConnections =
    useSelector((store) => store.connection) || EMPTY_CONNECTIONS;

  const [receiver, setReceiver] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [storeMessage, setStoreMessage] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isReceiverTyping, setIsReceiverTyping] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    const unsubscribe = subscribeToPresence((users) => {
      setOnlineUsers((users || []).map(String));
    });
    return unsubscribe;
  }, []);

  const isReceiverOnline = onlineUsers.includes(String(receiver?._id));

  useEffect(() => {
    setReceiver(null);
    setStoreMessage([]);

    const fromStore = allConnections.find((c) => c._id === id);

    if (fromStore) {
      setReceiver(fromStore);
      return;
    }

    const loadConnections = async () => {
      try {
        const res = await axios.get(base_url + "/user/connections", {
          withCredentials: true,
        });

        const found = (res.data.allConnections || []).find((c) => c._id === id);
        if (found) {
          setReceiver(found);
        } else {
          try {
            const profileRes = await axios.get(`${base_url}/user/profile/${id}`, {
              withCredentials: true,
            });
            setReceiver(profileRes.data.user || null);
          } catch {
            setReceiver(null);
          }
        }
      } catch (err) {
        console.log(err.response?.data?.message || "Failed to load receiver");
      }
    };

    loadConnections();
  }, [id, allConnections]);

  useEffect(() => {
    if (receiver?._id) {
      dispatch(markChatRead(String(receiver._id)));
    }
  }, [receiver?._id, dispatch]);

  useEffect(() => {
    if (!sender?._id || !receiver?._id) return;

    const chatSocket = getSocket();
    socketRef.current = chatSocket;

    const joinRoom = () => {
      chatSocket.emit("joinChat", {
        senderId: String(sender._id),
        receiverId: String(receiver._id),
      });
    };

    if (chatSocket.connected) {
      joinRoom();
    } else {
      chatSocket.on("connect", joinRoom);
    }

    const handleReceiveMessage = (data) => {
      if (String(data.senderId) === String(receiver._id)) {
        setIsReceiverTyping(false);
        if (safetyTypingTimeoutRef.current) {
          clearTimeout(safetyTypingTimeoutRef.current);
        }
      }

      setStoreMessage((previous) => {
        // Prevent duplicate appending
        const isDuplicate = previous.some(
          (m) =>
            String(m.senderId) === String(data.senderId) &&
            m.message === data.message &&
            Math.abs(new Date(m.timestamp || 0) - new Date(data.timestamp || 0)) < 3000
        );
        if (isDuplicate) return previous;
        return [...previous, data];
      });
    };

    const handleUserTyping = ({ senderId: typingSenderId }) => {
      if (String(typingSenderId) === String(receiver._id)) {
        setIsReceiverTyping(true);
        if (safetyTypingTimeoutRef.current) {
          clearTimeout(safetyTypingTimeoutRef.current);
        }
        safetyTypingTimeoutRef.current = setTimeout(() => {
          setIsReceiverTyping(false);
        }, 3500);
      }
    };

    const handleUserStoppedTyping = ({ senderId: typingSenderId }) => {
      if (String(typingSenderId) === String(receiver._id)) {
        setIsReceiverTyping(false);
        if (safetyTypingTimeoutRef.current) {
          clearTimeout(safetyTypingTimeoutRef.current);
        }
      }
    };

    chatSocket.on("receiveMessage", handleReceiveMessage);
    chatSocket.on("userTyping", handleUserTyping);
    chatSocket.on("userStoppedTyping", handleUserStoppedTyping);

    const fetchMessageOnLoad = async () => {
      try {
        const res = await axios.get(
          `${base_url}/messages/${sender._id}/${receiver._id}`,
          { withCredentials: true },
        );

        const messages = (res.data.chat?.messages || []).map((msg) => ({
          senderId: msg.senderId?._id || msg.senderId,
          senderName: msg.senderId?.firstName || "",
          message: msg.message || "",
          attachment: msg.attachment || null,
          timestamp: msg.createdAt || new Date().toISOString(),
        }));

        setStoreMessage(messages);
      } catch (error) {
        console.error(
          error.response?.data?.message || "Failed to load messages",
        );
      }
    };

    fetchMessageOnLoad();

    return () => {
      chatSocket.off("receiveMessage", handleReceiveMessage);
      chatSocket.off("userTyping", handleUserTyping);
      chatSocket.off("userStoppedTyping", handleUserStoppedTyping);
      chatSocket.off("connect", joinRoom);
      if (safetyTypingTimeoutRef.current) {
        clearTimeout(safetyTypingTimeoutRef.current);
      }
      setIsReceiverTyping(false);
      socketRef.current = null;
    };
  }, [sender?._id, receiver?._id]);

  useEffect(() => {
    const chat = chatRef.current;
    if (!chat) return;

    chat.scrollTo({
      top: chat.scrollHeight,
      behavior: "smooth",
    });
  }, [storeMessage, isReceiverTyping]);

  const handleInputChange = (event) => {
    const val = event.target.value;
    setNewMessage(val);

    if (!socketRef.current || !sender?._id || !receiver?._id) return;

    if (val.trim()) {
      socketRef.current.emit("typing", {
        senderId: String(sender._id),
        receiverId: String(receiver._id),
      });

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      typingTimeoutRef.current = setTimeout(() => {
        socketRef.current?.emit("stopTyping", {
          senderId: String(sender._id),
          receiverId: String(receiver._id),
        });
      }, 1500);
    } else {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      socketRef.current.emit("stopTyping", {
        senderId: String(sender._id),
        receiverId: String(receiver._id),
      });
    }
  };

  const sendMessage = async () => {
    if (
      !socketRef.current ||
      !sender?._id ||
      !receiver?._id ||
      (!newMessage.trim() && !selectedFile)
    ) {
      return;
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    socketRef.current.emit("stopTyping", {
      senderId: String(sender._id),
      receiverId: String(receiver._id),
    });

    setIsUploading(true);

    try {
      let attachment = null;

      if (selectedFile) {
        const formData = new FormData();
        formData.append("file", selectedFile);

        const response = await axios.post(
          `${base_url}/messages/upload`,
          formData,
          {
            withCredentials: true,
          },
        );

        attachment = response.data.attachment;
      }

      const outgoingMessage = {
        senderName: sender.firstName,
        senderId: String(sender._id),
        senderPhotoUrl: sender.photoUrl,
        receiverId: String(receiver._id),
        receiverName: receiver.firstName,
        message: newMessage.trim(),
        attachment,
        timestamp: new Date().toISOString(),
      };

      setStoreMessage((prev) => [...prev, outgoingMessage]);
      socketRef.current?.emit("sendMessage", outgoingMessage);

      setNewMessage("");
      setSelectedFile(null);
    } catch (error) {
      alert(error.response?.data?.message || "File upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("File size must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  if (!sender) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-white/5 backdrop-blur-3xl text-white">
        Loading user...
      </div>
    );
  }

  if (!receiver) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-white/5 backdrop-blur-3xl text-white">
        Loading chat...
      </div>
    );
  }

  return (
    <div className="grid h-full min-h-0 w-full min-w-0 grid-cols-[minmax(0,1fr)_320px] overflow-hidden bg-[#11182b] text-[#dae2fd]">
      <div className="flex min-h-0 min-w-0 flex-col overflow-hidden bg-[#0B0D10]">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#2A313B] bg-[#11151B] px-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <img
                src={receiver.photoUrl}
                alt={`${receiver.firstName} profile`}
                className="h-8 w-8 rounded-full object-cover ring-1 ring-[#2A313B]"
              />
              {isReceiverOnline && (
                <span
                  title="Online"
                  className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#11151B] bg-[#22A06B]"
                />
              )}
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold capitalize text-[#E6EAF0]">
                {receiver.firstName} {receiver.lastName}
              </h1>
              {isReceiverTyping ? (
                <p className="flex items-center gap-1 text-[11px] font-medium text-[#4F6BED] animate-pulse">
                  typing...
                </p>
              ) : (
                <p className="text-[11px] text-[#717C8A]">
                  {isReceiverOnline ? "Active now" : "Offline"}
                </p>
              )}
            </div>
          </div>
        </header>

        <section
          ref={chatRef}
          className="min-h-0 flex-1 overflow-y-auto bg-[#0B0D10] px-4 py-5 sm:px-6"
        >
          {!storeMessage.length && !isReceiverTyping ? (
            <div className="flex h-full items-center justify-center text-center text-xs text-[#717C8A]">
              No messages yet. Send a message to start the conversation.
            </div>
          ) : (
            <div className="space-y-3.5">
              {storeMessage.map((data, index) => {
                const isSender = data.senderId === sender._id;

                return (
                  <div
                    key={`${data.timestamp}-${index}`}
                    className={`flex items-end gap-2 ${
                      isSender ? "justify-end" : "justify-start"
                    }`}
                  >
                    {!isSender && (
                      <img
                        src={receiver.photoUrl}
                        alt=""
                        className="h-7 w-7 rounded-full object-cover ring-1 ring-[#2A313B]"
                      />
                    )}

                    <div
                      className={`max-w-[75%] flex flex-col ${
                        isSender ? "items-end" : "items-start"
                      }`}
                    >
                      <p
                        className={`mb-0.5 text-[10px] text-[#717C8A] ${
                          isSender ? "text-right" : ""
                        }`}
                      >
                        {isSender ? "You" : receiver.firstName}
                      </p>

                      <div
                        className={`rounded-xl px-3.5 py-2 text-xs leading-relaxed shadow-sm break-words ${
                          isSender
                            ? "rounded-tr-xs bg-[#4F6BED] text-white"
                            : "rounded-tl-xs bg-[#161B22] border border-[#2A313B] text-[#E6EAF0]"
                        }`}
                      >
                        {data.message && <p>{data.message}</p>}

                        {data.attachment?.type?.startsWith("image/") && (
                          <img
                            src={data.attachment.url}
                            alt={data.attachment.name}
                            className="mt-2 max-h-56 max-w-full rounded-lg object-cover"
                          />
                        )}

                        {data.attachment?.type?.startsWith("audio/") && (
                          <audio
                            controls
                            src={data.attachment.url}
                            className="mt-2 max-w-full"
                          />
                        )}

                        {data.attachment &&
                          !data.attachment.type?.startsWith("image/") &&
                          !data.attachment.type?.startsWith("audio/") && (
                            <a
                              href={data.attachment.url}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-1.5 block break-all text-xs underline"
                            >
                              {data.attachment.name}
                            </a>
                          )}
                      </div>
                    </div>

                    {isSender && (
                      <img
                        src={sender.photoUrl}
                        alt=""
                        className="h-7 w-7 rounded-full object-cover ring-1 ring-[#2A313B]"
                      />
                    )}
                  </div>
                );
              })}

              {isReceiverTyping && (
                <div className="flex items-end gap-2 text-left">
                  <img
                    src={receiver.photoUrl}
                    alt=""
                    className="h-7 w-7 rounded-full object-cover ring-1 ring-[#2A313B]"
                  />
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-xs border border-[#2A313B] bg-[#161B22] px-3.5 py-2.5 shadow-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#717C8A] animate-bounce [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#717C8A] animate-bounce [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#717C8A] animate-bounce" />
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            sendMessage();
          }}
          className="flex min-w-0 shrink-0 items-center gap-2 border-t border-[#2A313B] bg-[#11151B] p-3"
        >
          <label
            htmlFor="chat-file"
            className="cursor-pointer rounded-lg p-2 text-[#717C8A] transition-colors hover:bg-[#161B22] hover:text-[#E6EAF0]"
            title="Attach file"
          >
            <Images size={16} />
          </label>

          <input
            id="chat-file"
            type="file"
            hidden
            accept="image/*,audio/*,.pdf,.txt"
            onChange={handleFileChange}
          />

          {selectedFile && (
            <span className="max-w-36 truncate text-xs text-[#4F6BED]">
              {selectedFile.name}
            </span>
          )}

          <div className="flex min-w-0 flex-1 items-center rounded-lg border border-[#2A313B] bg-[#0B0D10] px-3 focus-within:border-[#4F6BED]">
            <input
              value={newMessage}
              onChange={handleInputChange}
              placeholder="Write a message..."
              className="h-9 min-w-0 flex-1 bg-transparent text-xs text-[#E6EAF0] outline-none placeholder:text-[#717C8A]"
            />
            <Smile size={16} className="shrink-0 text-[#717C8A]" />
          </div>

          <button
            type="submit"
            disabled={
              isUploading || (!newMessage.trim() && !selectedFile)
            }
            className="h-9 shrink-0 rounded-lg cursor-pointer bg-[#4F6BED] px-4 text-xs font-medium text-white transition-colors hover:bg-[#405BD0] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isUploading ? "Uploading..." : "Send"}
          </button>
        </form>
      </div>

      <aside className="hidden h-full min-h-0 min-w-0 overflow-y-auto overflow-x-hidden border-l border-[#2A313B] bg-[#11151B] lg:block">
        <div className="w-full max-w-full overflow-hidden p-4">
          <AboutSection receiver={receiver} />
        </div>
      </aside>
    </div>
  );
};

export default ChatSection;
