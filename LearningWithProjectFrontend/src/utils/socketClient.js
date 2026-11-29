import { io } from "socket.io-client";
import { base_url } from "./constants.js";

let presenceSocket = null;
let onlineUsers = [];
const listeners = new Set();

export const createConnection = () =>
  io(base_url, {
    withCredentials: true,
    transports: ["polling", "websocket"],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
  });

export const getSocket = () => {
  if (!presenceSocket) {
    presenceSocket = createConnection();

    presenceSocket.on("presence:update", (userIds) => {
      onlineUsers = (userIds || []).map(String);

      listeners.forEach((listener) => {
        listener(onlineUsers);
      });
    });

    presenceSocket.on("connect", () => {
      console.log("Socket connected successfully:", presenceSocket.id);
    });

    presenceSocket.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
    });

    presenceSocket.on("connect_error", (err) => {
      console.warn("Socket connection error:", err.message);
    });
  }
  return presenceSocket;
};

export const startPresence = (userId) => {
  if (!userId) return;

  const socket = getSocket();
  const register = () => {
    socket.emit("registerPresence", String(userId));
  };

  if (socket.connected) {
    register();
  } else {
    socket.on("connect", register);
  }
};

export const subscribeToPresence = (listener) => {
  listeners.add(listener);
  listener(onlineUsers);

  return () => listeners.delete(listener);
};

export const stopPresence = () => {
  presenceSocket?.disconnect();
  presenceSocket = null;
  onlineUsers = [];
  listeners.clear();
};

export default getSocket;
