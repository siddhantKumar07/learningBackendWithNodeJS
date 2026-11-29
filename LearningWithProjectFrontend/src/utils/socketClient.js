import { io } from "socket.io-client";
import { base_url } from "./constants.js";

let presenceSocket = null;
let onlineUsers = [];
const listeners = new Set();

export const createConnection = () =>
  io(base_url, {
    withCredentials: true,
    transports: ["websocket"],
  });

export const getSocket = () => {
  if (!presenceSocket) {
    presenceSocket = createConnection();

    presenceSocket.on("presence:update", (userIds) => {
      onlineUsers = userIds.map(String);

      listeners.forEach((listener) => {
        listener(onlineUsers);
      });
    });
  }
  return presenceSocket;
};

export const startPresence = (userId) => {
  if (!userId) return;

  const socket = getSocket();
  socket.emit("registerPresence", String(userId));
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
