import { io } from "socket.io-client";
import { base_url } from "./constants.js";

let socketInstance = null;
let onlineUsers = [];
const listeners = new Set();
let registeredUserId = null;

export const getSocket = () => {
  if (!socketInstance) {
    socketInstance = io(base_url, {
      withCredentials: true,
      transports: ["polling", "websocket"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      autoConnect: true,
      auth: {
        token: localStorage.getItem("token") || "",
      },
    });

    socketInstance.on("connect", () => {
      console.log("Socket connected successfully:", socketInstance.id);
      if (registeredUserId) {
        socketInstance.emit("registerPresence", String(registeredUserId));
      }
    });

    socketInstance.on("presence:update", (userIds) => {
      onlineUsers = (userIds || []).map(String);
      listeners.forEach((listener) => {
        try {
          listener(onlineUsers);
        } catch (e) {
          console.error("Presence listener error:", e);
        }
      });
    });

    socketInstance.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
    });

    socketInstance.on("connect_error", (err) => {
      console.warn("Socket connection error:", err.message);
    });
  }
  return socketInstance;
};

export const createConnection = () => getSocket();

export const startPresence = (userId) => {
  if (!userId) return;
  registeredUserId = String(userId);
  const socket = getSocket();
  if (socket.connected) {
    socket.emit("registerPresence", registeredUserId);
  }
};

export const subscribeToPresence = (listener) => {
  getSocket();
  listeners.add(listener);
  listener(onlineUsers);

  return () => {
    listeners.delete(listener);
  };
};

export const stopPresence = () => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
  registeredUserId = null;
  onlineUsers = [];
  listeners.clear();
};

export default getSocket;
