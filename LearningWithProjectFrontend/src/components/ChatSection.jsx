import React, { useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { base_url } from "../utils/constants.js";
import { getSocket, subscribeToPresence } from "../utils/socketClient.js";
import { Images, Smile, ArrowLeft, Info, X } from "lucide-react";
import AboutSection from "./AboutSection.jsx";
import { markChatRead } from "../utils/unreadMessageSlice.js";
import {
  updateChatPreview,
  clearChatPreviewForUser,
} from "../utils/chatPreviewSlice.js";
import toast from "react-hot-toast";

const EMPTY_CONNECTIONS = [];

const ChatSection = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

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
  const [mobileInfoOpen, setMobileInfoOpen] = useState(false);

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
        if (messages.length > 0) {
          const lastMsg = messages[messages.length - 1];
          dispatch(
            updateChatPreview({
              senderId: String(receiver._id),
              message: lastMsg.message,
              attachment: lastMsg.attachment,
              timestamp: lastMsg.timestamp,
            }),
          );
        } else {
          dispatch(clearChatPreviewForUser(String(receiver._id)));
        }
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
      dispatch(
        updateChatPreview({
          senderId: String(receiver._id),
          message: outgoingMessage.message,
          attachment: outgoingMessage.attachment,
          timestamp: outgoingMessage.timestamp,
        }),
      );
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
    <div className="relative flex h-full min-h-0 w-full min-w-0 overflow-hidden bg-[#000000] text-[#F1F4F9] font-body">
      {/* Main Conversation Column: flex-1, takes full width on mobile/tablet */}
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-[#000000]">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#222634] bg-[#0A0C11] px-4">
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile Back Button: returns user to conversation list on mobile */}
            <button
              type="button"
              onClick={() => navigate("/chat")}
              aria-label="Back to conversations"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#222634] bg-[#12151F] text-[#9FA7B6] hover:text-white md:hidden transition-colors"
            >
              <ArrowLeft size={16} />
            </button>

            <div className="relative shrink-0">
              <img
                src={receiver.photoUrl}
                alt={`${receiver.firstName} profile`}
                className="h-8 w-8 rounded-full object-cover ring-1 ring-[#222634]"
              />
              {isReceiverOnline && (
                <span
                  title="Online"
                  className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#0A0C11] bg-[#22C55E]"
                />
              )}
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold capitalize text-white">
                {receiver.firstName} {receiver.lastName}
              </h1>
              {isReceiverTyping ? (
                <p className="flex items-center gap-1 text-[11px] font-bold text-[#E8602E] animate-pulse">
                  typing...
                </p>
              ) : (
                <p className="text-[11px] text-[#6C7484]">
                  {isReceiverOnline ? "Active now" : "Offline"}
                </p>
              )}
            </div>
          </div>

          {/* Toggle About profile info button on smaller screens (< xl) */}
          <button
            type="button"
            onClick={() => setMobileInfoOpen((v) => !v)}
            title="Toggle user info"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#222634] bg-[#12151F] text-[#9FA7B6] hover:text-white xl:hidden transition-colors"
          >
            {mobileInfoOpen ? <X size={16} /> : <Info size={16} />}
          </button>
        </header>

        <section
          ref={chatRef}
          className="min-h-0 flex-1 overflow-y-auto bg-[#000000] px-4 py-5 sm:px-6"
        >
          {!storeMessage.length && !isReceiverTyping ? (
            <div className="flex h-full items-center justify-center text-center text-xs text-[#6C7484]">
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
                        className={`rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-md break-words ${
                          isSender
                            ? "rounded-tr-xs bg-gradient-to-r from-[#E8602E] to-[#C94717] text-white"
                            : "rounded-tl-xs bg-[#12151F] border border-[#222634] text-[#F1F4F9]"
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
                        className="h-7 w-7 rounded-full object-cover ring-1 ring-[#222634]"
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
                    className="h-7 w-7 rounded-full object-cover ring-1 ring-[#222634]"
                  />
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-xs border border-[#222634] bg-[#12151F] px-3.5 py-2.5 shadow-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E8602E] animate-bounce [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E8602E] animate-bounce [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E8602E] animate-bounce" />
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
          className="flex min-w-0 shrink-0 items-center gap-2 border-t border-[#222634] bg-[#0A0C11] p-3"
        >
          <label
            htmlFor="chat-file"
            className="cursor-pointer rounded-xl p-2 text-[#6C7484] transition-colors hover:bg-[#151821] hover:text-[#F1F4F9]"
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
            <span className="max-w-36 truncate text-xs text-[#E8602E] font-mono">
              {selectedFile.name}
            </span>
          )}

          <div className="flex min-w-0 flex-1 items-center rounded-xl border border-[#222634] bg-[#12151F] px-3 focus-within:border-[#E8602E] focus-within:ring-1 focus-within:ring-[#E8602E]">
            <input
              value={newMessage}
              onChange={handleInputChange}
              placeholder="Write a message..."
              className="h-9 min-w-0 flex-1 bg-transparent text-xs text-[#F1F4F9] outline-none placeholder:text-[#6C7484]"
            />
            <Smile size={16} className="shrink-0 text-[#6C7484]" />
          </div>

          <button
            type="submit"
            disabled={
              isUploading || (!newMessage.trim() && !selectedFile)
            }
            className="h-9 shrink-0 rounded-xl cursor-pointer bg-gradient-to-r from-[#E8602E] to-[#C94717] px-4 text-xs font-bold text-white shadow-md shadow-[#E8602E]/25 transition-all hover:shadow-[#E8602E]/40 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isUploading ? "Uploading..." : "Send"}
          </button>
        </form>
      </div>

      {/* About/Details panel: Permanent on desktop (xl:block), overlay modal/slide on smaller screens when toggled */}
      <aside className="hidden h-full w-[300px] shrink-0 overflow-y-auto overflow-x-hidden border-l border-[#222634] bg-[#0A0C11] xl:block">
        <div className="w-full max-w-full overflow-hidden p-4">
          <AboutSection receiver={receiver} />
        </div>
      </aside>

      {/* Mobile/Tablet slide-over about panel */}
      {mobileInfoOpen && (
        <div className="absolute inset-0 z-30 flex justify-end bg-black/60 backdrop-blur-sm xl:hidden">
          <div className="h-full w-[300px] max-w-[85vw] border-l border-[#222634] bg-[#0A0C11] p-4 overflow-y-auto">
            <div className="flex justify-end pb-2">
              <button
                type="button"
                onClick={() => setMobileInfoOpen(false)}
                className="rounded-lg p-1.5 text-[#9FA7B6] hover:bg-[#151821] hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
            <AboutSection receiver={receiver} />
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatSection;
